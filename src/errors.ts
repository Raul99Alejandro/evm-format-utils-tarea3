/** Error base de las utilidades de formato. */
export class FormatError extends Error {
  constructor(message: string) {
    super(message);
    // new.target apunta a la subclase concreta (InvalidAddressError, etc.).
    this.name = new.target.name;
  }
}

export class InvalidAddressError extends FormatError {}
export class InvalidAmountError extends FormatError {}
export class InvalidDecimalsError extends FormatError {}
