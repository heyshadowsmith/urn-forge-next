import { MessageSchema, type Message, type PriskCore, type Problem, ProblemsSchema, type Problems, type Trailer, ValuesSchema } from "./prisk.gen.ts";
import { cast } from "./runtime.ts";

const OPERATION = "urn:urn-smith-tools:prisk:operation:";
const EFFECTS = ["none", "additive", "modify", "remove"];
const KNOWN = ["Effect", "Flag", "Reversible", "Incident", "Split-Of", "Risk-Score", "Risk-Band", "Docs", "Decision"];
const TRAILER = /^([A-Za-z0-9][A-Za-z0-9-]*): (.+)$/;
const HEADER = /^(\w+)(?:\(([^)]*)\))?(!)?: /;
const ALLOWED = new Map([
  ["style", ["none"]],
  ["refactor", ["none"]],
  ["docs", ["none"]],
  ["test", ["none"]],
  ["build", ["none"]],
  ["ci", ["none"]],
  ["chore", ["none", "modify", "remove"]],
  ["feat", ["additive", "modify"]],
  ["fix", ["modify"]],
  ["perf", ["none", "modify"]],
  ["instruction", ["modify", "remove"]],
  ["revert", ["none", "additive", "modify", "remove"]],
]);

const read = (raw: string): Message => {
  const text = raw.replace(/\r\n/g, "\n").replace(/^#.*$/gm, "").trim();
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== "");
  const [first = "", ...rest] = paragraphs;
  const [header = ""] = first.split("\n");
  const last = rest.at(-1);
  const lines = last === undefined ? [] : last.split("\n");
  const trailing = lines.every((line) => TRAILER.test(line));
  const trailers = trailing ? lines.map((line): { key: string; value: string } => {
    const [, key = "", value = ""] = TRAILER.exec(line) ?? [];
    return { key, value: value.trim() };
  }) : [];
  const body = (trailing ? rest.slice(0, -1) : rest).join("\n\n");
  const [, type, scope, bang] = HEADER.exec(header) ?? [];
  return cast(MessageSchema, { header, ...(type === undefined ? {} : { type }), ...(scope === undefined ? {} : { scope }), breaking: bang === "!", body, trailers }, `${OPERATION}parse-message`);
};

const valuesOf = (message: Message, key: string): string[] =>
  message.trailers.filter((trailer: Trailer) => trailer.key.toLowerCase() === key.toLowerCase()).map((trailer: Trailer) => trailer.value);

const declared = (message: Message): string => {
  const [only, ...more] = valuesOf(message, "Effect");
  return only !== undefined && more.length === 0 && EFFECTS.includes(only) ? only : "";
};

const allowedEffects = (message: Message): string[] => {
  if (message.type === "revert") return ALLOWED.get("revert") ?? [];
  if (message.breaking) return ["modify", "remove"];
  return ALLOWED.get(message.type ?? "") ?? [];
};

const problem = (rule: string, message: string): Problem => ({ rule, message }) as Problem;

const effectProblems = (message: Message): Problem[] => {
  const effects = valuesOf(message, "Effect");
  const [effect = ""] = effects;
  if (effects.length !== 1) return [problem("trailer-effect-required", `needs exactly one Effect: trailer, found ${String(effects.length)}`)];
  if (!EFFECTS.includes(effect)) return [problem("trailer-effect-required", `Effect: must be one of ${EFFECTS.join(", ")}`)];
  const allowed = allowedEffects(message);
  if (allowed.includes(effect)) return [];
  const named = `${message.type ?? "this type"}${message.breaking ? "!" : ""}`;
  return [problem("trailer-effect-type-compat", `${named} allows Effect: ${allowed.length > 0 ? allowed.join(" or ") : "nothing"}, not ${effect}`)];
};

const listed = (problems: Problem[], operation: string): Problems => cast(ProblemsSchema, problems, `${OPERATION}${operation}`);

export const core: PriskCore = {
  parseMessage: ({ raw }) => read(raw),
  trailerValues: ({ message, key }) => cast(ValuesSchema, valuesOf(message, key), `${OPERATION}trailer-values`),
  hasDeclaredEffect: ({ message }) => declared(message) !== "",
  declaredEffect: ({ message }) => declared(message),
  lintTrailers: ({ raw }) => {
    const message = read(raw);
    return listed(
      [
        ...effectProblems(message),
        ...valuesOf(message, "Flag")
          .filter((flag) => !/^[a-z0-9_.-]+$/.test(flag))
          .map((flag) => problem("trailer-flag-format", `Flag: ${flag} must match ^[a-z0-9_.-]+$`)),
        ...valuesOf(message, "Reversible")
          .filter((value) => value !== "yes" && value !== "no")
          .map(() => problem("trailer-reversible-enum", "Reversible: must be yes or no")),
        ...valuesOf(message, "Docs")
          .filter((value) => value !== "unchanged")
          .map(() => problem("trailer-docs-enum", "Docs: must be unchanged")),
        ...valuesOf(message, "Decision")
          .filter((value) => !/^\d{4}$/.test(value))
          .map((value) => problem("trailer-decision-format", `Decision: ${value} must be the four-digit number of a decision record`)),
      ],
      "lint-trailers",
    );
  },
  lintFooter: ({ raw }) =>
    listed(
      read(raw)
        .trailers.filter((trailer: Trailer) => !KNOWN.some((known) => known.toLowerCase() === trailer.key.toLowerCase()))
        .map((trailer: Trailer) => problem("trailer-known", `${trailer.key}: is not an allowed trailer (${KNOWN.join(", ")})`)),
      "lint-footer",
    ),
  lintBody: ({ raw }) => listed(read(raw).body.trim() === "" ? [problem("body-required", "the body must say why the change matters")] : [], "lint-body"),
};
