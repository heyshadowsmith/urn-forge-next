import picomatch from "picomatch";
import { followImports } from "../prisk/instructions.ts";

const isAgentFile = picomatch(["AGENTS.md", "CLAUDE.md", ".agents/**/*.md", ".claude/**/*.md"], { dot: true });

export const instructionFiles = (paths: string[], read: (path: string) => string): string[] =>
  followImports(paths, isAgentFile, read);
