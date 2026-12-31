import { commandOf, exitCodeOf, helpAsked, topicsOf, versionAsked, wrongUsageOf } from "../command.ts";
import { problemLines } from "../contract/problem-lines.ts";
import { nextCommandOf } from "../next-command.ts";
import { type CommandLineImplementation, CommandNameSchema, CommandSchema, PrintedLinesSchema } from "./command-line.generated.ts";
import { Decimal, parseOrFail } from "./runtime.ts";

const OPERATION = "urn:urn-smith:command-line:operation:";

export const implementation: CommandLineImplementation = {
  asksForHelp: ({ words }) => helpAsked(words),
  asksForVersion: ({ words }) => versionAsked(words),
  isCommand: ({ words }) => commandOf(words) !== undefined,
  readCommand: {
    help: ({ words }) => topicsOf(words),
    command: ({ words }) => parseOrFail(CommandSchema, commandOf(words), `${OPERATION}read-command`),
    wrongUsage: ({ words }) => wrongUsageOf(words),
  },
  exitCode: (found) => Decimal.of(`${exitCodeOf(found)}`),
  problemLines: ({ place, ...shown }) => parseOrFail(PrintedLinesSchema, problemLines(place, shown), `${OPERATION}problem-lines`),
  needsEarlierCommand: (facts) => nextCommandOf(facts) !== undefined,
  nextCommand: {
    runFirst: (facts) => parseOrFail(CommandNameSchema, nextCommandOf(facts), `${OPERATION}next-command`),
  },
};
