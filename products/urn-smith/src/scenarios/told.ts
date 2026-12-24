import type { DomainModel, OperationModel, TypeModel } from "../model/model.ts";
import { closest } from "../contract/closest.ts";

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

const docString = (text: string[]): string[] => [DOC, ...text.map((line) => `  ${line}`), DOC];

const scenario = (title: string, when: string, input: string[], then: string, expected?: string[]): string =>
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

const nameOf = (urn: string): string => urn.slice(urn.lastIndexOf(":") + 1);

export const nearestOf = (given: string, names: string[]): string | undefined => {
  const near = names.find((name) => nameOf(name) === nameOf(given)) ?? closest(nameOf(given), names.map(nameOf));
  return names.find((name) => name === near || nameOf(name) === near);
};

export const choiceTold = (given: string, names: string[]): Told => {
  const near = nearestOf(given, names);
  return near === undefined ? { found: given, allowed: names.join(", "), fix: "Write one of the allowed names" } : { found: given, fix: `Write ${near} in place of ${given}` };
};

const words = (line: string): string => line.replace(/"[^"]*"?/gu, "").toLowerCase();

export const stepTold = (line: string): Told => {
  const wanted = closest(words(line), STEP_FORMS.map(words));
  const form = STEP_FORMS.find((step) => words(step) === wanted);
  const [first] = line.split(" ");
  const alike = STEP_FORMS.filter((step) => step.startsWith(`${first!} `));
  return { message: "Must be one of the eight steps", found: line, allowed: (alike.length > 0 ? alike : STEP_FORMS).join(" | "), fix: form === undefined ? "Write the line as one of the allowed steps" : `Write the line in the form ${form}` };
};

export const partTold = (section: string, given: string, urns: string[]): Told => ({ message: `Must name ${section === "operations" ? "an operation" : `a ${section.slice(0, -1)}`} that exists`, ...choiceTold(given, urns) });

const typeText = (type: TypeModel): string => ("ref" in type ? nameOf(type.ref) : "kind" in type ? String(type.kind) : "value");

export const inputLines = (model: DomainModel, type: TypeModel): string[] => {
  const properties = "ref" in type ? model.definitions[nameOf(type.ref)]?.properties : undefined;
  return properties === undefined ? [`<${typeText(type)}>`] : Object.entries(properties).map(([name, property]) => `${name}: <${typeText(property.type)}>`);
};

export const runScenario = (model: DomainModel, title: string, operation: OperationModel, output: string, expected: string | undefined): string =>
  scenario(title, `When I run "${operation.urn}" with:`, inputLines(model, operation.input), `Then the output is "${output}"${expected === undefined ? "" : ":"}`, expected === undefined ? undefined : [expected]);

export type ExampleOf = (operation: string, output?: string) => string;

export const exampleOf = (model: DomainModel): ExampleOf => (given, named) => {
  const operations = Object.values(model.operations);
  const operation = operations.find(({ urn }) => urn === given || nameOf(urn) === given) ?? operations[0];
  if (operation === undefined) return SCENARIO_EXAMPLE;
  const output = operation.outputs.find(({ name }) => name === named) ?? operation.outputs[0]!;
  return runScenario(model, "<what this scenario shows>", operation, output.name, output.value === undefined ? undefined : EXPECTED);
};

export const refusedScenario = (title: string, definition: string, rule: string): string => scenario(title, `When I check a "${definition}" with:`, ["<a value that the rule refuses>"], `Then the value is refused by "${rule}"`);

const IMPURE: [RegExp, Told][] = [
  [/^(?:import|export)\b/u, { message: "Must import only the generated files, the runtime and files beside the implementation", fix: "Remove the import, and write the code that it gives in the implementation" }],
  [/^(?:Date|performance|new Date)\b/u, { message: "Must not read the clock, because the same input must always give the same output", fix: "Add the time to the input of the operation in the contract, and read it from the input" }],
  [/^(?:Math\.random|crypto)\b/u, { message: "Must not make a random value, because the same input must always give the same output", fix: "Add the random value to the input of the operation in the contract, and read it from the input" }],
  [/^Math\./u, { message: "Must not use a member of Math that is not exact", fix: "Use the methods of Decimal, such as add, multiply and divide" }],
  [/\.at\(/u, { message: "Must not read an item with at and an index that is not a number", fix: "Read the item with list[index]" }],
  [/^(?:let|var)\b/u, { message: "Must keep no value between calls", fix: "Move the declaration into the function, or declare it with const" }],
  [/\[[^\]]+\]$/u, { message: "Must not read a computed text key", fix: "Read a key with valueOf(record, key) from the runtime, and an item with list[index]" }],
];

export const impureTold = (found: string): Told => IMPURE.find(([form]) => form.test(found))?.[1] ?? {};

export const WAIVER_EXAMPLE = lines("- function: half", '  from: "0"', '  to: "1"', "  occurrence: 1", "  reason: The input is an even number, so its half is always whole.");
