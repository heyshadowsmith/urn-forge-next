import { isAlias, isCollection, isMap, isNode, isPair, isScalar, isSeq, LineCounter, parseDocument, visit, type YAMLError } from "yaml";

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

export interface YamlFault {
  code: string;
  line: number;
  message: string;
}

export interface YamlRead {
  value: unknown;
  flows: string[];
  keys: string[];
  numbers: string[];
  faults: YamlFault[];
  lineOf: (path: readonly string[]) => number | undefined;
}

const faultOf = ({ code, message, linePos }: YAMLError): YamlFault => ({ code, line: linePos![0].line, message: message.split("\n")[0]!.replace(/ at line .*$/u, "") });

export const readYaml = (text: string, schema: "core" | "failsafe" = "core"): YamlRead => {
  const lineCounter = new LineCounter();
  const document = parseDocument(text, { schema, lineCounter });
  const faults = document.errors.map(faultOf);
  const lineAt = (node: unknown): number | undefined => (isNode(node) ? lineCounter.linePos(node.range![0]).line : undefined);
  const flows: string[] = [];
  const keys: string[] = [];
  const numbers: string[] = [];
  const flow = (path: readonly unknown[], node: { flow?: boolean }): void => {
    if (node.flow === true) flows.push(pathOf(path, node));
  };
  let aliased = 1;
  visit(document, {
    Alias(_key, node) {
      aliased = lineAt(node)!;
      if (node.resolve(document) === undefined) faults.push({ code: "UNKNOWN_ALIAS", line: lineAt(node)!, message: `Unknown alias ${node.source}` });
    },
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
      if (typeof node.value !== "number" && typeof node.value !== "bigint") return;
      const number = new YamlNumber(node.source ?? "");
      numbers.push(number.source);
      node.value = number;
    },
  });
  const lineOf = (path: readonly string[]): number | undefined => {
    let node: unknown = document.contents;
    let line = lineAt(node);
    for (const key of path) {
      const pair = isMap(node) ? node.items.find((item) => String(item.key) === key) : undefined;
      const item = isSeq(node) ? node.items[Number(key)] : undefined;
      line = lineAt(pair?.key ?? item) ?? line;
      node = pair?.value ?? item;
    }
    return line;
  };
  const plain = (): unknown => {
    try {
      return document.toJS() as unknown;
    } catch (error) {
      faults.push({ code: "TOO_MANY_ALIASES", line: aliased, message: (error as Error).message });
      return undefined;
    }
  };
  return { value: keys.length === 0 && faults.length === 0 ? plain() : undefined, flows, keys, numbers, faults, lineOf };
};
