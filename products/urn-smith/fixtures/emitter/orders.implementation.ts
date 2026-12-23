import type { Node, OrdersImplementation } from "./orders.generated.ts";
import { Decimal } from "./runtime.ts";

const ZERO = Decimal.of("0");

const withKids = (node: Node): Node[] => [node, ...Object.values(node.kids ?? {}).flatMap(withKids)];

export const implementation: OrdersImplementation = {
  aboveFloorCheck: ({ value, floor }) => value.compare(floor) >= 0,
  coversCheck: ({ input: { amount, owed } }) => amount.compare(owed) >= 0,
  grownCheck: ({ output }) => output.compare(ZERO) >= 0,
  inOrderCheck: ({ value: { low, high } }) => low.compare(high) <= 0,
  nodes: (input) => withKids(input as Node) as never,
  total: ({ lines, discount }) => lines.reduce((total, { price }) => total.add(price), ZERO).add((discount ?? ZERO).negate()),
  boxCents: ({ value }) => ({ content: value }) as never,
  bagCents: ({ values }) => ({ items: values }) as never,
  width: ({ low, high }) => high.add(low.negate()),
  hasDiscount: ({ discount }) => discount !== undefined,
  classify: { discounted: (input) => input.discount as never },
  settle: (input) => ({ amount: input.amount }) as never,
};
