import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { basename, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { Worker } from "node:worker_threads";
import { parseDocument, stringify, visit } from "yaml";
import { type Checker, plainOf, propertyInputsOf, seeded } from "../generate/generate.ts";
import { bodyDisagreesRule, buildMissingRule, coreMissingRule, plainNumberRule, propertyFailedRule, coreThrewRule, contractViolationRule, scenarioBreaksContractRule, scenarioFailedRule, survivingMutantRule } from "../emit/domain/scenario-checking.gen.ts";
import { camel, partName, pascal } from "../emit/domain/names.ts";
import type * as Runtime from "../emit/domain/runtime.ts";
import type { BodyIr, DomainModel, OperationIr, TypeIr } from "../model/model.ts";
import { operationGaps } from "./coverage.ts";
import { type Domain, partsOf, problemLines } from "./folder.ts";
import { mutantsOf, operationLines } from "./mutate.ts";
import { problem, readFeature } from "./read.ts";
import type { Rule } from "../emit/domain/runtime.ts";

type Module = Record<string, unknown>;
type Schema = Parameters<typeof Runtime.parse>[0];

const NOT_WRITTEN = "is not written yet";

const importFrom = async (path: string): Promise<Module> => (await import(pathToFileURL(path).href)) as Module;

const same = (left: unknown, right: unknown): boolean => {
  if (typeof (left as { equals?: unknown } | null)?.equals === "function") return typeof (right as { equals?: unknown } | null)?.equals === "function" && (left as Runtime.Decimal).equals(right as Runtime.Decimal);
  if (Array.isArray(left)) return Array.isArray(right) && left.length === right.length && left.every((item, index) => same(item, right[index]));
  if (typeof left === "object" && left !== null) {
    if (typeof right !== "object" || right === null || Array.isArray(right)) return false;
    const keys = Object.keys(left);
    return keys.length === Object.keys(right).length && keys.every((key) => same((left as Module)[key], (right as Module)[key]));
  }
  return Object.is(left, right);
};


interface Run {
  rt: typeof Runtime;
  modules: Map<string, Module>;
  folder: string;
}

type Read = { ok: true; value: unknown } | { ok: false; rule?: typeof plainNumberRule };

const yamlOf = (run: Run, text: string): Read => {
  const document = parseDocument(text);
  if (document.errors.length > 0) return { ok: false };
  let plain = true;
  visit(document, {
    Scalar(_key, node) {
      if (typeof node.value !== "number") return;
      const exact = run.rt.Decimal.read(node.source ?? "");
      if (exact === undefined) plain = false;
      else node.value = exact;
    },
  });
  return plain ? { ok: true, value: document.toJS() as unknown } : { ok: false, rule: plainNumberRule };
};

const unread = (read: Read): typeof plainNumberRule => (!read.ok && read.rule !== undefined ? read.rule : scenarioBreaksContractRule);

const moduleOf = async (run: Run, domain: string): Promise<Module> => {
  const known = run.modules.get(domain);
  if (known !== undefined) return known;
  const loaded = await importFrom(join(run.folder, `${domain}.gen.ts`));
  run.modules.set(domain, loaded);
  return loaded;
};

const schemaOf = async (run: Run, type: TypeIr): Promise<Schema | undefined> => {
  if ("kind" in type) return run.rt[type.kind]();
  if ("ref" in type) {
    const { domain, name } = partName(type.ref);
    const schema = (await moduleOf(run, domain))[`${pascal(name)}Schema`];
    return typeof schema === "object" && schema !== null ? (schema as Schema) : undefined;
  }
  if ("list" in type) {
    const item = await schemaOf(run, type.list);
    return item === undefined ? undefined : run.rt.list(item);
  }
  if ("map" in type) {
    const value = await schemaOf(run, type.map);
    return value === undefined ? undefined : run.rt.map(run.rt.string(), value);
  }
  return undefined;
};

const decimals = (run: Run, value: unknown): unknown => {
  if (typeof value === "number") return run.rt.Decimal.of(String(value));
  if (value instanceof run.rt.Decimal) return value;
  if (Array.isArray(value)) return value.map((item) => decimals(run, item));
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decimals(run, item)]));
  return value;
};

