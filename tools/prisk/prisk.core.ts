import { CoverageResultSchema, CoverageSchema, DependencyDiffSchema, GlobRuleSchema, HunksSchema, ChangeEntriesSchema, ImportNextSchema, LogicResultSchema, OccurrenceResultSchema, RegistrySchema, MessageSchema, type Message, type PriskCore, type Problem, ProblemsSchema, type Problems, SurfacePickSchema, TierPickSchema, type Trailer, ValuesSchema } from "./prisk.gen.ts";
import { cast, Decimal, valueOf } from "./runtime.ts";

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

const SURFACES = ["schema", "contract", "instruction", "config", "deps", "code", "build", "test", "docs"];
const DESTRUCTIVE = [/\bDROP\b/i, /\bRENAME\b/i, /\bALTER\s+(?:TABLE\s+\S+\s+)?(?:ALTER\s+)?COLUMN\s+\S+\s+(?:SET\s+DATA\s+)?TYPE\b/i, /\bUPDATE\b/i, /\bDELETE\b/i];
const ADDITIVE = [/^\s*CREATE\s+TABLE\b/i, /^\s*ALTER\s+TABLE\s+\S+\s+ADD\s+(?:COLUMN\s+)?(?!.*\bNOT\s+NULL\b(?!.*\bDEFAULT\b))/i, /^\s*CREATE\s+(?:UNIQUE\s+)?INDEX\s+CONCURRENTLY\b/i];
const IMPORT = /^@(\S+)\s*$/;

const normalized = (path: string): string => {
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part !== "..") parts.push(part);
    else if (parts.length === 0) return "";
    else parts.pop();
  }
  return parts.join("/");
};

const folderOf = (path: string): string => path.slice(0, Math.max(0, path.lastIndexOf("/")));

const importsOf = (path: string, text: string): string[] =>
  text.split("\n").flatMap((line) => {
    const found = IMPORT.exec(line.trim());
    if (found === null) return [];
    const [, target = ""] = found;
    return [normalized(`${folderOf(path)}/${target}`)];
  });

const HUNK = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
const FIELDS = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"];
const LOCKFILES = new Map([
  ["package-lock.json", "package.json"],
  ["npm-shrinkwrap.json", "package.json"],
  ["yarn.lock", "package.json"],
  ["pnpm-lock.yaml", "package.json"],
  ["go.sum", "go.mod"],
  ["Cargo.lock", "Cargo.toml"],
  ["poetry.lock", "pyproject.toml"],
  ["Gemfile.lock", "Gemfile"],
]);
const HASH = /\.(?:py|sh|bash|ya?ml|toml|ini|rb|tf|cfg|conf)$|(?:^|\/)(?:Makefile|Dockerfile|\.gitignore|\.gitattributes)$/;
const DASH = /\.sql$/;
const MARKUP = /\.(?:md|html?|xml|svg|vue)$/;

const decimal = (value: number): Decimal => Decimal.of(String(value));

const posixNormal = (path: string): string => {
  const absolute = path.startsWith("/");
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part !== "..") parts.push(part);
    else if (parts.length > 0 && parts.at(-1) !== "..") parts.pop();
    else if (!absolute) parts.push(part);
  }
  return `${absolute ? "/" : ""}${parts.join("/")}`;
};

const recordOf = (value: unknown): Map<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? new Map(Object.entries(value)) : new Map();

const parsed = (text: string | undefined): unknown => {
  try {
    return JSON.parse(text ?? "");
  } catch {
    return undefined;
  }
};

const direct = (text: string | undefined): Map<string, string> => {
  const manifest = recordOf(parsed(text));
  return new Map(FIELDS.flatMap((field) => [...recordOf(manifest.get(field)).entries()].map(([name, range]): [string, string] => [name, String(range)])));
};

const lineComment = (path: string, text: string): boolean => {
  const trimmed = text.trim();
  if (HASH.test(path)) return trimmed.startsWith("#") || (path.endsWith(".ini") && trimmed.startsWith(";"));
  if (DASH.test(path)) return trimmed.startsWith("--");
  if (MARKUP.test(path)) return /^<!--.*-->$/.test(trimmed);
  return false;
};

interface PlainLine {
  number: Decimal;
  text: string;
}

const meaningful = (path: string, lines: readonly PlainLine[], code: readonly Decimal[] | undefined): PlainLine[] =>
  lines.filter((line) => line.text.trim() !== "" && (code === undefined ? !lineComment(path, line.text) : code.some((number) => number.equals(line.number))));

const squash = (text: string): string => text.replace(/\s+/g, "");

