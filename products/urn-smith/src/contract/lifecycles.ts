import { valueOf } from "../contracts/runtime.ts";
import { chainOf, closed, list, type Use } from "./chain.ts";
import { closest } from "./closest.ts";
import { listed } from "./explain.ts";
import { CONTRACT_CHECKING_URN, NONE, type ProblemWithoutSeverity } from "./problem.ts";
import { createTypes, entries, type FindPart, type InferredType, matches, requiredOf, scopeOf } from "./types.ts";

export const LIFECYCLE_RULES = ["state-property-with-choices", "known-state", "reachable-state", "no-transition-from-final", "path-to-final-state", "subject-in-and-out", "one-entry-per-from-state", "operation-in-transitions"];

type Resolve = (urn: string, section: string, path: string) => { problems: ProblemWithoutSeverity[]; part?: unknown };

export interface Transition {
  operation: string;
  from: string[];
  to: string[];
}

interface Step extends Transition {
  path: string;
}

type Told = Pick<ProblemWithoutSeverity, "message"> & Partial<ProblemWithoutSeverity>;

const problem = (path: string, rule: string, told: Told): ProblemWithoutSeverity => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, ...told });

const textsOf = (value: unknown): string[] => list(value).map((item) => String(item));

const nameOf = (urn: string): string => urn.slice(urn.lastIndexOf(":") + 1);

const argumentsOf = (uses: Use[], wanted: string, name: string): string[][] => uses.flatMap(({ rule, given }) => (rule === wanted ? [textsOf(valueOf(given, name))] : []));

const propertyTypes = (find: FindPart, subject: string): [string, unknown][] => {
  const { part, scope } = chainOf(find, subject);
  return entries(valueOf(part, "properties")).map(([name, type]) => [name, closed(type, scope)]);
};

export const statesOf = (find: FindPart, subject: string, property: string): string[] => {
  const type = new Map(propertyTypes(find, subject)).get(property);
  const isRequired = argumentsOf(chainOf(find, subject).uses, "required-properties", "properties").flat().includes(property);
  if (!isRequired) return [];
  const [first = [], ...others] = argumentsOf(chainOf(find, type).uses, "one-of-choices", "choices");
  return first.filter((choice) => others.every((choices) => choices.includes(choice)));
};

export const transitionsOf = (lifecycle: unknown): Transition[] =>
  list(valueOf(lifecycle, "transitions")).flatMap((entry) => entries(entry).map(([operation, given]) => ({ operation, from: textsOf(valueOf(given, "from")), to: textsOf(valueOf(given, "to")) })));

const leadingTo = (goals: string[], steps: { from: string; to: string }[]): Set<string> => {
  const found = new Set(goals);
  for (const goal of found) for (const { from, to } of steps) if (to === goal) found.add(from);
  return found;
};

