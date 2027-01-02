import { USAGES } from "./command.ts";
import { headOf, keys, textsOf, usesIn } from "./contract/types.ts";
import { CORE_CONTRACT } from "./contracts/core-contract.generated.ts";
import { valueOf } from "./contracts/runtime.ts";
import { CHOICES, nameOf } from "./model/parts.ts";
import { APP_NOTES, CODE_NOTES, PURE_NOTES, TYPE_NOTES } from "./emit/typescript/help.ts";

const partIn = (section: "rules" | "operations" | "definitions", urn: unknown): unknown => valueOf(valueOf(CORE_CONTRACT, section), nameOf(String(urn)));

const argumentsOf = (rule: unknown): string[] => {
  const input = partIn("definitions", headOf(valueOf(partIn("operations", valueOf(rule, "check")), "input")));
  return keys(valueOf(input, "properties")).filter((name) => name !== "value");
};

export const rulesFor = (kind: string): string[] =>
  keys(valueOf(CORE_CONTRACT, "rules")).flatMap((name) => {
    const rule = partIn("rules", name);
    if (!textsOf(valueOf(rule, "applies-to")).includes(kind)) return [];
    const given = argumentsOf(rule);
    return [given.length === 0 ? name : `${name} (${given.join(", ")})`];
  });

const choicesOf = (definition: string): string[] => usesIn(partIn("definitions", definition)).flatMap(({ urn, given }) => (urn === CHOICES ? textsOf(valueOf(given, "choices")) : []));

const KINDS = ["decimal", "string", "array", "map", "object"];
const RULE_LINES = KINDS.map((kind) => `  ${`${kind}:`.padEnd(9)}${rulesFor(kind).join(", ")}`).join("\n");
const CORE_VERSION = String(valueOf(valueOf(CORE_CONTRACT, "contract"), "version"));

const CONTRACT = `- It is YAML with one entry on each line, so no [a, b] and no {a: b}. An empty list or map is the word none.
- Name each part by its full URN, also in its own contract: urn:acme:billing:definition:order, urn:acme:billing:rule:paid-has-receipt, urn:acme:billing:operation:pay-order.
- Write a number in its shortest form: 0.5 and 500, not 0.50 and 500.00. The version has three numbers: 1.0.0.
- Give each object the rule required-properties, with properties: none when all are optional. A property that it does not name is optional. Put properties that come together in one optional object.
- A whole number is a decimal with the rule at-most-fraction-digits and digits: 0.
- A date is a string with the rule standard-format and format: date. The other formats are ${choicesOf("format-name").filter((name) => name !== "date").join(", ")}. A date can be in any year from 0001 to 9999. When the code adds days or months to a date, also give it matches-pattern with the years that make sense, such as pattern: "20[0-9]{2}-[0-9]{2}-[0-9]{2}". The new date can fall after those years, so give it a definition of its own with more years, and let the first definition narrow that one. When the new date can come in again, as when a loan is extended two times, a refusal must keep it close to another date, such as at most 60 days after the day of the loan. Without such a refusal, no pattern is wide enough, so add a rule on the input that does the same.
- One of a few words is a string with the rule one-of-choices.
- A code such as AB-1234 is a string with the rule matches-pattern and pattern: "[A-Z]{2}-[0-9]{4}". A pattern matches the whole text, and has no ^, $, \\d or \\w.
- A definition can narrow another one: its type is the URN of the wider one, and it adds rules. Its values then fit where the wider one is asked for. Two definitions that are both just a decimal do not fit each other.
- A rule on one property needs a definition of its own for that property, with the rule there.
- A refusal that changes nothing is an output with value: none. One that changes the state, such as to refused, is an output with a value. The when of each is the URN of an operation that gets the same input, and gives true for that case, so operations with different inputs need one each. The first output whose when is true is the answer, so the order counts. The last output has when: otherwise, and an only output has when: always.
- A rule of your own has a check: an operation with one boolean output, true when the rule holds. For a rule on a definition, its input is an object with value. For a rule on an output, its input is an object with input and output.
- States, such as open and paid, go in lifecycles, as in the stub. A lifecycle lists the correct changes, and does not refuse a wrong one for you. So give each operation that changes the state a refusal for the wrong states, as pay-order has in the stub. One refusal can be for all of them.
- An operation changes a state when it gets the whole value, such as the order, and gives it back. The order can be its input, or one required property of its input, next to others such as the days. What it works out, such as a fee, is then a property of the order that it gives back. An operation that makes a new value is not in the lifecycle, and the state that it starts in is not always checked, so write a scenario for it.
- What stands only in a description is not checked. Say it with a rule, or with a scenario when it is a calculation.`;

