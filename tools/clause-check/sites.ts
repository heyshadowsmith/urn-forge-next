import { readdirSync, readFileSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

export interface Site {
  path: string;
  line: number;
  code: string;
  names: string[];
}

interface Clause {
  names: string[];
  asked: { of: ts.ParameterDeclaration; before: string; after: string }[];
  told: boolean;
}

const FOLDERS = ["tools", "products/urn-smith/src"];
const COPIED = "products/urn-smith/src/contracts";
const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const OPTIONS: ts.CompilerOptions = { strict: true, noEmit: true, allowImportingTsExtensions: true, target: ts.ScriptTarget.ES2024, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, skipLibCheck: true, types: ["node"], typeRoots: [join(ROOT, "node_modules", "@types")] };
const NOT_READ = /\.(?:test|generated|d)\.ts$/u;
const CLAUSE = /^urn:[a-z0-9-]+:[a-z0-9-]+:(?:rule|operation):[a-z0-9-]+$/u;
const CLAUSE_PARAMETERS = ["clause", "rule", "operation"];
const NOTHING: Clause = { names: [], asked: [], told: false };
const TOLD: Clause = { ...NOTHING, told: true };

const textOf = (path: string): string | undefined => {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return undefined;
  }
};

const filesUnder = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true })
    .sort((left, right) => left.name.localeCompare(right.name))
    .flatMap((entry) => (entry.isDirectory() ? (entry.name === "node_modules" ? [] : filesUnder(join(folder, entry.name))) : [join(folder, entry.name)]));

const filesIn = (root: string): string[] => FOLDERS.flatMap((folder) => filesUnder(join(root, folder)));

export const contractFiles = (root: string): string[] => filesIn(root).filter((path) => path.endsWith(".contract.yaml"));

const isCopy = (root: string, path: string): boolean => {
  const original = join(root, COPIED, basename(path));
  return path !== original && textOf(original) === readFileSync(path, "utf8");
};

export const codeFiles = (root: string): string[] => filesIn(root).filter((path) => path.endsWith(".ts") && !NOT_READ.test(path) && !isCopy(root, path));

const together = (clauses: Clause[]): Clause =>
  clauses.some((clause) => clause === NOTHING) ? NOTHING : { names: clauses.flatMap(({ names }) => names), asked: clauses.flatMap(({ asked }) => asked), told: clauses.some(({ told }) => told) };

const wrapped = (clause: Clause, before: string, after: string): Clause => ({
  ...clause,
  names: clause.names.map((name) => `${before}${name}${after}`),
  asked: clause.asked.map((one) => ({ of: one.of, before: `${before}${one.before}`, after: `${one.after}${after}` })),
});

const parameterNamed = (node: ts.Node, name: string): ts.ParameterDeclaration | undefined => {
  for (let here: ts.Node | undefined = node.parent; here !== undefined; here = here.parent) {
    const found = ts.isFunctionLike(here) ? here.parameters.find((parameter) => parameter.name.getText() === name) : undefined;
    if (found !== undefined) return found;
  }
  return undefined;
};

