import type { Command } from "./command.ts";
import type { UncheckedProjectFacts } from "./contracts/command-line.generated.ts";

export type JobCommand = Exclude<Command["kind"], "verify">;
export type ProjectFact = Exclude<keyof UncheckedProjectFacts, "command">;
type Facts = Partial<UncheckedProjectFacts>;

interface Answer {
  isTrue: (facts: Facts) => boolean | undefined;
  first: JobCommand;
  before: readonly JobCommand[];
}

const RUNS_CODE: readonly JobCommand[] = ["test-scenarios", "test-inputs", "challenge-scenarios"];
const READS_CODE: readonly JobCommand[] = ["generate-scenario-stubs", "check-types", "check-purity", ...RUNS_CODE];
const AFTER_CONTRACT: readonly JobCommand[] = ["generate-code", "generate-implementation-stub", "check-changes", "check-scenarios", "check-coverage", "check-waivers", ...READS_CODE];

const ANSWERS: readonly Answer[] = [
  { isTrue: (facts) => facts["contract-broken"], first: "check-contract", before: AFTER_CONTRACT },
  { isTrue: (facts) => facts["generated-files-old"], first: "generate-code", before: READS_CODE },
  { isTrue: (facts) => facts["implementation-missing"], first: "generate-implementation-stub", before: READS_CODE },
  { isTrue: (facts) => facts["scenarios-missing"], first: "generate-scenario-stubs", before: ["check-scenarios", "check-coverage", "test-scenarios", "challenge-scenarios"] },
  { isTrue: (facts) => facts["generated-files-old"], first: "generate-code", before: ["check-scenarios"] },
  { isTrue: (facts) => facts["waivers-wrong"], first: "check-waivers", before: ["challenge-scenarios"] },
  { isTrue: (facts) => facts["scenarios-invalid"], first: "check-scenarios", before: ["check-coverage", "test-scenarios", "challenge-scenarios"] },
  { isTrue: (facts) => facts["scenario-fails"], first: "test-scenarios", before: ["challenge-scenarios"] },
  { isTrue: (facts) => facts["part-not-covered"], first: "check-coverage", before: ["challenge-scenarios"] },
];

export const nextCommandOf = (facts: Facts): JobCommand | undefined => ANSWERS.find(({ isTrue, before }) => before.some((command) => command === facts.command) && isTrue(facts))?.first;
