import { dirname } from "node:path";
import ts from "typescript";

export const sourceFile = (text: string, path = "implementation.ts", kind = ts.ScriptKind.TS): ts.SourceFile => ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind);

export const lineAt = (file: ts.SourceFile, position: number): number => file.getLineAndCharacterOfPosition(position).line + 1;

export const nodesIn = (node: ts.Node, nodes: ts.Node[] = []): ts.Node[] => {
  nodes.push(node);
  ts.forEachChild(node, (child) => void nodesIn(child, nodes));
  return nodes;
};

export const modifiersOf = (node: ts.Node): ts.SyntaxKind[] => (ts.canHaveModifiers(node) ? (ts.getModifiers(node) ?? []).map(({ kind }) => kind) : []);

export const implementationsIn = (file: ts.SourceFile): ts.VariableDeclaration[] =>
  file.statements.flatMap((statement) => (ts.isVariableStatement(statement) ? statement.declarationList.declarations.filter(({ name }) => ts.isIdentifier(name) && name.text === "implementation") : []));

export const checkerOf = (file: ts.SourceFile, options: ts.CompilerOptions): ts.TypeChecker => {
  const path = file.fileName;
  const host: ts.CompilerHost = {
    getSourceFile: (name) => (name === path ? file : undefined),
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile: () => undefined,
    getCurrentDirectory: () => dirname(path),
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: (name) => name === path,
    readFile: () => undefined,
  };
  return ts.createProgram({ rootNames: [path], options: { noLib: true, noResolve: true, types: [], ...options }, host }).getTypeChecker();
};
