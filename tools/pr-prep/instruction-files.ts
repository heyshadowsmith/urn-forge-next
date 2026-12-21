import picomatch from "picomatch";
import { followImports } from "../risk-scan/instructions.ts";

const isAgentFile = picomatch(["AGENTS.md", ".agents/**/*.md", ".claude/**/*.md"], { dot: true });

export const instructionFiles = (paths: string[], read: (path: string) => string): string[] =>
  followImports(paths, isAgentFile, read);
