import assert from "node:assert/strict";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { CASE_FOLDS } from "../contracts/case-folding.generated.ts";
import { implementation } from "../contracts/core.implementation.ts";
import type * as Runtime from "../contracts/runtime.ts";
import { Decimal, Failure } from "../contracts/runtime.ts";
import { TZ_VERSION } from "../contracts/tz-version.ts";
import { built, contractsIn, removeBuilt, ROOT } from "../shell/agreement.ts";
import { dateStart, disagreements, TZ } from "../shell/time-zones.ts";
import { CHECKED, type Checked, type CoreUnderTest } from "./second-opinion.ts";

const COUNTS: Record<Checked, number> = { matchesPatternCheck: 4000, standardFormatCheck: 10000, timestampOf: 5000, durationOf: 5000, date: 600, daysBetween: 5000, addDays: 5000, addMonths: 5000, parts: 3000, fromParts: 600, resolveTime: 600, offsetAt: 3000, formatTime: 3000 };

after(removeBuilt);

const shipped: CoreUnderTest = { implementation, decimal: (text) => Decimal.of(text), isFailure: (error) => error instanceof Failure };

for (const name of CHECKED) {
  test(`${name} of the core gives the answers of its second version`, () => {
    assert.deepEqual(disagreements(name, shipped, COUNTS[name]), []);
  });
}

test("the second version of the zone operations reads the tz database version that the core pins", () => {
  assert.equal(TZ.version, TZ_VERSION);
  assert.ok(TZ.names().length > 500);
});

test("date gives the first midnight of a day whose midnight happens twice", () => {
  const given = { text: "2005-10-30", zone: "America/St_Johns" };
  assert.equal(dateStart(given.text, given.zone), "1130639400");
  assert.equal(implementation.date(given as never).seconds.toString(), "1130639400");
});

const foldProblems = (fold: (text: string) => string): string[] => {
  const problems: string[] = [];
  for (let point = 0; point <= 0x10ffff; point += 1) {
    if (point >= 0xd800 && point <= 0xdfff) continue;
    const character = String.fromCodePoint(point);
    const folded = fold(character);
    const others = [folded, character.toLowerCase(), character.toUpperCase()].filter((other) => other !== character && [...other].length === 1);
    if (others.length === 0) continue;
    const sameLetter = new RegExp(`^\\u{${point.toString(16)}}$`, "iu");
    for (const other of others) if (sameLetter.test(other) !== (fold(other) === folded)) problems.push(`${character} and ${other}`);
  }
  return problems;
};

const fold = (text: string): string => implementation.caseFold({ text });

test("case-fold joins the same letters as the Unicode case folding of the JavaScript engine, for every code point", () => {
  assert.equal(process.versions.unicode, "17.0");
  assert.deepEqual(foldProblems(fold), []);
});

test("case-fold gives each letter of the published table its one folded letter, and folds that letter to itself", () => {
  const pairs = CASE_FOLDS.trim()
    .split("\n")
    .map((line) => line.split(" ").map((point) => String.fromCodePoint(Number.parseInt(point, 16))));
  assert.equal(pairs.length, 1512);
  for (const [from = "", to = ""] of pairs) assert.deepEqual([fold(from), fold(to)], [to, to]);
});

const MILLION = "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0";

test("sha256 gives the published NIST digest of a million letters a", () => {
  assert.equal(implementation.sha256({ text: "a".repeat(1_000_000) }), MILLION);
});

const BREAKS: [string, string, string, string?][] = [
  ["matchesPatternCheck", 'point !== 10 && point !== 13', 'point !== 10', "i-regexp.ts"],
  ["standardFormatCheck", "(0[1-9]|1[0-2])", "(0[1-9]|1[0-3])"],
  ["timestampOf", 'found[6] === "60"', 'found[6] === "61"'],
  ["durationOf", 'us: "0.000001"', 'us: "0.00001"'],
  ["date", "local - Math.max(...offsets)", "local - Math.min(...offsets)"],
  ["daysBetween", 'dayOf("days-between", input.end) - dayOf("days-between", input.start)', 'Math.abs(dayOf("days-between", input.end) - dayOf("days-between", input.start))'],
  ["addDays", 'input.days.scaleOf() > 0', 'input.days.scaleOf() > 1'],
  ["addMonths", 'missing === "last-day" ? next - 1 : next', 'missing === "last-day" ? next : next - 1'],
  ["parts", "((date.getUTCDay() + 6) % 7) + 1", "date.getUTCDay() + 1"],
  ["fromParts", "instants.length !== 1", "instants.length < 1"],
  ["resolveTime", "Math.max(...found)", "Math.min(...found)"],
  ["offsetAt", "offsetAt(split(input.at.seconds)[0])", "offsetAt(split(input.at.seconds)[0] + 1)"],
  ["formatTime", "time.offset === 0 ?", "time.offset === 1 ?"],
  ["caseFold", "?? character", "?? character.toLowerCase()"],
  ["sha256", "turned(early, 7, 18)", "turned(early, 7, 19)"],
];

const folder = built(contractsIn(join(ROOT, "examples")));
copyFileSync(fileURLToPath(new URL("../contracts/time-zone-data.generated.ts", import.meta.url)), join(folder, "time-zone-data.generated.ts"));

const broken = async (name: string, from: string, to: string, file = "core.implementation.ts"): Promise<CoreUnderTest> => {
  const text = readFileSync(join(folder, file), "utf8");
  assert.equal(text.split(from).length, 2, `${from} is not once in ${file}`);
  const path = join(folder, `core-${name}.implementation.ts`);
  const changed = file === "core.implementation.ts" ? path : join(folder, `changed-${file}`);
  if (changed !== path) writeFileSync(path, readFileSync(join(folder, "core.implementation.ts"), "utf8").replace(`"./${file}"`, `"./changed-${file}"`));
  writeFileSync(changed, text.replace(from, () => to));
  const module = (await import(pathToFileURL(path).href)) as { implementation: typeof implementation };
  const runtime = (await import(pathToFileURL(join(folder, "runtime.ts")).href)) as typeof Runtime;
  return { implementation: module.implementation, decimal: (given) => runtime.Decimal.of(given), isFailure: (error) => error instanceof runtime.Failure };
};

for (const [name, from, to, file] of BREAKS) {
  test(`a wrong answer of ${name} in the core is found`, async () => {
    const loaded = await broken(name, from, to, file);
    if (name === "caseFold") assert.notDeepEqual(foldProblems((text) => loaded.implementation.caseFold({ text })), []);
    else if (name === "sha256") assert.notEqual(loaded.implementation.sha256({ text: "a".repeat(1_000_000) }), MILLION);
    else assert.notDeepEqual(disagreements(name as Checked, loaded, COUNTS[name as Checked]), []);
  });
}

test("the reference evaluator runs none of the code that it checks", () => {
  const text = readFileSync(fileURLToPath(new URL("reference-evaluator.ts", import.meta.url)), "utf8");
  assert.doesNotMatch(text, /core\.implementation|i-regexp/);
  assert.doesNotMatch(readFileSync(fileURLToPath(new URL("second-pattern.ts", import.meta.url)), "utf8"), /import/);
});
