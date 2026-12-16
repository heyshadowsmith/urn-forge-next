import type { ParityCore } from "./parity.gen.ts";

export const core: ParityCore = {
  evenCheck: (input) => Number(input.value.toString()) % 2 === 0,
};
