import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire, stripTypeScriptTypes } from "node:module";
import { basename, dirname, resolve, sep } from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { PURE_GLOBALS, SHIPPED } from "./purity.ts";

export type GeneratedModule = Record<string, unknown>;

export interface Sandbox {
  load: (path: string) => GeneratedModule;
  enter: (value: unknown) => unknown;
  fresh: () => Sandbox;
}

type Lookup = (specifier: string) => GeneratedModule | string;

interface Helpers {
  kept: Record<string, unknown>;
  pure: Record<string, unknown>;
  harden: (value: unknown) => unknown;
  hardenModule: (exports: GeneratedModule | undefined) => void;
  hardenAll: (values: () => unknown[]) => void;
  hardenNone: () => void;
  watch: (implementation: unknown, note: (error: unknown, member: string) => void) => void;
  owned: (value: unknown) => boolean;
  array: (...items: unknown[]) => unknown[];
  object: (entries: [string, unknown][]) => GeneratedModule;
  exports: () => GeneratedModule;
  exporter: (target: GeneratedModule) => (name: string, get: () => unknown) => void;
  importer: (lookup: Lookup) => (specifier: string) => GeneratedModule;
  star: (target: GeneratedModule) => (source: GeneratedModule) => void;
  module: (exports: GeneratedModule) => { exports: GeneratedModule };
  hasher: (hash: (algorithm: string, text: string, form: string) => string | undefined) => GeneratedModule;
  process: () => GeneratedModule;
  empty: () => GeneratedModule;
}

const PACKAGES = ["valibot", "yaml"];
const VALUES = ["undefined", "NaN", "Infinity"];
const LOCALE: [string, string[]][] = [
  ["String", ["localeCompare", "toLocaleLowerCase", "toLocaleUpperCase"]],
  ["Number", ["toLocaleString"]],
  ["BigInt", ["toLocaleString"]],
  ["Array", ["toLocaleString"]],
  ["Object", ["toLocaleString"]],
];

