import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./why-ledger.implementation.ts";

/**
 * The shell command that the agent runs, or an empty text for a call with no command
 *
 * @intent Holds the text that the guard reads
 * @see urn:urn-smith-tools:why-ledger:definition:command
 */
export type Command = string & v.Brand<"urn:urn-smith-tools:why-ledger:definition:command">;

/** The shell command that the agent runs, or an empty text for a call with no command, before URN Smith checks it */
export type UncheckedCommand = string & Partial<v.Brand<"urn:urn-smith-tools:why-ledger:definition:command">>;

/**
 * The shell command that the agent runs, or an empty text for a call with no command
 *
 * @intent Holds the text that the guard reads
 * @see urn:urn-smith-tools:why-ledger:definition:command
 */
export const CommandSchema: v.GenericSchema<unknown, Command> = rt.define<Command>("urn:urn-smith-tools:why-ledger:definition:command", rt.string());

/**
 * The name of the file that holds the answers of the human
 *
 * @intent Lets the guard find each command that touches the ledger, with the name that the ledger code uses
 * @see urn:urn-smith-tools:why-ledger:definition:ledger-file
 */
export type LedgerFile = string & v.Brand<"urn:urn-smith-tools:why-ledger:definition:ledger-file">;

/** The name of the file that holds the answers of the human, before URN Smith checks it */
export type UncheckedLedgerFile = string & Partial<v.Brand<"urn:urn-smith-tools:why-ledger:definition:ledger-file">>;

/**
 * The name of the file that holds the answers of the human
 *
 * @intent Lets the guard find each command that touches the ledger, with the name that the ledger code uses
 * @see urn:urn-smith-tools:why-ledger:definition:ledger-file
 */
export const LedgerFileSchema: v.GenericSchema<unknown, LedgerFile> = rt.define<LedgerFile>("urn:urn-smith-tools:why-ledger:definition:ledger-file", rt.string(), rt.ruleCheck(core.atLeastCharactersRule, core.atLeastCharactersCheck$, { count: rt.Decimal.of("1") }));

/**
 * One command to read
 *
 * @intent Gives each operation of the guard its one input
 * @see urn:urn-smith-tools:why-ledger:definition:command-text
 */
export type CommandTextFields = {
  command: Command;
};

/**
 * One command to read
 *
 * @intent Gives each operation of the guard its one input
 * @see urn:urn-smith-tools:why-ledger:definition:command-text
 */
export type CommandText = CommandTextFields & v.Brand<"urn:urn-smith-tools:why-ledger:definition:command-text">;

/** One command to read, before URN Smith checks it */
export type UncheckedCommandText = {
  command: UncheckedCommand;
};

/**
 * One command to read
 *
 * @intent Gives each operation of the guard its one input
 * @see urn:urn-smith-tools:why-ledger:definition:command-text
 */
export const CommandTextSchema: v.GenericSchema<unknown, CommandText> = rt.define<CommandText>("urn:urn-smith-tools:why-ledger:definition:command-text", rt.object({ command: CommandSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }));

/**
 * One command to check, and the name of the ledger file
 *
 * @intent Gives tampering-reason the name to look for, so the contract holds no copy of it
 * @see urn:urn-smith-tools:why-ledger:definition:command-check
 */
export type CommandCheckFields = {
  command: Command;
  "ledger-file": LedgerFile;
};

/**
 * One command to check, and the name of the ledger file
 *
 * @intent Gives tampering-reason the name to look for, so the contract holds no copy of it
 * @see urn:urn-smith-tools:why-ledger:definition:command-check
 */
export type CommandCheck = CommandCheckFields & v.Brand<"urn:urn-smith-tools:why-ledger:definition:command-check">;

/** One command to check, and the name of the ledger file, before URN Smith checks it */
export type UncheckedCommandCheck = {
  command: UncheckedCommand;
  "ledger-file": UncheckedLedgerFile;
};

/**
 * One command to check, and the name of the ledger file
 *
 * @intent Gives tampering-reason the name to look for, so the contract holds no copy of it
 * @see urn:urn-smith-tools:why-ledger:definition:command-check
 */
