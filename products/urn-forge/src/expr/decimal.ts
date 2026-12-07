export interface Decimal {
  readonly units: bigint;
  readonly scale: number;
}

const EXACT = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i;

const fromText = (source: string): Decimal => {
  const parts = EXACT.exec(source);
  if (parts === null) throw new RangeError(`${source} is not an exact decimal`);
  const [, sign = "", whole = "", fraction = "", exponent = "0"] = parts;
  const units = BigInt(`${sign}${whole}${fraction}`);
  const scale = fraction.length - Number(exponent);
  return scale >= 0 ? { units, scale } : { units: units * 10n ** BigInt(-scale), scale: 0 };
};

export const decimal = (value: string | number | bigint): Decimal => {
  if (typeof value === "bigint") return { units: value, scale: 0 };
  if (typeof value === "number" && !Number.isFinite(value)) throw new RangeError(`${String(value)} is not an exact decimal`);
  return fromText(String(value));
};

const at = (value: Decimal, scale: number): bigint => value.units * 10n ** BigInt(scale - value.scale);

const align = (left: Decimal, right: Decimal): [bigint, bigint, number] => {
  const scale = Math.max(left.scale, right.scale);
  return [at(left, scale), at(right, scale), scale];
};

export const add = (left: Decimal, right: Decimal): Decimal => {
  const [a, b, scale] = align(left, right);
  return { units: a + b, scale };
};

export const subtract = (left: Decimal, right: Decimal): Decimal => {
  const [a, b, scale] = align(left, right);
  return { units: a - b, scale };
};

export const multiply = (left: Decimal, right: Decimal): Decimal => ({ units: left.units * right.units, scale: left.scale + right.scale });

export const compare = (left: Decimal, right: Decimal): -1 | 0 | 1 => {
  const [a, b] = align(left, right);
  return a < b ? -1 : a > b ? 1 : 0;
};

export const text = (value: Decimal): string => {
  const digits = (value.units < 0n ? -value.units : value.units).toString().padStart(value.scale + 1, "0");
  const whole = digits.slice(0, digits.length - value.scale);
  const fraction = digits.slice(digits.length - value.scale).replace(/0+$/, "");
  const magnitude = fraction === "" ? whole : `${whole}.${fraction}`;
  return value.units < 0n ? `-${magnitude}` : magnitude;
};
