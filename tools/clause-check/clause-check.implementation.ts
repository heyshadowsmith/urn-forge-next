import { type ClauseCheckImplementation, type Decision, type ListedPlace, ProblemsSchema, type ReviewedDecision, type Script, type Site } from "./clause-check.generated.ts";
import { Decimal, parseOrFail } from "./runtime.ts";

const OPERATION = "urn:urn-smith-tools:clause-check:operation:";
const LIST = "tools/clause-check/decisions.yaml";

const shown = (code: string): string => (code.length > 90 ? `${code.slice(0, 89)}…` : code);

const surplus = <Item>(items: readonly Item[], others: readonly string[], keyOf: (item: Item) => string): Item[] =>
  items.filter((item, index) => items.slice(0, index + 1).filter((one) => keyOf(one) === keyOf(item)).length > others.filter((other) => other === keyOf(item)).length);

const placeOf = ({ path, code }: Site | ListedPlace | ReviewedDecision): string => `${path}\n${code}`;

const MOST_SHOWN = 5;

const newText = (added: readonly Decision[]): string => {
  if (added.length === 0) return "";
  const more = added.length > MOST_SHOWN ? `; and ${String(added.length - MOST_SHOWN)} more` : "";
  return `. New here: ${added.slice(0, MOST_SHOWN).map(({ line, code }) => `line ${line.toString()}, ${shown(code)}`).join("; ")}${more}`;
};

const sum = (counts: readonly Decimal[]): Decimal => counts.reduce((total, count) => total.add(count), Decimal.of("0"));

const reviewedIn = (reviewed: readonly ReviewedDecision[], path: string): string[] => reviewed.filter((one) => one.path === path).map(({ code }) => code);

const newIn = ({ before }: Script, open: Decision[]): Decision[] => surplus(open, before ?? [], ({ code }) => code);

export const implementation: ClauseCheckImplementation = {
  clauseProblems: ({ sites, clauses, "short-names": folders, listed, "listed-before": before }) => {
    const known = ({ path }: Site, name: string): boolean => clauses.includes(name) || folders.some(({ folder, names }) => path.startsWith(`${folder}/`) && names.includes(name));
    const unknownIn = (site: Site): string[] => site.names.filter((name) => !known(site, name));
    const without = sites.filter((site) => site.names.length === 0 || unknownIn(site).length > 0);
    const found = surplus(without, listed.map(placeOf), placeOf);
    return parseOrFail(
      ProblemsSchema,
      [
        ...found.flatMap((site) => unknownIn(site).map((name) => ({ rule: "clause-exists", path: site.path, line: site.line, message: `names ${name}, which no contract has. Correct the name, or add it to the contract` }))),
        ...found.filter(({ names }) => names.length === 0).map(({ path, line, code }) => ({ rule: "clause-named", path, line, message: `names no clause for the refusal ${shown(code)}. Name the rule or the operation of a contract that tells about it` })),
        ...surplus(listed, without.map(placeOf), placeOf).map(({ path, code }) => ({ rule: "list-current", path, message: `has a clause now for ${shown(code)}, or no longer has this code. Remove it from the list` })),
        ...(before === undefined ? [] : surplus(listed, before.map(({ code }) => code), ({ code }) => code)).map(({ path, code }) => ({ rule: "list-only-shrinks", path, message: `is new in the list: ${shown(code)}. Remove it from the list, and name a clause in the code` })),
      ],
      `${OPERATION}clause-problems`,
    );
  },  decisionProblems: ({ scripts, allowed, reviewed, "sum-before": before }) => {
    const files = scripts.map((script) => {
      const open = surplus(script.decisions, reviewedIn(reviewed, script.path), ({ code }) => code);
      return { path: script.path, open, count: Decimal.of(String(open.length)), limit: sum(allowed.filter(({ path }) => path === script.path).map(({ count }) => count)), added: newIn(script, open) };
    });
    const total = sum(allowed.map(({ count }) => count));
    const most = before ?? total;
    return parseOrFail(
      ProblemsSchema,
      [
        ...files
          .filter(({ count, limit }) => count.compare(limit) > 0)
          .map(({ path, count, limit, added }) => ({
            rule: "decision-in-contract",
            path,
            line: added[0]?.line,
            message: `has ${count.toString()} decisions, and the list allows ${limit.toString()}. Move the logic into an operation of a contract${newText(added)}`,
          })),
        ...allowed.flatMap(({ path, count: limit }) => {
          const count = files.find((file) => file.path === path)?.count ?? Decimal.of("0");
          return count.compare(limit) < 0 ? [{ rule: "decisions-current", path, message: `has ${count.toString()} decisions now, and the list allows ${limit.toString()}. ${count.toString() === "0" ? "Remove its line from the list" : `Write ${count.toString()} in the list`}` }] : [];
        }),
        ...(total.compare(most) > 0 ? [{ rule: "decisions-only-shrink", path: LIST, message: `allows ${total.toString()} decisions, and the base allows ${most.toString()}. Move the logic into an operation of a contract, and lower the list` }] : []),
        ...surplus(reviewed, scripts.flatMap(({ path, decisions }) => decisions.map(({ code }) => `${path}\n${code}`)), placeOf).map(({ path, code }) => ({ rule: "review-current", path, message: `no longer has the reviewed decision ${shown(code)}. Remove it from the reviewed decisions` })),
      ],
      `${OPERATION}decision-problems`,
    );
  },
};
