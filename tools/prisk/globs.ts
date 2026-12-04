import picomatch from "picomatch";

const normalize = (pattern: string): string => {
  const body = pattern.replace(/\/$/, "");
  if (body.startsWith("/")) return body.slice(1);
  return body.includes("/") ? body : `**/${body}`;
};

export type Matcher = (path: string) => boolean;

export const gitignoreMatcher = (patterns: string[]): Matcher => {
  const rules = patterns.map((pattern) => {
    const negated = pattern.startsWith("!");
    const body = normalize(negated ? pattern.slice(1) : pattern);
    const exact = picomatch(body, { dot: true });
    const inside = picomatch(`${body}/**`, { dot: true });
    return { negated, test: (path: string) => exact(path) || inside(path) };
  });
  return (path: string) => {
    let matched = false;
    for (const rule of rules) {
      if (rule.test(path)) matched = !rule.negated;
    }
    return matched;
  };
};
