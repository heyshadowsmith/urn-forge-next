import { closest } from "../contract/closest.ts";
import { type DomainFacts, nameOf, type OperationFact, type StateFact } from "./facts.ts";

export interface Told {
  message?: string;
  found?: string;
  allowed?: string;
  fix?: string;
  example?: string;
}

const lines = (...text: string[]): string => text.join("\n");

export const EXPECTED = "<the value that the contract says>";

const DOC = '  """';

const docString = (text: readonly string[]): string[] => [DOC, ...text.map((line) => `  ${line}`), DOC];

const scenario = (title: string, when: string, input: readonly string[], then: string, expected?: string[]): string =>
  lines(`Scenario: ${title}`, `  ${when}`, ...docString(input).map((line) => `  ${line}`), `  ${then}`, ...(expected === undefined ? [] : docString(expected).map((line) => `  ${line}`)));

export const SCENARIO_EXAMPLE = scenario("Two times 2 is 4", 'When I run "urn:acme:grading:operation:double" with:', ["n: 2"], 'Then the output is "result":', ["4"]);

const STEP_FORMS = [
  'When I run "<operation URN>" with:',
  'When I check a "<definition URN>" with:',
  'Then the output is "<output>":',
  'Then the output is "<output>"',
  'Then the input is refused by "<rule URN>"',
  'Then the value is refused by "<rule URN>"',
  "Then the run fails",
  'Then the run fails with the reason "<reason>"',
];

export const nearestOf = (given: string, names: readonly string[]): string | undefined => {
  const near = names.find((name) => nameOf(name) === nameOf(given)) ?? closest(nameOf(given), names.map(nameOf));
  return names.find((name) => name === near || nameOf(name) === near);
};

export const choiceTold = (given: string, names: readonly string[]): Told & { fix: string } => {
  const near = nearestOf(given, names);
  return near === undefined ? { found: given, allowed: names.join(", "), fix: "Write one of the allowed names" } : { found: given, fix: `Write ${near} in place of ${given}` };
};

const COUNTS: Record<number, string> = { 2: "two", 6: "six" };

const words = (line: string): string => line.replace(/"[^"]*"?/gu, "").toLowerCase();

export const stepTold = (line: string): Told => {
  const wanted = closest(words(line), STEP_FORMS.map(words));
  const form = STEP_FORMS.find((step) => words(step) === wanted);
  const [first] = line.split(" ");
  const alike = STEP_FORMS.filter((step) => step.startsWith(`${first!} `));
  return { message: `Must be one of the ${alike.length === 0 ? "eight" : `${COUNTS[alike.length]!} ${first!}`} steps`, found: line, allowed: (alike.length === 0 ? STEP_FORMS : alike).join(" | "), fix: form === undefined ? "Write the line as one of the allowed steps" : `Write the line in the form ${form}` };
};

const CORE = "urn:urn-smith:core:";

export const partTold = (section: string, given: string, urns: readonly string[]): Told => {
  const part = section.slice(0, -1);
  const own = urns.filter((urn) => !urn.startsWith(CORE));
  const told = choiceTold(given, given.startsWith(CORE) || own.length === 0 ? urns : own);
  return { message: `Must name ${section === "operations" ? "an operation" : `a ${part}`} that exists`, ...told, fix: `${told.fix}, or delete this scenario when the contract no longer has the ${part}` };
};

export const runScenario = (title: string, operation: OperationFact, output: string, expected: string | undefined): string =>
  scenario(title, `When I run "${operation.urn}" with:`, operation.input, `Then the output is "${output}"${expected === undefined ? "" : ":"}`, expected === undefined ? undefined : [expected]);

export const exampleOf = ({ operations }: DomainFacts, given: string | undefined, named?: string): string => {
  const operation = operations.find(({ urn }) => urn === given || nameOf(urn) === given) ?? operations[0];
  if (operation === undefined) return SCENARIO_EXAMPLE;
  const output = operation.outputs.find(({ name }) => name === named) ?? operation.outputs[0]!;
  return runScenario("<what this scenario shows>", operation, output.name, output.valued ? EXPECTED : undefined);
};

export const transitionScenario = (operation: OperationFact, { output, property, holder }: StateFact, state: string): string => {
  const line = `${holder ?? property}: `;
  const input = operation.input.map((each) => (each.startsWith(line) ? `${line}${holder === undefined ? state : `<a value with ${property} ${state}>`}` : each));
  return runScenario(`${nameOf(operation.urn)} gives ${output} from ${state}`, { ...operation, input }, output, EXPECTED);
};

export const refusedScenario = (title: string, definition: string, rule: string): string => scenario(title, `When I check a "${definition}" with:`, ["<a value that the rule refuses>"], `Then the value is refused by "${rule}"`);
