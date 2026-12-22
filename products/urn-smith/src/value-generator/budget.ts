export const INPUT_BUDGET = 10_000;

export class OutOfTime extends Error {
  constructor() {
    super("The time budget is spent");
    this.name = "OutOfTime";
  }
}

let deadline = Number.POSITIVE_INFINITY;

export const tick = (): void => {
  if (performance.now() > deadline) throw new OutOfTime();
};

export const within = <T>(milliseconds: number, make: () => T): { made: T } | undefined => {
  const outer = deadline;
  deadline = Math.min(outer, performance.now() + milliseconds);
  try {
    return { made: make() };
  } catch (error) {
    if (error instanceof OutOfTime) return undefined;
    throw error;
  } finally {
    deadline = outer;
  }
};
