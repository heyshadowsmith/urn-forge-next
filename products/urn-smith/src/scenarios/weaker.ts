import { type Chain, chainOf, closed, keeps, type Use } from "../contract/chain.ts";
import "../contract/check-set.ts";
import { transitionsOf } from "../contract/lifecycles.ts";
import { type ContractYaml, readYaml } from "../contract/read.ts";
import { entries, type FindPart, headOf, keys, outputsOf, partIn, textsOf, usesIn } from "../contract/types.ts";
import { CORE_CONTRACT } from "../contracts/core-contract.generated.ts";
import { Decimal, valueOf } from "../contracts/runtime.ts";
import { CORE_RULE, nameOf } from "../model/parts.ts";

export interface Weaker {
  path: string;
  message: string;
  found: string;
}

export interface SideTexts {
  contract: string;
  others: readonly string[];
  features: readonly string[];
}

export interface Comparison {
  before: string;
  raised: boolean;
  after: string;
  changes: (Weaker & { line?: number | undefined })[];
}

interface Side {
  file: unknown;
  urn: string;
  version: string;
  lineOf: ContractYaml["lineOf"];
  find: FindPart;
}

const FROM_BELOW = ["at-least-bound", "more-than-bound", "at-least-characters", "at-least-items", "at-least-entries"];
const FROM_ABOVE = ["at-most-bound", "less-than-bound", "at-most-fraction-digits", "at-most-characters", "at-most-items", "at-most-entries"];
const STRUCTURE = ["items", "keys", "values"];
const MEMBERS = ["properties", "variants"];

const urnOf = (file: unknown): string => {
  const header = valueOf(file, "contract");
  return `urn:${String(valueOf(header, "namespace"))}:${String(valueOf(header, "domain"))}`;
};

const sideOf = ({ contract, others }: SideTexts): Side => {
  const { value: file, lineOf } = readYaml(contract);
  const files = new Map([CORE_CONTRACT, ...others.map((text) => readYaml(text).value), file].map((each) => [urnOf(each), each]));
  return { file, lineOf, urn: urnOf(file), version: String(valueOf(valueOf(file, "contract"), "version")), find: (urn) => partIn((name) => files.get(name), urn) };
};

const text = (value: unknown): string => JSON.stringify(value) ?? "";
const without = (some: readonly string[], others: readonly string[]): string[] => some.filter((each) => !others.includes(each));
const usesOf = (part: unknown): Use[] => usesIn(part).map(({ urn, given }) => ({ rule: urn.replace(CORE_RULE, ""), given }));
const argumentOf = ({ given }: Use): unknown => entries(given)[0]?.[1];

const isAsStrict = (was: Use, now: Use): boolean => {
  if (text(was.given) === text(now.given)) return true;
  const [before, after] = [argumentOf(was), argumentOf(now)];
  if (was.rule === "one-of-choices") return without(textsOf(after), textsOf(before)).length === 0;
  if (was.rule === "required-properties") return without(textsOf(before), textsOf(after)).length === 0;
  if (!(before instanceof Decimal && after instanceof Decimal)) return false;
  if (was.rule === "multiple-of-factor") return keeps(after, was);
  return (FROM_BELOW.includes(was.rule) && after.compare(before) > 0) || (FROM_ABOVE.includes(was.rule) && after.compare(before) < 0);
};

const shown = (value: unknown): string => (Array.isArray(value) ? textsOf(value).join(", ") : value instanceof Decimal || typeof value === "string" ? String(value) : text(value));

const shownUse = (use: Use): string => {
  const given = argumentOf(use);
  return given === undefined ? use.rule : `${use.rule} ${shown(given)}`;
};

const loosened = (was: Use, now: Use): string => {
  const [before, after] = [argumentOf(was), argumentOf(now)];
  if (was.rule === "one-of-choices") return `one-of-choices also has ${without(textsOf(after), textsOf(before)).join(", ")}`;
  if (was.rule === "required-properties") return `required-properties without ${without(textsOf(before), textsOf(after)).join(", ")}`;
  return `${shownUse(now)}, and it was ${shown(before)}`;
};

const REFUSED = "Must refuse each value that it refused at the base";

