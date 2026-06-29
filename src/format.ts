import { InvalidAddressError, InvalidAmountError, InvalidDecimalsError } from './errors.js';

const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const MAX_TOKEN_DECIMALS = 255; // ERC-20 expone los decimales como uint8.
const SEPARATOR = '...';

export interface ShortenAddressOptions {
  leading?: number;
  trailing?: number;
}

export interface FormatTokenAmountOptions {
  symbol?: string;
  maxFractionDigits?: number;
}

// Las entradas inválidas (dirección, monto, decimales) lanzan FormatError; las
// opciones de presentación mal usadas lanzan RangeError nativo.

/** Acorta una dirección al estilo 0x1234...5678. Valida el formato hexadecimal, no el checksum EIP-55. */
export function shortenAddress(address: string, options: ShortenAddressOptions = {}): string {
  if (typeof address !== 'string' || !ADDRESS_PATTERN.test(address)) {
    throw new InvalidAddressError(`Dirección EVM inválida: ${String(address)}`);
  }

  const leading = options.leading ?? 6;
  const trailing = options.trailing ?? 4;
  if (!Number.isInteger(leading) || leading < 0 || !Number.isInteger(trailing) || trailing < 0) {
    throw new RangeError('leading y trailing deben ser enteros no negativos');
  }

  // Si acortar no ahorra caracteres, devolvemos la dirección entera.
  if (leading + trailing + SEPARATOR.length >= address.length) {
    return address;
  }

  return `${address.slice(0, leading)}${SEPARATOR}${address.slice(address.length - trailing)}`;
}

/**
 * Formatea un monto en unidades base (wei) a texto legible. Usa BigInt para no
 * perder precisión; los decimales sobrantes se truncan, no se redondean.
 */
export function formatTokenAmount(
  amount: bigint | string,
  decimals: number,
  options: FormatTokenAmountOptions = {},
): string {
  const value = toBaseUnits(amount);
  assertValidDecimals(decimals);

  const maxFractionDigits = options.maxFractionDigits ?? 4;
  if (!Number.isInteger(maxFractionDigits) || maxFractionDigits < 0) {
    throw new RangeError(`maxFractionDigits inválido: ${String(maxFractionDigits)}`);
  }

  const base = 10n ** BigInt(decimals);
  const integerPart = value / base;
  const fractionUnits = value % base;

  let result = integerPart.toString();

  if (decimals > 0 && maxFractionDigits > 0) {
    const fraction = fractionUnits
      .toString()
      .padStart(decimals, '0')
      .slice(0, maxFractionDigits)
      .replace(/0+$/, '');
    if (fraction.length > 0) {
      result += `.${fraction}`;
    }
  }

  return options.symbol ? `${result} ${options.symbol}` : result;
}

function toBaseUnits(amount: bigint | string): bigint {
  if (typeof amount === 'bigint') {
    if (amount < 0n) throw new InvalidAmountError('El monto no puede ser negativo');
    return amount;
  }
  if (typeof amount === 'string' && /^\d+$/.test(amount)) {
    return BigInt(amount);
  }
  throw new InvalidAmountError(
    `Monto inválido: se esperaba un entero no negativo en unidades base, se recibió "${String(amount)}"`,
  );
}

function assertValidDecimals(decimals: number): void {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > MAX_TOKEN_DECIMALS) {
    throw new InvalidDecimalsError(
      `Decimales inválidos: ${String(decimals)} (se espera un entero entre 0 y ${MAX_TOKEN_DECIMALS})`,
    );
  }
}
