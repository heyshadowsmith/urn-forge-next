import { posix } from "node:path";
import picomatch from "picomatch";
import { gitignoreMatcher } from "../risk-scan/globs.ts";
import type { DocsMap } from "./config.ts";
import * as v from "valibot";
import * as docs from "./docs-check.generated.ts";
import { coreDoc, parseDoc, type Doc } from "./markdown.ts";
import { Decimal } from "./runtime.ts";

export interface Failure {
  rule: string;
  path: string;
  line?: number;
  message: string;
}

export interface Tree {
  paths: string[];
  read(path: string): string | undefined;
}

const failuresOf = (problems: readonly docs.Failure[]): Failure[] =>
  problems.map((problem) => ({ rule: String(problem.rule), path: problem.path, ...(problem.line === undefined ? {} : { line: Number(problem.line.toString()) }), message: problem.message }));

const coreFailures = (failures: Failure[]) => failures.map((failure) => ({ ...failure, ...(failure.line === undefined ? {} : { line: Decimal.of(String(failure.line)) }) }));

export const sortFailures = (failures: Failure[]): Failure[] => failuresOf(docs.sortFailures(v.parse(docs.FailureSetSchema, { failures: coreFailures(failures) })));

const TOP_FILES = ["AGENTS.md"];

const DECISION = /^(\d{4})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

export const dirOf = (path: string): string => {
  const dir = posix.dirname(path);
  return dir === "." ? "" : dir;
};
const join = (dir: string, name: string): string => (dir === "" ? name : `${dir}/${name}`);
const inside = (path: string, dir: string): boolean => dir === "" || path === dir || path.startsWith(`${dir}/`);
const isMarkdown = (path: string): boolean => path.endsWith(".md");
const basename = (path: string): string => posix.basename(path);

export interface Index {
  files: Set<string>;
  dirs: Set<string>;
  exists(path: string): boolean;
  site(path: string): string | undefined;
  decisionsDir: string;
  recordDirs: string[];
  isDecision(path: string): boolean;
  layer(path: string): "top" | "readme" | "index" | "page" | "decision" | "other";
  resolveLink(doc: string, target: string): string | undefined;
  pathReference(doc: string, target: string): { checked: boolean; found: boolean; resolved?: string };
  repoPath(raw: string): string | undefined;
  docs: string[];
  parsed(path: string): Doc;
}

export const indexTree = (tree: Tree, map: DocsMap, outputs: string[]): Index => {
  const files = new Set(tree.paths);
  const dirs = new Set<string>();
  for (const path of tree.paths) for (let dir = dirOf(path); dir !== ""; dir = dirOf(dir)) dirs.add(dir);
  const exists = (path: string): boolean => path === "" || files.has(path) || dirs.has(path);
  const sites = [...map.sites].sort((a, b) => b.length - a.length);
  const site = (path: string): string | undefined => sites.find((s) => inside(path, s));
  const decisionsDir = map.decisions.dir;
  const recordDirs = [decisionsDir, ...(map.decisions.dirs ?? [])];
  const isDecision = (path: string): boolean => recordDirs.includes(dirOf(path)) && DECISION.test(basename(path));
  const layer: Index["layer"] = (path) => {
    if (TOP_FILES.includes(path)) return "top";
    if (basename(path) === "README.md") return "readme";
    if (isDecision(path)) return "decision";
    if (site(path) === undefined || !isMarkdown(path)) return "other";
    if (basename(path) === "index.md") return "index";
    return "page";
  };
  const isOutput = picomatch(outputs, { dot: true });
  const cache = new Map<string, Doc>();
  const parsed = (path: string): Doc => {
    let doc = cache.get(path);
    if (doc === undefined) {
      doc = parseDoc(tree.read(path) ?? "");
      cache.set(path, doc);
    }
    return doc;
  };

  const markdown = tree.paths.filter(isMarkdown).sort();
  const key = (doc: string, target: string): string => `${doc}\n${target}`;
  const resolve = (links: { doc: string; target: string }[], codes: { doc: string; target: string }[]): docs.ResolvedRefs => {
    const patterns = new Map(docs.pathPatterns(v.parse(docs.RefListSchema, { refs: codes })).map((found) => [key(found.doc, found.target), found]));
    const matches = (glob: string): boolean => {
      const test = picomatch(glob, { dot: true });
      return tree.paths.some((path) => test(path)) || [...dirs].some((dir) => test(dir));
    };
    const paths = codes.map(({ doc, target }) => {
      const found = patterns.get(key(doc, target));
      return { doc, target, output: found !== undefined && isOutput(found.trimmed), "glob-found": found !== undefined && found.globs.some(matches) };
    });
    const facts = { files: tree.paths, dirs: [...dirs].sort(), sites: map.sites, ...(map["repo-url"] === undefined ? {} : { "repo-url": map["repo-url"] }), links, paths };
    return docs.resolveRefs(v.parse(docs.ResolveFactsSchema, facts));
  };
  const linkCache = new Map<string, { resolved?: string; github: boolean }>();
  const pathCache = new Map<string, { checked: boolean; found: boolean; resolved?: string }>();
  const remember = (result: docs.ResolvedRefs): void => {
    for (const link of result.links) linkCache.set(key(link.doc, link.target), { ...(link.resolved === undefined ? {} : { resolved: link.resolved }), github: link["on-github"] });
    for (const path of result.paths) pathCache.set(key(path.doc, path.target), { checked: path.checked, found: path.found, ...(path.resolved === undefined ? {} : { resolved: path.resolved }) });
  };
  let loaded = false;
  const load = (): void => {
    if (loaded) return;
    loaded = true;
    const links = markdown.flatMap((doc) => parsed(doc).links.map((link) => ({ doc, target: link.target })));
    const codes = markdown.flatMap((doc) => parsed(doc).code.map((code) => ({ doc, target: code.target })));
    remember(resolve(links, codes));
  };
  const linkOf = (doc: string, raw: string): { resolved?: string; github: boolean } => {
    load();
    if (!linkCache.has(key(doc, raw))) remember(resolve([{ doc, target: raw }], []));
    return linkCache.get(key(doc, raw)) ?? { github: false };
  };
  const resolveLink = (doc: string, raw: string): string | undefined => linkOf(doc, raw).resolved;
  const repoPath = (raw: string): string | undefined => {
    const link = linkOf("", raw);
    return link.github ? link.resolved : undefined;
  };
  const pathReference: Index["pathReference"] = (doc, raw) => {
    load();
    if (!pathCache.has(key(doc, raw))) remember(resolve([], [{ doc, target: raw }]));
    return pathCache.get(key(doc, raw)) ?? { checked: false, found: false };
  };

  return { files, dirs, exists, site, decisionsDir, recordDirs, isDecision, layer, resolveLink, pathReference, repoPath, docs: markdown, parsed };
};

