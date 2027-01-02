const DIGITS = "0123456789";
const HEX = `${DIGITS}abcdefABCDEF`;
const LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const SUB_DELIMS = "!$&'()*+,;=";
const UNRESERVED = `${LETTERS}${DIGITS}-._~`;
const PATH = `${UNRESERVED}${SUB_DELIMS}:@/`;
const ATOM = `${LETTERS}${DIGITS}!#$%&'*+-/=?^_\`{|}~`;

export const pad = (value: number, length = 2): string => String(value).padStart(length, "0");
const only = (text: string, allowed: string): boolean => [...text].every((character) => allowed.includes(character));
const digits = (text: string, count: number): boolean => text.length === count && only(text, DIGITS);
const between = (text: string, low: number, high: number): boolean => digits(text, 2) && Number(text) >= low && Number(text) <= high;
const cut = (text: string, at: number): [string, string] => (at < 0 ? [text, ""] : [text.slice(0, at), text.slice(at + 1)]);

const isLeap = (year: number): boolean => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

export const lastDay = (year: number, month: number): number => (month === 2 ? (isLeap(year) ? 29 : 28) : [4, 6, 9, 11].includes(month) ? 30 : 31);

const isDate = (text: string): boolean => {
  const [year = "", month = "", day = "", ...rest] = text.split("-");
  return rest.length === 0 && digits(year, 4) && Number(year) > 0 && between(month, 1, 12) && between(day, 1, lastDay(Number(year), Number(month)));
};

const isOffset = (text: string): boolean => {
  if (text === "Z" || text === "z") return true;
  const [hours = "", minutes = "", ...rest] = text.slice(1).split(":");
  return (text.startsWith("+") || text.startsWith("-")) && rest.length === 0 && between(hours, 0, 23) && between(minutes, 0, 59);
};

const isTime = (text: string): boolean => {
  const start = [...text].findIndex((character) => "Zz+-".includes(character));
  if (start < 0 || !isOffset(text.slice(start))) return false;
  const [hours = "", minutes = "", seconds = "", ...rest] = text.slice(0, start).split(":");
  const point = seconds.indexOf(".");
  const [whole, fraction] = cut(seconds, point);
  return rest.length === 0 && between(hours, 0, 23) && between(minutes, 0, 59) && between(whole, 0, 60) && (point < 0 || (fraction !== "" && only(fraction, DIGITS)));
};

const isDateTime = (text: string): boolean => "Tt".includes(text[10] ?? "-") && isDate(text.slice(0, 10)) && isTime(text.slice(11));

const isUuid = (text: string): boolean => {
  const groups = text.split("-");
  return groups.map((group) => group.length).join(" ") === "8 4 4 4 12" && groups.every((group) => only(group, HEX));
};

const isIpv4 = (text: string): boolean => {
  const parts = text.split(".");
  return parts.length === 4 && parts.every((part) => part !== "" && only(part, DIGITS) && String(Number(part)) === part && Number(part) <= 255);
};

const groupsOf = (text: string, last: boolean): number => {
  if (text === "") return 0;
  const parts = text.split(":");
  const sizes = parts.map((part, index) => (part !== "" && part.length <= 4 && only(part, HEX) ? 1 : last && index === parts.length - 1 && isIpv4(part) ? 2 : Number.NaN));
  return sizes.reduce((sum, size) => sum + size, 0);
};

const isIpv6 = (text: string): boolean => {
  const gap = text.indexOf("::");
  if (gap < 0) return groupsOf(text, true) === 8;
  return groupsOf(text.slice(0, gap), false) + groupsOf(text.slice(gap + 2), true) <= 7;
};

const isLabel = (text: string): boolean => text !== "" && only(text, `${LETTERS}${DIGITS}-`) && !text.startsWith("-") && !text.endsWith("-");

