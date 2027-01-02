import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { domainsIn } from "../shell/feature-files.ts";
import { contractsIn } from "../shell/contract-files.ts";
import { engineFor } from "../shell/sandbox.ts";
import { generateAll } from "../shell/tally.ts";
import type { ContractWithFeatures } from "./domains.ts";
import { propertyLines, type Run, runOf, scenarioOutcome } from "./judge.ts";

const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const EXAMPLES = fileURLToPath(new URL("../../../../examples", import.meta.url));
const SAME = "breaks urn:urn-smith:scenario-checking:rule:same-output";

let folder = "";
let invoices: ContractWithFeatures;

before(() => {
  mkdirSync(GENERATED, { recursive: true });
  folder = mkdtempSync(join(GENERATED, "finished-"));
  cpSync(EXAMPLES, folder, { recursive: true, filter: (source) => !source.endsWith(".md") });
  generateAll(folder, folder);
  invoices = domainsIn(contractsIn([folder]).files).find(({ model }) => model.contract.domain === "invoice-management")!;
});

after(() => {
  rmSync(folder, { recursive: true, force: true });
});

type Change = [file: string, from: string, to: string];

const runWith = (changes: Change[]): Run => {
  const texts = new Map<string, string>();
  for (const [file, from, to] of changes) {
    const path = join(folder, file);
    const text = texts.get(path) ?? readFileSync(path, "utf8");
    assert.ok(text.includes(from), from);
    texts.set(path, text.replace(from, () => to));
  }
  return runOf(engineFor(folder, texts), invoices, true);
};

const scenariosWith = async (...changes: Change[]): Promise<string[]> => (await scenarioOutcome(runWith(changes), invoices, { callImplementation: true })).lines;

const inputsWith = async (...changes: Change[]): Promise<string[]> => (await propertyLines(runWith(changes), invoices, () => () => false)).lines;

const RULES = ': keepOrFail(value as T, operation, typeof value === "object" && value !== null ? refusedBy(GROUPS.get(schema) ?? [], value) : NONE)';
const CODE = "invoice-management.implementation.ts";

test("the code of the finished app gives the answers that the commands grade", async () => {
  assert.deepEqual(await scenariosWith(), []);
  assert.deepEqual(await inputsWith(), []);
});

test("generated code that skips a rule of the input in the finished app is caught by a generated input", async () => {
  const lines = await inputsWith(["runtime.ts", RULES, ": (value as T)"]);
  assert.ok(lines.some((line) => line.endsWith(SAME)), lines.join("\n"));
  assert.ok(lines.some((line) => line.startsWith("  expected: a refusal by urn:acme:invoice-management:rule:")), lines.join("\n"));
});

test("an output that breaks a rule of its own object breaks the rule for outputs, and not the rule for the same answer", async () => {
  const wrong: Change = [CODE, 'status: "paid"', 'status: "paid", "tax-rate-percent": undefined'];
  for (const lines of [await scenariosWith(wrong), await inputsWith(wrong)]) assert.ok(lines.length > 0 && !lines.some((line) => line.endsWith(SAME)), lines.join("\n"));
});

test("generated code that skips the check of the state in the finished app is caught by a scenario", async () => {
  const wrong: Change = [CODE, 'status: "paid"', 'status: "voided"'];
  const skipped: Change = ["runtime.ts", "refuseUnlisted(value, rule, nextStateIssue(value, before, rule))", "(fullChecks ? refuseUnlisted(value, rule, nextStateIssue(value, before, rule)) : value)"];
  const checked = await scenariosWith(wrong);
  assert.ok(checked.some((line) => line.endsWith("rule:listed-transition")) && !checked.some((line) => line.endsWith(SAME)), checked.join("\n"));
  const lines = await scenariosWith(wrong, skipped);
  assert.ok(lines.includes("  expected: a refusal by urn:urn-smith:scenario-checking:rule:listed-transition"), lines.join("\n"));
});

test("code that changes its input in the finished app is caught, with the input before and after", async () => {
  const lines = await scenariosWith(["runtime.ts", RULES, ': (Object.assign(value as object, { status: "draft" }), value as T)']);
  assert.ok(lines.some((line) => line.startsWith("  changed to: ")), lines.join("\n"));
});

test("an implementation that asks if a property is there answers differently for undefined, and the problem shows the input and both answers", async () => {
  const change: Change = [CODE, 'cannotIssueInvoice: ({ status, "line-items": lines, "tax-rate-percent": rate }) => status !== "draft" || lines.length === 0 || rate === undefined', 'cannotIssueInvoice: (invoice) => invoice.status !== "draft" || invoice["line-items"].length === 0 || !("tax-rate-percent" in invoice)'];
  for (const lines of [await scenariosWith(change), await inputsWith(change)]) {
    const start = lines.findIndex((line) => line.endsWith(SAME));
    assert.equal(lines[start + 1], "  Must give the same answer in the finished app, which gives your code the input as it is, with no copy and with undefined for a missing value");
    assert.match(lines[start + 2] ?? "", /^ {2}input: \{ .+tax-rate-percent: undefined.* \}$/u);
    assert.match(lines.slice(start + 3, start + 5).join("\n"), /^ {2}gave: (?:false\n {2}expected: true|.+\n {2}at \/output: gave "done", expected "refused")$/u);
  }
});
