import { valueOf } from "../contracts/runtime.ts";
import { closed } from "./chain.ts";
import { CONTRACT_CHECKING_URN, NONE, type ProblemWithoutSeverity } from "./problem.ts";
import { entries, type FindPart, keys } from "./types.ts";

const WITH_OWN_TYPE = ["object", "array", "map"];

interface Place {
  path: string;
  type: unknown;
}

const nameOf = (urn: string): string => urn.slice(urn.lastIndexOf(":") + 1);

const headOf = (type: unknown): string => (typeof type === "string" ? type : keys(type).join(""));

const placesOf = (part: unknown): Place[] => {
  const type = valueOf(part, "type");
  if (type === undefined) return [];
  if (type === "union") return entries(valueOf(part, "variants")).map(([name, variant]) => ({ path: `/variants/${name}`, type: variant }));
  return WITH_OWN_TYPE.includes(String(type)) ? [] : [{ path: "/type", type }];
};

const written = (type: unknown): string => (typeof type === "string" ? type : entries(type).map(([urn, given]) => `${urn} with ${argumentsOf(given)}`).join(""));
const argumentsOf = (given: unknown): string =>
  entries(given)
    .map(([name, type]) => `${name}: ${written(type)}`)
    .join(" and ");

const replacementsOf = (given: unknown): string =>
  entries(given)
    .map(([name, type]) => `${written(type)} in place of ${name}`)
    .join(" and ");

export const checkTypeLoops = (own: string, file: Record<string, unknown>, find: FindPart): ProblemWithoutSeverity[] => {
  const isOpen = (urn: string): boolean => placesOf(find(urn)).length > 0;

  const namedIn = (type: unknown): string[] =>
    typeof type === "string"
      ? [type]
      : entries(type)
          .filter(([urn]) => isOpen(urn))
          .flatMap(([urn, given]) => [urn, ...entries(given).flatMap(([, argument]) => namedIn(argument))]);

  const reaches = (types: unknown[], urn: string, seen = new Set<string>()): boolean =>
    types.flatMap(namedIn).some((next) => {
      if (next === urn) return true;
      if (seen.has(next)) return false;
      seen.add(next);
      return reaches(
        placesOf(find(next)).map(({ type }) => type),
        urn,
        seen,
      );
    });

  const fixesFor = (applied: unknown): string[] => {
    const passed: string[] = [];
    let type = applied;
    while (isOpen(headOf(type)) && valueOf(find(headOf(type)), "type") !== "union") {
      const head = headOf(type);
      if (passed.includes(head)) return [];
      passed.push(head);
      type = closed(valueOf(find(head), "type"), new Map(entries(valueOf(type, head))));
    }
    const rules = passed.filter((urn) => valueOf(find(urn), "rules") !== NONE).map(nameOf);
    const kept = rules.length === 0 ? "" : `, add the rules of ${rules.join(" and ")} to it`;
    const replaced = isOpen(headOf(type)) ? replacementsOf(valueOf(type, headOf(type))) : "";
    const form = replaced === "" ? `narrows ${written(type)}` : `is a union with the variants of ${nameOf(headOf(type))}, with ${replaced}`;
    return [`Write a definition with no type parameter that ${form}${kept}, and use it here in place of ${nameOf(headOf(applied))}`];
  };

  return keys(valueOf(file, "definitions")).flatMap((name) => {
    const urn = `${own}:definition:${name}`;
    return placesOf(find(urn)).flatMap(({ path, type }) =>
      entries(type)
        .filter(() => reaches([type], urn))
        .flatMap(([generic]) => {
          const shape = valueOf(find(generic), "type");
          const why = shape === "union" ? "is a union" : `narrows ${nameOf(headOf(shape))}`;
          return fixesFor(type).map((fix) => ({
            path: `/definitions/${name}${path}`,
            rule: `${CONTRACT_CHECKING_URN}:rule:no-cycle-through-generic`,
            message: `Must not lead back to ${name} through ${nameOf(generic)}, because ${nameOf(generic)} has a type parameter and ${why}`,
            found: written(type),
            fix,
          }));
        }),
    );
  });
};
