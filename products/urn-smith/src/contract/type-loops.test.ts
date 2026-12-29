import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import { checkContractFile } from "./check-set.ts";

const RULE = "urn:urn-smith:contract-checking:rule:no-cycle-through-generic";
const DOC = readFileSync(new URL("../../../docs/domain-contracts.md", import.meta.url), "utf8");
const SECTION = DOC.slice(DOC.indexOf("## Cycles and finite values"), DOC.indexOf("## Numbers"));
const [BRANCH = "", FIXED = ""] = [...SECTION.matchAll(/```yaml\n(.*?)```/gsu)].map(([, yaml = ""]) => yaml);

const indented = (text: string, spaces: number): string => text.trimEnd().replace(/^/gmu, " ".repeat(spaces));

const tree = (branch: string, extra = ""): string => `contract:
  namespace: acme
  domain: tree
  version: 1.0.0
  description: Trees of texts
  intent: Shows a type that holds itself
uses:
  urn:urn-smith:core: 0.1.0
definitions:
  leaf:
    description: A text at the end of a branch
    intent: Ends a branch
    type: object
    type-parameters: none
    properties:
      text: string
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - text
  box:
    description: A branch with a list of values
    intent: Holds more of the tree
    type: object
    type-parameters:
      t: any
    properties:
      nodes:
        urn:urn-smith:core:definition:list-of:
          t: t
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - nodes
  named-box:
    description: A branch with nothing more to it
    intent: Narrows the box
    type:
      urn:acme:tree:definition:box:
        t: t
    type-parameters:
      t: any
    rules: none
  node:
    description: A leaf or a branch
    intent: Types each part of a tree
    type: union
    type-parameters: none
    variants:
      leaf: urn:acme:tree:definition:leaf
${indented(branch, 6)}
    rules: none
${extra}rules: none
operations: none
`;

test("the example of the docs breaks no-cycle-through-generic, with the fix that the docs show", () => {
  const [problem, ...others] = checkContractFile("tree.contract.yaml", tree(BRANCH));
  assert.deepEqual(others, []);
  assert.deepEqual(problem, {
    path: "/definitions/node/variants/branch",
    rule: RULE,
    message: "Must not lead back to node through named-box, because named-box has a type parameter and narrows box",
    fix: "Write a definition with no type parameter that narrows urn:acme:tree:definition:box with t: urn:acme:tree:definition:node, and use it here in place of named-box",
    found: "urn:acme:tree:definition:named-box with t: urn:acme:tree:definition:node",
    severity: "error",
    line: problem?.line,
  });
});

test("the corrected example of the docs has no problem", () => {
  const [name = ""] = Object.keys(parse(FIXED) as object);
  assert.deepEqual(checkContractFile("tree.contract.yaml", tree(`branch: urn:acme:tree:definition:${name}\n`, `${indented(FIXED, 2)}\n`)), []);
});
