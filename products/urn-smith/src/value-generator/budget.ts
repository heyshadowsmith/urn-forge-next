export class OutOfTime extends Error {
  constructor() {
    super("The time budget is spent");
    this.name = "OutOfTime";
  }
}

export type TimeLimit = () => boolean;

let spent: TimeLimit = () => false;

export const tick = (): void => {
  if (spent()) throw new OutOfTime();
};

export const within = <T>(limit: TimeLimit, make: () => T): { made: T } | undefined => {
  const outer = spent;
  spent = () => outer() || limit();
  try {
    return { made: make() };
  } catch (error) {
    if (error instanceof OutOfTime) return undefined;
    throw error;
  } finally {
    spent = outer;
  }
};
