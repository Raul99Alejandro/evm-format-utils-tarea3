const SEPARATOR = '...';

export interface ShortenAddressOptions {
  leading?: number;
  trailing?: number;
}

export interface FormatTokenAmountOptions {
  symbol?: string;
  maxFractionDigits?: number;
}

/** Acorta una dirección al estilo 0x1234...5678. */
export function shortenAddress(address: string, options: ShortenAddressOptions = {}): string {
  const leading = options.leading ?? 6;
  const trailing = options.trailing ?? 4;

  // Si acortar no ahorra caracteres, devolvemos la dirección entera.
  if (leading + trailing + SEPARATOR.length >= address.length) {
    return address;
  }

  return `${address.slice(0, leading)}${SEPARATOR}${address.slice(address.length - trailing)}`;
}

/** Formatea un monto en unidades base (wei) a texto legible usando BigInt. */
export function formatTokenAmount(
  amount: bigint | string,
  decimals: number,
  options: FormatTokenAmountOptions = {},
): string {
  const value = typeof amount === 'bigint' ? amount : BigInt(amount);
  const maxFractionDigits = options.maxFractionDigits ?? 4;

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