const isQuoted = (text: string): boolean => {
  if (text.length < 2 || !text.startsWith('"') || !text.endsWith('"')) return false;
  const inner = [...text.slice(1, -1)];
  for (let index = 0; index < inner.length; index += 1) {
    if (inner[index] === '"') return false;
    if (inner[index] === "\\") index += 1;
    const character = inner[index];
    if (character === undefined || character < " " || character > "~") return false;
  }
  return true;
};

const isLiteral = (text: string): boolean => {
  if (isIpv4(text)) return true;
  if (text.startsWith("IPv6:") && isIpv6(text.slice(5))) return true;
  const colon = text.lastIndexOf(":") < 0 ? -1 : text.indexOf(":");
  const [tag, content] = cut(text, colon);
  return colon > 0 && isLabel(tag) && content !== "" && [...content].every((character) => character > " " && character <= "~" && !"[\\]".includes(character));
};

const isEmail = (text: string): boolean => {
  const quoted = text.startsWith('"');
  const at = quoted ? text.indexOf('"@', 1) + 1 : text.indexOf("@");
  if (at < 1) return false;
  if (quoted) {
    for (let end = at; end > 0; end = text.indexOf('"@', end) + 1) if (isQuoted(text.slice(0, end)) && isMailHost(text.slice(end + 1))) return true;
    return false;
  }
  return text.slice(0, at).split(".").every((atom) => atom !== "" && only(atom, ATOM)) && isMailHost(text.slice(at + 1));
};

const isMailHost = (text: string): boolean => (text.startsWith("[") && text.endsWith("]") ? isLiteral(text.slice(1, -1)) : text.split(".").every(isLabel));

const escaped = (text: string, allowed: string): boolean => {
  const [first = "", ...rest] = text.split("%");
  return only(first, allowed) && rest.every((part) => part.length >= 2 && only(part.slice(0, 2), HEX) && only(part.slice(2), allowed));
};

const isHost = (text: string): boolean => {
  if (!text.startsWith("[")) return escaped(text, `${UNRESERVED}${SUB_DELIMS}`);
  const inner = text.slice(1, -1);
  const [version, address] = cut(inner, inner.indexOf("."));
  return text.endsWith("]") && (isIpv6(inner) || (version.startsWith("v") && version.length > 1 && only(version.slice(1), HEX) && address !== "" && only(address, `${UNRESERVED}${SUB_DELIMS}:`)));
};

const isAuthority = (text: string): boolean => {
  const at = text.indexOf("@");
  const [user, server] = at < 0 ? ["", text] : cut(text, at);
  const colon = server.lastIndexOf(":");
  const port = colon > server.lastIndexOf("]") ? colon : -1;
  const [host, number] = cut(server, port);
  return escaped(user, `${UNRESERVED}${SUB_DELIMS}:`) && isHost(host) && only(number, DIGITS);
};

const isUri = (text: string): boolean => {
  const [scheme, rest] = cut(text, text.indexOf(":"));
  if (scheme === text || scheme === "" || !LETTERS.includes(scheme[0] ?? "-") || !only(scheme, `${LETTERS}${DIGITS}+-.`)) return false;
  const [body, fragment] = cut(rest, rest.indexOf("#"));
  const [hierarchy, query] = cut(body, body.indexOf("?"));
  if (!escaped(fragment, `${PATH}?`) || !escaped(query, `${PATH}?`)) return false;
  if (!hierarchy.startsWith("//")) return escaped(hierarchy, PATH);
  const slash = hierarchy.indexOf("/", 2);
  return isAuthority(hierarchy.slice(2, slash < 0 ? undefined : slash)) && escaped(slash < 0 ? "" : hierarchy.slice(slash), PATH);
};

const FORMATS: Record<string, (text: string) => boolean> = { date: isDate, "date-time": isDateTime, time: isTime, uuid: isUuid, email: isEmail, uri: isUri };

export const hasFormat = (format: string, text: string): boolean => {
  const check = FORMATS[format];
  if (check === undefined) throw new Error(`${format} is not a format`);
  return check(text);
};