export const CommandCheckSchema: v.GenericSchema<unknown, CommandCheck> = rt.define<CommandCheck>("urn:urn-smith-tools:why-ledger:definition:command-check", rt.object({ command: CommandSchema, "ledger-file": LedgerFileSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command", "ledger-file"] }));

/**
 * How the human gave an answer, by picking an option or by typing text
 *
 * @intent Separates the answers that count from the ones that do not
 * @see urn:urn-smith-tools:why-ledger:definition:answer-kind
 */
export type AnswerKind = string & v.Brand<"urn:urn-smith-tools:why-ledger:definition:answer-kind">;

/** How the human gave an answer, by picking an option or by typing text, before URN Smith checks it */
export type UncheckedAnswerKind = string & Partial<v.Brand<"urn:urn-smith-tools:why-ledger:definition:answer-kind">>;

/**
 * How the human gave an answer, by picking an option or by typing text
 *
 * @intent Separates the answers that count from the ones that do not
 * @see urn:urn-smith-tools:why-ledger:definition:answer-kind
 */
export const AnswerKindSchema: v.GenericSchema<unknown, AnswerKind> = rt.define<AnswerKind>("urn:urn-smith-tools:why-ledger:definition:answer-kind", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["option", "typed"] }));

/**
 * One answer of the human, with its kind and its text
 *
 * @intent Holds what a check compares with the text of an agent
 * @see urn:urn-smith-tools:why-ledger:definition:answer
 */
export type AnswerFields = {
  kind: AnswerKind;
  text: string;
};

/**
 * One answer of the human, with its kind and its text
 *
 * @intent Holds what a check compares with the text of an agent
 * @see urn:urn-smith-tools:why-ledger:definition:answer
 */
export type Answer = AnswerFields & v.Brand<"urn:urn-smith-tools:why-ledger:definition:answer">;

/** One answer of the human, with its kind and its text, before URN Smith checks it */
export type UncheckedAnswer = {
  kind: UncheckedAnswerKind;
  text: string;
};

/**
 * One answer of the human, with its kind and its text
 *
 * @intent Holds what a check compares with the text of an agent
 * @see urn:urn-smith-tools:why-ledger:definition:answer
 */
export const AnswerSchema: v.GenericSchema<unknown, Answer> = rt.define<Answer>("urn:urn-smith-tools:why-ledger:definition:answer", rt.object({ kind: AnswerKindSchema, text: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["kind", "text"] }));

/**
 * The answers that the ledger holds
 *
 * @intent Gives each check every answer of the human
 * @see urn:urn-smith-tools:why-ledger:definition:answers
 */
export type Answers = Answer[] & v.Brand<"urn:urn-smith-tools:why-ledger:definition:answers">;

/** The answers that the ledger holds, before URN Smith checks it */
export type UncheckedAnswers = UncheckedAnswer[] & Partial<v.Brand<"urn:urn-smith-tools:why-ledger:definition:answers">>;

/**
 * The answers that the ledger holds
 *
 * @intent Gives each check every answer of the human
 * @see urn:urn-smith-tools:why-ledger:definition:answers
 */
export const AnswersSchema: v.GenericSchema<unknown, Answers> = rt.define<Answers>("urn:urn-smith-tools:why-ledger:definition:answers", rt.list(AnswerSchema));

/**
 * A rule that stops a commit or a pull request
 *
 * @intent Names each problem that a check of the text of an agent finds
 * @see urn:urn-smith-tools:why-ledger:definition:rule
 */
export type Rule = string & v.Brand<"urn:urn-smith-tools:why-ledger:definition:rule">;

/** A rule that stops a commit or a pull request, before URN Smith checks it */
export type UncheckedRule = string & Partial<v.Brand<"urn:urn-smith-tools:why-ledger:definition:rule">>;

/**
 * A rule that stops a commit or a pull request
 *
 * @intent Names each problem that a check of the text of an agent finds
 * @see urn:urn-smith-tools:why-ledger:definition:rule
 */
export const RuleSchema: v.GenericSchema<unknown, Rule> = rt.define<Rule>("urn:urn-smith-tools:why-ledger:definition:rule", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["why-from-human", "why-title-from-human", "why-reason-from-human"] }));

/**
 * One text that the human did not pick, with the rule that it breaks and a message
 *
 * @intent Tells the agent which text to ask the human about
 * @see urn:urn-smith-tools:why-ledger:definition:problem
 */
export type ProblemFields = {
  rule: Rule;
  message: string;
};