const SETUP = `(() => {
  "use strict";
  const keep = new Set(${JSON.stringify([...PURE_GLOBALS, "undefined", "NaN", "Infinity"])});
  const global = globalThis;
  const { ownKeys, apply } = Reflect;
  const { Proxy } = global;
  const { freeze, getPrototypeOf, getOwnPropertyDescriptor, getOwnPropertyNames, defineProperty, fromEntries, hasOwn, keys } = Object;
  const seen = new WeakSet();
  const harden = (value, spared = () => false) => {
    if ((typeof value !== "object" && typeof value !== "function") || value === null || seen.has(value) || spared(value)) return value;
    seen.add(value);
    freeze(value);
    harden(getPrototypeOf(value), spared);
    for (const key of ownKeys(value)) {
      const found = getOwnPropertyDescriptor(value, key);
      harden(found.value, spared);
      harden(found.get, spared);
      harden(found.set, spared);
    }
    return value;
  };
  const hidden = [
    function* () {}, async function () {}, async function* () {}, [].values(), new Map().entries(), new Set().values(), ""[Symbol.iterator](), "a".matchAll(/a/gu),
    getPrototypeOf(Int8Array), getOwnPropertyDescriptor(Function.prototype, "caller")?.get,
  ];
  const kept = Object.create(null);
  for (const name of getOwnPropertyNames(global)) {
    if (keep.has(name)) continue;
    if (name !== "globalThis") kept[name] = global[name];
    delete global[name];
  }
  delete Math.random;
  for (const [owner, names] of ${JSON.stringify(LOCALE)}) for (const name of names) delete global[owner].prototype[name];
  delete Error.captureStackTrace;
  defineProperty(Error, "stackTraceLimit", { value: 0, writable: false, configurable: false });
  const overridable = (target, names) => {
    for (const key of names) {
      const found = getOwnPropertyDescriptor(target, key);
      if (found === undefined || !("value" in found)) continue;
      const { value } = found;
      defineProperty(target, key, {
        configurable: false,
        enumerable: found.enumerable,
        get() {
          return value;
        },
        set(next) {
          if (this === target) throw new TypeError("Cannot change a frozen built-in");
          defineProperty(this, key, { value: next, writable: true, enumerable: true, configurable: true });
        },
      });
    }
  };
  for (const name of ["Error", "TypeError", "RangeError", "EvalError", "ReferenceError", "SyntaxError", "URIError", "AggregateError", "SuppressedError"]) {
    const owner = global[name] ?? kept[name];
    if (owner !== undefined) overridable(owner.prototype, ["name", "message", "constructor", "toString"]);
  }
  overridable(Object.prototype, ["toString", "valueOf", "constructor", "hasOwnProperty", "isPrototypeOf", "propertyIsEnumerable"]);
  overridable(kept.Function.prototype, ["toString", "constructor"]);
  const pure = Object.create(null);
  for (const name of getOwnPropertyNames(global)) pure[name] = global[name];
  harden(pure);
  kept.process = { env: Object.create(null), versions: { tz: ${JSON.stringify(process.versions.tz ?? null)} ?? undefined } };
  harden(kept);
  harden(hidden);
  return {
    kept,
    pure,
    harden,
    hardenModule: (exports) => {
      harden(exports);
      for (const key of keys(exports)) harden(exports[key]);
    },
    hardenAll: (values) => {
      for (const value of values()) harden(value, (each) => each instanceof RegExp);
    },
    hardenNone: () => {},
    watch: (implementation, note) => {
      const watched = (member, held) => new Proxy(held, {
        apply: (target, self, values) => {
          try {
            return apply(target, self, values);
          } catch (error) {
            note(error, member);
            throw error;
          }
        },
      });
      const each = (holder, visit) => {
        if (typeof holder !== "object" || holder === null) return;
        for (const key of keys(holder)) {
          const found = getOwnPropertyDescriptor(holder, key);
          if (found.writable) visit(key, found.value, (value) => { holder[key] = value; });
        }
      };
      each(implementation, (member, held, put) => {
        if (typeof held === "function") put(watched(member, held));
        else each(held, (_output, inner, place) => { if (typeof inner === "function") place(watched(member, inner)); });
      });
    },
    owned: (value) => value instanceof Object,
    array: (...items) => items,
    object: (entries) => fromEntries(entries),
    exports: () => Object.create(null),
    exporter: (target) => (name, get) => defineProperty(target, name, { enumerable: true, get }),
    importer: (lookup) => (specifier) => {
      const found = lookup(specifier);
      if (typeof found === "string") throw new Error(found);
      return found;
    },
    star: (target) => (source) => {
      for (const key of keys(source)) if (key !== "default" && !hasOwn(target, key)) defineProperty(target, key, { enumerable: true, get: () => source[key] });
    },
    module: (exports) => ({ exports }),
    hasher: (hash) => harden({
      createHash: (algorithm) => {
        const parts = [];
        const hasher = {
          update: (text) => {
            parts.push(String(text));
            return hasher;
          },
          digest: (form) => {
            const found = hash(String(algorithm), parts.join(""), String(form));
            if (found === undefined) throw new Error("cannot hash with " + String(algorithm));
            return found;
          },
        };
        return hasher;
      },
    }),
    process: () => kept.process,
    empty: () => harden(Object.create(null)),
  };
})()`;

interface Realm {
  context: vm.Context;
  helpers: Helpers;
  trusted: string[];
  pure: string[];
  packages: Map<string, GeneratedModule>;
  scripts: Map<string, vm.Script>;
}

let realm: Realm | undefined;

const realmOf = (): Realm => {
  if (realm !== undefined) return realm;
  const context = vm.createContext(Object.create(null), { codeGeneration: { strings: false, wasm: false } });
  const helpers = vm.runInContext(SETUP, context) as Helpers;
  realm = { context, helpers, trusted: Object.keys(helpers.kept).filter((name) => name !== "eval"), pure: Object.keys(helpers.pure).filter((name) => !VALUES.includes(name)), packages: new Map(), scripts: new Map() };
  return realm;
};

const OWN = createRequire(import.meta.url);
const PACKAGE_ROOTS = PACKAGES.map((name) => {
  const entry = OWN.resolve(name);
  const marker = `${sep}node_modules${sep}${name}${sep}`;
  return entry.slice(0, entry.lastIndexOf(marker) + marker.length);
});

const PACKAGE_ENTRIES = new Map(PACKAGES.map((name) => [name, OWN.resolve(name)]));

const inPackage = (path: string): boolean => PACKAGE_ROOTS.some((root) => path.startsWith(root));

const IMPORT = "__sandboxImport";
const EXPORT = "__sandboxExport";
const STAR = "__sandboxStar";
const HARDEN = "__sandboxHarden";

const bindingNames = (name: ts.BindingName): string[] => {
  if (ts.isIdentifier(name)) return [name.text];
  return name.elements.flatMap((element) => (ts.isOmittedExpression(element) ? [] : bindingNames(element.name)));
};

const declaredBy = (statement: ts.Statement): string[] => {
  if (ts.isVariableStatement(statement)) return statement.declarationList.declarations.flatMap((declaration) => bindingNames(declaration.name));
  return (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) && statement.name !== undefined ? [statement.name.text] : [];
};

