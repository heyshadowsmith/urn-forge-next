import { closest } from "./contract/closest.ts";

export interface FormOf {
  words: readonly string[];
  options: string;
  target: string;
}

const VALUED = ["--out", "--base"];
const told = (words: readonly string[], message: string, fix: string, usage: string[]): string => `${["urn-smith", ...words].join(" ")}\n  ${message}\n  fix: ${fix}\n${usage.map((line) => `  ${line}\n`).join("")}`;
const orList = (names: readonly string[]): string => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} or ${names.at(-1)!}`);

export const wrongUsage = (words: readonly string[], forms: readonly FormOf[]): string => {
  const [first = "", second = ""] = words;
  const start = `Must start with ${orList([...new Set(forms.map((form) => form.words.slice(0, 1).join("")))])}`;
  if (words.length === 0) return told(words, start, "Run urn-smith --help, which has all that you need to start", []);
  const group = forms.filter((form) => form.words[0] === first);
  if (group.length === 0) {
    const starts = [...new Set(forms.map((form) => form.words[0]!))];
    const near = closest(first, starts);
    return told(words, start, near === undefined ? "Run urn-smith --help to see what each command does" : `Write ${near} in place of ${first}`, []);
  }
  const form = group.find((each) => each.words.length === 1 || each.words[1] === second);
  if (form === undefined) {
    const seconds = group.map((each) => each.words[1]!);
    const near = closest(second, seconds);
    return told(words, `Must say what to ${first}: ${orList(seconds)}`, near === undefined ? `Write one of these after ${first}. To run every check and test, write urn-smith verify ${words.slice(1).join(" ") || "<folder>"}` : `Write ${near} in place of ${second}`, [`help: urn-smith ${first} --help`]);
  }
  const name = form.words.join(" ");
  const usage = [`usage: urn-smith ${name} ${form.options}${form.target}`, `help:  urn-smith ${name} --help`];
  const takes = ["--strict", ...VALUED].filter((option) => form.options.includes(option));
  const tail = words.slice(form.words.length);
  if (tail.includes("--help")) return told(words, "Must have --help right after the command", `Write urn-smith ${name} --help`, []);
  const given = new Map<string, string>();
  const targets: string[] = [];
  for (let index = 0; index < tail.length; index += 1) {
    const word = tail[index]!;
    if (!word.startsWith("--")) targets.push(word);
    else if (!takes.includes(word)) return told(words, takes.length === 0 ? "Must have no option, because this command takes none" : `Must have only the options of this command: ${takes.join(" and ")}`, `Remove ${word}`, usage);
    else if (!VALUED.includes(word)) given.set(word, "");
    else if (tail[index + 1]?.startsWith("--") === false) given.set(word, tail[(index += 1)]!);
    else return told(words, `Must have ${word === "--out" ? "a folder" : "a Git ref"} after ${word}`, `Write urn-smith ${name} ${form.options}${form.target}`, usage);
  }
  const isStub = form.target.startsWith("urn:");
  if (isStub && (targets.length !== 1 || !/^urn:[^:/\s]+:[^:/\s]+$/u.test(targets[0]!)))
    return told(words, "Must end with one name in the form urn:<namespace>:<domain>, such as urn:acme:billing", `Write urn-smith ${name} --out ${given.get("--out") ?? "<contract folder>"} urn:<namespace>:<domain>`, usage);
  const noOut = takes.includes("--out") && !given.has("--out");
  if (noOut) given.set("--out", isStub ? "<contract folder>" : (targets[0] ?? "<contract folder>"));
  const options = takes.filter((option) => given.has(option)).flatMap((option) => (given.get(option) === "" ? [option] : [option, given.get(option)!]));
  const right = `Write ${["urn-smith", name, ...options, ...(targets.length === 0 ? ["<file or folder>"] : targets)].join(" ")}`;
  if (noOut) return told(words, "Must have --out with the folder to write to", right, usage);
  if (targets.length === 0) return told(words, "Must end with a file or a folder", right, usage);
  return told(words, "Must have its options before the files and folders, and --strict first", right, usage);
};