const SCENARIOS = `  Feature: place-order

    Scenario: Three pens at 2.50 cost 7.50
      When I run "urn:acme:billing:operation:place-order" with:
        """
        lines:
          - count: 3
            unit-price: 2.50
        """
      Then the output is "placed":
        """
        status: open
        total: 7.50
        """

- A file is <domain>.features/<any-name>.feature. It has one Feature line, and as many scenarios as you like.
- Between the """ lines is YAML. An empty list is [], and not none as in the contract. A text of digits needs quotes: "004217". A value that is only a text, a number, true or false stands alone between the lines.
- These are all the steps:
    When I run "<operation URN>" with:              the input of the operation
    When I check a "<definition URN>" with:         a value that a rule must refuse
    Then the output is "<output>":                  the answer, with its value
    Then the output is "<output>"                   the answer, when it has value: none
    Then the value is refused by "<rule URN>"       after When I check a. Rules of urn:urn-smith:core work too
    Then the input is refused by "<rule URN>"       after When I run
    Then the run fails                              after When I run, when the operation itself throws a Failure, and not when add-days or another operation throws it
    Then the run fails with the reason "<reason>"   the same, when the Failure has just that reason
- Take each answer from the contract, and not from what your code gives, because the scenario is what finds a mistake in the code.
- For each limit, write a scenario at the limit and one just past it. For each rounding, use a half that comes after an even digit, such as 2.385, because 2.375 rounds the same in two ways.
- Each operation needs scenarios of its own, also the one in a when and the check of a rule, because a scenario counts only for the operation that it runs.
- For the check of a rule on a definition, write the refused value with When I check a, and a good value with When I run. For the check of a rule on an output, use When I run for both, with the answers false and true.
- There is no step for a value that is accepted. Use the value in an input.
- verify also runs your code on inputs that it makes: at the edges of what the contract allows, and from the inputs of your scenarios. When one makes no sense in your domain, add a rule to the contract that refuses it.
- With --strict it wants 20 different inputs for each operation, and says so when it finds fewer. Then add as many scenarios as it says.
- The last step of verify tries your code with one small change at a time, and names each change that no scenario notices. Your file stays as it is. When it prints an input: line, write a scenario with that input and the answer of the contract. When it prints tried: in its place, write the line in another way, as in the list for the code above.`;

export interface Page {
  words: string;
  does: string;
  body: string;
}

