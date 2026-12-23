export const swapKey = (key: string): string => key.replace(/[_-]/g, (sign) => (sign === "_" ? "-" : "_"));

export const swapKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(swapKeys);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [swapKey(key), swapKeys(item)]));
};

export const listProblems = (issues: readonly { path: readonly (string | number)[]; message: string }[]): string =>
  issues.map(({ path, message }) => `/${path.map((key) => swapKey(String(key))).join("/")} ${message}`).join("; ");
