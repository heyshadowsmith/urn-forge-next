import type { OrdersCore } from "./orders.gen.ts";

export const core: OrdersCore = {
  classify: { discounted: (input) => input.discount as never },
  settle: (input) => ({ amount: input.amount }) as never,
};
