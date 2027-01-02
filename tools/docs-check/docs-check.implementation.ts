import { type Block, BlocksSchema, type DocLine, DocSchema, type DocsCheckImplementation, FailuresSchema, PathPatternsSchema, PrStatusSchema, ResolvedRefsSchema } from "./docs-check.generated.ts";
import { parseOrFail, Decimal } from "./runtime.ts";

const OPERATION = "urn:urn-smith-tools:docs-check:operation:";
const MARKER = "<!-- docs-check -->";
const FENCE = /^\s*(```|~~~)/;
const LINK = /(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const IMAGE = /!\[[^\]]*\]\(([^)\s]+)\)/g;
const CODE = /`([^`]+)`/g;
const HEADING = /^(#{1,6})\s+(.*)$/;

const TITLES = new Map([
  ["readme-required", "Folders without a README"],
  ["readme-lists-children", "READMEs that miss what is in their folder"],
  ["index-lists-pages", "Indexes that miss pages"],
  ["agents-imports-only", "AGENTS.md"],
  ["readme-shape", "READMEs that hold more than a purpose and lists"],
  ["index-shape", "Indexes that hold more than a purpose and lists"],
  ["page-summary", "Pages without a one-sentence summary"],
  ["decision-shape", "Decision records in the wrong shape"],
  ["vendored-dropped", "Dropped files that came back in a copied skill"],
  ["no-duplicates", "Facts written in two places"],
  ["links-resolve", "Broken links"],
  ["paths-exist", "Paths that do not exist"],
  ["scripts-exist", "npm scripts that do not exist"],
  ["drift", "Changes without a doc update"],
  ["decision-needed", "Changes without a decision record"],
]);

const count = (value: number): Decimal => Decimal.of(String(value));

const kindOf = (text: string): "list" | "table" | "other" | "paragraph" =>
  /^\s*([-*+]|\d+\.)\s/.test(text) ? "list" : /^\s*\|/.test(text) ? "table" : /^\s*(<|>)/.test(text) ? "other" : "paragraph";

const RULES = [...TITLES.keys()];
const DECISION_SECTIONS = ["Context", "Options considered", "Decision", "Consequences", "Code"];
const SHORT_MONTHS = ["04", "06", "09", "11"];

type Problem = { rule: string; path: string; line?: Decimal | undefined; message: string };

const whole = (value: Decimal): number => Number(value.toString());
const failed = (problems: Problem[], operation: string) => parseOrFail(FailuresSchema, problems, `${OPERATION}${operation}`);
const problem = (rule: string, path: string, line: Decimal | undefined, message: string): Problem => ({ rule, path, line, message });

const plain = (text: string): string =>
  text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/[*_~]/g, "")
    .replace(/^\s*(#{1,6}|[-*+]|\d+\.|>)\s+/, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const firstLine = (block: Block | undefined): Decimal | undefined => block?.lines.at(0)?.number;
const levelOf = (block: Block | undefined): string | undefined => block?.level?.toString();
const isH1 = (block: Block | undefined): boolean => levelOf(block) === "1";
const oneLineParagraph = (block: Block | undefined): boolean => block !== undefined && String(block.kind) === "paragraph" && block.lines.length === 1;
const opening = (all: readonly Block[]): { line: Decimal | undefined; h1: boolean; purpose: boolean } => {
  const [title, purpose] = all;
  return { line: firstLine(purpose) ?? firstLine(title), h1: isH1(title), purpose: oneLineParagraph(purpose) };
};

const isBanner = (block: Block): boolean => block.lines.every((line) => /^\s*<\/?(picture|source|img)\b/.test(line.text));

const readmeShape = (path: string, blocks: readonly Block[]): Problem[] => {
  const fail = (line: Decimal | undefined, message: string): Problem[] => [problem("readme-shape", path, line, message)];
  const all = blocks.slice(blocks.slice(0, 1).filter(isBanner).length);
  const start = opening(all);
  if (!start.h1) return fail(firstLine(all.at(0)), "a README starts with one H1");
  if (!start.purpose) return fail(start.line, "the H1 is followed by exactly one purpose sentence");
  let section: string | undefined;
  for (const block of all.slice(2)) {
    const line = firstLine(block);
    if (String(block.kind) === "heading") {
      if (levelOf(block) !== "2" || (block.title !== "Contents" && block.title !== "Dependencies")) {
        return fail(line, `only "## Contents" and "## Dependencies" sections are allowed; move "${block.title ?? ""}" to a page and link it`);
      }
      section = block.title;
    } else if (section === undefined || String(block.kind) !== "list") return fail(line, "everything after the purpose sentence is a list under ## Contents or ## Dependencies");
    else {
      const item = (text: string): boolean => /^[-*+]\s/.test(text);
      const bad = block.lines.find((line) => !item(line.text) || (section === "Contents" && !/^[-*+]\s+\[[^\]]+\]\([^)]+\)/.test(line.text)));
      if (bad !== undefined) return fail(bad.number, item(bad.text) ? "each Contents item starts with a link" : "each list item is one line");
    }
  }
  return [];
};

const indexShape = (path: string, all: readonly Block[]): Problem[] => {
  const fail = (line: Decimal | undefined, message: string): Problem[] => [problem("index-shape", path, line, message)];
  const start = opening(all);
  if (!start.h1) return fail(firstLine(all.at(0)), "an index starts with one H1");
  if (!start.purpose) return fail(start.line, "the H1 is followed by exactly one purpose sentence");
  const extra = all.slice(2).find((block) => String(block.kind) !== "heading" && String(block.kind) !== "list");
  return extra === undefined ? [] : fail(firstLine(extra), "after the purpose sentence, an index holds only headings and lists of links");
};

const pageSummary = (path: string, all: readonly Block[]): Problem[] => {
  const start = opening(all);
  if (!start.h1) return [problem("page-summary", path, firstLine(all.at(0)), "a page starts with one H1")];
  return start.purpose ? [] : [problem("page-summary", path, start.line, "the H1 is followed by a one-sentence summary")];
};

const shapeProblems = (layer: string) => (layer === "readme" ? readmeShape : layer === "index" ? indexShape : pageSummary);

const RECORD = /^\d{4}-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const dirOf = (path: string): string => path.split("/").slice(0, -1).join("/");
const joinPath = (dir: string, name: string): string => (dir === "" ? name : `${dir}/${name}`);
const relativePath = (from: string, to: string): string => {
  const source = from.split("/").filter((part) => part !== "");
  const target = to.split("/").filter((part) => part !== "");
  const shared = source.findIndex((part, index) => part !== target[index]);
  const common = shared === -1 ? source.length : shared;
  return [...source.slice(common).map(() => ".."), ...target.slice(common)].join("/");
};

const EXTENSION = /\.(?:md|mdx|ts|mts|cts|js|mjs|cjs|json|ya?ml|ini|sh|txt|toml)$/;
const NOT_A_PATH = /\s|:\/\/|^[-@$~]|[<>{}=|"'()]/;
const normalize = (path: string): string => {
  const absolute = path.startsWith("/");
  const parts = path.split("/").reduce<readonly string[]>((kept, part) => {
    if (part === "" || part === ".") return kept;
    if (part !== "..") return [...kept, part];
    if (kept.length > 0 && kept.at(-1) !== "..") return kept.slice(0, -1);
    return absolute ? kept : [...kept, part];
  }, []);
  return absolute && parts.length > 0 ? `/${parts.join("/")}` : parts.join("/");
};
const trimPath = (raw: string): string | undefined => {
  const target = raw.replace(/^\.\//, "");
  if (NOT_A_PATH.test(target) || target === "" || target === "/") return undefined;
  return target.replace(/\/$/, "").replace(/^\//, "");
};

const realDate = (text: string): boolean => {
  const found = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (found === null) return false;
  const [, year = "", month = "", day = ""] = found;
  const y = Number(year);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const days = month === "02" ? (leap ? 29 : 28) : SHORT_MONTHS.includes(month) ? 30 : 31;
  return Number(month) >= 1 && Number(month) <= 12 && Number(day) >= 1 && Number(day) <= days;
};

export const implementation: DocsCheckImplementation = {
  settingsInUse: ({ base, head }) => (head["repo-url"] === undefined ? base : { ...base, "repo-url": head["repo-url"] }),
  parseDoc: ({ text }) => {
    const all = text.replace(/\r\n/g, "\n").split("\n");
    const end = all.indexOf("---", 1);
    const frontmatter = all.at(0) === "---" && end !== -1;
    const body = all.map((line, index) => ({ number: count(index + 1), text: line })).slice(frontmatter ? end + 1 : 0);
    const prose: { number: Decimal; text: string }[] = [];
    const fenced: { number: Decimal; text: string }[] = [];
    let fence: string | undefined;
    for (const line of body) {
      const [, marker] = FENCE.exec(line.text) ?? [];
      if (fence !== undefined) {
        if (marker === fence) fence = undefined;
        else fenced.push(line);
      } else if (marker !== undefined) fence = marker;
      else prose.push(line);
    }
    const links = prose.flatMap((line) => {
      const withoutCode = line.text.replace(CODE, "");
      return [...withoutCode.matchAll(LINK), ...withoutCode.matchAll(IMAGE)].map(([, target = ""]) => ({ target, line: line.number }));
    });
    const code = prose.flatMap((line) => [...line.text.matchAll(CODE)].map(([, target = ""]) => ({ target, line: line.number })));
    return parseOrFail(DocSchema, { frontmatter, prose, fenced, links, code }, `${OPERATION}parse-doc`);
  },
  docBlocks: ({ prose }) => {
    const out: { kind: string; level?: Decimal; title?: string; lines: DocLine[] }[] = [];
    let current: { kind: string; lines: DocLine[] } | undefined;
    for (const line of prose) {
      const { text } = line;
      const [, hashes, title = ""] = HEADING.exec(text) ?? [];
      if (text.trim() === "") current = undefined;
      else if (hashes !== undefined) {
        out.push({ kind: "heading", level: count(hashes.length), title: title.trim(), lines: [line] });
        current = undefined;
      } else {
        const kind = kindOf(text);
        if (current !== undefined && (current.kind === kind || (current.kind === "list" && /^\s+\S/.test(text)))) current.lines.push(line);
        else {
          current = { kind, lines: [line] };
          out.push(current);
        }
      }
    }
    return parseOrFail(BlocksSchema, out, `${OPERATION}doc-blocks`);
  },
  plainText: ({ text }) => plain(text),
  docsComment: ({ mode, failures }) => {
    const problems = failures.length;
    const verdict =
      problems === 0
        ? "**Docs: `ok`.** Every fact has one home and every reference resolves."
        : `**Docs: \`${String(problems)} problem${problems === 1 ? "" : "s"}\`.** Run the \`knowledge-manager\` agent to close them.`;
    const rules = [...new Set(failures.map((failure) => String(failure.rule)))];
    return `${[
      MARKER,
      verdict,
      ...(String(mode) === "shadow" ? ["", "> [!NOTE]", "> Shadow mode: these problems are reported but not enforced."] : []),
      ...rules.flatMap((rule) => [...TITLES].filter(([name]) => name === rule)).flatMap(([rule, title]) => [
        "",
        `**${title}** (\`${rule}\`)`,
        "",
        ...failures
          .filter((failure) => String(failure.rule) === rule)
          .map((failure) => `- \`${failure.path}${failure.line === undefined ? "" : `:${failure.line.toString()}`}\` ${failure.message}`),
      ]),
    ].join("\n")}\n`;
  },
  sortFailures: ({ failures }) => {
    const paths = [...new Set(failures.map((failure) => failure.path))].sort();
    const lineOf = (line: Decimal | undefined): number => (line === undefined ? 0 : whole(line));
    return failed(
      [...failures].sort(
        (a, b) =>
          RULES.indexOf(String(a.rule)) - RULES.indexOf(String(b.rule)) || paths.indexOf(a.path) - paths.indexOf(b.path) || lineOf(a.line) - lineOf(b.line),
      ),
      "sort-failures",
    );
  },
  docShape: ({ path, layer, blocks }) => failed(shapeProblems(String(layer))(path, blocks), "doc-shape"),
  decisionShape: ({ path, prose, blocks, links, numbers, "repo-url": repoUrl, "in-site": inSite }) => {
    const fail = (line: Decimal | undefined, message: string): Problem => problem("decision-shape", path, line, message);
    if (!isH1(blocks.at(0))) return failed([fail(firstLine(blocks.at(0)), "a decision record starts with one H1")], "decision-shape");
    const field = (name: string): { line: Decimal | undefined; value: string } => {
      const [found] = prose.filter((line) => line.text.startsWith(`${name}: `)).map((line) => ({ line: line.number, value: line.text.slice(name.length + 2) }));
      return found ?? { line: undefined, value: "" };
    };
    const problems: Problem[] = [];
    const status = field("Status");
    const [, kind, replacement = ""] = /^(superseded|amended) by (\d{4})$/.exec(status.value) ?? [];
    if (status.value !== "accepted" && !numbers.includes(replacement)) {
      problems.push(fail(status.line, 'needs a "Status: accepted", "Status: superseded by NNNN" or "Status: amended by NNNN" line naming an existing record'));
    }
    const date = field("Date");
    if (!realDate(date.value)) problems.push(fail(date.line, 'needs a "Date: YYYY-MM-DD" line with the day of the decision'));
    const pr = field("PR");
    const [, shown, repo, number] = /^\[#(\d+)\]\((\S+)\/pull\/(\d+)\)$/.exec(pr.value) ?? [];
    if (pr.value === "pending") {
      problems.push(fail(pr.line, 'says "PR: pending"; once the pull request is open, replace it with a link such as "PR: [#12](…/pull/12)"'));
    } else if (shown === undefined || shown !== number || (repoUrl !== undefined && repo !== repoUrl)) {
      problems.push(fail(pr.line, `needs a "PR: [#N](${repoUrl ?? "<repo_url>"}/pull/N)" line linking the pull request that made the decision`));
    }
    const sections = blocks.filter((block) => levelOf(block) === "2");
    if (sections.map(({ title }) => title).join("|") !== DECISION_SECTIONS.join("|")) {
      problems.push(fail(undefined, `has exactly the sections ${DECISION_SECTIONS.map((section) => `## ${section}`).join(", ")}, in that order`));
      return failed(problems, "decision-shape");
    }
    const inSection = (title: string): Block[] => blocks.filter((_, index) => sections.filter((section) => blocks.indexOf(section) <= index).at(-1)?.title === title);
    const options = inSection("Options considered");
    const code = inSection("Code");
    if (!options.some((block) => String(block.kind) === "list")) {
      problems.push(fail(firstLine(options.at(0)), "## Options considered lists each option that lost, with why it lost"));
    }
    const codeLines = new Set(code.flatMap((block) => block.lines.map((line) => line.number.toString())));
    const codeLinks = links.filter((link) => codeLines.has(link.line.toString()));
    if (codeLinks.length === 0) problems.push(fail(firstLine(code.at(0)), "## Code links each file or folder that carries out the decision"));
    if (status.value === "accepted" || kind === "amended") {
      for (const link of codeLinks) {
        const { target, line, resolved, exists, "on-github": onGitHub, "same-site": sameSite } = link;
        if (resolved === undefined || !exists) problems.push(fail(line, `## Code links to \`${target}\`, which does not exist`));
        else if (!onGitHub && inSite && !sameSite) {
          problems.push(fail(line, `## Code links to \`${target}\` outside the docs site; link to it on GitHub${repoUrl === undefined ? "" : ` at ${repoUrl}/blob/main/${resolved}`}`));
        }
      }
    }
    return failed(problems, "decision-shape");
  },
  agentsImports: ({ path, text, files }) => {
    const known = new Set(files);
    const imports = new Set<string>();
    const problems = text.split("\n").flatMap((raw, index) => {
      const line = Decimal.of(String(index + 1));
      if (raw.trim() === "") return [];
      const [, target] = /^@(\S+)$/.exec(raw.trim()) ?? [];
      if (target === undefined) return [problem("agents-imports-only", path, line, `${path} holds only @path import lines`)];
      if (!known.has(target)) return [problem("agents-imports-only", path, line, `\`${target}\` does not exist`)];
      imports.add(target);
      return [];
    });
    const root = known.has("README.md") && !imports.has("README.md") ? [problem("agents-imports-only", path, undefined, `${path} must import the root README.md`)] : [];
    return failed([...problems, ...root], "agents-imports");
  },
  duplicates: ({ docs, "min-words": minWords }) => {
    const fewest = whole(minWords);
    const seen = new Map<string, string>();
    const problems = docs.flatMap(({ path, lines }) => {
      const reported = new Set<string>();
      return lines.flatMap((line) => {
        const key = plain(line.text);
        if (/^\s*\|/.test(line.text) || key.split(" ").filter((word) => word !== "").length < fewest) return [];
        const first = seen.get(key);
        if (first === undefined) seen.set(key, path);
        if (first === undefined || first === path || reported.has(key)) return [];
        reported.add(key);
        return [problem("no-duplicates", path, line.number, `repeats a sentence from \`${first}\`; keep it in one place and link to it`)];
      });
    });
    return failed(problems, "duplicates");
  },
  scriptsExist: ({ path, lines, scripts }) =>
    failed(
      lines.flatMap((line) =>
        [...line.text.matchAll(/\bnpm (?:run(?:-script)? ([\w:.-]+)|test\b)/g)].flatMap(([, name = "test"]) =>
          scripts.includes(name) ? [] : [problem("scripts-exist", path, line.number, `runs the npm script \`${name}\`, which no package.json defines`)],
        ),
      ),
      "scripts-exist",
    ),
  prProblems: ({ commits, drift, linked, records, "decisions-dir": decisionsDir, triggered, recorded }) => {
    const behaves = commits.filter((commit) => commit.effect !== "none");
    const pathsOf = (list: readonly { sha: string; paths: readonly string[] }[], sha: string): readonly string[] => list.filter((entry) => entry.sha === sha).flatMap(({ paths }) => paths);
    const covered = (path: string): boolean => {
      const dirs = path.split("/").slice(0, -1);
      const wanted = [path, ...dirs.map((part, index) => [...dirs.slice(0, index), part].join("/"))];
      return linked.some((target) => wanted.includes(target));
    };
    const driftProblems = drift.flatMap(({ docs, "docs-changed": docsChanged, matches }) => {
      const reported = new Set<string>();
      return behaves
        .filter(({ "docs-unchanged": unchanged }) => !unchanged)
        .flatMap((commit) =>
          pathsOf(matches, commit.sha).flatMap((path) => {
            if (reported.has(path) || (docs === undefined ? covered(path) : docsChanged)) return [];
            reported.add(path);
            const where = docs === undefined ? "that links it" : `under ${docs.map((doc) => `\`${doc}\``).join(", ")}`;
            return [
              problem("drift", path, undefined, `changed in \`${commit.sha.slice(0, 7)}\` with Effect \`${commit.effect ?? "unknown"}\`, but no doc ${where} changed; update the doc, or add a \`Docs: unchanged\` trailer if it is still true`),
            ];
          }),
        );
    });
    const unknown = [...new Set(commits.flatMap((commit) => commit.decisions.filter((number) => !records.includes(number))))].sort();
    const unknownProblems = unknown.map((number) => problem("decision-needed", decisionsDir, undefined, `a \`Decision: ${number}\` trailer names a record that does not exist in \`${decisionsDir}\``));
    const needing = [...new Set(behaves.filter((commit) => commit.decisions.length === 0).flatMap((commit) => pathsOf(triggered, commit.sha)))].sort();
    const recordProblems =
      needing.length > 0 && !recorded
        ? [
            problem(
              "decision-needed",
              decisionsDir,
              undefined,
              `${needing.map((path) => `\`${path}\``).join(", ")} changed how the repository works, so the PR needs a new or updated decision record in \`${decisionsDir}\`, or a \`Decision: NNNN\` trailer on each commit that follows an existing record`,
            ),
          ]
        : [];
    return failed([...driftProblems, ...unknownProblems, ...recordProblems], "pr-problems");
  },
  droppedFiles: ({ dropped, files }) =>
    failed(
      dropped
        .map((entry) => entry.slice(1))
        .filter((path) => files.includes(path))
        .map((path) => problem("vendored-dropped", path, undefined, "this file was dropped from a copy from another project, so delete it again after each update of the copy")),
      "dropped-files",
    ),
  readmeRequired: ({ folders }) =>
    failed(
      folders
        .filter(({ "other-files": other, readme }) => other && !readme)
        .map(({ dir }) => problem("readme-required", joinPath(dir, "README.md"), undefined, `${dir === "" ? "the repository root" : `\`${dir}\``} holds files other than Markdown, so it needs a README`)),
      "readme-required",
    ),
  readmeChildren: ({ files, entries, folders, sites, links }) => {
    const hasReadme = (dir: string): boolean => files.includes(joinPath(dir, "README.md"));
    const ownerOf = (dir: string): string | undefined => (hasReadme(dir) ? joinPath(dir, "README.md") : dir === "" ? undefined : ownerOf(dirOf(dir)));
    const linked = (readme: string): readonly string[] => links.filter((entry) => entry.doc === readme).flatMap(({ targets }) => targets);
    const fileNeeds = entries.flatMap(({ path, root }) => {
      const owner = ownerOf(dirOf(path));
      const named = root === undefined ? path : `${root}/`;
      const listed = owner === undefined || linked(owner).includes(path) || linked(owner).includes(named.replace(/\/$/, ""));
      return listed ? [] : [{ readme: owner, path: named }];
    });
    const folderNeeds = folders.flatMap((dir) => {
      const owner = ownerOf(dirOf(dir));
      const listed = owner === undefined || linked(owner).includes(dir) || linked(owner).includes(joinPath(dir, "README.md"));
      return listed ? [] : [{ readme: owner, path: `${dir}/` }];
    });
    const siteNeeds = sites.flatMap((site) => {
      const readme = joinPath(site, "README.md");
      const index = joinPath(site, "index.md");
      return files.includes(readme) && files.includes(index) && !linked(readme).includes(index) ? [{ readme, path: index }] : [];
    });
    const needs = [...fileNeeds, ...folderNeeds, ...siteNeeds];
    const readmes = [...new Set(needs.map(({ readme }) => readme))].sort();
    return failed(
      readmes.map((readme) => {
        const paths = [...new Set(needs.filter((need) => need.readme === readme).map(({ path }) => path))];
        const shown = paths.map((path) => `\`${relativePath(dirOf(readme), path)}${path.endsWith("/") ? "/" : ""}\``);
        return problem("readme-lists-children", readme, undefined, `## Contents does not link ${shown.join(", ")}`);
      }),
      "readme-children",
    );
  },
  indexPages: ({ folders }) =>
    failed(
      folders.flatMap(({ dir, site, pages, children, "has-index": hasIndex, targets }) => {
        const indexPath = joinPath(dir, "index.md");
        if (pages.length === 0 && children.length === 0 && dir !== site) return [];
        if (!hasIndex) return [problem("index-lists-pages", indexPath, undefined, `\`${dir}\` holds pages, so it needs an index.md that links each one`)];
        const unlinked = [...pages, ...children.map((child) => joinPath(child, "index.md"))].filter((path) => !targets.includes(path) && !targets.includes(dirOf(path) === dir ? path : dirOf(path)));
        return unlinked.length === 0 ? [] : [problem("index-lists-pages", indexPath, undefined, `does not link ${unlinked.map((path) => `\`${relativePath(dir, path)}\``).join(", ")}`)];
      }),
      "index-pages",
    ),
  recordNumbers: ({ folders }) =>
    failed(
      folders.flatMap(({ dir, names }) => {
        const docs = names.filter((name) => name !== "README.md" && name !== "index.md");
        const records = docs.filter((name) => RECORD.test(name));
        const numbered = records.flatMap((name, index) => {
          const expected = String(index + 1).padStart(4, "0");
          return name.startsWith(expected) ? [] : [problem("decision-shape", joinPath(dir, name), undefined, `decision records are numbered from 0001 with no gaps; expected ${expected}`)];
        });
        const named = docs.filter((name) => !RECORD.test(name)).map((name) => problem("decision-shape", joinPath(dir, name), undefined, "a decision record is named NNNN-kebab-title.md"));
        return [...numbered, ...named];
      }),
      "record-numbers",
    ),
  pathPatterns: ({ refs }) =>
    parseOrFail(
      PathPatternsSchema,
      refs.flatMap(({ doc, target }) => {
        const trimmed = trimPath(target);
        if (trimmed === undefined) return [];
        return [{ doc, target, trimmed, globs: /[*?[\]]/.test(target) ? [joinPath(dirOf(doc), trimmed), trimmed] : [] }];
      }),
      `${OPERATION}path-patterns`,
    ),
  resolveRefs: ({ files, dirs, sites, "repo-url": repoUrl, links, paths }) => {
    const known = new Set([...files, ...dirs, ""]);
    const nearest = [...sites].sort((a, b) => b.length - a.length);
    const siteOf = (path: string): string | undefined => nearest.find((site) => path.startsWith(site === "" ? "" : `${site}/`));
    const onGitHub = (raw: string): string | undefined => {
      if (repoUrl === undefined || raw.slice(0, repoUrl.length + 1) !== `${repoUrl}/`) return undefined;
      const [, rest] = /^(?:blob|tree)\/[^/]+\/?(.*)$/.exec(raw.slice(repoUrl.length + 1).replace(/[#?].*$/, "")) ?? [];
      return rest?.replace(/\/$/, "");
    };
    const resolveLink = (doc: string, raw: string): string | undefined => {
      const target = raw.replace(/[#?].*$/, "");
      const github = onGitHub(raw);
      if (github !== undefined) return github;
      if (target === "" || /^[a-z][a-z0-9+.-]*:/i.test(raw)) return undefined;
      const root = siteOf(doc);
      const base = target.startsWith("/") ? (root ?? "") : dirOf(doc);
      const joined = normalize(joinPath(base, target.replace(/^\//, "")));
      if (root === undefined) return joined;
      return [joined, `${joined}.md`, joinPath(joined, "index.md")].find((path) => known.has(path)) ?? joined;
    };
    const resolvePath = (doc: string, raw: string, output: boolean, globFound: boolean): { checked: boolean; found: boolean; resolved?: string } => {
      const trimmed = trimPath(raw);
      if (trimmed === undefined) return { checked: false, found: false };
      const [first = ""] = trimmed.split("/");
      const pathy = EXTENSION.test(trimmed) || raw.endsWith("/") || (trimmed.includes("/") && (known.has(first) || known.has(joinPath(dirOf(doc), first))));
      if (!pathy) return { checked: false, found: false };
      if (output) return { checked: true, found: true };
      if (/[*?[\]]/.test(raw)) return { checked: true, found: globFound };
      const resolved = [normalize(joinPath(dirOf(doc), trimmed)), normalize(trimmed)].find((path) => known.has(path));
      const named = resolved ?? files.find((path) => path.split("/").at(-1) === trimmed);
      return named === undefined ? { checked: true, found: false } : { checked: true, found: true, resolved: named };
    };
    return parseOrFail(
      ResolvedRefsSchema,
      {
        links: links.map(({ doc, target }) => {
          const resolved = resolveLink(doc, target);
          return { doc, target, resolved, "on-github": onGitHub(target) !== undefined };
        }),
        paths: paths.map(({ doc, target, output, "glob-found": globFound }) => ({ doc, target, ...resolvePath(doc, target, output, globFound) })),
      },
      `${OPERATION}resolve-refs`,
    );
  },
  linkProblems: ({ path, "in-site": inSite, readme, "repo-url": repoUrl, links, paths }) => {
    const linkProblems = links.flatMap(({ target, line, resolved, exists, "on-github": github, "same-site": sameSite }) => {
      if (resolved === undefined) return [];
      if (!exists) return [problem("links-resolve", path, line, `links to \`${target}\`, which does not exist`)];
      if (github || !inSite || readme || sameSite) return [];
      const hint = repoUrl === undefined ? "" : ` at ${repoUrl}/blob/main/${resolved}`;
      return [problem("links-resolve", path, line, `links to \`${target}\` outside the docs site, which the site cannot serve; link to it on GitHub${hint}`)];
    });
    const pathProblems = paths.filter(({ checked, found }) => checked && !found).map(({ target, line }) => problem("paths-exist", path, line, `names \`${target}\`, which does not exist`));
    return failed([...linkProblems, ...pathProblems], "link-problems");
  },
  prStatus: ({ mode, problems, labels }) => {
    const found = whole(problems);
    const shadow = String(mode) === "shadow";
    const label = found === 0 ? "docs:ok" : "docs:problems";
    const counted = found === 0 ? "no problems" : `${String(found)} problem${found === 1 ? "" : "s"}`;
    return parseOrFail(
      PrStatusSchema,
      {
        label,
        color: found === 0 ? "0e8a16" : "d93f0b",
        stale: labels.filter((name) => name.startsWith("docs:") && name !== label),
        state: shadow || found === 0 ? "success" : "failure",
        description: `${shadow ? "shadow: " : ""}${counted}`,
      },
      `${OPERATION}pr-status`,
    );
  },
};
