import assert from "node:assert/strict";
import { test } from "node:test";
import { instructionFiles } from "./instruction-files.ts";

test("instructions are agent files and everything they import", () => {
  const files: Record<string, string> = {
    "CLAUDE.md": "@knowledge/README.md\n@missing.md\n",
    "knowledge/README.md": "@../products/README.md\n",
    "products/README.md": "# Products\n",
    ".claude/agents/a.md": "# Agent\n",
    "tools/README.md": "# Tools\n",
  };
  assert.deepEqual(
    instructionFiles(Object.keys(files), (path) => files[path]),
    [".claude/agents/a.md", "CLAUDE.md", "knowledge/README.md", "products/README.md"],
  );
});

test("AGENTS.md and .agents count as agent files too", () => {
  const files: Record<string, string> = {
    "AGENTS.md": "@README.md\n",
    "README.md": "# Repo\n",
    ".agents/skills/s/SKILL.md": "# Skill\n",
    "docs/a.md": "# A\n",
  };
  assert.deepEqual(instructionFiles(Object.keys(files), (path) => files[path]), [".agents/skills/s/SKILL.md", "AGENTS.md", "README.md"]);
});