/**
 * One text that the human did not pick, with the rule that it breaks and a message
 *
 * @intent Tells the agent which text to ask the human about
 * @see urn:urn-smith-tools:why-ledger:definition:problem
 */
export type Problem = ProblemFields & v.Brand<"urn:urn-smith-tools:why-ledger:definition:problem">;

/** One text that the human did not pick, with the rule that it breaks and a message, before URN Smith checks it */
export type UncheckedProblem = {
  rule: UncheckedRule;
  message: string;
};

/**
 * One text that the human did not pick, with the rule that it breaks and a message
 *
 * @intent Tells the agent which text to ask the human about
 * @see urn:urn-smith-tools:why-ledger:definition:problem
 */
export const ProblemSchema: v.GenericSchema<unknown, Problem> = rt.define<Problem>("urn:urn-smith-tools:why-ledger:definition:problem", rt.object({ rule: RuleSchema, message: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["rule", "message"] }));

/**
 * The problems of one text, in its order
 *
 * @intent Lists each line that the human did not pick
 * @see urn:urn-smith-tools:why-ledger:definition:problems
 */
export type Problems = Problem[] & v.Brand<"urn:urn-smith-tools:why-ledger:definition:problems">;

/** The problems of one text, in its order, before URN Smith checks it */
export type UncheckedProblems = UncheckedProblem[] & Partial<v.Brand<"urn:urn-smith-tools:why-ledger:definition:problems">>;

/**
 * The problems of one text, in its order
 *
 * @intent Lists each line that the human did not pick
 * @see urn:urn-smith-tools:why-ledger:definition:problems
 */
export const ProblemsSchema: v.GenericSchema<unknown, Problems> = rt.define<Problems>("urn:urn-smith-tools:why-ledger:definition:problems", rt.list(ProblemSchema));

/**
 * The number of a decision record that a commit follows
 *
 * @intent Lets a commit point to the reasons of a decision that the human already gave
 * @see urn:urn-smith-tools:why-ledger:definition:decision
 */
export type Decision = string & v.Brand<"urn:urn-smith-tools:why-ledger:definition:decision">;

/** The number of a decision record that a commit follows, before URN Smith checks it */
export type UncheckedDecision = string & Partial<v.Brand<"urn:urn-smith-tools:why-ledger:definition:decision">>;

/**
 * The number of a decision record that a commit follows
 *
 * @intent Lets a commit point to the reasons of a decision that the human already gave
 * @see urn:urn-smith-tools:why-ledger:definition:decision
 */
export const DecisionSchema: v.GenericSchema<unknown, Decision> = rt.define<Decision>("urn:urn-smith-tools:why-ledger:definition:decision", rt.string());

/**
 * The numbers of the decision records in the trailers of a commit
 *
 * @intent Holds each decision that a commit can point to
 * @see urn:urn-smith-tools:why-ledger:definition:decisions
 */
export type Decisions = Decision[] & v.Brand<"urn:urn-smith-tools:why-ledger:definition:decisions">;

/** The numbers of the decision records in the trailers of a commit, before URN Smith checks it */
export type UncheckedDecisions = UncheckedDecision[] & Partial<v.Brand<"urn:urn-smith-tools:why-ledger:definition:decisions">>;

/**
 * The numbers of the decision records in the trailers of a commit
 *
 * @intent Holds each decision that a commit can point to
 * @see urn:urn-smith-tools:why-ledger:definition:decisions
 */
export const DecisionsSchema: v.GenericSchema<unknown, Decisions> = rt.define<Decisions>("urn:urn-smith-tools:why-ledger:definition:decisions", rt.list(DecisionSchema));

/**
 * The first line, the body and the decisions of a commit message, and the answers of the human
 *
 * @intent Gives message-problems its input
 * @see urn:urn-smith-tools:why-ledger:definition:message-check
 */
export type MessageCheckFields = {
  header: string;
  body: string;
  decisions: Decisions;
  answers: Answers;
};

/**
 * The first line, the body and the decisions of a commit message, and the answers of the human
 *
 * @intent Gives message-problems its input
 * @see urn:urn-smith-tools:why-ledger:definition:message-check
 */
export type MessageCheck = MessageCheckFields & v.Brand<"urn:urn-smith-tools:why-ledger:definition:message-check">;

