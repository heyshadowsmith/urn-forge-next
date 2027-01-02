import assert from "node:assert/strict";
import { test } from "node:test";
import { type JobCommand, nextCommandOf, type ProjectFact } from "./next-command.ts";

const ANSWERS: [ProjectFact, JobCommand][] = [
  ["contract-broken", "check-contract"],
  ["generated-files-old", "generate-code"],
  ["implementation-missing", "generate-implementation-stub"],
  ["scenarios-missing", "generate-scenario-stubs"],
  ["waivers-wrong", "check-waivers"],
  ["scenarios-invalid", "check-scenarios"],
  ["scenario-fails", "test-scenarios"],
  ["part-not-covered", "check-coverage"],
];

const ORDERS: Record<JobCommand, JobCommand[]> = {
  "generate-contract-stub": [],
  "check-contract": [],
  "generate-code": ["check-contract"],
  "generate-implementation-stub": ["check-contract"],
  "generate-scenario-stubs": ["check-contract", "generate-code", "generate-implementation-stub"],
  "check-changes": ["check-contract"],
  "check-scenarios": ["check-contract", "generate-scenario-stubs", "generate-code"],
  "check-coverage": ["check-contract", "generate-scenario-stubs", "check-scenarios"],
  "check-types": ["check-contract", "generate-code", "generate-implementation-stub"],
  "check-purity": ["check-contract", "generate-code", "generate-implementation-stub"],
  "check-waivers": ["check-contract"],
  "test-scenarios": ["check-contract", "generate-code", "generate-implementation-stub", "generate-scenario-stubs", "check-scenarios"],
  "test-inputs": ["check-contract", "generate-code", "generate-implementation-stub"],
  "challenge-scenarios": ["check-contract", "generate-code", "generate-implementation-stub", "generate-scenario-stubs", "check-waivers", "check-scenarios", "test-scenarios", "check-coverage"],
};

const COMMANDS = ANSWERS.map(([, answer]) => answer).concat("generate-contract-stub", "check-changes", "check-types", "check-purity", "test-inputs", "challenge-scenarios");

const orderOf = (command: JobCommand): JobCommand[] => {
  const wrong = { "contract-broken": true, "generated-files-old": true, "implementation-missing": true, "scenarios-missing": true, "waivers-wrong": true, "scenarios-invalid": true, "scenario-fails": true, "part-not-covered": true };
  const found: JobCommand[] = [];
  for (let next = nextCommandOf({ ...wrong, command }); next !== undefined; next = nextCommandOf({ ...wrong, command })) {
    const [fact] = ANSWERS.find(([, answer]) => answer === next)!;
    wrong[fact] = false;
    found.push(next);
  }
  return found;
};

test("each command names what must come first, one at a time and in the same order", () => {
  assert.deepEqual(Object.fromEntries(COMMANDS.map((command) => [command, orderOf(command)])), ORDERS);
});
