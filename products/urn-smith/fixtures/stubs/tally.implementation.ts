import type { TallyImplementation } from "./tally.generated.ts";
import { Decimal } from "./runtime.ts";

const ZERO = Decimal.of("0");

export const implementation: TallyImplementation = {
  double: ({ n }) => n.add(n),
  sign: {
    negative: ({ n }) => n.negate(),
    positive: ({ n }) => n,
  },
  isZero: ({ n }) => n.compare(ZERO) === 0,
  isNegative: ({ n }) => n.compare(ZERO) < 0,
  unreachable: {
    never: ({ n }) => n.add(ZERO),
  },
  isPastItself: () => false,
  smallCheck: ({ value }) => value.compare(Decimal.of("99")) <= 0,
};
