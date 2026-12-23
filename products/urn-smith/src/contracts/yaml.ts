import { isAlias, isCollection, isPair, isScalar, isSeq, parseDocument, visit } from "yaml";

export class YamlNumber {
  readonly source: string;

  constructor(source: string) {
    this.source = source;
  }

  toString(): string {
    return this.source;
  }
}

const step = (parent: unknown, child: unknown): string[] => {
  if (isPair(parent) && parent.value === child && isScalar(parent.key)) return [String(parent.key.value)];
  if (isSeq(parent)) return [String(parent.items.indexOf(child as never))];
  return [];
};

const pathOf = (path: readonly unknown[], node: unknown): string => {
  const chain = [...path, node];
  return chain
    .slice(1)
    .flatMap((child, index) => step(chain.at(index), child))
    .map((part) => `/${part}`)
    .join("");
};

export const readYaml = (text: string): { value: unknown; flows: string[]; keys: string[] } => {
  const document = parseDocument(text, { schema: "core" });
  const flows: string[] = [];
  const keys: string[] = [];
  const flow = (path: readonly unknown[], node: { flow?: boolean }): void => {
    if (node.flow === true) flows.push(pathOf(path, node));
  };
  visit(document, {
    Pair(_key, node, path) {
      const { key } = node;
      if (isCollection(isAlias(key) ? key.resolve(document) : key)) keys.push(`${pathOf(path, node)}/${String(key)}`);
    },
    Map(_key, node, path) {
      flow(path, node);
    },
    Seq(_key, node, path) {
      flow(path, node);
    },
    Scalar(_key, node) {
      if (typeof node.value === "number" || typeof node.value === "bigint") node.value = new YamlNumber(node.source ?? "");
    },
  });
  return { value: keys.length === 0 ? document.toJS() : undefined, flows, keys };
};
