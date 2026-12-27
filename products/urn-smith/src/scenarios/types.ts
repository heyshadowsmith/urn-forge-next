import ts from "typescript";
import { implementationInterface, partName, pascal, schemaName, uncheckedName } from "../emit/typescript/names.ts";
import { type DomainModel } from "../model/model.ts";
import type { Told } from "./told.ts";

export interface TypePlace extends Told {
  path: string;
  line: number;
  cause?: string;
}

export interface TypedDomain {
  model: DomainModel;
  byUrn: ReadonlyMap<string, DomainModel>;
  start: string;
  generated: string;
}

const LONGEST = 200;
const LONGEST_CODE = 60;

const cut = (text: string, longest: number): string => (text.length > longest ? `${text.slice(0, longest - 1)}…` : text);

const lineOf = (file: ts.SourceFile, position: number): number => file.getLineAndCharacterOfPosition(position).line + 1;

const NOT_ERASABLE = 1294;
const IMPLICIT_ANY = new Set([7006, 7019, 7031]);

const parseCall = ({ model, byUrn }: TypedDomain, urn: string): string | undefined => {
  const { contract, name } = partName(urn);
  const definition = (contract === model.contract.urn ? model : byUrn.get(contract))?.definitions[name];
  return definition === undefined || Object.keys(definition.typeParameters).length > 0 ? undefined : `parseOrFail(${schemaName(name, false)}, value, operation)`;
};

const namesIn = ({ model, byUrn }: TypedDomain): Set<string> =>
  new Set([model, ...byUrn.values()].flatMap(({ definitions }) => Object.values(definitions).flatMap(({ properties }) => Object.keys(properties ?? {}))));

const labelTold = (domain: TypedDomain, urn: string, given: string): Told => {
  const { name } = partName(urn);
  const call = parseCall(domain, urn);
  return { message: `Must be ${name}, not ${partName(given).name}`, fix: `Give a value of ${name}${call === undefined ? "" : `, or check this one with ${call}`}` };
};

const uncheckedTold = (domain: TypedDomain, urn: string): Told => {
  const { name } = partName(urn);
  const call = parseCall(domain, urn);
  return { message: `Must be a checked ${name}, and nothing has checked this value yet`, fix: `Write ${uncheckedName(name)} as the type here${call === undefined ? "" : `, or check the value with ${call}`}` };
};

const typeNames = ({ model, byUrn }: TypedDomain): Map<string, { urn: string; checked: boolean }> =>
  new Map(
    [...byUrn.values(), model].flatMap(({ definitions }) =>
      Object.entries(definitions).flatMap(([name, { urn }]): [string, { urn: string; checked: boolean }][] => [
        [pascal(name), { urn, checked: true }],
        [uncheckedName(name), { urn, checked: false }],
      ]),
    ),
  );

const PLAIN_BOOLEANS = new Set(["boolean", "true", "false"]);

const namedTold = (domain: TypedDomain, given: string, wanted: string): Told | undefined => {
  const names = typeNames(domain);
  const [from, to] = [names.get(given), names.get(wanted)];
  if (to === undefined) return undefined;
  if (from !== undefined && from.urn !== to.urn) return labelTold(domain, to.urn, from.urn);
  return to.checked && (from?.checked === false || PLAIN_BOOLEANS.has(given)) ? uncheckedTold(domain, to.urn) : undefined;
};