/** The first line, the body and the decisions of a commit message, and the answers of the human, before URN Smith checks it */
export type UncheckedMessageCheck = {
  header: string;
  body: string;
  decisions: UncheckedDecisions;
  answers: UncheckedAnswers;
};

/**
 * The first line, the body and the decisions of a commit message, and the answers of the human
 *
 * @intent Gives message-problems its input
 * @see urn:urn-smith-tools:why-ledger:definition:message-check
 */
export const MessageCheckSchema: v.GenericSchema<unknown, MessageCheck> = rt.define<MessageCheck>("urn:urn-smith-tools:why-ledger:definition:message-check", rt.object({ header: rt.string(), body: rt.string(), decisions: DecisionsSchema, answers: AnswersSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["header", "body", "decisions", "answers"] }));

/**
 * The title of a pull request, and the answers of the human
 *
 * @intent Gives title-problems its input
 * @see urn:urn-smith-tools:why-ledger:definition:title-check
 */
export type TitleCheckFields = {
  title: string;
  answers: Answers;
};

/**
 * The title of a pull request, and the answers of the human
 *
 * @intent Gives title-problems its input
 * @see urn:urn-smith-tools:why-ledger:definition:title-check
 */
export type TitleCheck = TitleCheckFields & v.Brand<"urn:urn-smith-tools:why-ledger:definition:title-check">;

/** The title of a pull request, and the answers of the human, before URN Smith checks it */
export type UncheckedTitleCheck = {
  title: string;
  answers: UncheckedAnswers;
};

/**
 * The title of a pull request, and the answers of the human
 *
 * @intent Gives title-problems its input
 * @see urn:urn-smith-tools:why-ledger:definition:title-check
 */
export const TitleCheckSchema: v.GenericSchema<unknown, TitleCheck> = rt.define<TitleCheck>("urn:urn-smith-tools:why-ledger:definition:title-check", rt.object({ title: rt.string(), answers: AnswersSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["title", "answers"] }));

/**
 * One new line of a decision record, and the heading of its section, or an empty text before the first section
 *
 * @intent Tells a reason from the other lines of a record
 * @see urn:urn-smith-tools:why-ledger:definition:record-line
 */
export type RecordLineFields = {
  section: string;
  text: string;
};

/**
 * One new line of a decision record, and the heading of its section, or an empty text before the first section
 *
 * @intent Tells a reason from the other lines of a record
 * @see urn:urn-smith-tools:why-ledger:definition:record-line
 */
export type RecordLine = RecordLineFields & v.Brand<"urn:urn-smith-tools:why-ledger:definition:record-line">;

/** One new line of a decision record, and the heading of its section, or an empty text before the first section, before URN Smith checks it */
export type UncheckedRecordLine = {
  section: string;
  text: string;
};

/**
 * One new line of a decision record, and the heading of its section, or an empty text before the first section
 *
 * @intent Tells a reason from the other lines of a record
 * @see urn:urn-smith-tools:why-ledger:definition:record-line
 */
export const RecordLineSchema: v.GenericSchema<unknown, RecordLine> = rt.define<RecordLine>("urn:urn-smith-tools:why-ledger:definition:record-line", rt.object({ section: rt.string(), text: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["section", "text"] }));

/**
 * The new lines of a decision record, in its order
 *
 * @intent Holds the lines that can give a new reason
 * @see urn:urn-smith-tools:why-ledger:definition:record-lines
 */
export type RecordLines = RecordLine[] & v.Brand<"urn:urn-smith-tools:why-ledger:definition:record-lines">;

/** The new lines of a decision record, in its order, before URN Smith checks it */
export type UncheckedRecordLines = UncheckedRecordLine[] & Partial<v.Brand<"urn:urn-smith-tools:why-ledger:definition:record-lines">>;

/**
 * The new lines of a decision record, in its order
 *
 * @intent Holds the lines that can give a new reason
 * @see urn:urn-smith-tools:why-ledger:definition:record-lines
 */
export const RecordLinesSchema: v.GenericSchema<unknown, RecordLines> = rt.define<RecordLines>("urn:urn-smith-tools:why-ledger:definition:record-lines", rt.list(RecordLineSchema));

/**
 * The path and the new lines of a decision record, and the answers of the human
 *
 * @intent Gives reason-problems its input
 * @see urn:urn-smith-tools:why-ledger:definition:reason-check
 */