export const targetsOf = (index: Index, doc: string): Set<string> => {
  const parsed = index.parsed(doc);
  const targets = new Set<string>();
  for (const link of parsed.links) {
    const resolved = index.resolveLink(doc, link.target);
    if (resolved !== undefined) targets.add(resolved);
  }
  for (const code of parsed.code) {
    const ref = index.pathReference(doc, code.target);
    if (ref.resolved !== undefined) targets.add(ref.resolved);
  }
  return targets;
};

const shapeOf = (path: string, layer: "readme" | "index" | "page", doc: Doc): Failure[] =>
  failuresOf(docs.docShape(v.parse(docs.ShapeFactsSchema, { path, layer, blocks: docs.docBlocks(coreDoc(doc)) })));

const linkFacts = (index: Index, path: string, doc: Doc) =>
  doc.links.map((link) => {
    const resolved = index.resolveLink(path, link.target);
    return {
      target: link.target,
      line: Decimal.of(String(link.line)),
      ...(resolved === undefined ? {} : { resolved }),
      exists: resolved !== undefined && index.exists(resolved),
      "on-github": index.repoPath(link.target) !== undefined,
      "same-site": resolved !== undefined && index.site(resolved) === index.site(path),
    };
  });

const checkDecision = (path: string, doc: Doc, numbers: Set<string>, index: Index, repoUrl: string | undefined): Failure[] => {
  const core = coreDoc(doc);
  const links = linkFacts(index, path, doc);
  const facts = { path, prose: core.prose, blocks: docs.docBlocks(core), links, numbers: [...numbers], ...(repoUrl === undefined ? {} : { "repo-url": repoUrl }), "in-site": index.site(path) !== undefined };
  return failuresOf(docs.decisionShape(v.parse(docs.DecisionFactsSchema, facts)));
};

