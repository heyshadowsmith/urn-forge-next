import * as v from "valibot";
import * as riskScan from "./risk-scan.generated.ts";
import { Decimal } from "./runtime.ts";
import type { Report } from "./types.ts";

export const MARKER = "<!-- risk-scan -->";

export const serialize = (report: Report): string => `${JSON.stringify(report, null, 2)}\n`;

const decimal = (value: number): Decimal => Decimal.of(String(value));

export const comment = (report: Report, shadow: boolean): string => {
  const plan = report.split_plan;
  const facts = {
    verdict: report.verdict,
    risk: decimal(report.risk),
    band: report.band,
    overrides: report.overrides,
    shadow,
    failures: report.invalid.map((failure) => ({
      rule: failure.rule,
      message: failure.message,
      ...(failure.commit ? { commit: failure.commit } : {}),
      ...(failure.path ? { path: failure.path } : {}),
    })),
    ...(plan
      ? {
          split: {
            failed: report.homogeneity.failed,
            plan: { ...plan, groups: plan.groups.map((group) => ({ ...group, risk: decimal(group.risk) })) },
          },
        }
      : {}),
    atomicity: report.atomicity.failed,
    "rollback-missing": report.rollback_missing,
    unmatched: report.unmatched,
    units: report.units.map((unit) => ({ path: unit.path, s: decimal(unit.S), o: decimal(unit.O), d: decimal(unit.D), rpn: decimal(unit.rpn), reasons: unit.reasons })),
  };
  return riskScan.riskComment(v.parse(riskScan.CommentFactsSchema, facts));
};

export const squashTrailers = (report: Report): string =>
  riskScan.squashTrailers(v.parse(riskScan.SquashFactsSchema, { effects: report.homogeneity.effects, risk: decimal(report.risk), band: report.band }));