export const PAGES: readonly Page[] = [
  {
    words: "generate contract-stub",
    does: "Writes a small worked example of a contract, with notes, to turn into your own.",
    body: `Example: urn-smith generate contract-stub --out shop urn:acme:billing
Needs:   nothing. It makes the folder.
Writes:  shop/billing.contract.yaml, and never changes a file that exists.
Next:    replace each part with a part of your domain, then urn-smith check contract --strict shop

The name is urn:<who owns the domain>:<its subject>, each in lowercase words joined by hyphens.
The example is an order that gets paid. It lists each type and each rule that comes with URN Smith, and shows a list, a refusal, two rules of your own and states.
Each description and intent is empty, and check contract fails until you write it.`,
  },
  {
    words: "check contract",
    does: "Finds what is wrong in the contract, and reads no code.",
    body: `Example: urn-smith check contract --strict shop
Needs:   a file <domain>.contract.yaml. urn-smith generate contract-stub writes the first one.
Next:    urn-smith generate code --out shop shop
--strict also fails for a warning, such as the use of a deprecated part.

How to write a contract: urn-smith --help

The types: decimal, string, boolean, object (with properties), array (with items), map (with keys and values), union (with variants, each an object), or the URN of a definition, to add rules to it.

The rules that come with URN Smith, with their arguments. Write urn:urn-smith:core:rule:<name>, and list urn:urn-smith:core: ${CORE_VERSION} under uses:
${RULE_LINES}`,
  },
  {
    words: "generate code",
    does: "Writes the types and the checks from the contract. Run it again after each change to the contract.",
    body: `Example: urn-smith generate code --out shop shop
Needs:   a contract that passes check contract.
Writes:  shop/<domain>.generated.ts and the files that it uses. Do not edit or format them.
Next:    urn-smith generate implementation-stub --out shop shop

--out is the folder to write to, and the last word is the folder to read. Both are the folder of the contract.
Read <domain>.generated.ts for the types of your code. You do not need to read the other files.
Your app checks outside data with rt.parse and its schema when it comes in, and then calls the functions of <domain>.generated.ts, and not the implementation.
The functions refuse an input that breaks a rule of its object, an input that breaks a rule of the operation, and a change of state that the contract does not list.`,
  },
  {
    words: "generate implementation-stub",
    does: "Writes an implementation to fill in. It never changes one that exists.",
    body: `Example: urn-smith generate implementation-stub --out shop shop
Needs:   a contract that passes check contract.
Writes:  shop/<domain>.implementation.ts, with a member for each operation that gives a value.
Next:    write the code, then urn-smith generate scenario-stubs --out shop shop

When you add an operation later, add its member by hand. urn-smith check types names each one that is missing.

How to write the code: urn-smith --help`,
  },
  {
    words: "generate scenario-stubs",
    does: "Writes scenarios to fill in, for each operation and each rule of your own. It never changes a file that exists.",
    body: `Example: urn-smith generate scenario-stubs --out shop shop
Needs:   the files of generate code, and an implementation.
Writes:  shop/<domain>.features/<operation>.feature for each operation.
Next:    fill in each empty """ block, then urn-smith verify --strict shop

Write the code first, and above all the checks of your own rules. The example inputs come from it, and without it they can break your rules.
To get new stubs, delete the files that you have not filled in, and run it again.
The lines above the first scenario are notes, such as inputs that your code picked for the scenarios below. Check each answer against the contract before you use one. Keep or remove the notes.
How to write a scenario: urn-smith --help`,
  },
  {
    words: "check changes",
    does: "Finds what the contract and its scenarios refused or showed at a Git ref, and do not now.",
    body: `Example: urn-smith check changes --base origin/main shop
Needs:   a contract that passes check contract.
Next:    urn-smith check scenarios shop
--base <ref> compares with the commit where your branch left that Git ref. Without it, the ref is HEAD.

When the contract must allow more, the person you work for decides that. Then give the contract a higher version, and this lists the changes and passes.`,
  },
  {
    words: "check scenarios",
    does: "Finds what is wrong in how the scenarios are written, and does not run your code.",
    body: `Example: urn-smith check scenarios shop
Needs:   the files of generate code, and scenarios. urn-smith generate scenario-stubs writes the first ones.
Next:    urn-smith check coverage shop

It checks the form of each step, and that each value fits the contract. The steps, and how to write them: urn-smith --help`,
  },
  {
    words: "check coverage",
    does: "Names each output and each rule of your own that has no scenario.",
    body: `Example: urn-smith check coverage shop
Needs:   a contract that passes check contract, and scenarios.
Next:    urn-smith check types shop

It asks for a scenario of each output, one that gives true and one that gives false for each operation in a when, a refused value for each rule of your own, and one from each state that an operation can start from.`,
  },
  {
    words: "check types",
    does: "Finds each value in the code that does not fit its type in the contract.",
    body: `Example: urn-smith check types shop
Needs:   the files of generate code, and an implementation.
Next:    urn-smith check purity shop

${TYPE_NOTES}`,
  },
  {
    words: "check purity",
    does: "Finds code that can give another answer for the same input, such as a read of the clock.",
    body: `Example: urn-smith check purity shop
Needs:   the files of generate code, and an implementation.
Next:    urn-smith check waivers shop

${PURE_NOTES}`,
  },
  {
    words: "check waivers",
    does: "Finds what is wrong in the waivers. Most apps have none, and then it passes.",
    body: `Example: urn-smith check waivers shop
Needs:   a contract that passes check contract.
Next:    urn-smith test scenarios shop

A waiver is a written reason why no scenario can catch a change that challenge scenarios makes.
A person decides on each one. So first add a scenario, or write the line in a simpler way.`,
  },
  {
    words: "test scenarios",
    does: "Runs each scenario against your code.",
    body: `Example: urn-smith test scenarios shop
Needs:   the files of generate code, an implementation, and scenarios.
Next:    urn-smith test inputs shop

When a scenario fails, read the contract to see which one is wrong, the code or the scenario.`,
  },
  {
    words: "test inputs",
    does: "Runs your code on inputs that it makes from the contract, and checks each answer against the rules.",
    body: `Example: urn-smith test inputs --strict shop
Needs:   the files of generate code, and an implementation.
Next:    urn-smith challenge scenarios shop
--strict also fails for a warning, such as an operation that runs on fewer than 20 different inputs.

The inputs are at the edges of what the contract allows, such as an empty list or a very large number.
When one makes no sense in your domain, add a rule that refuses it.`,
  },
  {
    words: "challenge scenarios",
    does: "Tries your code with one small change at a time, and names each change that no scenario notices.",
    body: `Example: urn-smith challenge scenarios shop
Needs:   scenarios that pass test scenarios, and one for each part that check coverage names.
--base <ref> changes the operations that differ from that Git ref. Without it, the ref is HEAD, so it leaves out code that you have committed.

What to do with a change that it names: urn-smith --help`,
  },
  {
    words: "verify",
    does: "Runs check contract, each other check, both tests and the challenge, and stops at the first that fails.",
    body: `Example: urn-smith verify --strict shop
Needs:   the contract, the files of generate code, the implementation and the scenarios. It changes no file.
--strict also fails for a warning. --base <ref> is for check changes and challenge scenarios.

You are done when it prints a line that starts with passed: and exits with 0.
When it stops, fix what it names and run it again, because a later step can then find more.`,
  },
];

