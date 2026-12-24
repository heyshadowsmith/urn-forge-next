import { type ClauseCheckImplementation, type ListedPlace, ProblemsSchema, type Site } from "./clause-check.generated.ts";
import { parseOrFail } from "./runtime.ts";

const OPERATION = "urn:urn-smith-tools:clause-check:operation:clause-problems";

const shown = (code: string): string => (code.length > 90 ? `${code.slice(0, 89)}…` : code);

const surplus = <Item>(items: readonly Item[], others: readonly string[], keyOf: (item: Item) => string): Item[] =>
  items.filter((item, index) => items.slice(0, index + 1).filter((one) => keyOf(one) === keyOf(item)).length > others.filter((other) => other === keyOf(item)).length);

const placeOf = ({ path, code }: Site | ListedPlace): string => `${path}\n${code}`;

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
      OPERATION,
    );
  },
};