export type ReasonCheckFields = {
  path: string;
  lines: RecordLines;
  answers: Answers;
};

/**
 * The path and the new lines of a decision record, and the answers of the human
 *
 * @intent Gives reason-problems its input
 * @see urn:urn-smith-tools:why-ledger:definition:reason-check
 */
export type ReasonCheck = ReasonCheckFields & v.Brand<"urn:urn-smith-tools:why-ledger:definition:reason-check">;

/** The path and the new lines of a decision record, and the answers of the human, before URN Smith checks it */
export type UncheckedReasonCheck = {
  path: string;
  lines: UncheckedRecordLines;
  answers: UncheckedAnswers;
};

/**
 * The path and the new lines of a decision record, and the answers of the human
 *
 * @intent Gives reason-problems its input
 * @see urn:urn-smith-tools:why-ledger:definition:reason-check
 */
export const ReasonCheckSchema: v.GenericSchema<unknown, ReasonCheck> = rt.define<ReasonCheck>("urn:urn-smith-tools:why-ledger:definition:reason-check", rt.object({ path: rt.string(), lines: RecordLinesSchema, answers: AnswersSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "lines", "answers"] }));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface WhyLedgerImplementation {
  /**
   * True when the command holds the name of the ledger file anywhere
   *
   * @intent Finds the name at once in a command of any length, because the guard reads each command before it runs
   * @see urn:urn-smith-tools:why-ledger:operation:names-ledger
   */
  namesLedger(input: CommandCheckFields): boolean;
  /**
   * The reason of the first rule that the command breaks, or an empty text. The rules ban the name of the ledger file, --no-verify, a git commit with -n, core.hooksPath, HUSKY=0 and CLAUDECODE, in this order
   *
   * @intent Blocks every known way to skip the hooks or to write the ledger by hand
   * @see urn:urn-smith-tools:why-ledger:operation:tampering-reason
   */
  tamperingReason(input: CommandCheckFields): string;
  /**
   * True when a line of the command runs git push
   *
   * @intent Finds each command that sends commits
   * @see urn:urn-smith-tools:why-ledger:operation:is-push
   */
  isPush(input: CommandTextFields): boolean;
  /**
   * True when the command runs git push and holds --delete or a -d flag
   *
   * @intent Finds the pushes that send no commits
   * @see urn:urn-smith-tools:why-ledger:operation:deletes-branch
   */
  deletesBranch(input: CommandTextFields): boolean;
  /**
   * The destination of the second argument of git push that is not a flag, without refs/heads/ and a leading +, or an empty text when there is none
   *
   * @intent Finds the branch whose commits the guard checks
   * @see urn:urn-smith-tools:why-ledger:operation:pushed-branch
   */
  pushedBranch: {
    pushed(input: CommandTextFields): string;
  };
  /**
   * True when the command holds a -f title= field or a --title flag with a value
   *
   * @intent Finds each command that opens a pull request with a title
   * @see urn:urn-smith-tools:why-ledger:operation:has-title
   */
  hasTitle(input: CommandTextFields): boolean;
  /**
   * The title of the -f title= field or the --title flag, without its quotes and with each escaped double quote unescaped
   *
   * @intent Lets the guard check the title of a pull request against the answers of the human
   * @see urn:urn-smith-tools:why-ledger:operation:title
   */
  title: {
    titled(input: CommandTextFields): string;
  };
  /**
   * A why-from-human problem for each line of the body that is not the text of an option that the human picked, or for a body with no text. A line can also be Follows decision and the number of one of the decisions, with a period. A merge commit has none. White space counts as one space, and typed text never counts
   *
   * @intent Keeps every reason of a commit in the words that the human picked
   * @see urn:urn-smith-tools:why-ledger:operation:message-problems
   */
  messageProblems(input: MessageCheckFields): UncheckedProblems;
  /**
   * A why-title-from-human problem when the title is not the text of an option that the human picked. White space counts as one space, and typed text never counts
   *
   * @intent Keeps the title of a pull request in the words that the human picked
   * @see urn:urn-smith-tools:why-ledger:operation:title-problems
   */
  titleProblems(input: TitleCheckFields): UncheckedProblems;
  /**
   * A why-reason-from-human problem for each line of the sections Options considered and Consequences that is not the text of an option that the human picked. In Options considered, the reason is the text after the name of the option. A period at the end makes no difference. White space counts as one space, and typed text never counts
   *
   * @intent Keeps the reasons of a decision record in the words that the human picked
   * @see urn:urn-smith-tools:why-ledger:operation:reason-problems
   */
  reasonProblems(input: ReasonCheckFields): UncheckedProblems;
}

