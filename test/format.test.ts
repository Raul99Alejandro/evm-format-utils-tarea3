import { describe, it, expect } from 'vitest';

import {
  shortenAddress,
  formatTokenAmount,
  FormatError,
  InvalidAddressError,
  InvalidAmountError,
  InvalidDecimalsError,
} from '../src/index.js';
import legacy from '../legacy/format.cjs';

const ADDRESS = '0x1234567890abcdef1234567890abcdef12345678';

describe('shortenAddress', () => {
  it('acorta una dirección al formato 0x1234...5678', () => {
    expect(shortenAddress(ADDRESS)).toBe('0x1234...5678');
  });

  it('permite configurar los caracteres visibles', () => {
    expect(shortenAddress(ADDRESS, { leading: 4, trailing: 6 })).toBe('0x12...345678');
  });

  it('devuelve la dirección entera cuando acortar no ahorra caracteres', () => {
    expect(shortenAddress(ADDRESS, { leading: 40, trailing: 4 })).toBe(ADDRESS);
  });

  it('rechaza valores que no son direcciones', () => {
    expect(() => shortenAddress('0x123')).toThrow(InvalidAddressError);
    // @ts-expect-error entrada inválida deliberada
    expect(() => shortenAddress(undefined)).toThrow(InvalidAddressError);
  });

  it('rechaza opciones leading/trailing inválidas con RangeError', () => {
    expect(() => shortenAddress(ADDRESS, { leading: -1 })).toThrow(RangeError);
    expect(() => shortenAddress(ADDRESS, { trailing: 1.5 })).toThrow(RangeError);
  });
});

describe('formatTokenAmount', () => {
  it('formatea unidades base según los decimales', () => {
    expect(formatTokenAmount('1500000', 6)).toBe('1.5');
    expect(formatTokenAmount('1000000', 6)).toBe('1');
    expect(formatTokenAmount('1234567', 6)).toBe('1.2345'); // truncado a 4 decimales
  });

  it('admite el símbolo del token', () => {
    expect(formatTokenAmount('2500000', 6, { symbol: 'USDC' })).toBe('2.5 USDC');
  });

  it('acepta bigint además de string', () => {
    expect(formatTokenAmount(1500000n, 6)).toBe('1.5');
  });

  it('trunca los decimales sobrantes según maxFractionDigits', () => {
    expect(formatTokenAmount('1999999', 6, { maxFractionDigits: 2 })).toBe('1.99');
    expect(formatTokenAmount('1500000', 6, { maxFractionDigits: 0 })).toBe('1');
  });

  it('conserva la precisión en saldos muy grandes', () => {
    const amount = '123456789012345678901234567890'; // mayor que Number.MAX_SAFE_INTEGER
    expect(formatTokenAmount(amount, 18)).toBe('123456789012.3456');
  });

  it('valida las entradas', () => {
    expect(() => formatTokenAmount('-1', 6)).toThrow(InvalidAmountError);
    expect(() => formatTokenAmount('1.5', 6)).toThrow(InvalidAmountError);
    expect(() => formatTokenAmount('abc', 6)).toThrow(InvalidAmountError);
    expect(() => formatTokenAmount(-1n, 6)).toThrow(InvalidAmountError);
    expect(() => formatTokenAmount('100', -1)).toThrow(InvalidDecimalsError);
    expect(() => formatTokenAmount('100', 1.5)).toThrow(InvalidDecimalsError);
    expect(() => formatTokenAmount('100', 6, { maxFractionDigits: -1 })).toThrow(RangeError);
  });

  it('los errores de datos comparten la base FormatError', () => {
    expect(() => formatTokenAmount('abc', 6)).toThrow(FormatError);
    expect(() => shortenAddress('nope')).toThrow(FormatError);
  });
});

describe('paridad con la versión original', () => {
  // Entradas donde el legacy es exacto: la salida debe coincidir caso por caso.
  const exactCases: Array<[string, number]> = [
    ['0', 6],
    ['1000000', 6],
    ['1500000', 6],
    ['2500000', 6],
    ['1234567', 6],
    ['42', 0],
    ['100', 2],
    ['250', 2],
    ['1000000000', 8],
  ];

  it('coincide con formatToken donde el legacy es exacto', () => {
    for (const [amount, decimals] of exactCases) {
      expect(formatTokenAmount(amount, decimals)).toBe(legacy.formatToken(amount, decimals));
    }
  });

  it('coincide con shortenAddress en direcciones válidas', () => {
    const addresses = [
      ADDRESS,
      '0x0000000000000000000000000000000000000000',
      '0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef',
    ];
    for (const a of addresses) {
      expect(shortenAddress(a)).toBe(legacy.shortenAddress(a));
    }
  });

  it('mejora intencional: recorta los ceros finales que el legacy arrastra', () => {
    expect(formatTokenAmount('10005', 5)).toBe('0.1');
    expect(legacy.formatToken('10005', 5)).toBe('0.1000');
  });

  it('mejora intencional: precisión exacta donde el legacy pierde dígitos', () => {
    expect(formatTokenAmount('999999999999999999', 0)).toBe('999999999999999999');
    expect(legacy.formatToken('999999999999999999', 0)).not.toBe('999999999999999999');
  });
});
