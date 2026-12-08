const PLAIN = /^-?(0|[1-9][0-9]*)(\.[0-9]*[1-9])?$/u;
const MOST_DIGITS = 100000;

export class Decimal {
  readonly units: bigint;
  readonly scale: number;

  constructor(units: bigint, scale: number) {
    this.units = units;
    this.scale = scale;
  }

  compare(other: Decimal): -1 | 0 | 1 {
    const scale = Math.max(this.scale, other.scale);
    const left = this.units * 10n ** BigInt(scale - this.scale);
    const right = other.units * 10n ** BigInt(scale - other.scale);
    return left < right ? -1 : left > right ? 1 : 0;
  }

  toString(): string {
    const digits = (this.units < 0n ? -this.units : this.units).toString().padStart(this.scale + 1, "0");
    const whole = digits.slice(0, digits.length - this.scale);
    const fraction = digits.slice(digits.length - this.scale);
    return `${this.units < 0n ? "-" : ""}${whole}${fraction === "" ? "" : `.${fraction}`}`;
  }

  toJSON(): string {
    return this.toString();
  }
}

export const readDecimal = (source: string): Decimal | undefined => {
  if (source === "-0" || !PLAIN.test(source) || source.replace(/[^0-9]/gu, "").length > MOST_DIGITS) return undefined;
  const [whole = "", fraction = ""] = source.split(".");
  return new Decimal(BigInt(`${whole}${fraction}`), fraction.length);
};
