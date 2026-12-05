export const EFFECTS = ["none", "additive", "modify", "remove"] as const;
export type Effect = (typeof EFFECTS)[number];

export const TRAILER_KEYS = ["Effect", "Flag", "Reversible", "Incident", "Split-Of", "Risk-Score", "Risk-Band", "Docs", "Decision"];

export interface Message {
  header: string;
  type: string | undefined;
  scope: string | undefined;
  breaking: boolean;
  body: string;
  trailers: [string, string][];
}

const TRAILER = /^([A-Za-z0-9][A-Za-z0-9-]*): (.+)$/;

export const parseMessage = (raw: string): Message => {
  const text = raw.replace(/\r\n/g, "\n").replace(/^#.*$/gm, "").trim();
  const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const header = (paragraphs.shift() ?? "").split("\n")[0];
  const last = paragraphs[paragraphs.length - 1];
  let trailers: [string, string][] = [];
  if (last !== undefined && last.split("\n").every((line) => TRAILER.test(line))) {
    trailers = last.split("\n").map((line) => {
      const match = TRAILER.exec(line);
      return [match![1], match![2].trim()];
    });
    paragraphs.pop();
  }
  const parsed = /^(\w+)(?:\(([^)]*)\))?(!)?: /.exec(header);
  return {
    header,
    type: parsed?.[1],
    scope: parsed?.[2],
    breaking: parsed?.[3] === "!",
    body: paragraphs.join("\n\n"),
    trailers,
  };
};

export const trailerValues = (message: Message, key: string): string[] =>
  message.trailers.filter(([k]) => k.toLowerCase() === key.toLowerCase()).map(([, v]) => v);

export const declaredEffect = (message: Message): Effect | undefined => {
  const values = trailerValues(message, "Effect");
  return values.length === 1 && (EFFECTS as readonly string[]).includes(values[0]) ? (values[0] as Effect) : undefined;
};

const COMPAT: Record<string, Effect[]> = {
  style: ["none"],
  refactor: ["none"],
  docs: ["none"],
  test: ["none"],
  build: ["none"],
  ci: ["none"],
  chore: ["none", "modify", "remove"],
  feat: ["additive", "modify"],
  fix: ["modify"],
  perf: ["none", "modify"],
  instruction: ["modify", "remove"],
  revert: ["none", "additive", "modify", "remove"],
};

export const allowedEffects = (message: Message): Effect[] => {
  if (message.type === "revert") return COMPAT.revert;
  if (message.breaking) return ["modify", "remove"];
  return COMPAT[message.type ?? ""] ?? [];
};

export interface Problem {
  rule: string;
  message: string;
}

export const lintTrailers = (raw: string): Problem[] => {
  const message = parseMessage(raw);
  const problems: Problem[] = [];
  const effects = trailerValues(message, "Effect");
  if (effects.length !== 1) {
    problems.push({ rule: "trailer-effect-required", message: `needs exactly one Effect: trailer, found ${effects.length}` });
  } else if (!(EFFECTS as readonly string[]).includes(effects[0])) {
    problems.push({ rule: "trailer-effect-required", message: `Effect: must be one of ${EFFECTS.join(", ")}` });
  } else if (!allowedEffects(message).includes(effects[0] as Effect)) {
    const allowed = allowedEffects(message);
    problems.push({
      rule: "trailer-effect-type-compat",
      message: `${message.type ?? "this type"}${message.breaking ? "!" : ""} allows Effect: ${allowed.length > 0 ? allowed.join(" or ") : "nothing"}, not ${effects[0]}`,
    });
  }
  for (const flag of trailerValues(message, "Flag")) {
    if (!/^[a-z0-9_.-]+$/.test(flag)) problems.push({ rule: "trailer-flag-format", message: `Flag: ${flag} must match ^[a-z0-9_.-]+$` });
  }
  for (const value of trailerValues(message, "Reversible")) {
    if (value !== "yes" && value !== "no") problems.push({ rule: "trailer-reversible-enum", message: "Reversible: must be yes or no" });
  }
  for (const value of trailerValues(message, "Docs")) {
    if (value !== "unchanged") problems.push({ rule: "trailer-docs-enum", message: "Docs: must be unchanged" });
  }
  for (const value of trailerValues(message, "Decision")) {
    if (!/^\d{4}$/.test(value)) problems.push({ rule: "trailer-decision-format", message: `Decision: ${value} must be the four-digit number of a decision record` });
  }
  return problems;
};

export const lintFooter = (raw: string): Problem[] => {
  const message = parseMessage(raw);
  const unknown = message.trailers.filter(([key]) => !TRAILER_KEYS.some((k) => k.toLowerCase() === key.toLowerCase()));
  return unknown.map(([key]) => ({ rule: "trailer-known", message: `${key}: is not an allowed trailer (${TRAILER_KEYS.join(", ")})` }));
};

export const lintBody = (raw: string): Problem[] =>
  parseMessage(raw).body.trim() === "" ? [{ rule: "body-required", message: "the body must say why the change matters" }] : [];
