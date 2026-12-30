import { closest } from "./contract/closest.ts";

export interface FormOf {
  words: readonly string[];
  options: string;
  target: string;
}

const HELP = "help: urn-smith --help";
const VALUED = ["--out", "--base"];
const told = (words: readonly string[], message: string, ...facts: string[]): string => [["urn-smith", ...words].join(" "), ...[message, ...facts].map((line) => `  ${line}`), ""].join("\n");
const nearestTo = (given: string, names: string[]): string[] => {
  const nearest = closest(given, names);
  return nearest === undefined ? [] : [`nearest: ${nearest}`];
};
const orList = (names: readonly string[]): string => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} or ${names.at(-1)!}`);

export const wrongUsage = (words: readonly string[], forms: readonly FormOf[]): string => {
  const [first = "", second = ""] = words;
  const start = `Must start with ${orList([...new Set(forms.map((form) => form.words.slice(0, 1).join("")))])}`;
  if (words.length === 0) return told(words, start, HELP);
  const group = forms.filter((form) => form.words[0] === first);
  if (group.length === 0) return told(words, start, ...nearestTo(first, [...new Set(forms.map((form) => form.words[0]!))]), HELP);
  const form = group.find((each) => each.words.length === 1 || each.words[1] === second);
  if (form === undefined) {
    const seconds = group.map((each) => each.words[1]!);
    return told(words, `Must say what to ${first}: ${orList(seconds)}`, ...nearestTo(second, seconds), `help: urn-smith ${first} --help`);
  }
  const name = form.words.join(" ");
  const usage = [`usage: urn-smith ${name} ${form.options}${form.target}`, `help:  urn-smith ${name} --help`];
  const takes = ["--strict", ...VALUED].filter((option) => form.options.includes(option));
  const tail = words.slice(form.words.length);
  if (tail.includes("--help")) return told(words, "Must have --help right after the command", `fix: Write urn-smith ${name} --help`);
  const given = new Map<string, string>();
  const targets: string[] = [];
  for (let index = 0; index < tail.length; index += 1) {
    const word = tail[index]!;
    if (!word.startsWith("--")) targets.push(word);
    else if (!takes.includes(word)) return told(words, takes.length === 0 ? "Must have no option, because this command takes none" : `Must have only the options of this command: ${takes.join(" and ")}`, `found: ${word}`, ...usage);
    else if (!VALUED.includes(word)) given.set(word, "");
    else if (tail[index + 1]?.startsWith("--") === false) given.set(word, tail[(index += 1)]!);
    else return told(words, `Must have ${word === "--out" ? "a folder" : "a Git ref"} after ${word}`, ...usage);
  }
  const isStub = form.target.startsWith("urn:");
  if (isStub && (targets.length !== 1 || !/^urn:[^:/\s]+:[^:/\s]+$/u.test(targets[0]!)))
    return told(words, "Must end with one name in the form urn:<namespace>:<domain>, such as urn:acme:billing", ...usage);
  if (takes.includes("--out") && !given.has("--out")) return told(words, "Must have --out with the folder to write to", ...usage);
  if (targets.length === 0) return told(words, "Must end with a file or a folder", ...usage);
  const options = takes.filter((option) => given.has(option)).flatMap((option) => (given.get(option) === "" ? [option] : [option, given.get(option)!]));
  return told(words, "Must have its options before the files and folders, and --strict first", `fix: Write ${["urn-smith", name, ...options, ...targets].join(" ")}`, ...usage);
};