const exportedOf = (statement: ts.Statement): boolean => ts.canHaveModifiers(statement) && (ts.getModifiers(statement)?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) ?? false);

const liveNames = (file: ts.SourceFile, imported: Map<ts.Identifier, string>): { edits: [ts.Node, string][]; byName: Map<string, string> } => {
  const byName = new Map([...imported].map(([node, text]) => [node.text, text]));
  const edits: [ts.Node, string][] = [];
  if (imported.size === 0) return { edits, byName };
  const host: ts.CompilerHost = {
    getSourceFile: (name) => (name === file.fileName ? file : undefined),
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile: () => undefined,
    getCurrentDirectory: () => dirname(file.fileName),
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: (name) => name === file.fileName,
    readFile: () => undefined,
  };
  const program = ts.createProgram({ rootNames: [file.fileName], options: { allowJs: true, noLib: true, noResolve: true, types: [] }, host });
  const checker = program.getTypeChecker();
  const bySymbol = new Map<ts.Symbol, string>();
  for (const [node, text] of imported) {
    const symbol = checker.getSymbolAtLocation(node);
    if (symbol !== undefined) bySymbol.set(symbol, text);
  }
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    if (ts.isShorthandPropertyAssignment(node)) {
      const symbol = checker.getShorthandAssignmentValueSymbol(node);
      const text = symbol === undefined ? undefined : bySymbol.get(symbol);
      if (text !== undefined) edits.push([node.name, `${node.name.text}: ${text}`]);
      return;
    }
    if (ts.isIdentifier(node)) {
      const { parent } = node;
      const named = (ts.isPropertyAccessExpression(parent) && parent.name === node) || (ts.isPropertyAssignment(parent) && parent.name === node) || (ts.isMethodDeclaration(parent) && parent.name === node) || (ts.isBindingElement(parent) && parent.propertyName === node);
      const symbol = named ? undefined : checker.getSymbolAtLocation(node);
      const text = symbol === undefined ? undefined : bySymbol.get(symbol);
      if (text !== undefined) edits.push([node, text]);
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return { edits, byName };
};

const stripped = (text: string): string => {
  const { emitWarning } = process;
  process.emitWarning = (): void => undefined;
  try {
    return stripTypeScriptTypes(text, { mode: "strip" });
  } finally {
    process.emitWarning = emitWarning;
  }
};

const SCRIPTS = new Map<string, string>();

const scriptOf = (path: string, text: string): string => {
  const key = `${path}\n${text}`;
  const known = SCRIPTS.get(key);
  if (known !== undefined) return known;
  const script = rewritten(path, text);
  SCRIPTS.set(key, script);
  return script;
};

const rewritten = (path: string, text: string): string => {
  const plain = stripped(text);
  const file = ts.createSourceFile(path, plain, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const imported = new Map<ts.Identifier, string>();
  const edits: { start: number; end: number; text: string }[] = [];
  const exported: [string, string][] = [];
  let names = 0;
  const replace = (node: ts.Node, text: string): void => {
    const start = node.getStart(file);
    const lines = plain.slice(start, node.end).split("\n").length - 1;
    edits.push({ start, end: node.end, text: text + "\n".repeat(lines) });
  };
  const from = (specifier: ts.Expression): string => `${IMPORT}(${JSON.stringify((specifier as ts.StringLiteral).text)})`;
  const refuse = (node: ts.Node): void => {
    if ((ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) || (ts.isMetaProperty(node) && node.keywordToken === ts.SyntaxKind.ImportKeyword)) {
      throw new Error(`${path} cannot import at run time`);
    }
    ts.forEachChild(node, refuse);
  };
  refuse(file);
  for (const statement of file.statements) {
    if (ts.isImportDeclaration(statement)) {
      const clause = statement.importClause;
      const source = from(statement.moduleSpecifier);
      if (clause === undefined) {
        replace(statement, `${source};`);
        continue;
      }
      const holder = `__sandboxModule${String((names += 1))}`;
      replace(statement, `const ${holder} = ${source};`);
      if (clause.name !== undefined) imported.set(clause.name, `${holder}.default`);
      const bindings = clause.namedBindings;
      if (bindings !== undefined && ts.isNamespaceImport(bindings)) imported.set(bindings.name, holder);
      if (bindings !== undefined && ts.isNamedImports(bindings)) for (const element of bindings.elements) imported.set(element.name, `${holder}.${(element.propertyName ?? element.name).text}`);
      continue;
    }
    if (ts.isExportDeclaration(statement)) {
      const clause = statement.exportClause;
      if (statement.moduleSpecifier === undefined) {
        if (clause !== undefined && ts.isNamedExports(clause)) for (const element of clause.elements) exported.push([element.name.text, (element.propertyName ?? element.name).text]);
        replace(statement, "");
        continue;
      }
      const source = from(statement.moduleSpecifier);
      if (clause === undefined) {
        replace(statement, `${STAR}(${source});`);
        continue;
      }
      const holder = `__sandboxModule${String((names += 1))}`;
      replace(statement, `const ${holder} = ${source};`);
      if (ts.isNamespaceExport(clause)) exported.push([clause.name.text, holder]);
      else for (const element of clause.elements) exported.push([element.name.text, `${holder}.${(element.propertyName ?? element.name).text}`]);
      continue;
    }
    if (ts.isExportAssignment(statement)) {
      const start = statement.getStart(file);
      edits.push({ start, end: statement.expression.getStart(file), text: "const __sandboxDefault = " });
      exported.push(["default", "__sandboxDefault"]);
      continue;
    }
    if (!exportedOf(statement)) continue;
    for (const modifier of ts.getModifiers(statement as ts.HasModifiers) ?? []) {
      if (modifier.kind === ts.SyntaxKind.ExportKeyword || modifier.kind === ts.SyntaxKind.DefaultKeyword) edits.push({ start: modifier.getStart(file), end: modifier.end, text: " ".repeat(modifier.end - modifier.getStart(file)) });
    }
    const isDefault = ts.getModifiers(statement as ts.HasModifiers)?.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword) ?? false;
    if (ts.isVariableStatement(statement)) {
      for (const name of declaredBy(statement)) exported.push([name, name]);
    } else if ((ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) && statement.name !== undefined) {
      exported.push([isDefault ? "default" : statement.name.text, statement.name.text]);
    } else {
      throw new Error(`${path} has an export that the sandbox cannot load`);
    }
  }
  const live = liveNames(file, imported);
  for (const [node, text] of live.edits) edits.push({ start: node.getStart(file), end: node.end, text });
  for (const entry of exported) entry[1] = live.byName.get(entry[1]) ?? entry[1];
  let body = plain;
  for (const edit of edits.sort((left, right) => right.start - left.start)) body = body.slice(0, edit.start) + edit.text + body.slice(edit.end);
  const header = exported.map(([name, local]) => `${EXPORT}(${JSON.stringify(name)}, () => ${local});`).join(" ");
  const declared = [...file.statements.flatMap(declaredBy), ...exported.filter(([name]) => name === "default").map(([, local]) => local)];
  return `${header}${body}\n${HARDEN}(() => [${[...new Set(declared)].join(", ")}]);`;
};

const trustedIn = (folder: string, path: string): boolean => path.endsWith(".generated.ts") || SHIPPED.some((name) => resolve(folder, name) === path);

const sharedIn = (folder: string, path: string): boolean => SHIPPED.some((name) => resolve(folder, name) === path) || resolve(folder, "core.generated.ts") === path;

const messageOf = (error: unknown): GeneratedModule | string => {
  if (error instanceof Error) return error.message;
  throw error;
};

const hash = (algorithm: string, text: string, form: string): string | undefined => {
  try {
    return createHash(algorithm).update(text, "utf8").digest(form as "hex");
  } catch {
    return undefined;
  }
};

const refusals = new WeakMap<object, Set<string>>();

export const refusedBy = (error: object, domain: string, member: string): boolean => refusals.get(error)?.has(`${domain}.${member}`) ?? false;

const IMPLEMENTATION = ".implementation.ts";

const noteIn = (path: string) => (error: unknown, member: string): void => {
  if (typeof error !== "object" || error === null) return;
  const noted = refusals.get(error) ?? new Set<string>();
  refusals.set(error, noted.add(`${basename(path, IMPLEMENTATION)}.${member}`));
};

interface Layer {
  folder: string;
  overrides: Map<string, string>;
  shared: Map<string, GeneratedModule>;
  loading: string[];
  depth: number;
}

const compiled = (state: Realm, path: string, wrapper: string, changed: boolean): vm.Script => {
  const key = `${path}\n${wrapper}`;
  const known = state.scripts.get(key);
  if (known !== undefined) return known;
  const script = new vm.Script(wrapper, { filename: changed ? `${path} (changed)` : path });
  if (!changed) state.scripts.set(key, script);
  return script;
};

const loadPackage = (state: Realm, path: string): GeneratedModule => {
  const known = state.packages.get(path);
  if (known !== undefined) return known;
  const { helpers } = state;
  const module = helpers.module(helpers.exports());
  state.packages.set(path, module.exports);
  const require = helpers.importer((specifier) => {
    try {
      if (specifier === "process") return helpers.process();
      if (specifier === "buffer") return helpers.empty();
      const target = createRequire(path).resolve(specifier);
      return inPackage(target) ? loadPackage(state, target) : `${path} cannot import ${specifier}`;
    } catch (error) {
      return messageOf(error);
    }
  });
  const wrapper = `(function (exports, require, module, __filename, __dirname, ${state.trusted.join(", ")}) {${readFileSync(path, "utf8")}\n})`;
  const run = compiled(state, path, wrapper, false).runInContext(state.context) as (...values: unknown[]) => void;
  run(module.exports, require, module, path, dirname(path), ...state.trusted.map((name) => state.helpers.kept[name]));
  state.packages.set(path, module.exports);
  helpers.harden(module.exports);
  return module.exports;
};

const loadFile = (state: Realm, layer: Layer, cache: Map<string, GeneratedModule>, path: string): GeneratedModule => {
  const shared = sharedIn(layer.folder, path);
  const home = shared ? layer.shared : cache;
  const known = home.get(path);
  if (known !== undefined) return known;
  const { helpers } = state;
  const exports = helpers.exports();
  home.set(path, exports);
  if (shared) layer.loading.push(path);
  layer.depth += 1;
  try {
    const trusted = trustedIn(layer.folder, path);
    const override = layer.overrides.get(path);
    const text = override ?? readFileSync(path, "utf8");
    const lookup: Lookup = (specifier) => {
      try {
        if (/^\.{1,2}\//u.test(specifier)) return loadFile(state, layer, cache, resolve(dirname(path), specifier));
        if (trusted && specifier === "node:crypto" && basename(path) === "core.implementation.ts") return helpers.hasher(hash);
        const entry = trusted ? PACKAGE_ENTRIES.get(specifier) : undefined;
        if (entry !== undefined) return loadPackage(state, entry);
        return `${path} cannot import ${specifier}`;
      } catch (error) {
        return messageOf(error);
      }
    };
    const settle: Helpers["hardenAll"] = (values) => {
      if (path.endsWith(IMPLEMENTATION)) helpers.watch(exports["implementation"], noteIn(path));
      helpers.hardenAll(values);
    };
    const globals = [...state.pure, ...(trusted ? state.trusted : [])];
    const names = [EXPORT, IMPORT, STAR, HARDEN, ...globals];
    const wrapper = `(function (${names.join(", ")}) {"use strict";${scriptOf(path, text)}\n})`;
    const run = compiled(state, path, wrapper, override !== undefined).runInContext(state.context) as (...values: unknown[]) => void;
    run(helpers.exporter(exports), helpers.importer(lookup), helpers.star(exports), trusted ? helpers.hardenNone : settle, ...state.pure.map((name) => helpers.pure[name]), ...(trusted ? state.trusted.map((name) => helpers.kept[name]) : []));
    return exports;
  } catch (error) {
    home.delete(path);
    throw error;
  } finally {
    layer.depth -= 1;
    if (layer.depth === 0) for (const done of layer.loading.splice(0)) if (layer.shared.has(done)) helpers.hardenModule(layer.shared.get(done));
  }
};

const enterIn = (state: Realm, value: unknown): unknown => {
  if (value === null || (typeof value !== "object" && typeof value !== "function")) return value;
  if (state.helpers.owned(value)) return value;
  if (Array.isArray(value)) return state.helpers.array(...value.map((item) => enterIn(state, item)));
  const parent: unknown = Object.getPrototypeOf(value);
  if (typeof value === "object" && (parent === Object.prototype || parent === null)) {
    return state.helpers.object(Object.entries(value).map(([key, item]) => [key, enterIn(state, item)]));
  }
  throw new TypeError(`a ${typeof value === "function" ? "function" : (value.constructor as { name?: string } | undefined)?.name ?? "value"} cannot enter the sandbox`);
};

const sandboxIn = (state: Realm, layer: Layer): Sandbox => {
  const cache = new Map<string, GeneratedModule>();
  return {
    load: (path) => loadFile(state, layer, cache, resolve(path)),
    enter: (value) => enterIn(state, value),
    fresh: () => sandboxIn(state, layer),
  };
};

export const sandboxFor = (folder: string, overrides: Map<string, string> = new Map()): Sandbox =>
  sandboxIn(realmOf(), { folder: resolve(folder), overrides: new Map([...overrides].map(([path, text]) => [resolve(path), text])), shared: new Map(), loading: [], depth: 0 });
