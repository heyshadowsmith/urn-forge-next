import * as v from "valibot";
import type { Band } from "./config.ts";
import type { Effect } from "./message.ts";
import * as riskScan from "./risk-scan.generated.ts";
import { Decimal } from "./runtime.ts";
import type { SplitPlan, Unit } from "./types.ts";

export interface SplitInput {
  units: Unit[];
  commits: { sha: string; paths: string[] }[];
  mergeBase: string;
  head: string;
  flips: string | undefined;
  readHead: (path: string) => string | undefined;
  bands: Record<"auto" | "review" | "elevated" | "blocked", Decimal[]>;
}

const decimal = (value: number): Decimal => Decimal.of(String(value));

export const planSplit = (input: SplitInput): SplitPlan => {
  const units = input.units.map((unit) => {
    const text = unit.surface === "docs" ? input.readHead(unit.path) : undefined;
    return {
      path: unit.path,
      effect: unit.effect,
      surface: unit.surface,
      band: unit.band,
      companion: unit.companion,
      s: decimal(unit.S),
      d: decimal(unit.D),
      rpn: decimal(unit.rpn),
      ...(text === undefined ? {} : { text }),
    };
  });
  const facts = { units, commits: input.commits, "merge-base": input.mergeBase, head: input.head, ...(input.flips === undefined ? {} : { flips: input.flips }), bands: input.bands };
  const plan = riskScan.splitPlan(v.parse(riskScan.SplitFactsSchema, facts));
  return {
    strategy: plan.strategy as SplitPlan["strategy"],
    groups: plan.groups.map((group) => ({
      step: group.step,
      effect: group.effect as Effect,
      risk: Number(group.risk.toString()),
      band: group.band as Band,
      paths: [...group.paths],
      commits: [...group.commits],
    })),
    manual: [...plan.manual],
    commands: [...plan.commands],
  };
};