const namesLedger$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command", "ledger-file"] }))];

/**
 * True when the command holds the name of the ledger file anywhere
 *
 * @intent Finds the name at once in a command of any length, because the guard reads each command before it runs
 * @see urn:urn-smith-tools:why-ledger:operation:names-ledger
 */
export function namesLedger(input: CommandCheckFields): boolean {
  input = rt.received(CommandCheckSchema, input, "urn:urn-smith-tools:why-ledger:operation:names-ledger", ...namesLedger$rules);
  return rt.returned(rt.boolean(), implementation.namesLedger(input), "urn:urn-smith-tools:why-ledger:operation:names-ledger");
}

const tamperingReason$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command", "ledger-file"] }))];

/**
 * The reason of the first rule that the command breaks, or an empty text. The rules ban the name of the ledger file, --no-verify, a git commit with -n, core.hooksPath, HUSKY=0 and CLAUDECODE, in this order
 *
 * @intent Blocks every known way to skip the hooks or to write the ledger by hand
 * @see urn:urn-smith-tools:why-ledger:operation:tampering-reason
 */
export function tamperingReason(input: CommandCheckFields): string {
  input = rt.received(CommandCheckSchema, input, "urn:urn-smith-tools:why-ledger:operation:tampering-reason", ...tamperingReason$rules);
  return rt.returned(rt.string(), implementation.tamperingReason(input), "urn:urn-smith-tools:why-ledger:operation:tampering-reason");
}

const isPush$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * True when a line of the command runs git push
 *
 * @intent Finds each command that sends commits
 * @see urn:urn-smith-tools:why-ledger:operation:is-push
 */
