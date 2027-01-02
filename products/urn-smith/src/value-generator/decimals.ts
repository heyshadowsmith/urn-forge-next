const NUMBER = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i;

const size = (value: bigint): bigint => (value < 0n ? -value : value);

const common = (a: bigint, b: bigint): bigint => (b === 0n ? size(a) : common(b, a % b));

export class Dec {
  readonly units: bigint;
  readonly scale: number;

  constructor(units: bigint, scale: number) {
    this.units = units;
    this.scale = scale;
  }

  static parse(text: string): Dec {
    const [, sign = "", whole = "", fraction = "", power = "0"] = NUMBER.exec(text)!;
    const [units, scale] = [BigInt(`${sign}${whole}${fraction}`), fraction.length - Number(power)];
    return scale < 0 ? new Dec(units * 10n ** BigInt(-scale), 0) : new Dec(units, scale).plain();
  }

  plain(): Dec {
    let { units, scale } = this;
    while (scale > 0 && units % 10n === 0n) [units, scale] = [units / 10n, scale - 1];
    return new Dec(units, scale);
  }

  unitsAt(scale: number): bigint {
    return this.units * 10n ** BigInt(scale - this.scale);
  }

  private beside(other: Dec): [bigint, bigint, number] {
    const scale = Math.max(this.scale, other.scale);
    return [this.unitsAt(scale), other.unitsAt(scale), scale];
  }

  plus(other: Dec): Dec {
    const [a, b, scale] = this.beside(other);
    return new Dec(a + b, scale);
  }

  minus(other: Dec): Dec {
    return this.plus(new Dec(-other.units, other.scale));
  }

  compare(other: Dec): number {
    const [a, b] = this.beside(other);
    return a < b ? -1 : a > b ? 1 : 0;
  }

  isMultipleOf(factor: Dec): boolean {
    const [a, b] = this.beside(factor);
    return a % b === 0n;
  }

  leastMultipleWith(other: Dec): Dec {
    const [a, b, scale] = this.beside(other);
    return new Dec((a / common(a, b)) * b, scale);
  }

  floorTo(step: Dec): Dec {
    const [a, b, scale] = this.beside(step);
    const rest = a % b;
    return new Dec(a - rest - (rest !== 0n && a < 0n !== b < 0n ? b : 0n), scale);
  }

  ceilTo(step: Dec): Dec {
    const floor = this.floorTo(step);
    return floor.compare(this) === 0 ? floor : floor.plus(step);
  }

  toString(): string {
    const { units, scale } = this.plain();
    const digits = size(units).toString().padStart(scale + 1, "0");
    const point = digits.length - scale;
    return `${units < 0n ? "-" : ""}${digits.slice(0, point)}${scale === 0 ? "" : `.${digits.slice(point)}`}`;
  }
}

export const ZERO = new Dec(0n, 0);

export const unit = (scale: number): Dec => new Dec(1n, scale);

export const largest = (values: Dec[]): Dec | undefined => values.toSorted((left, right) => right.compare(left))[0];

export const least = (values: Dec[]): Dec | undefined => values.toSorted((left, right) => left.compare(right))[0];
