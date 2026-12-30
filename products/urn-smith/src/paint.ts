const ESC = "\u001b[";
const dim = (text: string): string => `${ESC}2m${text}${ESC}22m`;
const bold = (text: string): string => `${ESC}1m${text}${ESC}22m`;
const green = (text: string): string => `${ESC}32m${text}${ESC}39m`;
const SEVERITY = { error: "31", warning: "33" } as const;

const urnColons = (text: string): string => text.replace(/\burn:\S+/gu, (urn) => urn.replaceAll(":", green(":")));

export const paint = (line: string): string => {
  const problem = /^(\S+) (error|warning): (.*)$/u.exec(line);
  if (problem !== null) {
    const [, place = "", severity = "error", rest = ""] = problem;
    return `${dim(place)} ${ESC}1;${SEVERITY[severity as keyof typeof SEVERITY]}m${severity}${ESC}22;39m: ${urnColons(rest)}`;
  }
  const label = /^( {2})(fix:|cause:|change:|reason:|found:|allowed:|nearest:|uses:|decided by:)(.*)$/u.exec(line);
  if (label !== null) {
    const [, indent = "", name = "", rest = ""] = label;
    return `${indent}${bold(name)}${urnColons(rest)}`;
  }
  const wrote = /^wrote (.+)$/u.exec(line);
  if (wrote !== null) return `${green("wrote")} ${dim(wrote[1] ?? "")}`;
  return urnColons(line);
};

export const usesColor = (stream: { isTTY?: boolean }, env: Record<string, string | undefined>): boolean => stream.isTTY === true && (env.NO_COLOR ?? "") === "";
