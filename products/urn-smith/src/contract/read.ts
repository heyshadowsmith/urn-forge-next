import { isPair, isScalar, isSeq, parseDocument, visit } from "yaml";
import { LANGUAGE, type Problem } from "./check.ts";
import { Decimal } from "../emit/domain/runtime.ts";

const PLAIN = /^-?(0|[1-9][0-9]*)(\.[0-9]*[1-9])?$/u;
const MOST_DIGITS = 100000;

const readDecimal = (source: string): Decimal | undefined => (source === "-0" || !PLAIN.test(source) || source.replace(/[^0-9]/gu, "").length > MOST_DIGITS ? undefined : Decimal.of(source));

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

export const readYaml = (text: string): { value: unknown; problems: Problem[] } => {
  const document = parseDocument(text, { schema: "core" });
  const problems: Problem[] = [];
  const block = (path: readonly unknown[], node: { flow?: boolean }): void => {
    if (node.flow === true) problems.push({ path: pathOf(path, node), rule: `${LANGUAGE}:rule:block-style`, message: "Must be written in block style, one entry on each line, and none when empty" });
  };
  visit(document, {
    Map(_key, node, path) {
      block(path, node);
    },
    Seq(_key, node, path) {
      block(path, node);
    },
    Scalar(_key, node, path) {
      if (typeof node.value !== "number" && typeof node.value !== "bigint") return;
      const decimal = readDecimal(node.source ?? "");
      if (decimal !== undefined) {
        node.value = decimal;
        return;
      }
      problems.push({ path: pathOf(path, node), rule: `${LANGUAGE}:rule:plain-decimal`, message: "Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits" });
    },
  });
  return { value: problems.length === 0 ? document.toJS() : undefined, problems };
};

