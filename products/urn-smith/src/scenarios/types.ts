import ts from "typescript";
import { implementationInterface, pascal, uncheckedName } from "../emit/typescript/names.ts";
import { type DomainModel } from "../model/model.ts";
import type { Models } from "../model/find.ts";
import { partName } from "../model/parts.ts";
import type { Told } from "./told.ts";

export interface TypePlace extends Told {
  path: string;
  line: number;
  cause?: string;
}

export interface TypedDomain {
  model: DomainModel;
  byUrn: Models;
  start: string;
  generated: string;
}

const LONGEST = 200;
const LONGEST_CODE = 60;

const cut = (text: string, longest: number): string => (text.length > longest ? `${text.slice(0, longest - 1)}…` : text);

const lineOf = (file: ts.SourceFile, position: number): number => file.getLineAndCharacterOfPosition(position).line + 1;

const NOT_ERASABLE = 1294;
const IMPLICIT_ANY = new Set([7006, 7019, 7031]);

const namesIn = ({ model, byUrn }: TypedDomain): Set<string> =>
  new Set([model, ...byUrn.values()].flatMap(({ definitions }) => Object.values(definitions).flatMap(({ properties }) => Object.keys(properties ?? {}))));

const labelTold = (urn: string, given: string): Told => ({ message: `Must be ${partName(urn).name}, not ${partName(given).name}` });

const uncheckedTold = (urn: string): Told => ({ message: `Must be a checked ${partName(urn).name}, and nothing has checked this value yet` });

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
  if (from !== undefined && from.urn !== to.urn) return labelTold(to.urn, from.urn);
  return to.checked && (from?.checked === false || PLAIN_BOOLEANS.has(given)) ? uncheckedTold(to.urn) : undefined;
};

const comparedTold = (domain: TypedDomain, left: string, right: string): Told | undefined => {
  const names = typeNames(domain);
  const [one, other] = [names.get(left), names.get(right)];
  if (one === undefined || other === undefined || one.urn === other.urn) return undefined;
  const [first, second] = [partName(one.urn).name, partName(other.urn).name];
  return { message: `Must compare two values of the same definition, and not ${first} with ${second}` };
};

const FORMS: { pattern: RegExp; told: (domain: TypedDomain, found: string[]) => Told | undefined }[] = [
  {
    pattern: /^Property '"(urn:[^"]+)"' is missing in type '(.*)' but required in type /u,
    told: (_, [urn = "", type = ""]) => {
      const given = [...type.matchAll(/"(urn:[^"]+)":/gu)].at(-1)?.[1];
      return given === undefined ? undefined : labelTold(urn, given);
    },
  },
  {
    pattern: /^Property '\[BrandSymbol\]' is missing in type .* but required in type 'Brand<"(urn:[^"]+)">'/u,
    told: (_, [urn = ""]) => uncheckedTold(urn),
  },
  { pattern: /^Type '[^']+' is not assignable to type 'Brand<"(urn:[^"]+)">'/u, told: (_, [urn = ""]) => uncheckedTold(urn) },
  { pattern: /^Property '"?([^'"[]+)"?' is missing in type /u, told: (_, [name = ""]) => ({ message: `Must have ${name}` }) },
  {
    pattern: /is missing the following properties from type .*: ([^:]+)$/u,
    told: (domain, [names = ""]) => (names.split(", ").every((name) => namesIn(domain).has(name)) ? { message: `Must have ${names}` } : undefined),
  },
  {
    pattern: /'"?([^'"]+)"?' does not exist in type '([^']+)'/u,
    told: (_, [name = ""]) => ({ message: `Must not have ${name}` }),
  },
  { pattern: /^Operator '[<>]=?' cannot be applied to types '(?:\w+\.)?(\w+)' and '(?:\w+\.)?(\w+)'/u, told: (domain, [left = "", right = ""]) => comparedTold(domain, left, right) },
  { pattern: /because the types '(?:\w+\.)?(\w+)' and '(?:\w+\.)?(\w+)' have no overlap/u, told: (domain, [left = "", right = ""]) => comparedTold(domain, left, right) },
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

const misfitTold = (domain: TypedDomain, { code, messageText }: ts.Diagnostic): Told & { cause?: string } => {
  const lines = ts.flattenDiagnosticMessageText(messageText, "\n").split("\n").map((line) => line.trim());
  const [first = ""] = lines;
  const last = lines.at(-1);
  const shown = { found: cut(first, LONGEST), ...(last === undefined || lines.length === 1 ? {} : { cause: cut(last, LONGEST) }) };
  if (code === NOT_ERASABLE) return { ...shown, message: "Must use only types that disappear when the code runs" };
  const told = lines.toReversed().map((line) => formOf(domain, line)).find((each) => each !== undefined);
  return told === undefined ? shown : { found: shown.found, ...told };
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
  return { path: domain.start, line: lineOf(file, at), message: `Must have the type ${name}` };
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
      return [{ path, line: lineOf(file, found.start ?? 0), ...misfitTold(domain, found) }];
    });
  });
  const missing = misfits.some(({ path }) => path === domain.start) && !unknownInputs ? undefined : undeclared(domain, program, unknownInputs);
  return onePerLine([...(missing === undefined ? [] : [missing]), ...misfits]);
};

const DIRECTIVE = /^[\s/*]*(@ts-(?:ignore|expect-error|nocheck))\b/mu;

const isForced = (node: ts.Node): boolean => {
  if (ts.isAsExpression(node) || ts.isTypeAssertionExpression(node)) return !ts.isConstTypeReference(node.type);
  return node.kind === ts.SyntaxKind.AnyKeyword || ts.isTypePredicateNode(node);
};

const forcedIn = (path: string, text: string): TypePlace[] => {
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const places: TypePlace[] = [];
  const add = (position: number, cause: string): void => {
    places.push({ path, line: lineOf(file, position), cause: cut(cause.replace(/\s+/gu, " "), LONGEST_CODE) });
  };
  const visit = (node: ts.Node): void => {
    if (ts.isJSDoc(node)) return;
    if (isForced(node)) add(node.getStart(file), node.getText(file));
    const children = node.getChildren(file);
    if (children.length === 0) {
      const space = text.slice(node.pos, node.getStart(file));
      const directive = DIRECTIVE.exec(space);
      if (directive !== null) add(node.pos + directive.index + directive[0].length - (directive[1] ?? "").length, directive[1] ?? "");
    }
    for (const child of children) visit(child);
  };
  visit(file);
  return onePerLine(places);
};

export const forcedTypesIn = (files: readonly string[], sources: ReadonlyMap<string, string>): TypePlace[] => files.flatMap((path) => forcedIn(path, sources.get(path) ?? ""));
