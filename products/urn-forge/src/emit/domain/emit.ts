import { fileURLToPath } from "node:url";
import type { DomainModel } from "../../model/model.ts";
import { coreModel } from "../../model/normalize.ts";
import { type Context, quote } from "./context.ts";
import { emitDefinition, emitRule, inOrder } from "./definitions.ts";
import { camel, partName } from "./names.ts";
import { emitOperation, handInterface, handMembers, SPECIAL } from "./operations.ts";

export interface EmitOptions {
  runtime?: string;
  path?: (contract: DomainModel) => string;
}

const aliasesOf = (model: DomainModel): Map<string, string> => {
  const contracts = Object.keys(model.uses);
  const domains = contracts.map((urn) => partName(urn).domain);
  return new Map(
    contracts.map((urn) => {
      const { namespace, domain } = partName(urn);
      return [urn, domains.filter((other) => other === domain).length > 1 ? camel(`${namespace}-${domain}`) : camel(domain)];
    }),
  );
};

export const fileName = (model: DomainModel): string => `${model.contract.domain}.gen.ts`;

export const handName = (domain: string): string => `${domain}.core.ts`;

export const emitContract = (model: DomainModel, set: DomainModel[], options: EmitOptions = {}): string => {
  const byUrn = new Map(set.map((other) => [other.contract.urn, other]));
  const context: Context = { model, byUrn, aliases: aliasesOf(model), used: new Set(), pending: new Set() };
  const definitions = inOrder(model);
  for (const [, definition] of definitions) context.pending.add(definition.urn);
  const rules = Object.entries(model.rules).flatMap(([name, rule]) => ["", ...emitRule(name, rule)]);
  const parts = definitions.flatMap(([name, definition]) => {
    const text = emitDefinition(context, name, definition);
    context.pending.delete(definition.urn);
    return ["", ...text];
  });
  const operations = Object.entries(model.operations).filter(([, operation]) => !SPECIAL.has(operation.urn));
  const members = handMembers(context, operations.filter(([, operation]) => operation.body === "none"));
  const hand = members.length === 0 ? [] : ["", `export interface ${handInterface(model.contract.domain)} {`, ...members, "}"];
  const functions = operations.flatMap(([name, operation]) => ["", ...emitOperation(context, name, operation)]);
  const path = options.path ?? ((other: DomainModel) => `./${fileName(other)}`);
  const imports = [...context.used]
    .map((urn) => [context.aliases.get(urn) ?? camel(partName(urn).domain), byUrn.get(urn)] as const)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([alias, other]) => `import * as ${alias} from ${quote(other === undefined ? "" : path(other))};`);
  const handImport = members.length === 0 ? [] : [`import { core as hand } from ${quote(`./${handName(model.contract.domain)}`)};`];
  return [`import * as v from "valibot";`, `import * as rt from ${quote(options.runtime ?? "./runtime.ts")};`, ...imports, ...handImport, ...rules, ...parts, ...hand, ...functions, ""].join("\n");
};

export const RUNTIME_DIRECTORY = fileURLToPath(new URL(".", import.meta.url));

export const coreText = (): string => {
  const model = coreModel();
  return emitContract(model, [model]);
};