const checked = async (run: Run, type: TypeIr, value: unknown): Promise<{ ok: true; value: unknown } | { ok: false; rules: string[] }> => {
  const schema = await schemaOf(run, type);
  if (schema === undefined) return { ok: true, value: decimals(run, value) };
  const parsed = run.rt.parse(schema, value);
  return parsed.ok ? { ok: true, value: parsed.value } : { ok: false, rules: parsed.issues.map((issue) => issue.rule) };
};

const failedAs = (run: Run, error: unknown, operation: string): boolean => error instanceof run.rt.Failure && error.operation === operation && error.issues.length === 0 && error.reason !== NOT_WRITTEN;

const refusedBy = (run: Run, error: unknown): string[] => (error instanceof run.rt.Failure ? error.issues.map((issue) => issue.rule) : []);

const modelOf = (domain: Domain, contract: string): DomainModel | undefined => domain.byUrn.get(contract) ?? (domain.model.contract.urn === contract ? domain.model : undefined);

const operationOf = (domain: Domain, urn: string): OperationIr | undefined => {
  const { contract, name } = partName(urn);
  return modelOf(domain, contract)?.operations[name];
};

const refsOf = (type: TypeIr | undefined): string[] => (type === undefined ? [] : [...JSON.stringify(type).matchAll(/"ref":"([^"]*)"/gu)].map((found) => found[1] ?? ""));

const checksOf = (domain: Domain, definition: string): Set<string> => {
  const checks = new Set<string>();
  const seen = new Set<string>();
  const addCheck = (urn: string): void => {
    if (checks.has(urn)) return;
    checks.add(urn);
    const operation = operationOf(domain, urn);
    if (operation !== undefined && operation.body !== "none") for (const called of callsOf(operation.body)) addCheck(called);
  };
  const visit = (urn: string): void => {
    if (seen.has(urn)) return;
    seen.add(urn);
    const { contract, name } = partName(urn);
    const found = modelOf(domain, contract)?.definitions[name];
    if (found === undefined) return;
    for (const use of found.rules) {
      const rule = partName(use.rule);
      const check = modelOf(domain, rule.contract)?.rules[rule.name]?.check;
      if (check !== undefined) addCheck(check);
    }
    const types = [found.narrows, found.items, found.keys, found.values, ...Object.values(found.properties ?? {}).map((property) => property.type), ...Object.values(found.variants ?? {}).map((variant) => variant.type)];
    for (const type of types) for (const ref of refsOf(type)) visit(ref);
  };
  visit(definition);
  return checks;
};

const CORE = "urn:urn-smith:core";

const callsOf = (body: BodyIr): string[] => {
  if ("call" in body) return [body.call, ...Object.values(body.with).flatMap(callsOf)];
  if ("let" in body) return [...callsOf(body.value), ...callsOf(body.in)];
  if ("make" in body) return Object.values(body.properties).flatMap(callsOf);
  if ("apply" in body) return [...callsOf(body.apply), ...Object.values(body.with).flatMap(callsOf)];
  if ("gives" in body) return callsOf(body.gives);
  return [];
};

const pure = (domain: Domain, operation: OperationIr, seen: Set<string>): boolean => {
  if (operation.body === "none" || seen.has(operation.urn)) return operation.body !== "none";
  seen.add(operation.urn);
  return callsOf(operation.body).every((urn) => {
    if (partName(urn).contract === CORE) return true;
    const called = operationOf(domain, urn);
    return called !== undefined && pure(domain, called, seen);
  });
};

const PROPERTY_INPUTS = 100;

const syncChecker = (run: Run): Checker => (type, value) => {
  if (!("ref" in type) || Object.keys(type.arguments).length > 0) return undefined;
  const { domain, name } = partName(type.ref);
  const schema = run.modules.get(domain)?.[`${pascal(name)}Schema`];
  if (typeof schema !== "object" || schema === null) return undefined;
  const parsed = run.rt.parse(schema as Schema, plainOf(value, (decimal) => run.rt.Decimal.of(decimal)));
  return parsed.ok ? [] : parsed.issues.map(({ rule, path }) => ({ rule, path }));
};

const propertyLines = async (run: Run, domain: Domain, troubled: Set<string>): Promise<{ lines: string[]; missing: boolean; failed: string[] }> => {
  const { model } = domain;
  for (const used of [model, ...Object.keys(model.uses).flatMap((urn) => domain.byUrn.get(urn) ?? [])]) await moduleOf(run, used.contract.domain).catch(() => undefined);
  const module = await moduleOf(run, model.contract.domain);
  const lines: string[] = [];
  const failed: string[] = [];
  let missing = false;
  for (const [name, operation] of Object.entries(model.operations)) {
    if (operation.body !== "none" || troubled.has(operation.urn)) continue;
    const call = module[camel(name)] as (input: unknown) => unknown;
    const pick = module[`${camel(name)}Output`];
    const random = seeded(`${model.contract.urn}@${model.contract.version}#${name}`);
    for (const input of propertyInputsOf(domain.byUrn, operation.input, syncChecker(run), random, PROPERTY_INPUTS)) {
      const given = await checked(run, operation.input, plainOf(input, (decimal) => run.rt.Decimal.of(decimal)));
      if (!given.ok) continue;
      if (typeof pick === "function") {
        try {
          (pick as (value: unknown) => unknown)(given.value);
        } catch {
          continue;
        }
      }
      let passed: boolean;
      try {
        const result = call(given.value);
        const [only] = operation.outputs;
        const actual = (operation.outputs.length === 1 ? { output: only?.name, value: result } : result) as { output?: unknown; value?: unknown };
        const declared = operation.outputs.find((output) => output.name === actual.output);
        passed = declared !== undefined && (declared.value === undefined || (await checked(run, declared.value, actual.value)).ok);
      } catch (error) {
        if (error instanceof run.rt.Failure && error.reason === NOT_WRITTEN) {
          missing = true;
          failed.push(operation.urn);
          break;
        }
        passed = failedAs(run, error, operation.urn);
      }
      if (passed) continue;
      failed.push(operation.urn);
      lines.push(...problemLines(`${domain.contract}#/operations/${name}`, problem(0, propertyFailedRule)), `  input: ${stringify(plainOf(input, Number), { collectionStyle: "flow" }).trim()}`);
      break;
    }
  }
  return { lines, missing, failed };
};

interface Outcome {
  lines: string[];
  troubled: Set<string>;
  missing: boolean;
}

const scenarioOutcome = async (run: Run, domain: Domain, callCore: boolean, scope?: Set<string>): Promise<Outcome> => {
  const lines: string[] = [];
  let missing = false;
  const troubled = new Set<string>();
  let current: string | undefined;
  const report = (place: string, rule: Rule): void => {
    lines.push(...problemLines(place, problem(0, rule)));
    if (current !== undefined) troubled.add(current);
  };
  for (const { path, read } of domain.features) {
    if (read.problems.length > 0) troubled.add(`${domain.model.contract.urn}:operation:${basename(path, ".feature")}`);
    for (const scenario of read.feature?.scenarios ?? []) {
      const { when, then } = scenario;
      const reached = when.kind === "check" ? [...checksOf(domain, when.definition)] : [when.operation];
      if (scope !== undefined && !reached.some((operation) => scope.has(operation))) continue;
      current = when.kind === "check" ? undefined : when.operation;
      const at = (line: Runtime.Decimal): string => `${path}:${line.toString()}`;
      if (when.kind === "check") {
        const value = yamlOf(run, when.value ?? "");
        if (!value.ok) {
          report(at(when.line), unread(value));
          continue;
        }
        const result = await checked(run, { ref: when.definition, arguments: {} }, value.value);
        if (then.kind !== "value-refused" || result.ok || !result.rules.includes(then.rule)) report(at(then.line), scenarioBreaksContractRule);
        continue;
      }
      const operation = operationOf(domain, when.operation);
      if (then.kind === "input-refused") {
        const value = yamlOf(run, when.input ?? "");
        if (operation === undefined || !value.ok) {
          report(at(when.line), unread(value));
          continue;
        }
        const result = await checked(run, operation.input, value.value);
        if (!result.ok) {
          if (!result.rules.includes(then.rule)) report(at(then.line), scenarioBreaksContractRule);
          continue;
        }
        if (!callCore) continue;
        const { domain: owner, name } = partName(when.operation);
        const call = (await moduleOf(run, owner))[camel(name)] as (input: unknown) => unknown;
        try {
          call(result.value);
          report(at(then.line), scenarioBreaksContractRule);
        } catch (error) {
          if (!refusedBy(run, error).includes(then.rule)) report(at(then.line), scenarioBreaksContractRule);
        }
        continue;
      }
      if (then.kind === "fails") {
        const input = yamlOf(run, when.input ?? "");
        const given = operation === undefined || !input.ok ? { ok: false as const } : await checked(run, operation.input, input.value);
        if (!given.ok || operation === undefined) {
          report(at(when.line), unread(input));
          continue;
        }
        const compiled = operation.body !== "none" && pure(domain, operation, new Set());
        if (!compiled && !callCore) continue;
        const { domain: owner, name } = partName(when.operation);
        const call = (await moduleOf(run, owner))[camel(name)] as (input: unknown) => unknown;
        try {
          call(given.value);
          report(at(scenario.line), compiled ? bodyDisagreesRule : scenarioFailedRule);
        } catch (error) {
          if (compiled) {
            if (!(error instanceof run.rt.Failure) || error.issues.length > 0) report(at(scenario.line), bodyDisagreesRule);
          } else if (error instanceof run.rt.Failure && error.reason === NOT_WRITTEN) {
            missing = true;
            troubled.add(when.operation);
          } else if (!failedAs(run, error, when.operation)) report(at(scenario.line), error instanceof run.rt.Failure && error.issues.length > 0 ? contractViolationRule : coreThrewRule);
        }
        continue;
      }
      if (then.kind !== "output") continue;
      const declared = operation?.outputs.find((output) => output.name === then.output);
      const input = yamlOf(run, when.input ?? "");
      const given = operation === undefined || !input.ok ? { ok: false as const } : await checked(run, operation.input, input.value);
      if (!given.ok || operation === undefined) {
        report(at(when.line), unread(input));
        continue;
      }
      const expectedText = yamlOf(run, then.expected ?? "");
      const expected = declared === undefined || !expectedText.ok ? { ok: false as const } : declared.value === undefined ? { ok: true as const, value: undefined } : await checked(run, declared.value, expectedText.value);
      if (!expected.ok || declared === undefined) {
        report(at(then.line), unread(expectedText));
        continue;
      }
      const { domain: owner, name } = partName(when.operation);
      const pick = (await moduleOf(run, owner))[`${camel(name)}Output`];
      if (typeof pick === "function") {
        let picked: unknown;
        try {
          picked = (pick as (input: unknown) => unknown)(given.value);
        } catch {
          report(at(when.line), scenarioBreaksContractRule);
          continue;
        }
        if (picked !== then.output) {
          report(at(then.line), scenarioBreaksContractRule);
          continue;
        }
      }
      const call = (await moduleOf(run, owner))[camel(name)] as (input: unknown) => unknown;
      if (operation.body !== "none" && pure(domain, operation, new Set())) {
        let gave: unknown;
        try {
          gave = call(given.value);
        } catch {
          report(at(scenario.line), bodyDisagreesRule);
          continue;
        }
        const value = declared.value === undefined ? { ok: true as const, value: undefined } : await checked(run, declared.value, gave);
        if (!value.ok || !same(value.value, expected.value)) report(at(scenario.line), bodyDisagreesRule);
        continue;
      }
      if (!callCore) continue;
      let result: unknown;
      try {
        result = call(given.value);
      } catch (error) {
        if (error instanceof run.rt.Failure && error.reason === NOT_WRITTEN) {
          missing = true;
          troubled.add(when.operation);
        } else report(at(scenario.line), error instanceof run.rt.Failure && error.issues.length > 0 ? contractViolationRule : coreThrewRule);
        continue;
      }
      const [only] = operation.outputs;
      const actual = (operation.outputs.length === 1 ? { output: only?.name, value: result } : result) as { output?: unknown; value?: unknown };
      if (actual.output !== then.output) {
        report(at(scenario.line), scenarioFailedRule);
        continue;
      }
      if (declared.value === undefined) continue;
      const gave = await checked(run, declared.value, actual.value);
      if (!gave.ok) report(at(scenario.line), contractViolationRule);
      else if (!same(gave.value, expected.value)) report(at(scenario.line), scenarioFailedRule);
    }
  }
  return { lines, troubled, missing };
};

const MUTANTS = new Map<string, { core: string; source: string }>();
let hooked = false;
let mutants = 0;

const mutantOf = (url: string | undefined): { id: string; core: string; source: string } | undefined => {
  if (url === undefined) return undefined;
  const id = new URL(url).searchParams.get("mutant");
  const entry = id === null ? undefined : MUTANTS.get(id);
  return id === null || entry === undefined ? undefined : { id, ...entry };
};

const hook = (): void => {
  if (hooked) return;
  hooked = true;
  registerHooks({
    resolve: (specifier, context, next) => {
      const resolved = next(specifier, context);
      const mutant = mutantOf(context.parentURL);
      return mutant !== undefined && resolved.url === mutant.core ? { ...resolved, url: `${resolved.url}?mutant=${mutant.id}`, shortCircuit: true } : resolved;
    },
    load: (url, context, next) => {
      const mutant = mutantOf(url);
      return mutant !== undefined && url.split("?")[0] === mutant.core ? { format: "module-typescript", source: mutant.source, shortCircuit: true } : next(url, context);
    },
  });
};

export interface MutantSetup {
  contract: string;
  urn: string;
  models: DomainModel[];
  paths: string[];
  core: string;
}

export type MutantJob = { scope: string[]; source?: string };

const CLEAN_FACTOR = 10;
const LEAST_LIMIT = 2000;

export const mutantRunner = async (setup: MutantSetup): Promise<(job: MutantJob) => Promise<boolean>> => {
  const byUrn = new Map(setup.models.map((model) => [model.contract.urn, model]));
  const model = byUrn.get(setup.urn);
  if (model === undefined) throw new Error(`no model for ${setup.urn}`);
  const parts = partsOf(model, byUrn);
  const domain: Domain = { contract: setup.contract, model, byUrn, features: setup.paths.map((path) => ({ path, read: readFeature(readFileSync(path, "utf8"), parts) })) };
  const folder = dirname(setup.contract);
  const run: Run = { rt: (await importFrom(join(folder, "runtime.ts"))) as unknown as typeof Runtime, modules: new Map(), folder };
  await moduleOf(run, model.contract.domain);
  const coreUrl = pathToFileURL(setup.core).href;
  const genUrl = pathToFileURL(join(folder, `${model.contract.domain}.gen.ts`)).href;
  hook();
  return async ({ scope, source }) => {
    if (source === undefined) {
      const outcome = await scenarioOutcome(run, domain, true, new Set(scope));
      return outcome.lines.length > 0 || outcome.missing;
    }
    mutants += 1;
    const id = String(mutants);
    MUTANTS.set(id, { core: coreUrl, source });
    try {
      const modules = new Map(run.modules);
      modules.set(model.contract.domain, (await import(`${genUrl}?mutant=${id}`)) as Module);
      const outcome = await scenarioOutcome({ ...run, modules }, domain, true, new Set(scope));
      return outcome.lines.length > 0 || outcome.missing;
    } catch {
      return true;
    } finally {
      MUTANTS.delete(id);
    }
  };
};

const WORKER = new URL("mutant-worker.ts", import.meta.url);

const asked = (worker: Worker, job: MutantJob, limit: number | undefined): Promise<boolean | undefined> =>
  new Promise((resolve) => {
    const done = (answer: boolean | undefined): void => {
      clearTimeout(timer);
      worker.off("message", onMessage);
      worker.off("error", onError);
      worker.off("exit", onExit);
      resolve(answer);
    };
    const onMessage = (killed: boolean): void => done(killed);
    const onError = (): void => done(undefined);
    const onExit = (): void => done(undefined);
    const timer = limit === undefined ? undefined : setTimeout(() => done(undefined), limit);
    worker.on("message", onMessage);
    worker.on("error", onError);
    worker.on("exit", onExit);
    worker.postMessage(job);
  });

const mutationLines = async (domain: Domain, troubled: Set<string>, core: string): Promise<string[]> => {
  const { model } = domain;
  const gaps = operationGaps(domain);
  const graded = new Map<string, string>();
  for (const [name, operation] of Object.entries(model.operations)) {
    if (operation.body === "none" && !troubled.has(operation.urn) && !gaps.has(operation.urn)) graded.set(camel(name), operation.urn);
  }
  if (graded.size === 0 || !existsSync(core)) return [];
  const source = readFileSync(core, "utf8");
  const ranges = [...operationLines(source)];
  const setup: MutantSetup = { contract: domain.contract, urn: model.contract.urn, models: [model, ...domain.byUrn.values()], paths: domain.features.map(({ path }) => path), core };
  const spawn = (): Worker => new Worker(WORKER, { workerData: setup });
  let worker = spawn();
  const clean = new Map<string, number>();
  const lines: string[] = [];
  try {
    for (const mutant of mutantsOf(source)) {
      const owner = ranges.find(([, [from, to]]) => mutant.line >= from && mutant.line <= to)?.[0];
      const scope = owner === undefined ? [...graded.values()] : [graded.get(owner) ?? ""].filter((urn) => urn !== "");
      if (scope.length === 0) continue;
      const key = scope.join(" ");
      if (!clean.has(key)) {
        const started = performance.now();
        await asked(worker, { scope }, undefined);
        clean.set(key, performance.now() - started);
      }
      const killed = await asked(worker, { scope, source: mutant.source }, Math.max(LEAST_LIMIT, CLEAN_FACTOR * (clean.get(key) ?? 0)));
      if (killed === undefined) {
        await worker.terminate();
        worker = spawn();
      }
      if (killed === false) lines.push(...problemLines(`${core}:${String(mutant.line)}`, problem(0, survivingMutantRule)), `  change: ${mutant.change}`);
    }
  } finally {
    await worker.terminate();
  }
  return lines;
};

const runDomain = async (domain: Domain, callCore: boolean): Promise<string[]> => {
  const folder = dirname(domain.contract);
  const core = join(folder, `${domain.model.contract.domain}.core.ts`);
  const gen = join(folder, `${domain.model.contract.domain}.gen.ts`);
  if (!existsSync(gen) || !existsSync(join(folder, "runtime.ts"))) return callCore ? problemLines(gen, problem(0, buildMissingRule)) : [];
  let run: Run;
  try {
    run = { rt: (await importFrom(join(folder, "runtime.ts"))) as unknown as typeof Runtime, modules: new Map(), folder };
    await moduleOf(run, domain.model.contract.domain);
  } catch {
    return callCore ? problemLines(core, problem(0, existsSync(core) ? coreThrewRule : coreMissingRule)) : [];
  }
  const { lines, troubled, missing } = await scenarioOutcome(run, domain, callCore);
  if (!callCore) return lines;
  const found = await propertyLines(run, domain, troubled);
  lines.push(...found.lines);
  for (const urn of found.failed) troubled.add(urn);
  if (missing || found.missing) lines.push(...problemLines(core, problem(0, coreMissingRule)));
  lines.push(...(await mutationLines(domain, troubled, core)));
  return lines;
};

export const scenarioRunLines = async (domains: Domain[], callCore: boolean): Promise<string[]> => {
  const lines: string[] = [];
  for (const domain of domains) lines.push(...(await runDomain(domain, callCore)));
  return lines;
};
