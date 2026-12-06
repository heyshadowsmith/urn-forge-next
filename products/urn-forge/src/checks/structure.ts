import type { Contract } from "../load/parse.ts";

export interface ReferentialFinding {
  check: number;
  path: string;
  message: string;
}

interface Rule {
  id: string;
}

interface Transition {
  from: string | string[];
  to: string;
  command: string;
  guards: string[];
}

interface Lifecycle {
  "state-field": string;
  initial: string;
  terminal: string[];
}

interface Parts {
  shape?: Record<string, { type?: string; enum?: unknown[] }>;
  lifecycle?: Lifecycle;
  invariants?: Rule[];
  preconditions?: Rule[];
  transitions?: Transition[];
}

const finding = (check: number, path: string, message: string): ReferentialFinding => ({ check, path, message });

const sources = (transition: Transition, index: number): [string, string][] =>
  Array.isArray(transition.from) ? transition.from.map((state, at) => [state, `/transitions/${index}/from/${at}`]) : [[transition.from, `/transitions/${index}/from`]];

const repeats = <T>(items: [T, string][], keyOf: (item: T) => string): [T, string][] => {
  const seen = new Set<string>();
  return items.filter(([item]) => {
    const key = keyOf(item);
    if (seen.has(key)) return true;
    seen.add(key);
    return false;
  });
};

const uniqueRuleIds = ({ invariants = [], preconditions = [] }: Parts): ReferentialFinding[] =>
  repeats(
    [...invariants.map((rule, index): [Rule, string] => [rule, `/invariants/${index}/id`]), ...preconditions.map((rule, index): [Rule, string] => [rule, `/preconditions/${index}/id`])],
    (rule) => rule.id,
  ).map(([rule, path]) => finding(1, path, `${rule.id} is the ID of more than one rule`));

const guardsNamePreconditions = ({ preconditions = [], transitions = [] }: Parts): ReferentialFinding[] => {
  const ids = new Set(preconditions.map((rule) => rule.id));
  return transitions.flatMap((transition, index) =>
    transition.guards.flatMap((guard, at) => (ids.has(guard) ? [] : [finding(2, `/transitions/${index}/guards/${at}`, `${guard} names no precondition of this contract`)])),
  );
};

const uniqueCommands = ({ transitions = [] }: Parts): ReferentialFinding[] =>
  repeats(
    transitions.map((transition, index): [Transition, string] => [transition, `/transitions/${index}/command`]),
    (transition) => transition.command,
  ).map(([transition, path]) => finding(3, path, `${transition.command} is the command of more than one transition`));

const reachable = (initial: string, transitions: Transition[]): Set<string> => {
  const reached = new Set([initial]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const transition of transitions) {
      if (!reached.has(transition.to) && [transition.from].flat().some((state) => reached.has(state))) {
        reached.add(transition.to);
        grew = true;
      }
    }
  }
  return reached;
};

const lifecycleRules = ({ shape = {}, lifecycle, transitions = [] }: Parts): ReferentialFinding[] => {
  if (lifecycle === undefined) return [];
  const field = shape[lifecycle["state-field"]];
  if (field?.type !== "string" || !Array.isArray(field.enum)) return [finding(4, "/lifecycle/state-field", `${lifecycle["state-field"]} is not a string shape field with an enum`)];
  const states = field.enum;
  const known = (state: string, path: string): ReferentialFinding[] => (states.includes(state) ? [] : [finding(4, path, `${state} is not a state of ${lifecycle["state-field"]}`)]);
  const reached = reachable(lifecycle.initial, transitions);
  return [
    ...known(lifecycle.initial, "/lifecycle/initial"),
    ...lifecycle.terminal.flatMap((state, at) => known(state, `/lifecycle/terminal/${at}`)),
    ...transitions.flatMap((transition, index) => [...sources(transition, index).flatMap(([state, path]) => known(state, path)), ...known(transition.to, `/transitions/${index}/to`)]),
    ...states.flatMap((state, at) => (reached.has(String(state)) ? [] : [finding(4, `/shape/${lifecycle["state-field"]}/enum/${at}`, `${String(state)} cannot be reached from ${lifecycle.initial}`)])),
    ...transitions.flatMap((transition, index) =>
      sources(transition, index).flatMap(([state, path]) => (lifecycle.terminal.includes(state) ? [finding(4, path, `${transition.command} leaves the terminal state ${state}`)] : [])),
    ),
  ];
};

export const checkStructure = (contract: Contract): ReferentialFinding[] => {
  const parts = contract as Parts;
  return [...uniqueRuleIds(parts), ...guardsNamePreconditions(parts), ...uniqueCommands(parts), ...lifecycleRules(parts)];
};
