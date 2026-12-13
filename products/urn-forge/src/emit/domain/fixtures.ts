import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { DomainModel } from "../../model/model.ts";
import { emitContract, fileName, handName } from "./emit.ts";

const CORE_HAND = `import type { CoreCore } from "./core.gen.ts";
import { Decimal, Failure } from "./runtime.ts";

const same = (left: unknown, right: unknown): boolean => {
  if (left instanceof Decimal && right instanceof Decimal) return left.equals(right);
  if (Array.isArray(left) && Array.isArray(right)) return left.length === right.length && left.every((item, index) => same(item, right[index]));
  if (typeof left === "object" && left !== null && typeof right === "object" && right !== null) {
    const keys = Object.keys(left);
    return keys.length === Object.keys(right).length && keys.every((key) => same((left as Record<string, unknown>)[key], (right as Record<string, unknown>)[key]));
  }
  return left === right;
};

const parts: Record<string, (input: any, extra?: any) => unknown> = {
  equals: (input) => same(input.left, input.right),
  lessThan: (input) => (input.left instanceof Decimal ? input.left.compare(input.right) < 0 : input.left < input.right),
  add: (input) => input.left.add(input.right),
  negate: (input) => input.value.negate(),
  multiply: (input) => input.left.multiply(input.right),
  reduce: (input) => input.list.reduce((total: unknown, item: unknown) => input.step({ item, total }), input.start),
  scaleOf: (input) => Decimal.of(String(input.value.scaleOf())),
  requiredCheck: (input) => input.properties.every((name: string) => Object.hasOwn(input.value, name)),
  descendants: (input) => {
    const maps: string[] = input.maps ?? [];
    const found: unknown[] = [];
    const visit = (node: any): void => {
      found.push(node);
      for (const name of input.children) {
        const child = node[name];
        if (child === undefined) continue;
        if (Array.isArray(child)) child.forEach(visit);
        else if (maps.includes(name)) Object.keys(child).sort().forEach((key) => visit(child[key]));
        else visit(child);
      }
    };
    visit(input.root);
    return found;
  },
  fail: (input) => {
    throw new Failure("urn:urn-forge:core:operation:fail", input.because);
  },
};

export const core = new Proxy(parts, {
  get: (target, name: string) =>
    target[name] ??
    (() => {
      throw new Error(\`\${name} is not in the test core\`);
    }),
}) as unknown as CoreCore;
`;

const RUNTIME = fileURLToPath(new URL("runtime.ts", import.meta.url));
const SCRATCH = fileURLToPath(new URL("../../../generated/", import.meta.url));

export const writeSet = (set: DomainModel[], hands: Record<string, string> = {}): string => {
  mkdirSync(SCRATCH, { recursive: true });
  const directory = mkdtempSync(join(SCRATCH, "emit-"));
  copyFileSync(RUNTIME, join(directory, "runtime.ts"));
  for (const model of set) writeFileSync(join(directory, fileName(model)), emitContract(model, set));
  for (const [domain, text] of Object.entries({ core: CORE_HAND, ...hands })) writeFileSync(join(directory, handName(domain)), text);
  return directory;
};
