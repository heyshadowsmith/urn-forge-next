import assert from "node:assert/strict";
import { test } from "node:test";
import { commandOf, exitCodeOf, helpAsked, topicsOf, wrongUsageOf } from "./command.ts";
import { helpText } from "./help.ts";

const NAMES = ["generate contract-stub", "check contract", "generate code", "generate implementation-stub", "generate scenario-stubs", "check changes", "check scenarios", "check coverage", "check types", "check purity", "check waivers", "test scenarios", "test inputs", "challenge scenarios", "verify"];
const TAKES: Record<string, string[]> = {
  "check contract": ["--strict"],
  "generate contract-stub": ["--out"],
  "generate code": ["--out"],
  "generate implementation-stub": ["--out"],
  "generate scenario-stubs": ["--out"],
  "test inputs": ["--strict"],
  "check changes": ["--base"],
  "challenge scenarios": ["--base"],
  verify: ["--strict", "--base"],
};

const targetOf = (name: string): string => (name === "generate contract-stub" ? "urn:acme:shop" : "shop");

const wordsOf = (option: string): string[] => (option === "--strict" ? [option] : [option, "x"]);

test("each command reads each option that it takes, and refuses each other one", () => {
  for (const name of NAMES) {
    const takes = TAKES[name] ?? [];
    const needed = takes.includes("--out") ? ["--out", "x"] : [];
    const command = commandOf([...name.split(" "), ...needed, targetOf(name)]);
    assert.equal(command?.kind, name.replace(" ", "-"));
    for (const option of ["--strict", "--base", "--out", "--verbose"]) {
      const read = commandOf([...name.split(" "), ...wordsOf(option), targetOf(name)]);
      assert.equal(read !== undefined, takes.includes(option), `${name} ${option}`);
    }
  }
});

test("an option in a wrong place, a missing part and an old command are not commands", () => {
  const tails = [[], ["shop", "--strict"], ["shop", "--base", "main"], ["shop", "--out", "x"], ["--base", "main", "--strict", "shop"], ["--out", "x", "--strict", "shop"], ["--base"], ["--base", "main"], ["--out"], ["--out", "x"], ["--out", "--base", "shop"]];
  for (const name of NAMES) for (const tail of tails) assert.equal(commandOf([...name.split(" "), ...tail]), undefined, `${name} ${tail.join(" ")}`);
  for (const old of [[], ["check", "shop"], ["check", "--strict", "shop"], ["test", "shop"], ["build", "--out", "x", "shop"], ["challenge", "shop"], ["generate", "--out", "x", "shop"], ["scenarios", "check", "shop"]]) assert.equal(commandOf(old), undefined, old.join(" "));
  assert.deepEqual(commandOf(["check", "types", "./--name"]), { kind: "check-types", paths: ["./--name"] });
});

test("the help tells about all commands, the commands of a group, or one command", () => {
  assert.deepEqual(topicsOf(["--help"]), NAMES);
  for (const group of ["check", "generate", "test", "challenge"]) assert.deepEqual(topicsOf([group, "--help"]), NAMES.filter((name) => name.startsWith(group)), group);
  for (const name of NAMES) assert.deepEqual(topicsOf([...name.split(" "), "--help"]), [name]);
  assert.ok(helpText(["verify"]).includes("Usage:   urn-smith verify [--strict] [--base <ref>] <file or folder>..."));
});

test("the fix for options in the wrong order is a command, and each other wrong command line gets facts", () => {
  const wrong = [["check", "contract", "shop", "--strict"], ["verify", "shop", "--base", "main", "--strict"], ["generate", "code", "shop", "--out", "x"], ["check", "types", "shop", "--help"], ["generate", "contract-stub", "urn:acme:shop", "--out", "x"]];
  for (const words of wrong) {
    const fix = /fix: Write urn-smith (.*)/u.exec(wrongUsageOf(words))![1]!.split(" ");
    assert.ok(commandOf(fix) !== undefined || helpAsked(fix), words.join(" "));
  }
  assert.doesNotMatch(wrongUsageOf(["generate", "code", "shop"]), /fix:/u);
  assert.match(wrongUsageOf([]), /help: urn-smith --help/u);
  assert.match(wrongUsageOf(["chek", "contract", "shop"]), /nearest: check/u);
  assert.match(wrongUsageOf(["check", "types", "--strict", "shop"]), /found: --strict/u);
});

test("generate contract-stub takes one folder and one contract URN", () => {
  assert.deepEqual(commandOf(["generate", "contract-stub", "--out", "shop", "urn:acme:billing"]), { kind: "generate-contract-stub", out: "shop", namespace: "acme", domain: "billing" });
  for (const target of [["billing"], ["acme:billing"], ["urn:acme"], ["urn:acme:billing:definition"], ["urn:acme:billing", "urn:acme:shop"], ["shop/billing.contract.yaml"], ["urn:acme:shop/billing"], ["urn:my org:billing"], ["urn::billing"]]) assert.equal(commandOf(["generate", "contract-stub", "--out", "shop", ...target]), undefined, target.join(" "));
});

test("--help asks for help as the first word, after the first word of a command, and after a command", () => {
  for (const given of [["--help"], ["check", "--help"], ["generate", "--help", "a"], ...NAMES.map((name) => [...name.split(" "), "--help"])]) assert.equal(helpAsked(given), true, given.join(" "));
  for (const given of [[], ["check"], ["run", "--help"], ["build", "--help"], ["check", "shop", "--help"], ["check", "types", "a", "--help"]]) assert.equal(helpAsked(given), false, given.join(" "));
});

test("an exit code is 2 for a command that is not understood, 1 for an error or a warning of a strict run, and 0 otherwise", () => {
  const codes = [true, false].flatMap((strict) => [true, false].flatMap((errors) => [true, false].map((warnings) => exitCodeOf({ understood: true, strict, errors, warnings }))));
  assert.deepEqual(codes, [1, 1, 1, 0, 1, 1, 0, 0]);
  assert.equal(exitCodeOf({ understood: false, strict: false, errors: false, warnings: false }), 2);
});
