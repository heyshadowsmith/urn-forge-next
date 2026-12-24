import { readFileSync } from "node:fs";
import { relative } from "node:path";
import ts from "typescript";
import { implementationFiles } from "../../products/urn-smith/src/scenarios/purity.ts";
import { sourcesFrom } from "../../products/urn-smith/src/shell/implementation-files.ts";
import { codeFiles } from "./sites.ts";

export interface Decision {
  line: number;
  code: string;
}

export interface Script {
  path: string;
  text: string;
  decisions: Decision[];
}

const CHOOSING = [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.AmpersandAmpersandEqualsToken, ts.SyntaxKind.BarBarEqualsToken, ts.SyntaxKind.QuestionQuestionEqualsToken];
const PICKING = ["every", "filter", "find", "findIndex", "findLast", "findLastIndex", "some"];

const decisionAt = (node: ts.Node): ts.Node | undefined => {
  if (ts.isIfStatement(node) || ts.isWhileStatement(node) || ts.isDoStatement(node)) return node.expression;
  if (ts.isConditionalExpression(node)) return node.condition;
  if (ts.isCaseClause(node)) return node.expression;
  if (ts.isBinaryExpression(node)) return CHOOSING.includes(node.operatorToken.kind) ? node : undefined;
  return ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && PICKING.includes(node.expression.name.text) ? node : undefined;
};

export const decisionsIn = (text: string): Decision[] => {
  const source = ts.createSourceFile("script.ts", text, ts.ScriptTarget.ES2024, true);
  const found: Decision[] = [];
  const visit = (node: ts.Node): void => {
    const decision = decisionAt(node);
    if (decision !== undefined) found.push({ line: source.getLineAndCharacterOfPosition(decision.getStart()).line + 1, code: decision.getText().replace(/\s+/gu, " ") });
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
};

export const scriptsIn = (root: string): Script[] => {
  const paths = codeFiles(root);
  const graded = new Set(paths.filter((path) => path.endsWith(".implementation.ts")).flatMap((path) => implementationFiles(path, sourcesFrom(path))));
  return paths
    .filter((path) => !graded.has(path))
    .map((path) => {
      const text = readFileSync(path, "utf8");
      return { path: relative(root, path), text, decisions: decisionsIn(text) };
    });
};
