import type { Count, GradingImplementation } from "./grading.generated.ts";
import { Decimal, Failure } from "./runtime.ts";

const missing = (operation: string) => (): never => {
  throw new Failure(operation, "is not written yet");
};
const count = (value: Decimal): Count => value as Count;
const of = (text: string): Decimal => Decimal.of(text);

export const implementation: GradingImplementation = {
  double: ({ n }) => count(n.multiply(of("2"))),
  triple: ({ n }) => count(n.multiply(of("3"))),
  quadruple: ({ n }) => count(n.multiply(of("4"))),
  tenfold: ({ n }) => count(n.multiply(of("10"))),
  increment: ({ n }) => count(n.add(of("2"))),
  decrement: ({ n }) => count(n.add(of("-1"))),
  square: missing("urn:acme:grading:operation:square"),
  cube: () => {
    throw new Error("cube is broken");
  },
  largest: ({ left, right }) => count(left.compare(right) >= 0 ? left : right),
  smallest: ({ left, right }) => count(left.compare(right) <= 0 ? left : right),
  shrink: ({ n }) => count(n.add(of("-10"))),
  next: ({ n }) => count(n.compare(of("100")) >= 0 ? of("100") : n.add(of("1"))),
  isAhead: ({ left, right }) => left.compare(right) >= 0,
  isInOrder: ({ left, right }) => left.compare(right) <= 0,
  order: {
    first: ({ left }) => count(left),
    second: ({ left }) => count(left),
  },
  difference: {
    ahead: ({ left, right }) => count(left.add(right.negate())),
    behind: ({ left, right }) => count(right.add(left.negate())),
  },
};
