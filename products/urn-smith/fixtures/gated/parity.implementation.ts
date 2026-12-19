import type { ParityImplementation } from "./parity.gen.ts";

export const implementation: ParityImplementation = {
  evenCheck: (input) => Number(input.value.toString()) % 2 === 0,
};
