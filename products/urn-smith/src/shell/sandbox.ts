import { existsSync, readFileSync } from "node:fs";
import { createRequire, stripTypeScriptTypes } from "node:module";
import { basename, dirname, join, resolve, sep } from "node:path";
import vm from "node:vm";
import { implementationFileName } from "../emit/typescript/names.ts";
import type { Engine, GeneratedModule } from "../scenarios/judge.ts";
import { PURE_GLOBALS, SHIPPED } from "../scenarios/purity.ts";
import { EXPORT, HARDEN, IMPORT, sandboxScript, STAR } from "../scenarios/sandbox-script.ts";
import type * as Runtime from "../contracts/runtime.ts";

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
  kept.process = { env: Object.create(null) };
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
  const script = sandboxScript(path, stripped(text));
  SCRIPTS.set(key, script);
  return script;
};

const trustedIn = (folder: string, path: string): boolean => path.endsWith(".generated.ts") || SHIPPED.some((name) => resolve(folder, name) === path);

const sharedIn = (folder: string, path: string): boolean => SHIPPED.some((name) => resolve(folder, name) === path) || resolve(folder, "core.generated.ts") === path;

const messageOf = (error: unknown): GeneratedModule | string => {
  if (error instanceof Error) return error.message;
  throw error;
};

const refusals = new WeakMap<object, Set<string>>();

const refusedBy = (error: object, domain: string, member: string): boolean => refusals.get(error)?.has(`${domain}.${member}`) ?? false;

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

export const domainIn = (sandbox: Sandbox, folder: string, domain: string): GeneratedModule => {
  const implementation = join(folder, implementationFileName(domain));
  if (existsSync(implementation)) sandbox.load(implementation);
  return sandbox.load(join(folder, `${domain}.generated.ts`));
};

export const engineFor = (folder: string, overrides?: Map<string, string>): Engine => {
  const sandbox = sandboxFor(folder, overrides);
  const runtime = sandbox.load(join(folder, "runtime.ts")) as unknown as typeof Runtime;
  runtime.setFullChecks(true);
  return {
    runtime,
    load: (domain) => domainIn(sandbox, folder, domain),
    loadFresh: (domain) => domainIn(sandbox.fresh(), folder, domain),
    enter: sandbox.enter,
    refusedBy,
  };
};
