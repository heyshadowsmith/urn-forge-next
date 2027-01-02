import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { isMap, parseDocument } from "yaml";
import { weakerThan } from "./scenarios/weaker.ts";
import { run } from "./shell/tally.ts";

const EXAMPLES = fileURLToPath(new URL("../../../examples/", import.meta.url));
const NAMES = ["account", "invoice", "shipment"].map((name) => `${name}-management.contract.yaml`);
const INVOICE = "invoice-management.contract.yaml";
const SHIPMENT = "shipment-management.contract.yaml";
const LIMIT = "      - urn:urn-smith:core:rule:at-most-bound:\n          bound: 100\n";
const RULE = "urn:urn-smith:scenario-checking:rule:kept-promise";

interface Shop {
  folder: string;
  git: (...words: string[]) => void;
  edit: (name: string, from: string, to: string) => void;
  changes: (...words: string[]) => { status: number | null; stdout: string };
}

const withExamples = (check: (shop: Shop) => void): void => {
  const folder = mkdtempSync(join(tmpdir(), "changes-"));
  const git = (...words: string[]): void => {
    const { status, stderr } = spawnSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", ...words], { cwd: folder, encoding: "utf8" });
    assert.equal(status, 0, stderr);
  };
  const edit = (name: string, from: string, to: string): void => {
    const text = readFileSync(join(folder, name), "utf8");
    assert.ok(text.includes(from), `${from} is not in ${name}`);
    writeFileSync(join(folder, name), text.replace(from, () => to));
  };
  const changes = (...words: string[]): { status: number | null; stdout: string } => {
    const { status, stdout } = run("check", "changes", ...words, folder);
    return { status, stdout: stdout.replaceAll(`${folder}/`, "") };
  };
  try {
    cpSync(EXAMPLES, folder, { recursive: true });
    check({ folder, git, edit, changes });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const commit = ({ git }: Shop, message: string): void => {
  git("add", "-A");
  git("commit", "-q", "-m", message);
};

const withCommit = (check: (shop: Shop) => void): void =>
  withExamples((shop) => {
    shop.git("init", "-q", "-b", "main");
    commit(shop, "base");
    check(shop);
  });

const raise = ({ edit }: Shop, name: string, to: string): void => edit(name, "  version: 1.0.0\n", `  version: ${to}\n`);

const lost = `${INVOICE}:102#/definitions/tax-rate-percent error: breaks ${RULE}\n  Must refuse each value that it refused at the base, or have a version higher than 1.0.0\n  found: no rule at-most-bound 100\n`;

test("a folder with no change passes, and a removed limit stops until the limit or a higher version is there", () => {
  withCommit((shop) => {
    assert.deepEqual(shop.changes(), { status: 0, stdout: "" });
    shop.edit(INVOICE, LIMIT, "");
    assert.deepEqual(shop.changes(), { status: 1, stdout: lost });
    raise(shop, INVOICE, "0.9.0");
    shop.edit(SHIPMENT, "invoice-management: 1.0.0", "invoice-management: 0.9.0");
    assert.equal(shop.changes().status, 1);
    shop.edit(INVOICE, "version: 0.9.0", "version: 1.1.0");
    shop.edit(SHIPMENT, "invoice-management: 0.9.0", "invoice-management: 1.1.0");
    assert.deepEqual(shop.changes(), { status: 0, stdout: `${INVOICE}:102#/definitions/tax-rate-percent allowed, because the version went from 1.0.0 to 1.1.0: no rule at-most-bound 100\n` });
  });
});

test("without Git, before the first commit, and for a new contract there is nothing to compare", () => {
  withExamples((shop) => {
    shop.edit(INVOICE, LIMIT, "");
    assert.deepEqual(shop.changes(), { status: 0, stdout: "" });
    shop.git("init", "-q", "-b", "main");
    assert.deepEqual(shop.changes(), { status: 0, stdout: "" });
    shop.git("commit", "-q", "--allow-empty", "-m", "base");
    assert.deepEqual(shop.changes(), { status: 0, stdout: "" });
  });
});

test("a ref that Git cannot find stops check changes and verify", () => {
  withCommit((shop) => {
    const told = `account-management.contract.yaml error: breaks ${RULE}\n  Must have a base that Git can find\n  found: nope\n  also: ${INVOICE}\n  also: ${SHIPMENT}\n`;
    assert.deepEqual(shop.changes("--base", "nope"), { status: 1, stdout: told });
    const { status, stdout } = run("verify", "--base", "nope", shop.folder);
    assert.deepEqual([status, stdout.replaceAll(`${shop.folder}/`, "")], [1, `${told}stopped at urn-smith check changes\n`]);
  });
});

test("the base is the commit where the branch left the ref, so a rule that is new there is not missing here", () => {
  withCommit((shop) => {
    shop.git("switch", "-q", "-c", "work");
    shop.git("switch", "-q", "main");
    shop.edit(INVOICE, LIMIT, `${LIMIT}      - urn:urn-smith:core:rule:at-most-fraction-digits:\n          digits: 1\n`);
    commit(shop, "a new rule");
    shop.git("switch", "-q", "work");
    assert.deepEqual(shop.changes("--base", "main"), { status: 0, stdout: "" });
    shop.edit(INVOICE, LIMIT, "");
    commit(shop, "a removed rule");
    assert.deepEqual(shop.changes(), { status: 0, stdout: "" });
    assert.deepEqual(shop.changes("--base", "main"), { status: 1, stdout: lost });
  });
});

test("a base contract that does not pass check contract can still be compared", () => {
  withExamples((shop) => {
    shop.edit(INVOICE, "definitions:\n", "colors: none\ndefinitions:\n");
    shop.git("init", "-q");
    commit(shop, "base");
    shop.edit(INVOICE, "colors: none\n", "");
    shop.edit(INVOICE, LIMIT, "");
    assert.deepEqual(shop.changes(), { status: 1, stdout: lost });
  });
});

test("verify stops when the code loses a condition and its scenarios go too", () => {
  withCommit(({ folder, edit }) => {
    edit("shipment-management.implementation.ts", " || origin === undefined", "");
    const removed = ["cannot-dispatch-shipment", "dispatch-shipment"].flatMap((name) => {
      const path = join(folder, `shipment-management.features/${name}.feature`);
      const parts = readFileSync(path, "utf8").split(/^(?= {2}Scenario: )/mu);
      const kept = parts.filter((part, index) => index === 0 || part.includes("origin-postal-code:"));
      writeFileSync(path, kept.join(""));
      return parts.filter((part) => !kept.includes(part)).map((part) => part.trim().split("\n")[0]!.slice("Scenario: ".length));
    });
    assert.ok(removed.length > 0);
    const { status, stdout } = run("verify", folder);
    assert.equal(status, 1);
    for (const title of removed) assert.ok(stdout.includes(`  found: no scenario "${title}"\n`), stdout);
    assert.match(stdout, /\nstopped at urn-smith check changes\n$/u);
  });
});

test("no rule of the examples can go without a change that is found", () => {
  const texts = NAMES.map((name) => readFileSync(join(EXAMPLES, name), "utf8"));
  const found = texts.flatMap((text) => {
    const definitions = parseDocument(text).get("definitions");
    assert.ok(isMap(definitions));
    return Object.entries(definitions.toJSON() as Record<string, { rules: unknown }>).flatMap(([name, { rules }]) =>
      (Array.isArray(rules) ? rules : []).map((_, index) => {
        const document = parseDocument(text);
        document.deleteIn(["definitions", name, "rules", index]);
        return weakerThan({ contract: text, others: texts, features: [] }, { contract: String(document), others: texts, features: [] }).changes.length;
      }),
    );
  });
  assert.equal(found.length, 41);
  assert.ok(found.every((count) => count > 0));
});
