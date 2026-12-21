import * as v from "valibot";
import * as riskScan from "./risk-scan.generated.ts";

export const followImports = (paths: string[], isRoot: (path: string) => boolean, read: (path: string) => string | undefined): string[] => {
  const textsOf = (fresh: readonly string[]) => fresh.map((path) => ({ path, text: read(path) ?? "" }));
  let found = paths.filter((path) => isRoot(path)).sort();
  let texts = textsOf(found);
  while (texts.length > 0) {
    const next = riskScan.importStep(v.parse(riskScan.ImportStateSchema, { existing: paths, found, texts }));
    found = [...next.found];
    texts = textsOf(next.fresh);
  }
  return found;
};
