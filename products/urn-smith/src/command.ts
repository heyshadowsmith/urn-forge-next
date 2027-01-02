import { wrongUsage } from "./wrong-usage.ts";

type StrictKind = "check-contract" | "test-inputs";
type OutKind = "generate-code" | "generate-implementation-stub" | "generate-scenario-stubs";
type PathsKind = "check-scenarios" | "check-coverage" | "check-types" | "check-purity" | "check-waivers" | "test-scenarios";

export type StrictCommand = { kind: StrictKind; strict: boolean; paths: string[] };
export type OutCommand = { kind: OutKind; out: string; paths: string[] };
export type PathsCommand = { kind: PathsKind; paths: string[] };
export type BaseCommand = { kind: "challenge-scenarios"; base: string; paths: string[] };
export type VerifyCommand = { kind: "verify"; strict: boolean; base: string; paths: string[] };

export type StubCommand = { kind: "generate-contract-stub"; out: string; namespace: string; domain: string };

export type Command = StubCommand | StrictCommand | OutCommand | PathsCommand | BaseCommand | VerifyCommand;

export interface RunResult {
  understood: boolean;
  strict: boolean;
  errors: boolean;
  warnings: boolean;
}

interface Given {
  strict: boolean;
  out: string | undefined;
  base: string | undefined;
  paths: string[];
}

interface CommandForm {
  kind: Command["kind"];
  options: string;
  target?: string;
  read: (given: Given) => Command | undefined;
}

const STRICT = "[--strict] ";
const OUT = "--out <contract folder> ";
const BASE = "[--base <ref>] ";

const strictForm = (kind: StrictKind): CommandForm => ({
  kind,
  options: STRICT,
  read: ({ strict, out, base, paths }) => (out === undefined && base === undefined ? { kind, strict, paths } : undefined),
});

const outForm = (kind: OutKind): CommandForm => ({
  kind,
  options: OUT,
  read: ({ strict, out, paths }) => (out === undefined || strict ? undefined : { kind, out, paths }),
});

const pathsForm = (kind: PathsKind): CommandForm => ({
  kind,
  options: "",
  read: ({ strict, out, base, paths }) => (strict || out !== undefined || base !== undefined ? undefined : { kind, paths }),
});

const CONTRACT_URN = /^urn:([^:/\s]+):([^:/\s]+)$/u;

const FORMS: readonly CommandForm[] = [
  {
    kind: "generate-contract-stub",
    options: OUT,
    target: "urn:<namespace>:<domain>",
    read: ({ strict, out, paths }) => {
      const name = CONTRACT_URN.exec(paths[0]!);
      return strict || out === undefined || paths.length > 1 || name === null ? undefined : { kind: "generate-contract-stub", out, namespace: name[1]!, domain: name[2]! };
    },
  },
  strictForm("check-contract"),
  outForm("generate-code"),
  outForm("generate-implementation-stub"),
  outForm("generate-scenario-stubs"),
  pathsForm("check-scenarios"),
  pathsForm("check-coverage"),
  pathsForm("check-types"),
  pathsForm("check-purity"),
  pathsForm("check-waivers"),
  pathsForm("test-scenarios"),
  strictForm("test-inputs"),
  {
    kind: "challenge-scenarios",
    options: BASE,
    read: ({ strict, out, base, paths }) => (strict || out !== undefined ? undefined : { kind: "challenge-scenarios", base: base ?? "HEAD", paths }),
  },
  {
    kind: "verify",
    options: `${STRICT}${BASE}`,
    read: ({ strict, out, base, paths }) => (out === undefined ? { kind: "verify", strict, base: base ?? "HEAD", paths } : undefined),
  },
];

export const nameOf = ({ kind }: Pick<CommandForm, "kind">): string => kind.replace("-", " ");
const wordsOf = (form: CommandForm): string[] => nameOf(form).split(" ");

const startsWith = (words: readonly string[], start: readonly string[]): boolean => start.every((word, index) => word === words[index]);

const formsFrom = (start: readonly string[]): CommandForm[] => FORMS.filter((form) => startsWith(wordsOf(form), start));

export const helpAsked = (words: readonly string[]): boolean => words.includes("--help") && formsFrom(words.slice(0, words.indexOf("--help"))).length > 0;

export const versionAsked = (words: readonly string[]): boolean => words.join(" ") === "--version";

const targetOf = ({ target = "<file or folder>..." }: CommandForm): string => target;

export const topicsOf = (words: readonly string[]): string[] => formsFrom(words.slice(0, words.indexOf("--help"))).map((form) => nameOf(form));

export const USAGES: ReadonlyMap<string, string> = new Map(FORMS.map((form) => [nameOf(form), `${nameOf(form)} ${form.options}${targetOf(form)}`]));

export const wrongUsageOf = (words: readonly string[]): string => wrongUsage(words, FORMS.map((form) => ({ words: wordsOf(form), options: form.options, target: targetOf(form) })));

const givenIn = (words: readonly string[]): Given | undefined => {
  const strict = words[0] === "--strict";
  const rest = strict ? words.slice(1) : words;
  const [option, value, ...others] = rest;
  const valued = option === "--out" || option === "--base";
  const paths = valued ? others : [...rest];
  if (paths.length === 0 || paths.some((word) => word.startsWith("--")) || (valued && value?.startsWith("--") !== false)) return undefined;
  return { strict, out: option === "--out" ? value : undefined, base: option === "--base" ? value : undefined, paths };
};

export const commandOf = (words: readonly string[]): Command | undefined => {
  const form = FORMS.find((each) => startsWith(words, wordsOf(each)));
  const given = form === undefined ? undefined : givenIn(words.slice(wordsOf(form).length));
  return given === undefined ? undefined : form?.read(given);
};

export const exitCodeOf = ({ understood, strict, errors, warnings }: RunResult): 0 | 1 | 2 => {
  if (!understood) return 2;
  return errors || (strict && warnings) ? 1 : 0;
};
