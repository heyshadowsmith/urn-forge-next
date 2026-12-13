import type { SplitCore } from "./split.gen.ts";
import { Decimal, Failure } from "./runtime.ts";

export const core: SplitCore = {
  halve: (input) => {
    const half = input.n.divide(Decimal.of("2"), 0, "down");
    if (half.multiply(Decimal.of("2")).compare(input.n) !== 0) throw new Failure("urn:acme:split:operation:halve", "the amount is odd");
    return half as never;
  },
  total: (input) => input.left.add(input.right),
  swap: (input) => ({ left: input.right, right: input.left }),
};
