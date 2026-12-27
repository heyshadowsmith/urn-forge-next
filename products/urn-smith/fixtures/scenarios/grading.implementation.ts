import type { GradingImplementation } from "./grading.generated.ts";
import { Decimal, Failure } from "./runtime.ts";

const missing = (operation: string) => (): never => {
  throw new Failure(operation, "is not written yet");
};
const of = (text: string): Decimal => Decimal.of(text);

export const implementation: GradingImplementation = {
  double: ({ n }) => n.multiply(of("2")),
  triple: ({ n }) => n.multiply(of("3")),
  quadruple: ({ n }) => n.multiply(of("4")),
  tenfold: ({ n }) => n.multiply(of("10")),
  increment: ({ n }) => n.add(of("2")),
  decrement: ({ n }) => n.add(of("-1")),
  square: missing("urn:acme:grading:operation:square"),
  cube: () => {
    throw new Error("cube is broken");
  },
  largest: ({ left, right }) => left.compare(right) >= 0 ? left : right,
  smallest: ({ left, right }) => left.compare(right) <= 0 ? left : right,
  shrink: ({ n }) => n.add(of("-10")),
  next: ({ n }) => n.compare(of("100")) >= 0 ? of("100") : n.add(of("1")),
  isAhead: ({ left, right }) => left.compare(right) >= 0,
  isInOrder: ({ left, right }) => left.compare(right) <= 0,
  order: {
    first: ({ left }) => left,
    second: ({ left }) => left,
  },
  difference: {
    ahead: ({ left, right }) => left.add(right.negate()),
    behind: ({ left, right }) => right.add(left.negate()),
  },
};