export function isPush(input: CommandTextFields): boolean {
  return isPush$(rt.received(CommandTextSchema, input, "urn:urn-smith-tools:why-ledger:operation:is-push", ...isPush$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith-tools:why-ledger:operation:is-push
 */
export function isPush$(input: CommandTextFields): boolean {
  return rt.returned(rt.boolean(), implementation.isPush(input), "urn:urn-smith-tools:why-ledger:operation:is-push");
}

const deletesBranch$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * True when the command runs git push and holds --delete or a -d flag
 *
 * @intent Finds the pushes that send no commits
 * @see urn:urn-smith-tools:why-ledger:operation:deletes-branch
 */
export function deletesBranch(input: CommandTextFields): boolean {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:why-ledger:operation:deletes-branch", ...deletesBranch$rules);
  return rt.returned(rt.boolean(), implementation.deletesBranch(input), "urn:urn-smith-tools:why-ledger:operation:deletes-branch");
}

/**
 * The destination of the second argument of git push that is not a flag, without refs/heads/ and a leading +, or an empty text when there is none
 *
 * @intent Finds the branch whose commits the guard checks
 * @see urn:urn-smith-tools:why-ledger:operation:pushed-branch
 */
export type PushedBranchResult = { output: "pushed"; value: string } | { output: "not-a-push" };

const pushedBranch$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * The destination of the second argument of git push that is not a flag, without refs/heads/ and a leading +, or an empty text when there is none
 *
 * @intent Finds the branch whose commits the guard checks
 * @see urn:urn-smith-tools:why-ledger:operation:pushed-branch
 */
export function pushedBranch(input: CommandTextFields): PushedBranchResult {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:why-ledger:operation:pushed-branch", ...pushedBranch$rules);
  if (isPush$(input)) return { output: "pushed", value: rt.returned(rt.string(), implementation.pushedBranch.pushed(input), "urn:urn-smith-tools:why-ledger:operation:pushed-branch") };
  return { output: "not-a-push" };
}

/**
 * The name of the output of pushed-branch whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:why-ledger:operation:pushed-branch
 */
export function pushedBranchOutputName(input: CommandTextFields): "pushed" | "not-a-push" {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:why-ledger:operation:pushed-branch", ...pushedBranch$rules);
  if (isPush$(input)) return "pushed";
  return "not-a-push";
}

const hasTitle$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * True when the command holds a -f title= field or a --title flag with a value
 *
 * @intent Finds each command that opens a pull request with a title
 * @see urn:urn-smith-tools:why-ledger:operation:has-title
 */
export function hasTitle(input: CommandTextFields): boolean {
  return hasTitle$(rt.received(CommandTextSchema, input, "urn:urn-smith-tools:why-ledger:operation:has-title", ...hasTitle$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith-tools:why-ledger:operation:has-title
 */
export function hasTitle$(input: CommandTextFields): boolean {
  return rt.returned(rt.boolean(), implementation.hasTitle(input), "urn:urn-smith-tools:why-ledger:operation:has-title");
}

/**
 * The title of the -f title= field or the --title flag, without its quotes and with each escaped double quote unescaped
 *
 * @intent Lets the guard check the title of a pull request against the answers of the human
 * @see urn:urn-smith-tools:why-ledger:operation:title
 */
export type TitleResult = { output: "titled"; value: string } | { output: "untitled" };

const title$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * The title of the -f title= field or the --title flag, without its quotes and with each escaped double quote unescaped
 *
 * @intent Lets the guard check the title of a pull request against the answers of the human
 * @see urn:urn-smith-tools:why-ledger:operation:title
 */
export function title(input: CommandTextFields): TitleResult {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:why-ledger:operation:title", ...title$rules);
  if (hasTitle$(input)) return { output: "titled", value: rt.returned(rt.string(), implementation.title.titled(input), "urn:urn-smith-tools:why-ledger:operation:title") };
  return { output: "untitled" };
}

/**
 * The name of the output of title whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:why-ledger:operation:title
 */
export function titleOutputName(input: CommandTextFields): "titled" | "untitled" {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:why-ledger:operation:title", ...title$rules);
  if (hasTitle$(input)) return "titled";
  return "untitled";
}

const messageProblems$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["header", "body", "decisions", "answers"] }))];

/**
 * A why-from-human problem for each line of the body that is not the text of an option that the human picked, or for a body with no text. A line can also be Follows decision and the number of one of the decisions, with a period. A merge commit has none. White space counts as one space, and typed text never counts
 *
 * @intent Keeps every reason of a commit in the words that the human picked
 * @see urn:urn-smith-tools:why-ledger:operation:message-problems
 */
export function messageProblems(input: MessageCheckFields): Problems {
  input = rt.received(MessageCheckSchema, input, "urn:urn-smith-tools:why-ledger:operation:message-problems", ...messageProblems$rules);
  return rt.returned(ProblemsSchema, implementation.messageProblems(input), "urn:urn-smith-tools:why-ledger:operation:message-problems");
}

const titleProblems$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["title", "answers"] }))];

/**
 * A why-title-from-human problem when the title is not the text of an option that the human picked. White space counts as one space, and typed text never counts
 *
 * @intent Keeps the title of a pull request in the words that the human picked
 * @see urn:urn-smith-tools:why-ledger:operation:title-problems
 */
export function titleProblems(input: TitleCheckFields): Problems {
  input = rt.received(TitleCheckSchema, input, "urn:urn-smith-tools:why-ledger:operation:title-problems", ...titleProblems$rules);
  return rt.returned(ProblemsSchema, implementation.titleProblems(input), "urn:urn-smith-tools:why-ledger:operation:title-problems");
}

const reasonProblems$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "lines", "answers"] }))];

/**
 * A why-reason-from-human problem for each line of the sections Options considered and Consequences that is not the text of an option that the human picked. In Options considered, the reason is the text after the name of the option. A period at the end makes no difference. White space counts as one space, and typed text never counts
 *
 * @intent Keeps the reasons of a decision record in the words that the human picked
 * @see urn:urn-smith-tools:why-ledger:operation:reason-problems
 */
export function reasonProblems(input: ReasonCheckFields): Problems {
  input = rt.received(ReasonCheckSchema, input, "urn:urn-smith-tools:why-ledger:operation:reason-problems", ...reasonProblems$rules);
  return rt.returned(ProblemsSchema, implementation.reasonProblems(input), "urn:urn-smith-tools:why-ledger:operation:reason-problems");
}
