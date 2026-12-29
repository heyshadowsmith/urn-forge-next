import { type TimeLimit, within as withinLimit } from "../value-generator/budget.ts";

export const INPUT_BUDGET = 10_000;

const usedTime = (): number => {
  const { user, system } = process.threadCpuUsage();
  return (user + system) / 1000;
};

export const timeLimit = (milliseconds: number): TimeLimit => {
  const used = usedTime() + milliseconds;
  let next = performance.now() + milliseconds;
  const isSpent = (): boolean => {
    if (performance.now() <= next) return false;
    const left = used - usedTime();
    next = performance.now() + left;
    return left < 0;
  };
  return Object.assign(isSpent, { now: () => performance.now() });
};

export const within = <T>(milliseconds: number, make: () => T): { made: T } | undefined => withinLimit(timeLimit(milliseconds), make);
