import { readPattern } from "../contracts/i-regexp.ts";

const TOKEN = /\\[^]|\(\?:|[^]/gu;
const SHORT_CLASSES = new Map([
  ["\\d", "0-9"],
  ["\\w", "A-Za-z0-9_"],
  ["\\s", " \\t\\n\\r"],
]);
const ESCAPED_SIGN = /^\\[^A-Za-z0-9]$/u;
const OTHER_ESCAPE = /\\[^A-Za-z0-9]/gu;
const CLASS = /\[(?:\\[^]|[^\]\\])*\]/gu;
const SHORTHAND = /\\[A-OQ-Za-oq-z0-9]/u;
const NO_FORM = /\(\?<?[=!]|\(\?<\w+>|[*+?}][?+]/u;

export const isAllowedPattern = (pattern: string): boolean => readPattern(pattern) !== undefined && !/^\^|\$$/u.test(pattern);

const withoutAnchors = (tokens: string[]): string[] => {
  let inside = false;
  return tokens.filter((token, index) => {
    const [before, after] = [tokens[index - 1] ?? "|", tokens[index + 1] ?? "|"];
    const isAnchor = !inside && ((token === "^" && ["|", "(", "(?:"].includes(before)) || (token === "$" && ["|", ")"].includes(after)));
    if (token === "[") inside = true;
    if (token === "]") inside = false;
    return !isAnchor;
  });
};

const plainSign = (token: string, inside: boolean): string => {
  if (!ESCAPED_SIGN.test(token) || readPattern(token) !== undefined) return token;
  return token === "\\$" && !inside ? "[$]" : token.slice(1);
};

export const passingPattern = (given: string): string | undefined => {
  let inside = false;
  const written = withoutAnchors(Array.from(given.matchAll(TOKEN), ([token]) => token)).map((token) => {
    const short = SHORT_CLASSES.get(token);
    if (short !== undefined) return inside ? short : `[${short}]`;
    if (token === "(?:" && !inside) return "(";
    if (token === "[") inside = true;
    if (token === "]") inside = false;
    return plainSign(token, inside);
  });
  const pattern = written.join("");
  return isAllowedPattern(pattern) ? pattern : undefined;
};

export const partWithNoForm = (given: string): string | undefined => {
  const text = given.replaceAll(OTHER_ESCAPE, "x");
  const shorthand = text.match(/\\[A-Za-z0-9]/gu)?.find((token) => SHORTHAND.test(token) && !SHORT_CLASSES.has(token) && readPattern(token) === undefined);
  return shorthand ?? NO_FORM.exec(text.replaceAll(CLASS, "x"))?.[0];
};
