import type { SplitImplementation } from "./split.generated.ts";
import { pairSchema } from "./core.generated.ts";
import { cast, Decimal, decimal, Failure } from "./runtime.ts";

export const implementation: SplitImplementation = {
  halve: (input) => {
    const half = input.n.divide(Decimal.of("2"), 0, "down");
    if (half.multiply(Decimal.of("2")).compare(input.n) !== 0) throw new Failure("urn:acme:split:operation:halve", "the amount is odd");
    return half as never;
  },
  total: (input) => input.left.add(input.right),
  swap: (input) => cast(pairSchema(decimal()), { left: input.right, right: input.left }, "urn:acme:split:operation:swap"),
};