const listOf = (pages: readonly Page[]): string => {
  const width = Math.max(...pages.map(({ words }) => words.length)) + 2;
  return pages.map(({ words, does }) => `  ${words.padEnd(width)}${does}`).join("\n");
};

export const GUIDE = `URN Smith checks code against a contract. You write the contract, the code and the scenarios. The commands write the rest, and find what is wrong.

This page has all that you need to start. Read urn-smith <command> --help only when a command surprises you.

STEPS from an empty folder to done, here for the folder shop and the contract urn:acme:billing

1. urn-smith generate contract-stub --out shop urn:acme:billing
   Writes shop/billing.contract.yaml, a small example with notes. Turn it into your own contract.
2. urn-smith check contract --strict shop
   Fix the contract until this prints nothing.
3. urn-smith generate code --out shop shop
   Writes the types and the checks. Run it again after each change to the contract.
   In shop/billing.generated.ts, read the interface BillingImplementation and the types that end in Fields. You need the other files only for time zones, hashes and letter case, and you edit none of them.
4. urn-smith generate implementation-stub --out shop shop
   Writes shop/billing.implementation.ts. Write the code in it before step 5, because step 5 makes its example inputs with your code.
5. urn-smith generate scenario-stubs --out shop shop
   Writes shop/billing.features/. Fill in the scenarios, and add your own. When an input is empty, the first lines of the file show inputs to use, or say why there is none.
6. urn-smith verify --strict shop
   Runs each check and each test. Fix what it finds, and run it again until it prints passed:
   Do this before you commit, because it compares and challenges only what is new since the last commit.

THE CONTRACT says what the domain holds and what it promises, in words and in rules

${CONTRACT}
- The stub shows the full layout, and its notes list each type and each rule that comes with URN Smith. So read it whole.

THE CODE works out each answer. This is billing.implementation.ts for two operations and a refusal

${CODE_NOTES}

THE SCENARIOS each give an input and the answer that the contract gives

${SCENARIOS}

THE APP calls the functions of <domain>.generated.ts, and not the implementation

${APP_NOTES}

COMMANDS

${listOf(PAGES)}

Options come before the files and folders. These are all of them:
  --strict        also fails for a warning. For check contract, test inputs and verify.
  --base <ref>    compares with a Git ref, and challenges only the code that is new since then. For check changes, challenge scenarios and verify. The default is HEAD, so what you have committed is not compared or challenged.
  --out <folder>  the folder to write to. For the generate commands.

A command prints nothing when all is well. Only verify, check changes and challenge scenarios can print a line then, and the generate commands name each file that they write or keep.
Each problem says what was seen and where. It has a fix: line only when just one fix is possible. A later problem can show only after an earlier one is gone.
Exit codes: 0 when it passes, 1 when it finds a problem, 2 when the command is written wrong.
`;

const pageText = ({ words, does, body }: Page, usage: string): string => `urn-smith ${words}: ${does}\n\nUsage:   urn-smith ${usage}\n${body}`;

export const helpText = (topics: readonly string[]): string => {
  const pages = PAGES.filter(({ words }) => topics.includes(words));
  if (pages.length === PAGES.length) return GUIDE;
  if (pages.length > 1) return `${listOf(pages)}\n\nurn-smith <command> --help tells the rest of one command. urn-smith --help tells where to start.\n`;
  return pages.map((page) => `${pageText(page, USAGES.get(page.words)!)}\n`).join("");
};
