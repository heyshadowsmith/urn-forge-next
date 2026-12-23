import type { TallyImplementation } from "./tally.generated.ts";
import { Decimal } from "./runtime.ts";

const ZERO = Decimal.of("0");

export const implementation: TallyImplementation = {
  double: ({ n }) => n.add(n) as never,
  sign: {
    negative: ({ n }) => n.negate() as never,
    positive: ({ n }) => n as never,
  },
  isZero: ({ n }) => n.compare(ZERO) === 0,
  isNegative: ({ n }) => n.compare(ZERO) < 0,
  unreachable: {
    never: ({ n }) => n as never,
  },
  isPastItself: () => false,
  smallCheck: ({ value }) => value.compare(Decimal.of("99")) <= 0,
};
