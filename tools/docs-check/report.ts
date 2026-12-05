import type { Report } from "./run.ts";

export const MARKER = "<!-- docs-check -->";

const TITLES: Record<string, string> = {
  "readme-required": "Folders without a README",
  "readme-lists-children": "READMEs that miss what is in their folder",
  "index-lists-pages": "Indexes that miss pages",
  "agents-imports-only": "AGENTS.md",
  "readme-shape": "READMEs that hold more than a purpose and lists",
  "index-shape": "Indexes that hold more than a purpose and lists",
  "page-summary": "Pages without a one-sentence summary",
  "decision-shape": "Decision records in the wrong shape",
  "vendored-dropped": "Dropped files that came back in a copied skill",
  "no-duplicates": "Facts written in two places",
  "links-resolve": "Broken links",
  "paths-exist": "Paths that do not exist",
  "scripts-exist": "npm scripts that do not exist",
  drift: "Changes without a doc update",
  "decision-needed": "Changes without a decision record",
};

export const serialize = (report: Report): string => `${JSON.stringify(report, null, 2)}\n`;

export const comment = (report: Report): string => {
  const count = report.failures.length;
  const out = [MARKER, count === 0 ? "**Docs: `ok`.** Every fact has one home and every reference resolves." : `**Docs: \`${count} gap${count === 1 ? "" : "s"}\`.** Run the \`knowledge-manager\` agent to close them.`];
  if (report.rollout === "shadow") out.push("", "> [!NOTE]", "> Shadow mode: these gaps are reported but not enforced.");
  const rules = [...new Set(report.failures.map((f) => f.rule))];
  for (const rule of rules) {
    out.push("", `**${TITLES[rule] ?? rule}** (\`${rule}\`)`, "");
    for (const failure of report.failures.filter((f) => f.rule === rule)) {
      out.push(`- \`${failure.path}${failure.line === undefined ? "" : `:${failure.line}`}\` ${failure.message}`);
    }
  }
  return `${out.join("\n")}\n`;
};
