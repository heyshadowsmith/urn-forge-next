import { isPair, isScalar, isSeq, parseDocument, visit } from "yaml";
import { LANGUAGE, type Problem } from "./check.ts";
import { readDecimal } from "./decimal.ts";

const step = (parent: unknown, child: unknown): string[] => {
  if (isPair(parent) && parent.value === child && isScalar(parent.key)) return [String(parent.key.value)];
  if (isSeq(parent)) return [String(parent.items.indexOf(child as never))];
  return [];
};

export const readYaml = (text: string): { value: unknown; problems: Problem[] } => {
  const document = parseDocument(text, { schema: "core" });
  const problems: Problem[] = [];
  visit(document, {
    Scalar(_key, node, path) {
      if (typeof node.value !== "number" && typeof node.value !== "bigint") return;
      const decimal = readDecimal(node.source ?? "");
      if (decimal !== undefined) {
        node.value = decimal;
        return;
      }
      const chain = [...path, node];
      const at = chain.slice(1).flatMap((child, index) => step(chain[index], child));
      problems.push({ path: at.map((part) => `/${part}`).join(""), rule: `${LANGUAGE}:rule:plain-decimal`, message: "Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits" });
    },
  });
  return { value: problems.length === 0 ? document.toJS() : undefined, problems };
};