const lostRules = (path: string, was: readonly Use[], now: readonly Use[]): Weaker[] =>
  was.flatMap((use) => {
    const same = now.filter(({ rule }) => rule === use.rule);
    if (same.some((each) => isAsStrict(use, each))) return [];
    return [{ path, message: REFUSED, found: same.length === 0 ? `no rule ${shownUse(use)}` : loosened(use, same.at(-1)!) }];
  });

const withProperties = (uses: readonly Use[], part: unknown): Use[] => {
  const names = keys(valueOf(part, "properties"));
  return uses.map((use) => (use.rule === "required-properties" && names.length > 0 ? { ...use, given: { properties: textsOf(argumentOf(use)).filter((each) => names.includes(each)) } } : use));
};

type Held = Pick<Chain, "part" | "scope">;

const typesWithin = (then: FindPart, now: FindPart) => {
  const inside = (path: string, was: Held, is: Held, seen: readonly string[]): Weaker[] => {
    const pair = (place: string, before: unknown, after: unknown): Weaker[] => (after === undefined ? [] : type(`${path}/${place}`, closed(before, was.scope), closed(after, is.scope), seen));
    return [
      ...STRUCTURE.flatMap((key) => pair(key, valueOf(was.part, key), valueOf(is.part, key))),
      ...MEMBERS.flatMap((key) => entries(valueOf(was.part, key)).flatMap(([name, before]) => pair(`${key}/${name}`, before, valueOf(valueOf(is.part, key), name)))),
    ];
  };
  const type = (path: string, was: unknown, is: unknown, seen: readonly string[] = []): Weaker[] => {
    const key = `${text(was)} ${text(is)}`;
    if (was === undefined || text(was) === text(is) || seen.includes(key)) return [];
    const along = [...seen, key];
    if (headOf(was) === headOf(is)) {
      const given = new Map(entries(entries(is)[0]?.[1]));
      return entries(entries(was)[0]?.[1]).flatMap(([name, before]) => type(path, before, given.get(name), along));
    }
    const [before, after] = [chainOf(then, was), chainOf(now, is)];
    return [...lostRules(path, withProperties(before.uses, after.part), after.uses), ...inside("", before, after, along).map((each) => ({ ...each, path, found: `${each.found}, in ${each.path.slice(1)}` }))];
  };
  const definition = (name: string, urn: string): Weaker[] => {
    const [was, is] = [then(urn), now(urn)];
    if (is === undefined) return [];
    const path = `/definitions/${name}`;
    const [before, after] = [chainOf(then, urn), chainOf(now, urn)];
    const [from, to] = [valueOf(was, "type"), valueOf(is, "type")];
    if (headOf(from) !== headOf(to)) return [...lostRules(path, withProperties(before.uses, after.part), after.uses), ...inside(path, before, after, [])];
    const scope = new Map<string, unknown>();
    return [...lostRules(path, withProperties(usesOf(was), after.part), after.uses), ...type(`${path}/type`, from, to), ...inside(path, { part: was, scope }, { part: is, scope }, [])];
  };
  return { type, definition };
};

const warnings = (was: Side, now: Side): Weaker[] =>
  entries(valueOf(was.file, "rules")).flatMap(([name, rule]) =>
    valueOf(rule, "severity") === "error" && valueOf(now.find(`${now.urn}:rule:${name}`), "severity") === "warning" ? [{ path: `/rules/${name}/severity`, message: "Must be an error, as at the base", found: "warning" }] : [],
  );

const operationChanges = (was: Side, now: Side, type: (path: string, was: unknown, is: unknown) => Weaker[]): Weaker[] =>
  entries(valueOf(was.file, "operations")).flatMap(([name, before]) => {
    const [path, after] = [`/operations/${name}`, now.find(`${now.urn}:operation:${name}`)];
    if (after === undefined) return [{ path: "/operations", message: "Must have each operation that it had at the base", found: `no operation ${name}` }];
    const outputs = new Map(outputsOf(after).map((output) => [output.name, output]));
    return [
      ...type(`${path}/input`, valueOf(before, "input"), valueOf(after, "input")),
      ...lostRules(path, usesOf(before), usesOf(after)),
      ...outputsOf(before).flatMap((output) => {
        const same = outputs.get(output.name);
        if (same === undefined) return [{ path: `${path}/outputs`, message: "Must have each output that it had at the base", found: `no output ${output.name}` }];
        const place = `${path}/${same.path}`;
        return [...type(`${place}/value`, valueOf(output.fields, "value"), valueOf(same.fields, "value")), ...lostRules(place, usesOf(output.fields), usesOf(same.fields))];
      }),
    ];
  });

