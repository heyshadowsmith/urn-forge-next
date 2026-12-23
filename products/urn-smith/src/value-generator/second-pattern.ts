const ESCAPE = "\\\\(?:[()*+\\-.?[\\\\\\]^nrt{|}]|[pP]\\{(?:L[lmotu]?|M[cen]?|N[dlo]?|P[cdefios]?|Z[lps]?|S[ckmo]?|C[cfno]?)\\})";
const MEMBER = `(?:${ESCAPE}|[^\\-[\\\\\\]])`;
const CLASS = `\\[(?!\\^?\\])\\^?-?(?:${MEMBER}(?:-${MEMBER})?)*-?\\]`;
const PIECE = `(?:${ESCAPE}|${CLASS}|[^()*+?[\\\\\\]{|}]|\\))(?:[*+?]|\\{\\d+(?:,\\d*)?\\})?`;
const GRAMMAR = new RegExp(`^(?:${PIECE}|[(|])*$`, "u");
const TOKEN = new RegExp(`${ESCAPE}|${CLASS}|[.$^]`, "gu");

const CHANGED: Record<string, string> = { ".": "[^\\n\\r]", "^": "\\^", $: "\\$", "\\-": "-" };

export const regexOf = (source: string): RegExp | undefined => {
  if (!GRAMMAR.test(source)) return undefined;
  const text = source.replace(TOKEN, (token) => CHANGED[token] ?? token);
  try {
    return new RegExp(`^(?:${new RegExp(text, "u").source})$`, "u");
  } catch {
    return undefined;
  }
};
