import type { Report, Unit } from "./types.ts";

export const MARKER = "<!-- prisk -->";

export const serialize = (report: Report): string => `${JSON.stringify(report, null, 2)}\n`;

const reasonLine = (unit: Unit): string => unit.reasons.map((r) => r.replace(/\|/g, "\\|")).join("; ");

export const comment = (report: Report, shadow: boolean): string => {
  const out = [
    MARKER,
    `**Risk: \`${report.verdict}\`** · score ${report.risk} · band \`${report.band}\`${report.overrides.length > 0 ? ` · overrides ${report.overrides.map((o) => `\`${o}\``).join(", ")}` : ""}`,
  ];
  if (shadow) out.push("", "> [!NOTE]", "> Shadow mode: this verdict is reported but not enforced.");
  if (report.invalid.length > 0) {
    out.push("", "**Failed checks**", "");
    for (const failure of report.invalid) {
      const where = [failure.commit ? `\`${failure.commit.slice(0, 7)}\`` : "", failure.path ? `\`${failure.path}\`` : ""].filter(Boolean).join(" ");
      out.push(`- \`${failure.rule}\`${where ? ` ${where}` : ""}: ${failure.message}`);
    }
  }
  if (report.split_plan) {
    out.push("", `**Split required** (${report.homogeneity.failed.join(", ")}), strategy \`${report.split_plan.strategy}\``, "");
    report.split_plan.groups.forEach((group, i) => {
      out.push(`${i + 1}. \`${group.step}\` · Effect \`${group.effect}\` · risk ${group.risk} (\`${group.band}\`) · ${group.paths.length} file${group.paths.length === 1 ? "" : "s"}`);
    });
    if (report.split_plan.manual.length > 0) out.push("", `Commits to split by hand: ${report.split_plan.manual.map((s) => `\`${s.slice(0, 7)}\``).join(", ")}`);
    out.push("", "```sh", ...report.split_plan.commands, "```");
  }
  if (report.atomicity.failed.length > 0) out.push("", `**Atomicity failed:** ${report.atomicity.failed.map((f) => `\`${f}\``).join(", ")}`);
  if (report.rollback_missing) out.push("", "**Missing:** an elevated PR needs a `## Rollback` section in its description.");
  if (report.unmatched.length > 0) out.push("", `**Not in the risk map** (scored as \`code\`, tier 3): ${report.unmatched.map((p) => `\`${p}\``).join(", ")}`);
  const top = [...report.units].sort((a, b) => b.rpn - a.rpn || (a.path < b.path ? -1 : 1)).slice(0, 10);
  if (top.length > 0) {
    out.push("", "| Path | S | O | D | RPN | Why |", "|---|--:|--:|--:|--:|---|");
    for (const unit of top) out.push(`| \`${unit.path}\` | ${unit.S} | ${unit.O} | ${unit.D} | ${unit.rpn} | ${reasonLine(unit)} |`);
  }
  return `${out.join("\n")}\n`;
};

export const squashTrailers = (report: Report): string => {
  const effects = report.homogeneity.effects;
  return [`Effect: ${effects[effects.length - 1] ?? "none"}`, `Risk-Score: ${report.risk}`, `Risk-Band: ${report.band}`].join("\n");
};