export const checkTree = (tree: Tree, map: DocsMap, index: Index): Failure[] => {
  const failures: Failure[] = [];
  const unlisted = gitignoreMatcher(map.unlisted);
  const optional = gitignoreMatcher(map["readme-optional"]);
  const vendored = gitignoreMatcher(map.vendored ?? []);
  const vendorRoot = (path: string): string | undefined => {
    let root: string | undefined;
    for (let dir = dirOf(path); dir !== "" && vendored(dir); dir = dirOf(dir)) root = dir;
    return root;
  };
  const hasReadme = (dir: string): boolean => index.files.has(join(dir, "README.md"));

  const linksOf = (doc: string): string[] =>
    index.files.has(doc) ? [...new Set(index.parsed(doc).links.map((link) => index.resolveLink(doc, link.target)).filter((t): t is string => t !== undefined))].sort() : [];
  const paths = [...tree.paths].sort();
  failures.push(...failuresOf(docs.droppedFiles(v.parse(docs.DroppedFactsSchema, { dropped: map["vendored-dropped"] ?? [], files: paths }))));

  const folders = [...new Set(paths.map(dirOf))]
    .sort()
    .filter((dir) => dir === "" || !(optional(dir) || unlisted(dir)))
    .map((dir) => ({ dir, "other-files": paths.some((path) => dirOf(path) === dir && !unlisted(path) && !isMarkdown(path)), readme: hasReadme(dir) }));
  failures.push(...failuresOf(docs.readmeRequired(v.parse(docs.FolderFactsSchema, { folders }))));

  const entries = paths
    .filter((path) => !unlisted(path) && basename(path) !== "README.md" && !(index.site(path) !== undefined && isMarkdown(path)))
    .map((path) => {
      const root = vendored(path) ? vendorRoot(path) : undefined;
      return { path, ...(root === undefined ? {} : { root }) };
    });
  const readmes = paths.filter((path) => basename(path) === "README.md");
  const children = {
    files: paths,
    entries,
    folders: readmes.filter((path) => path !== "README.md" && !unlisted(dirOf(path))).map(dirOf),
    sites: map.sites,
    links: readmes.map((doc) => ({ doc, targets: linksOf(doc) })),
  };
  failures.push(...failuresOf(docs.readmeChildren(v.parse(docs.ChildrenFactsSchema, children))));

  const siteFolders = map.sites.flatMap((site) =>
    [site, ...[...index.dirs].filter((dir) => dir.startsWith(`${site}/`))]
      .sort()
      .filter((dir) => dir === site || !(optional(dir) || unlisted(dir)))
      .map((dir) => ({
        dir,
        site,
        pages: paths.filter((path) => dirOf(path) === dir && isMarkdown(path) && !["README.md", "index.md"].includes(basename(path))),
        children: [...index.dirs].filter((child) => child.startsWith(`${site}/`) && dirOf(child) === dir && index.files.has(join(child, "index.md"))).sort(),
        "has-index": index.files.has(join(dir, "index.md")),
        targets: linksOf(join(dir, "index.md")),
      })),
  );
  failures.push(...failuresOf(docs.indexPages(v.parse(docs.IndexFactsSchema, { folders: siteFolders }))));

  for (const top of TOP_FILES.filter((path) => index.files.has(path))) {
    failures.push(...failuresOf(docs.agentsImports(v.parse(docs.ImportFactsSchema, { path: top, text: tree.read(top) ?? "", files: [...index.files] }))));
  }

  const recordFolders = index.recordDirs.map((dir) => ({ dir, names: index.docs.filter((path) => dirOf(path) === dir).map(basename) }));
  failures.push(...failuresOf(docs.recordNumbers(v.parse(docs.RecordFactsSchema, { folders: recordFolders }))));
  const numbersIn = new Map(index.recordDirs.map((dir) => [dir, new Set(index.docs.filter((path) => index.isDecision(path) && dirOf(path) === dir).map((path) => basename(path).slice(0, 4)))]));

  for (const path of index.docs) {
    if (vendored(path)) continue;
    const doc = index.parsed(path);
    const kind = index.layer(path);
    if (kind === "readme" || kind === "index" || kind === "page") failures.push(...shapeOf(path, kind, doc));
    else if (kind === "decision") failures.push(...checkDecision(path, doc, numbersIn.get(dirOf(path)) ?? new Set(), index, map["repo-url"]));
  }

  const exempt = gitignoreMatcher(map.duplicates.exempt);
  const compared = index.docs
    .filter((path) => !(TOP_FILES.includes(path) || exempt(path) || index.isDecision(path) || vendored(path)))
    .map((path) => ({ path, lines: coreDoc(index.parsed(path)).prose }));
  failures.push(...failuresOf(docs.duplicates(v.parse(docs.DuplicateFactsSchema, { docs: compared, "min-words": map.duplicates["min-words"] }))));

  const scripts = new Set<string>();
  for (const path of tree.paths.filter((p) => basename(p) === "package.json")) {
    try {
      Object.keys((JSON.parse(tree.read(path) ?? "{}") as { scripts?: Record<string, string> }).scripts ?? {}).forEach((name) => scripts.add(name));
    } catch {
      continue;
    }
  }
  for (const path of index.docs) {
    if (TOP_FILES.includes(path) || index.isDecision(path) || vendored(path)) continue;
    const doc = index.parsed(path);
    const links = linkFacts(index, path, doc);
    const paths = doc.code.map((code) => {
      const ref = index.pathReference(path, code.target);
      return { target: code.target, line: Decimal.of(String(code.line)), checked: ref.checked, found: ref.found };
    });
    const facts = { path, "in-site": index.site(path) !== undefined, readme: index.layer(path) === "readme", ...(map["repo-url"] === undefined ? {} : { "repo-url": map["repo-url"] }), links, paths };
    failures.push(...failuresOf(docs.linkProblems(v.parse(docs.LinkProblemFactsSchema, facts))));
    const core = coreDoc(doc);
    failures.push(...failuresOf(docs.scriptsExist(v.parse(docs.ScriptFactsSchema, { path, lines: [...core.prose, ...core.fenced], scripts: [...scripts] }))));
  }

  return failures;
};
