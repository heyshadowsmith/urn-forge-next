import type { PrPrepImplementation } from "./pr-prep.generated.ts";

const first = (pattern: RegExp, text: string): string => {
  const [, found = ""] = pattern.exec(text) ?? [];
  return found;
};

export const implementation: PrPrepImplementation = {
  commitType: {
    typed: ({ subject }) => first(/^(\w+)(\([^)]*\))?!?:/, subject),
  },
  headBranch: {
    named: ({ command }) => first(/(?:-[fF]\s+head=|--head[=\s]+)["']?([^\s"']+)/, command),
  },
  baseBranch: {
    named: ({ command }) => first(/(?:-[fF]\s+base=|(?:--base|-B)[=\s]+)["']?([^\s"']+)/, command),
  },
  repo: {
    named: ({ command }) => first(/\brepos\/([^\s/"']+\/[^\s/"']+)\/pulls\b/, command),
  },
};
