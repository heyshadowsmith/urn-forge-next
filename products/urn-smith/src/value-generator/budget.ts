export class OutOfTime extends Error {
  constructor() {
    super("The time budget is spent");
    this.name = "OutOfTime";
  }
}

export interface TimeLimit {
  (): boolean;
  now?: () => number;
}

interface Timing {
  open: number;
  since: number;
  total: number;
}

interface Watch {
  now: () => number;
  since: number;
  timings: Map<string, Timing>;
}

let spent: TimeLimit = () => false;
let watch: Watch | undefined;

export const tick = (): void => {
  if (spent()) throw new OutOfTime();
};

export const timed = <T>(name: string, make: () => T): T => {
  if (watch === undefined) return make();
  const { now, timings } = watch;
  const timing = timings.get(name) ?? { open: 0, since: 0, total: 0 };
  timings.set(name, timing);
  if (timing.open === 0) timing.since = now();
  timing.open += 1;
  try {
    return make();
  } finally {
    timing.open -= 1;
    if (timing.open === 0) timing.total += now() - timing.since;
  }
};

const slowestIn = ({ now, since, timings }: Watch): string | undefined => {
  const half = (now() - since) / 2;
  const [slowest] = [...timings].filter(([, { total }]) => total > 0 && total >= half).toSorted(([, one], [, other]) => one.total - other.total);
  return slowest?.[0];
};

export const within = <T>(limit: TimeLimit, make: () => T, late: (slowest: string | undefined) => void = () => undefined): { made: T } | undefined => {
  const outer = spent;
  const outerWatch = watch;
  spent = () => outer() || limit();
  watch = limit.now === undefined ? undefined : { now: limit.now, since: limit.now(), timings: new Map() };
  try {
    return { made: make() };
  } catch (error) {
    if (!(error instanceof OutOfTime)) throw error;
    late(watch === undefined ? undefined : slowestIn(watch));
    return undefined;
  } finally {
    spent = outer;
    watch = outerWatch;
  }
};