const FORMS: { pattern: RegExp; told: (domain: TypedDomain, found: string[]) => Told | undefined }[] = [
  {
    pattern: /^Property '"(urn:[^"]+)"' is missing in type '(.*)' but required in type /u,
    told: (domain, [urn = "", type = ""]) => {
      const given = [...type.matchAll(/"(urn:[^"]+)":/gu)].at(-1)?.[1];
      return given === undefined ? undefined : labelTold(domain, urn, given);
    },
  },
  {
    pattern: /^Property '\[BrandSymbol\]' is missing in type .* but required in type 'Brand<"(urn:[^"]+)">'/u,
    told: (domain, [urn = ""]) => uncheckedTold(domain, urn),
  },
  { pattern: /^Property '"?([^'"[]+)"?' is missing in type /u, told: (_, [name = ""]) => ({ message: `Must have ${name}`, fix: `Add ${name}` }) },
  {
    pattern: /is missing the following properties from type .*: ([^:]+)$/u,
    told: (domain, [names = ""]) => (names.split(", ").every((name) => namesIn(domain).has(name)) ? { message: `Must have ${names}`, fix: `Add ${names}` } : undefined),
  },
  {
    pattern: /'"?([^'"]+)"?' does not exist in type '([^']+)'/u,
    told: ({ model }, [name = "", type]) => ({
      message: `Must not have ${name}`,
      fix: `Remove ${name}, or add it to the ${type === implementationInterface(model.contract.domain) ? "operations of the contract" : "definition in the contract"} and run urn-smith generate code`,
    }),
  },
  { pattern: /[Tt]ype '(?:\w+\.)?(\w+)' is not assignable to (?:parameter of )?type '(?:\w+\.)?(\w+)'/u, told: (domain, [given = "", wanted = ""]) => namedTold(domain, given, wanted) },
];

const formOf = (domain: TypedDomain, line: string): Told | undefined => {
  for (const { pattern, told } of FORMS) {
    const found = pattern.exec(line);
    const answer = found === null ? undefined : told(domain, found.slice(1));
    if (answer !== undefined) return answer;
  }
  return undefined;
};

const strippedFix = (file: ts.SourceFile, position: number): string => {
  let fix = "Write plain functions and constants in its place";
  const visit = (node: ts.Node): void => {
    if (node.pos > position || node.end <= position) return;
    if (ts.isEnumDeclaration(node)) fix = "Use a text or a union in place of the enum";
    if (ts.isTypeAssertionExpression(node)) fix = ts.isConstTypeReference(node.type) ? "Write as const after the value in place of <const>" : "Remove the cast";
    ts.forEachChild(node, visit);
  };
  visit(file);
  return fix;
};

const misfitTold = (domain: TypedDomain, file: ts.SourceFile, { code, messageText, start = 0 }: ts.Diagnostic): Told & { cause?: string } => {
  const lines = ts.flattenDiagnosticMessageText(messageText, "\n").split("\n").map((line) => line.trim());
  const [first = ""] = lines;
  const last = lines.at(-1);
  const shown = { found: cut(first, LONGEST), ...(last === undefined || lines.length === 1 ? {} : { cause: cut(last, LONGEST) }) };
  if (code === NOT_ERASABLE) return { ...shown, message: "Must use only types that disappear when the code runs", fix: strippedFix(file, start) };
  return { ...shown, ...lines.toReversed().map((line) => formOf(domain, line)).find((told) => told !== undefined) };
};

const exported = (checker: ts.TypeChecker, file: ts.SourceFile | undefined, name: string): ts.Symbol | undefined => {
  const module = file === undefined ? undefined : checker.getSymbolAtLocation(file);
  return module === undefined ? undefined : checker.getExportsOfModule(module).find((symbol) => symbol.name === name);
};

const undeclared = (domain: TypedDomain, program: ts.Program, unknownInputs: boolean): TypePlace | undefined => {
  const checker = program.getTypeChecker();
  const file = program.getSourceFile(domain.start);
  const name = implementationInterface(domain.model.contract.domain);
  const wanted = exported(checker, program.getSourceFile(domain.generated), name);
  const given = exported(checker, file, "implementation");
  if (file === undefined || wanted === undefined || given === undefined) return undefined;
  if (!unknownInputs && checker.isTypeAssignableTo(checker.getTypeOfSymbolAtLocation(given, file), checker.getDeclaredTypeOfSymbol(wanted))) return undefined;
  const at = given.declarations?.[0]?.getStart(file) ?? 0;
  return { path: domain.start, line: lineOf(file, at), message: `Must have the type ${name}`, fix: `Write export const implementation: ${name}` };
};

const onePerLine = (places: TypePlace[]): TypePlace[] => {
  const seen = new Set<string>();
  return places
    .toSorted((left, right) => (left.path === right.path ? left.line - right.line : 0))
    .filter(({ path, line }) => {
      const place = `${path}:${String(line)}`;
      if (seen.has(place)) return false;
      seen.add(place);
      return true;
    });
};

const annotated = (file: ts.SourceFile): boolean =>
  file.statements.some((statement) => ts.isVariableStatement(statement) && statement.declarationList.declarations.some(({ name, type, initializer }) => ts.isIdentifier(name) && name.text === "implementation" && (type !== undefined || (initializer !== undefined && ts.isSatisfiesExpression(initializer)))));

export const misfitsIn = (domain: TypedDomain, files: readonly string[], program: ts.Program): TypePlace[] => {
  let unknownInputs = false;
  const misfits = files.flatMap((path) => {
    const file = program.getSourceFile(path);
    if (file === undefined) return [];
    const untyped = path === domain.start && !annotated(file);
    return [...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file)].flatMap((found): TypePlace[] => {
      if (untyped && IMPLICIT_ANY.has(found.code)) {
        unknownInputs = true;
        return [];
      }
      return [{ path, line: lineOf(file, found.start ?? 0), ...misfitTold(domain, file, found) }];
    });
  });
  const missing = misfits.some(({ path }) => path === domain.start) && !unknownInputs ? undefined : undeclared(domain, program, unknownInputs);
  return onePerLine([...(missing === undefined ? [] : [missing]), ...misfits]);
};

const PLAIN = "Return the plain value without the cast, because URN Smith checks it for you";
const WRITTEN = "Write the type of the value, or unknown";
const REMOVED = "Remove the comment, and fix the line that it hides";
const UNPROMISED = "Remove the promise, and read an unknown value with isRecord and valueOf from the runtime";

const DIRECTIVE = /^[\s/*]*(@ts-(?:ignore|expect-error|nocheck))\b/mu;

const forcedFix = (node: ts.Node): string | undefined => {
  if (ts.isAsExpression(node) || ts.isTypeAssertionExpression(node)) return ts.isConstTypeReference(node.type) ? undefined : PLAIN;
  if (node.kind === ts.SyntaxKind.AnyKeyword) return WRITTEN;
  return ts.isTypePredicateNode(node) ? UNPROMISED : undefined;
};

const forcedIn = (path: string, text: string): TypePlace[] => {
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const places: TypePlace[] = [];
  const add = (position: number, fix: string, cause: string): void => {
    places.push({ path, line: lineOf(file, position), fix, cause: cut(cause.replace(/\s+/gu, " "), LONGEST_CODE) });
  };
  const visit = (node: ts.Node): void => {
    if (ts.isJSDoc(node)) return;
    const fix = forcedFix(node);
    if (fix !== undefined) add(node.getStart(file), fix, node.getText(file));
    const children = node.getChildren(file);
    if (children.length === 0) {
      const space = text.slice(node.pos, node.getStart(file));
      const directive = DIRECTIVE.exec(space);
      if (directive !== null) add(node.pos + directive.index + directive[0].length - (directive[1] ?? "").length, REMOVED, directive[1] ?? "");
    }
    for (const child of children) visit(child);
  };
  visit(file);
  return onePerLine(places);
};

export const forcedTypesIn = (files: readonly string[], sources: ReadonlyMap<string, string>): TypePlace[] => files.flatMap((path) => forcedIn(path, sources.get(path) ?? ""));
