export const INPUT_BUDGET = 10_000;

export class OutOfTime extends Error {
  constructor() {
    super("The time budget is spent");
    this.name = "OutOfTime";
  }
}

interface Deadline {
  clock: number;
  used: number;
}

let deadline: Deadline = { clock: Number.POSITIVE_INFINITY, used: Number.POSITIVE_INFINITY };

const usedTime = (): number => {
  const { user, system } = process.threadCpuUsage();
  return (user + system) / 1000;
};

export const tick = (): void => {
  if (performance.now() > deadline.clock && usedTime() > deadline.used) throw new OutOfTime();
};

export const within = <T>(milliseconds: number, make: () => T): { made: T } | undefined => {
  const outer = deadline;
  deadline = { clock: Math.min(outer.clock, performance.now() + milliseconds), used: Math.min(outer.used, usedTime() + milliseconds) };
  try {
    return { made: make() };
  } catch (error) {
    if (error instanceof OutOfTime) return undefined;
    throw error;
  } finally {
    deadline = outer;
  }
};
