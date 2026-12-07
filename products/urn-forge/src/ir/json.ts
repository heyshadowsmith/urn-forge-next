const pad = (depth: number): string => "  ".repeat(depth);

const write = (value: unknown, depth: number): string => {
  if (value === null || typeof value === "boolean" || typeof value === "string") return JSON.stringify(value);
  if (typeof value === "bigint") return value.toString();
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new TypeError(`JSON cannot hold ${String(value)}`);
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return `[\n${value.map((item) => `${pad(depth + 1)}${write(item, depth + 1)}`).join(",\n")}\n${pad(depth)}]`;
  }
  if (typeof value === "object") {
    const entries = Object.entries(value)
      .filter(([, inner]) => inner !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    if (entries.length === 0) return "{}";
    return `{\n${entries.map(([key, inner]) => `${pad(depth + 1)}${JSON.stringify(key)}: ${write(inner, depth + 1)}`).join(",\n")}\n${pad(depth)}}`;
  }
  throw new TypeError(`JSON cannot hold a ${typeof value}`);
};

export const canonicalJson = (value: unknown): string => `${write(value, 0)}\n`;
