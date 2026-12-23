import type { EdgesImplementation } from "./edges.generated.ts";
import { Decimal, Failure } from "./runtime.ts";

export const implementation: EdgesImplementation = {
  dividesTwelveCheck: ({ value }) => {
    if (value.compare(Decimal.of("0")) === 0) throw new Failure("urn:acme:edges:operation:divides-twelve-check", "12 has no remainder by 0");
    return ["1", "2", "3", "4", "6", "12"].includes(value.toString().replace("-", ""));
  },
  oneDigitCheck: ({ value }) => value.compare(Decimal.of("9")) <= 0,
  orderedCheck: ({ value: { low, high } }) => low.compare(high) <= 0,
};