const unpaired = (lines: PlainLine[], others: PlainLine[]): PlainLine[] => {
  const pool = new Map<string, number>();
  for (const line of others) pool.set(squash(line.text), (pool.get(squash(line.text)) ?? 0) + 1);
  return lines.filter((line) => {
    const left = pool.get(squash(line.text));
    if (left === undefined || left === 0) return true;
    pool.set(squash(line.text), left - 1);
    return false;
  });
};

const onOf = (json: string): boolean => {
  const value = parsed(json);
  const fallback = typeof value === "object" && value !== null && !Array.isArray(value) ? recordOf(value).get("default") : value;
  return fallback === true || fallback === "on" || fallback === "true";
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
  globRule: ({ pattern }) => {
    const negated = pattern.startsWith("!");
    const body = (negated ? pattern.slice(1) : pattern).replace(/\/$/, "");
    const glob = body.startsWith("/") ? body.slice(1) : body.includes("/") ? body : `**/${body}`;
    return cast(GlobRuleSchema, { negated, glob }, `${OPERATION}glob-rule`);
  },
  globsMatch: ({ hits }) => hits.reduce((matched: boolean, { negated, hit }) => (hit ? !negated : matched), false),
  pickSurface: ({ matched, fallback }) => {
    const surface = SURFACES.find((name) => valueOf(matched, name) === true);
    return cast(SurfacePickSchema, { surface: surface ?? fallback, matched: surface !== undefined }, `${OPERATION}pick-surface`);
  },
  pickTier: ({ tiers, fallback }) => {
    const [best] = tiers
      .filter(({ matched }) => matched)
      .map(({ tier }) => tier)
      .sort((left, right) => right.compare(left));
    return cast(TierPickSchema, { tier: best ?? fallback, matched: best !== undefined }, `${OPERATION}pick-tier`);
  },
  importStep: ({ existing, found, texts }) => {
    const known = new Set(found);
    const fresh = [...new Set(texts.flatMap(({ path, text }) => importsOf(path, text)))].filter((target) => existing.includes(target) && !known.has(target)).sort();
    return cast(ImportNextSchema, { found: [...found, ...fresh].sort(), fresh }, `${OPERATION}import-step`);
  },
  destructiveSchema: ({ lines }) =>
    cast(
      ValuesSchema,
      lines.filter((line) => DESTRUCTIVE.some((pattern) => pattern.test(line)) || (/\bNOT\s+NULL\b/i.test(line) && !/\bDEFAULT\b/i.test(line) && /\b(?:ADD|ALTER)\b/i.test(line))).map((line) => line.trim()),
      `${OPERATION}destructive-schema`,
    ),
  additiveSchema: ({ text }) =>
    text
      .replace(/--.*$/gm, "")
      .split(";")
      .map((statement) => statement.replace(/\s+/g, " ").trim())
      .filter((statement) => statement !== "")
      .every((statement) => ADDITIVE.some((pattern) => pattern.test(statement))),
  parseHunks: ({ patch }) => {
    const added: PlainLine[] = [];
    const deleted: PlainLine[] = [];
    let at: { old: number; now: number } | undefined;
    for (const line of patch.split("\n")) {
      const hunk = HUNK.exec(line);
      if (hunk !== null) {
        const [, from = "", to = ""] = hunk;
        at = { old: Number(from), now: Number(to) };
      } else if (at !== undefined && line.startsWith("+")) added.push({ number: decimal(at.now++), text: line.slice(1) });
      else if (at !== undefined && line.startsWith("-")) deleted.push({ number: decimal(at.old++), text: line.slice(1) });
      else if (at !== undefined && line.startsWith(" ")) at = { old: at.old + 1, now: at.now + 1 };
    }
    return cast(HunksSchema, { added, deleted }, `${OPERATION}parse-hunks`);
  },
  parseNameStatus: ({ fields }) => {
    const entries: { status: string; "old-path": string; path: string }[] = [];
    const rest = [...fields];
    for (let code = rest.shift(); code !== undefined && rest.length > 0; code = rest.shift()) {
      const first = rest.shift() ?? "";
      if (code.startsWith("R")) entries.push({ status: "R", "old-path": first, path: rest.shift() ?? "" });
      else entries.push({ status: code === "A" || code === "D" ? code : "M", "old-path": first, path: first });
    }
    return cast(ChangeEntriesSchema, entries, `${OPERATION}parse-name-status`);
  },
  parseLcov: ({ text, root }) => {
    const files = new Map<string, Map<number, number>>();
    const prefix = root.endsWith("/") ? root : `${root}/`;
    let current: Map<number, number> | undefined;
    for (const raw of text.split("\n")) {
      const line = raw.trim();
      if (line.startsWith("SF:")) {
        const named = line.slice(3).replace(/\\/g, "/");
        const path = posixNormal(named.startsWith(prefix) ? named.slice(prefix.length) : named);
        current = files.get(path) ?? new Map<number, number>();
        files.set(path, current);
      } else if (line.startsWith("DA:") && current !== undefined) {
        const [number = "", hits = ""] = line.slice(3).split(",");
        current.set(Number(number), Math.max(current.get(Number(number)) ?? Number(hits), Number(hits)));
      } else if (line === "end_of_record") current = undefined;
    }
    const coverage = [...files.keys()].sort().map((path) => {
      const lines = files.get(path) ?? new Map<number, number>();
      return { path, lines: [...lines.entries()].sort(([left], [right]) => left - right).map(([line, hits]) => ({ line: decimal(line), hits: decimal(hits) })) };
    });
    return cast(CoverageSchema, coverage, `${OPERATION}parse-lcov`);
  },
  diffCoverage: ({ coverage, path, added }) => {
    const file = coverage.find((found) => found.path === path);
    const executable = file === undefined ? [] : added.flatMap((number) => file.lines.filter((line) => line.line.equals(number)));
    const covered = executable.filter((line) => line.hits.compare(Decimal.of("0")) > 0).length;
    const percent = executable.length === 0 ? 100 : Math.floor((covered * 100) / executable.length);
    return cast(CoverageResultSchema, { measured: file !== undefined, percent: decimal(file === undefined ? 0 : percent) }, `${OPERATION}diff-coverage`);
  },
  manifestOf: ({ path }) => {
    const slash = path.lastIndexOf("/");
    const manifest = LOCKFILES.get(path.slice(slash + 1));
    return manifest === undefined ? "" : `${path.slice(0, slash + 1)}${manifest}`;
  },
  dependencyDiff: ({ base, head }) => {
    const before = direct(base);
    const after = direct(head);
    const names = [...new Set([...before.keys(), ...after.keys()])].sort();
    return cast(
      DependencyDiffSchema,
      {
        added: names.filter((name) => !before.has(name)),
        removed: names.filter((name) => !after.has(name)),
        bumped: names.flatMap((name) => {
          const from = before.get(name);
          const to = after.get(name);
          return from === undefined || to === undefined || from === to ? [] : [{ name, from, to }];
        }),
      },
      `${OPERATION}dependency-diff`,
    );
  },
  dependencyOccurrence: ({ added, removed, bumped }) => {
    const total = added.length + removed.length + bumped.length;
    const occurrence = total > 5 ? 5 : total > 1 || added.length > 0 || bumped.some((bump) => bump.major) ? 4 : 3;
    return cast(OccurrenceResultSchema, { changed: total > 0, occurrence: decimal(total === 0 ? 0 : occurrence) }, `${OPERATION}dependency-occurrence`);
  },
  logicLines: ({ path, "old-path": oldPath, added: addedLines, deleted: deletedLines, "added-code": addedCode, "deleted-code": deletedCode }) => {
    const added = meaningful(path, addedLines, addedCode);
    const deleted = meaningful(oldPath, deletedLines, deletedCode);
    const keptAdded = unpaired(added, deleted);
    const keptDeleted = unpaired(deleted, added);
    return cast(LogicResultSchema, { added: keptAdded, deleted: keptDeleted, count: decimal(keptAdded.length + keptDeleted.length) }, `${OPERATION}logic-lines`);
  },
  readRegistry: ({ entries }) => cast(RegistrySchema, entries.map(({ key, json }) => ({ key, on: onOf(json) })), `${OPERATION}read-registry`),
  flagFlips: ({ base, head }) =>
    cast(
      ValuesSchema,
      head
        .filter((flag) => flag.on && base.some((old) => old.key === flag.key && !old.on))
        .map((flag) => flag.key)
        .sort(),
      `${OPERATION}flag-flips`,
    ),
  removedFlags: ({ base, head }) =>
    cast(
      ValuesSchema,
      base
        .filter((flag) => !head.some((now) => now.key === flag.key))
        .map((flag) => flag.key)
        .sort(),
      `${OPERATION}removed-flags`,
    ),
  onlyValuesChanged: ({ base, head }) => base.length === head.length && base.every((flag) => head.some((now) => now.key === flag.key)),
  lintBody: ({ raw }) => listed(read(raw).body.trim() === "" ? [problem("body-required", "the body must say why the change matters")] : [], "lint-body"),
};
