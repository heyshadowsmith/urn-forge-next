import type { OrdersImplementation } from "./orders.generated.ts";

export const implementation: OrdersImplementation = {
  classify: { discounted: (input) => input.discount as never },
  settle: (input) => ({ amount: input.amount }) as never,
};