export const checkLifecycles = (own: string, file: Record<string, unknown>, find: FindPart, resolve: Resolve): ProblemWithoutSeverity[] => {
  const { typeOf, members } = createTypes(find);
  const lifecycles = entries(valueOf(file, "lifecycles")).map(([name, lifecycle]) => ({ name, lifecycle, subject: String(valueOf(lifecycle, "subject")), transitions: transitionsOf(lifecycle) }));

  const isSubject = (subject: string, type: InferredType): boolean => type.kind === "object" && matches(typeOf(subject, new Map()), type, new Map());

  const takes = (subject: string, operation: unknown): boolean => {
    const input = typeOf(valueOf(operation, "input"), scopeOf(operation, "parameter"));
    if (isSubject(subject, input)) return true;
    const [holder = "", ...others] = [...members(input, "properties")].flatMap(([name, type]) => (isSubject(subject, type) ? [name] : []));
    return others.length === 0 && requiredOf(find(input.name)).includes(holder);
  };

  const gives = (subject: string, operation: unknown): boolean =>
    list(valueOf(operation, "outputs"))
      .flatMap((output) => entries(output))
      .some(([, fields]) => isSubject(subject, typeOf(valueOf(fields, "value"), scopeOf(operation, "parameter"))));

  const propertyProblem = (path: string, subject: string, property: string): ProblemWithoutSeverity => {
    const fitting = propertyTypes(find, subject).flatMap(([name]) => (statesOf(find, subject, name).length > 0 ? [name] : []));
    const [only, ...others] = fitting;
    const message = `Must be a required property of ${subject} whose type has the rule one-of-choices`;
    if (only === undefined) return problem(path, "state-property-with-choices", { message, fix: `Give ${nameOf(subject)} a required property whose type has the rule one-of-choices, and write its name here` });
    return problem(path, "state-property-with-choices", { message, ...(others.length === 0 ? { fix: `Write ${only} in place of ${property}` } : { allowed: fitting.join(", "), fix: `Write one of the allowed properties in place of ${property}` }) });
  };

  const operationProblems = (subject: string, { operation, path }: Step): ProblemWithoutSeverity[] => {
    if (!operation.startsWith(`${own}:`)) return [problem(path, "known-part", { message: "Must name an operation of this contract" })];
    const { problems, part } = resolve(operation, "operation", path);
    if (part === undefined) return problems;
    const missing = [
      ...(takes(subject, part) ? [] : [{ need: `take ${subject} as its input, or in one required property of its input`, fix: "input" }]),
      ...(gives(subject, part) ? [] : [{ need: `give ${subject} back as the value of an output`, fix: "value of an output" }]),
    ];
    if (missing.length === 0) return [];
    const needs = missing.map(({ need }) => need).join(", and ");
    const places = missing.map(({ fix }) => fix).join(" and as the ");
    return [problem(path, "subject-in-and-out", { message: `Must ${needs}`, found: operation, fix: `Write ${subject} as the ${places} of ${nameOf(operation)}, or remove this transition` })];
  };

  const choiceProblem = (path: string, state: string, property: string, states: string[]): ProblemWithoutSeverity => {
    const near = closest(state, states);
    return problem(path, "known-state", { message: `Must be one of the choices of ${property}`, allowed: states.join(", "), fix: near === undefined ? `Write one of the allowed states in place of ${state}` : `Write ${near} in place of ${state}` });
  };

  const missingOperations = (subject: string, path: string): ProblemWithoutSeverity[] => {
    const known = new Set(lifecycles.flatMap((each) => (isSubject(subject, typeOf(each.subject, new Map())) ? each.transitions.map(({ operation }) => operation) : [])));
    return entries(valueOf(file, "operations")).flatMap(([name, operation]) => {
      const urn = `${own}:operation:${name}`;
      if (known.has(urn) || !takes(subject, operation) || !gives(subject, operation)) return [];
      return [problem(path, "operation-in-transitions", { message: `Must have ${urn}, because it takes the subject and gives it back`, fix: `Add ${name} to transitions, with the states that it leads from and to`, example: `- ${urn}:\n    from:\n      - <state>\n    to:\n      - <state>` })];
    });
  };

  const graphProblems = (path: string, states: string[], initial: string[], final: string[], steps: Step[]): ProblemWithoutSeverity[] => {
    const edges = steps.flatMap(({ from, to }) => from.flatMap((start) => to.map((end) => ({ from: start, to: end }))));
    const reached = leadingTo(initial, edges.map(({ from, to }) => ({ from: to, to: from })));
    const unreached = states.filter((state) => !reached.has(state));
    const ended = leadingTo(final, edges);
    const isStuck = (state: string): boolean => (final.length > 0 ? !ended.has(state) : edges.every(({ from, to }) => from !== state || to === state));
    const stuck = states.filter((state) => reached.has(state) && isStuck(state));
    const way = final.length > 0 ? `Must have transitions that lead from ${listed(stuck)} to a final state` : `Must have a transition that leaves ${listed(stuck)}, because final is none`;
    return [
      ...(unreached.length === 0 ? [] : [problem(`${path}/transitions`, "reachable-state", { message: `Must have transitions that lead from an initial state to ${listed(unreached)}`, found: `no way to ${listed(unreached)}`, fix: `Add ${listed(unreached)} to the to list of a transition, or to initial` })]),
      ...steps.flatMap((step) => step.from.flatMap((state, index) => (final.includes(state) ? [problem(`${step.path}/from/${String(index)}`, "no-transition-from-final", { message: `Must not be ${state}, because final lists it`, fix: `Remove ${state} from this list, or from final` })] : []))),
      ...(stuck.length === 0 ? [] : [problem(`${path}/final`, "path-to-final-state", { message: way, found: `no way out of ${listed(stuck)}`, fix: `Add a transition from ${listed(stuck)}, or add ${listed(stuck)} to final` })]),
    ];
  };

  return lifecycles.flatMap(({ name, lifecycle, subject, transitions }, place) => {
    const path = `/lifecycles/${name}`;
    const steps = transitions.map((transition, index): Step => ({ ...transition, path: `${path}/transitions/${String(index)}/${transition.operation}` }));
    const { problems, part } = resolve(subject, "definition", `${path}/subject`);
    if (part === undefined) return problems;
    const property = String(valueOf(lifecycle, "state-property"));
    if (chainOf(find, subject).kind !== "object" || valueOf(part, "type-parameters") !== NONE) return [...problems, problem(`${path}/subject`, "state-property-with-choices", { message: "Must be an object definition with no type parameters, because the state is one of its properties", fix: `Write the URN of the object definition that has the property ${property}` })];
    const operations = steps.flatMap((step) => operationProblems(subject, step));
    const states = statesOf(find, subject, property);
    if (states.length === 0) return [...problems, ...operations, propertyProblem(`${path}/state-property`, subject, property)];
    const initial = textsOf(valueOf(lifecycle, "initial"));
    const final = textsOf(valueOf(lifecycle, "final"));
    const named: [string, string[]][] = [[`${path}/initial`, initial], [`${path}/final`, final], ...steps.flatMap((step): [string, string[]][] => [[`${step.path}/from`, step.from], [`${step.path}/to`, step.to]])];
    const unknown = named.flatMap(([at, given]) => given.flatMap((state, index) => (states.includes(state) ? [] : [choiceProblem(`${at}/${String(index)}`, state, property, states)])));
    const twice = steps.flatMap((step, index) =>
      step.from.flatMap((state, at) =>
        steps.slice(0, index).some((other) => other.operation === step.operation && other.from.includes(state))
          ? [problem(`${step.path}/from/${String(at)}`, "one-entry-per-from-state", { message: `Must not be ${state}, because an earlier entry of ${nameOf(step.operation)} has it`, fix: `Remove ${state} here, and write each state that it can lead to in the earlier entry` })]
          : [],
      ),
    );
    const isFirst = lifecycles.findIndex((each) => each.subject === subject) === place;
    const missing = isFirst && operations.length === 0 ? missingOperations(subject, `${path}/transitions`) : [];
    return [...problems, ...operations, ...unknown, ...twice, ...missing, ...([...unknown, ...missing].length > 0 ? [] : graphProblems(path, states, initial, final, steps))];
  });
};
