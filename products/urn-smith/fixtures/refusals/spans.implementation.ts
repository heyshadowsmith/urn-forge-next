import type { SpansImplementation } from "./spans.generated.ts";

export const implementation: SpansImplementation = {
  orderedCheck: ({ input: { start, end } }) => start.compare(end) <= 0,
  length: ({ start, end }) => end.add(start.negate()) as never,
};
