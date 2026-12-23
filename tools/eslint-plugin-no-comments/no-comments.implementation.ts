import { parseOrFail, Decimal } from "./runtime.ts";
import { type Problems, ProblemsSchema, findComments, LanguageSchema, languageOf, type NoCommentsImplementation } from "./no-comments.generated.ts";

type Range = readonly [number, number];
type Token = { readonly text: string; readonly index: number; readonly end: number };
type Step = (token: Token) => number;

const GENERATED_FILE_NAME = /(?:^|\/)[^./]+(?:\.[^./]+)*[._]generated(?:\.[^./]+)+$/;

const SHEBANG = /^#![^\n\r\u2028\u2029]*/u;
const SCRIPT_COMMENT = /(?<comment>\/\/[^\n\r\u2028\u2029]*|\/\*[\s\S]*?(?:\*\/|$))/u;
const SCRIPT_REGEX = /(?<regex>\/(?:[^\\/[\n\r\u2028\u2029]|\\[^\n\r\u2028\u2029]|\[(?:[^\\\]\n\r\u2028\u2029]|\\[^\n\r\u2028\u2029])*\]?)*\/?[\p{ID_Continue}$]*)/u;
const SCRIPT_TOKEN = /(?<string>'(?:[^'\\\n\r\u2028\u2029]|\\(?:\r\n|[\s\S]))*'?|"(?:[^"\\\n\r\u2028\u2029]|\\(?:\r\n|[\s\S]))*"?)|(?<word>(?:\.\d|[\p{ID_Continue}$#\\\u200C\u200D])[\p{ID_Continue}$#\\\u200C\u200D]*)|(?<space>\s+)|(?<update>\+\+|--)|(?<bang>!(?!=))|(?<punctuator>[\s\S])/u;
const TEMPLATE = /(?:[^`\\$]|\\[\s\S]|\$(?!\{))*(?<end>`|\$\{|$)/u;
const KEYWORDS_BEFORE_REGEX = new Set(["return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await"]);
const KEYWORDS_BEFORE_CONDITION = new Set(["if", "while", "for", "with"]);

const BYTE_ORDER_MARK = /^\uFEFF/u;
const YAML_COMMENT = /(?<newline>\n)|(?<comment>(?<=^|\s)#(?:[^\n\r]|\r(?!\n))*)|(?<space>[ \t\r]+)/u;
const YAML_VALUE = /(?<scalar>'(?:[^']|'')*'?|"(?:[^"\\]|\\[\s\S])*"?|[!&]\S*)|(?<block>[|>][^\s#]*)/u;
const YAML_TOKEN = /(?<indicator>[-?:](?=\s|$))|(?<flow>[,[{])|(?<other>[^\s#:,[{]+|[\s\S])/u;

const sticky = (...parts: RegExp[]): RegExp => new RegExp(parts.map(({ source }) => source).join("|"), "uy");

const kindOf = (match: RegExpExecArray): string => {
  const [kind] = Object.entries(match.groups!).find(([, value]) => value !== undefined)!;
  return kind;
};

const scan = (text: string, start: number, pattern: () => RegExp, steps: Map<string, Step>): void => {
  let position = start;
  for (;;) {
    const current = pattern();
    current.lastIndex = position;
    const match = current.exec(text);
    if (match === null) return;
    const [token = ""] = match;
    const end = current.lastIndex;
    position = steps.get(kindOf(match))?.({ text: token, index: match.index, end }) ?? end;
  }
};

const scriptComments = (text: string): Range[] => {
  const found: Range[] = [];
  const braces: boolean[] = [];
  const parentheses: boolean[] = [];
  const withRegex = sticky(SCRIPT_COMMENT, SCRIPT_REGEX, SCRIPT_TOKEN);
  const withoutRegex = sticky(SCRIPT_COMMENT, SCRIPT_TOKEN);
  const template = sticky(TEMPLATE);
  let regexAllowed = true;
  let lastWord = "";
  const resume = (from: number): number => {
    template.lastIndex = from;
    regexAllowed = template.exec(text)?.groups?.end === "${";
    if (regexAllowed) braces.push(true);
    return template.lastIndex;
  };
  const punctuator: Step = ({ text: token, end }) => {
    const condition = KEYWORDS_BEFORE_CONDITION.has(lastWord);
    lastWord = "";
    regexAllowed = true;
    if (token === "`" || (token === "}" && braces.pop() === true)) return resume(end);
    if (token === "{") braces.push(false);
    if (token === "(") parentheses.push(condition);
    if (token === ")") regexAllowed = parentheses.pop() === true;
    if (token === "]") regexAllowed = false;
    return end;
  };
  const operand: Step = ({ end }) => {
    regexAllowed = false;
    return end;
  };
  const steps = new Map<string, Step>([
    [
      "comment",
      ({ index, end }) => {
        found.push([index, end]);
        return end;
      },
    ],
    ["regex", operand],
    ["string", operand],
    [
      "word",
      ({ text: word, end }) => {
        regexAllowed = KEYWORDS_BEFORE_REGEX.has(word);
        lastWord = word;
        return end;
      },
    ],
    ["punctuator", punctuator],
  ]);
  const [shebang = ""] = SHEBANG.exec(text) ?? [];
  scan(text, shebang.length, () => (regexAllowed ? withRegex : withoutRegex), steps);
  return found;
};

const yamlComments = (text: string): Range[] => {
  const found: Range[] = [];
  const valuePattern = sticky(YAML_COMMENT, YAML_VALUE, YAML_TOKEN);
  const plainPattern = sticky(YAML_COMMENT, YAML_TOKEN);
  let valueStart = true;
  let atBlockStart = true;
  let indentNext = 0;
  let nodeStart = indentNext;
  let blockMinimum: number | undefined;
  const column = (index: number): number => index - text.lastIndexOf("\n", index);
  const startNode = (index: number): void => {
    if (atBlockStart) nodeStart = column(index);
    atBlockStart = false;
  };
  const blockEnd = (from: number, minimum: number): number => {
    const content = new RegExp(`(?:[ ]*\\r?\\n)*(?:( {${String(minimum)},})[^ \\r\\n][^\\n]*(?:\\n(?:\\1|[ ]*(?=\\r?\\n|$))[^\\n]*)*)?`, "uy");
    content.lastIndex = from;
    content.exec(text);
    return content.lastIndex;
  };
  const scalar: Step = ({ index, end }) => {
    startNode(index);
    return end;
  };
  const steps = new Map<string, Step>([
    [
      "newline",
      ({ end }) => {
        const minimum = blockMinimum;
        blockMinimum = undefined;
        valueStart = true;
        atBlockStart = true;
        return minimum === undefined ? end : blockEnd(end, minimum);
      },
    ],
    [
      "comment",
      ({ index, end }) => {
        found.push([index, end]);
        return end;
      },
    ],
    ["scalar", scalar],
    [
      "block",
      ({ end }) => {
        blockMinimum = indentNext;
        return end;
      },
    ],
    [
      "indicator",
      ({ index, end }) => {
        if (atBlockStart) nodeStart = column(index);
        indentNext = nodeStart;
        valueStart = true;
        return end;
      },
    ],
    [
      "flow",
      ({ end }) => {
        valueStart = true;
        return end;
      },
    ],
    [
      "other",
      ({ index, end }) => {
        startNode(index);
        valueStart = false;
        return end;
      },
    ],
  ]);
  const [mark = ""] = BYTE_ORDER_MARK.exec(text) ?? [];
  scan(text, mark.length, () => (valueStart ? valuePattern : plainPattern), steps);
  return found;
};

const comments = (source: string, language: string): Problems => {
  const found = (language === "yaml" ? yamlComments : scriptComments)(source).map(([start, end]) => ({
    line: Decimal.of(String(source.slice(0, start).split("\n").length)),
    column: Decimal.of(String(start - source.lastIndexOf("\n", start))),
    start: Decimal.of(String(start)),
    end: Decimal.of(String(end)),
  }));
  return parseOrFail(ProblemsSchema, found, "urn:urn-smith-tools:no-comments:operation:find-comments");
};

export const implementation: NoCommentsImplementation = {
  languageOf: ({ "file-name": fileName }) => parseOrFail(LanguageSchema, /\.ya?ml$/.test(fileName) ? "yaml" : "typescript", "urn:urn-smith-tools:no-comments:operation:language-of"),
  hasGeneratedFileName: ({ "file-name": fileName }) => GENERATED_FILE_NAME.test(fileName),
  findComments: ({ source, language }) => comments(source, language),
  hasComments: ({ "file-name": fileName, source }) => findComments({ source, language: languageOf({ "file-name": fileName }) }).length > 0,
  lint: {
    flagged: ({ "file-name": fileName, source }) => findComments({ source, language: languageOf({ "file-name": fileName }) }),
  },
};
