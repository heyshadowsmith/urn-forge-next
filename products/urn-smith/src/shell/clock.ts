import { type TimeLimit, within as withinLimit } from "../value-generator/budget.ts";

export const INPUT_BUDGET = 10_000;

const usedTime = (): number => {
  const { user, system } = process.threadCpuUsage();
  return (user + system) / 1000;
};

export const timeLimit = (milliseconds: number): TimeLimit => {
  const clock = performance.now() + milliseconds;
  const used = usedTime() + milliseconds;
  return () => performance.now() > clock && usedTime() > used;
};

export const within = <T>(milliseconds: number, make: () => T): { made: T } | undefined => withinLimit(timeLimit(milliseconds), make);