interface Move {
  operation: string;
  from: string;
  to: string;
}

const movesOf = (lifecycle: unknown): Move[] => transitionsOf(lifecycle).flatMap(({ operation, from, to }) => from.flatMap((start) => to.map((end) => ({ operation: nameOf(operation), from: start, to: end }))));

const lifecycleChanges = (was: Side, now: Side): Weaker[] =>
  entries(valueOf(was.file, "lifecycles")).flatMap(([name, before]) => {
    const [path, after] = [`/lifecycles/${name}`, valueOf(valueOf(now.file, "lifecycles"), name)];
    if (after === undefined) return [{ path: "/lifecycles", message: "Must have each lifecycle that it had at the base", found: `no lifecycle ${name}` }];
    const moves = movesOf(before);
    const initial = textsOf(valueOf(before, "initial"));
    const states = new Set([...initial, ...textsOf(valueOf(before, "final")), ...moves.flatMap(({ from, to }) => [from, to])]);
    const known = new Set(moves.map(text));
    return [
      ...without(textsOf(valueOf(after, "initial")), initial)
        .filter((state) => states.has(state))
        .map((state) => ({ path: `${path}/initial`, message: "Must start only in a state where it could start at the base", found: state })),
      ...movesOf(after)
        .filter((move) => states.has(move.from) && states.has(move.to) && !known.has(text(move)))
        .map(({ operation, from, to }) => ({ path: `${path}/transitions`, message: "Must allow only the moves between these states that it allowed at the base", found: `${operation} from ${from} to ${to}` })),
    ];
  });

interface ScenarioText {
  part: string;
  title: string;
  steps: string;
}

const scenariosIn = (feature: string): ScenarioText[] =>
  feature
    .split(/^(?=[ \t]*Scenario: )/mu)
    .slice(1)
    .map((each) => {
      const [title = "", ...steps] = each.trim().split("\n").map((line) => line.trim());
      return { part: /"(urn:[^"]+)"/u.exec(steps[0] ?? "")?.[1] ?? "", title: title.slice("Scenario: ".length), steps: steps.join("\n") };
    });

const scenarioChanges = (was: readonly string[], now: readonly string[], isGone: (part: string) => boolean): Weaker[] => {
  const kept = now.flatMap(scenariosIn);
  return was
    .flatMap(scenariosIn)
    .filter(({ part, title, steps }) => !isGone(part) && !kept.some((each) => each.part === part && (each.title === title || each.steps === steps)))
    .map(({ part, title }) => ({ path: "", message: `Must have each scenario of ${nameOf(part)} that it had at the base`, found: `no scenario "${title}"` }));
};

const isHigher = (now: string, was: string): boolean => {
  const [after, before] = [now, was].map((version) => version.split(".").map(Number));
  const place = after!.findIndex((each, index) => each !== before![index]);
  return place !== -1 && after![place]! > before![place]!;
};

export const weakerThan = (before: SideTexts, after: SideTexts): Comparison => {
  const [was, now] = [sideOf(before), sideOf(after)];
  const { type, definition } = typesWithin(was.find, now.find);
  const changes = [
    ...keys(valueOf(was.file, "definitions")).flatMap((name) => definition(name, `${was.urn}:definition:${name}`)),
    ...warnings(was, now),
    ...operationChanges(was, now, type),
    ...lifecycleChanges(was, now),
    ...scenarioChanges(before.features, after.features, (part) => part.startsWith(`${was.urn}:`) && was.find(part) !== undefined && now.find(part) === undefined),
  ];
  return { before: was.version, after: now.version, raised: isHigher(now.version, was.version), changes: changes.map((each) => (each.path === "" ? each : { ...each, line: now.lineOf(each.path.split("/").slice(1)) })) };
};