export const sitesIn = (root: string): Site[] => {
  const paths = codeFiles(root);
  const program = ts.createProgram(paths, OPTIONS);
  const checker = program.getTypeChecker();
  const sources = paths.flatMap((path) => program.getSourceFile(path) ?? []);

  const literalsOf = (node: ts.Expression): string[] | undefined => {
    const type = checker.getTypeAtLocation(node);
    const members = type.isUnion() ? type.types : [type];
    return members.every((member) => member.isStringLiteral()) ? members.map((member) => (member as ts.StringLiteralType).value) : undefined;
  };

  const declarationOf = (node: ts.Node): ts.Declaration | undefined => {
    const symbol = ts.isShorthandPropertyAssignment(node.parent) ? checker.getShorthandAssignmentValueSymbol(node.parent) : checker.getSymbolAtLocation(node);
    return (symbol !== undefined && (symbol.flags & ts.SymbolFlags.Alias) !== 0 ? checker.getAliasedSymbol(symbol) : symbol)?.declarations?.[0];
  };

  const clauseOf = (node: ts.Expression): Clause => {
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node)) return clauseOf(node.expression);
    if (ts.isConditionalExpression(node)) return together([clauseOf(node.whenTrue), clauseOf(node.whenFalse)]);
    const names = literalsOf(node);
    if (names !== undefined) return { ...NOTHING, names };
    if (ts.isPropertyAccessExpression(node)) return TOLD;
    if (ts.isTemplateExpression(node)) {
      return node.templateSpans.reduce<Clause>(
        (sofar, { expression, literal }) => {
          const next = clauseOf(expression);
          if (sofar === NOTHING || next === NOTHING) return NOTHING;
          if (sofar.asked.length > 0) return next.names.length === 1 ? wrapped(sofar, "", `${next.names[0]!}${literal.text}`) : NOTHING;
          return together(sofar.names.map((name) => wrapped(next, name, literal.text)));
        },
        { ...TOLD, told: false, names: [node.head.text] },
      );
    }
    if (ts.isCallExpression(node)) return node.arguments.map(clauseOf).find(({ told }) => told) ?? NOTHING;
    if (!ts.isIdentifier(node)) return NOTHING;
    const declared = declarationOf(node);
    if (declared === undefined) return NOTHING;
    if (ts.isBindingElement(declared)) return TOLD;
    if (ts.isParameter(declared)) return { ...TOLD, told: false, asked: [{ of: declared, before: "", after: "" }] };
    return ts.isVariableDeclaration(declared) && declared.initializer !== undefined ? clauseOf(declared.initializer) : NOTHING;
  };

  const calledBy = (node: ts.CallExpression | ts.NewExpression): ts.Node[] => {
    const called = checker.getResolvedSignature(node)?.declaration;
    const declared = declarationOf(node.expression);
    return [called, declared !== undefined && ts.isVariableDeclaration(declared) ? declared.initializer : undefined].filter((found) => found !== undefined);
  };

  const thrownClause = (thrown: ts.Expression): Clause | undefined => {
    if (!ts.isNewExpression(thrown)) return undefined;
    const [called] = calledBy(thrown);
    const parameters = called !== undefined && ts.isFunctionLike(called) ? called.parameters.map((parameter) => parameter.name.getText()) : [];
    const clauses = (thrown.arguments ?? []).flatMap((argument, index) => {
      const names = literalsOf(argument) ?? [];
      const isClause = CLAUSE_PARAMETERS.includes(parameters[index] ?? "") || (names.length > 0 && names.every((name) => CLAUSE.test(name)));
      return isClause ? [clauseOf(argument)] : [];
    });
    return clauses.length === 0 ? NOTHING : together(clauses);
  };

  const exitCode = (node: ts.Node): ts.Expression | undefined => {
    if (ts.isCallExpression(node) && node.expression.getText() === "process.exit") return node.arguments[0];
    return ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken && node.left.getText() === "process.exitCode" ? node.right : undefined;
  };

  const madeBy = (thrown: ts.Expression): ts.Expression => {
    const declared = ts.isIdentifier(thrown) ? declarationOf(thrown) : undefined;
    return declared !== undefined && ts.isVariableDeclaration(declared) && declared.initializer !== undefined ? declared.initializer : thrown;
  };

  const refusalAt = (node: ts.Node): Clause | undefined => {
    if (ts.isThrowStatement(node)) return thrownClause(madeBy(node.expression));
    const code = exitCode(node);
    if (code !== undefined) {
      const clause = parameterNamed(node, "clause");
      return code.getText() === "0" ? undefined : clause === undefined ? NOTHING : { ...TOLD, told: false, asked: [{ of: clause, before: "", after: "" }] };
    }
    if (!ts.isObjectLiteralExpression(node)) return undefined;
    const property = (name: string): ts.ObjectLiteralElementLike | undefined => node.properties.find((one) => one.name?.getText() === name);
    const rule = property("rule");
    if (rule === undefined || property("message") === undefined) return undefined;
    return ts.isPropertyAssignment(rule) ? clauseOf(rule.initializer) : ts.isShorthandPropertyAssignment(rule) ? clauseOf(rule.name) : NOTHING;
  };

  const sites: Site[] = [];
  const asked = new Map<string, Clause["asked"][number]>();
  const add = (node: ts.Node, clause: Clause): void => {
    for (const one of clause.asked) asked.set(`${one.of.getSourceFile().fileName} ${String(one.of.pos)} ${one.before} ${one.after}`, one);
    if (clause.names.length === 0 && clause !== NOTHING) return;
    const source = node.getSourceFile();
    sites.push({ path: relative(root, source.fileName), line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1, code: node.getText().replace(/\s+/gu, " ").replace(/;$/u, ""), names: [...new Set(clause.names)] });
  };

  const calls: (ts.CallExpression | ts.NewExpression)[] = [];
  const visit = (node: ts.Node): void => {
    const clause = refusalAt(node);
    if (clause !== undefined) add(node, clause);
    if (ts.isCallExpression(node) || ts.isNewExpression(node)) calls.push(node);
    ts.forEachChild(node, visit);
  };
  for (const source of sources) visit(source);

  const callsOf = Map.groupBy(calls.flatMap((call) => calledBy(call).map((called) => ({ call, called }))), ({ called }) => called);
  for (const { of, before, after } of asked.values()) {
    const index = of.parent.parameters.indexOf(of);
    for (const call of new Set((callsOf.get(of.parent) ?? []).map((one) => one.call))) {
      const given = call.arguments?.[index];
      add(call, given === undefined ? NOTHING : wrapped(clauseOf(given), before, after));
    }
  }
  return sites.sort((left, right) => left.path.localeCompare(right.path) || left.line - right.line);
};
