import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../shell/cli.ts", import.meta.url));
const GENERATED = fileURLToPath(new URL("../../generated/", import.meta.url));
const SPLIT = fileURLToPath(new URL("../../fixtures/failures", import.meta.url));
const RULE = "urn:urn-smith:scenario-checking:rule:";
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });

const withSplit = (change: (folder: string) => void, check: (folder: string) => void): void => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "failures-"));
  try {
    cpSync(SPLIT, folder, { recursive: true, filter: (source) => !source.endsWith(".md") });
    const built = run("build", "--out", folder, folder);
    assert.equal(built.status, 0, built.stdout + built.stderr);
    change(folder);
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const halve = (body: string) => (folder: string): void => {
  const path = join(folder, "split.implementation.ts");
  const text = readFileSync(path, "utf8");
  const start = text.indexOf("  halve: (input) => {");
  const end = text.indexOf("  },\n", start) + "  },\n".length;
  writeFileSync(path, `${text.slice(0, start)}  halve: (input) => {\n${body}\n  },\n${text.slice(end)}`);
};

const oddScenario = (folder: string): string => {
  const path = join(folder, "split.features", "halve.feature");
  const line = readFileSync(path, "utf8").split("\n").findIndex((text) => text.includes("Scenario: An odd amount")) + 1;
  return `${path}:${String(line)}`;
};

test("an implementation that fails where its scenario expects the run to fail passes, as does each generated input it fails on", () => {
  withSplit(
    (folder) => {
      writeFileSync(join(folder, "split.waivers.yaml"), "- function: halve\n  from: '\"down\"'\n  to: '\"half-up\"'\n  occurrence: 1\n  reason: The next line refuses each half that is not exact\n");
    },
    (folder) => {
      const result = run("test", folder);
      assert.doesNotMatch(result.stdout, / error: /u);
      assert.equal(result.status, 0);
    },
  );
});

test("an implementation that gives an output where the scenario expects the run to fail fails that scenario", () => {
  withSplit(halve('    return input.n.divide(Decimal.of("2"), 0, "down") as never;'), (folder) => {
    const result = run("test", folder);
    assert.equal(result.status, 1);
    assert.equal(result.stdout.split("\n").slice(0, 2).join("\n"), `${oddScenario(folder)} error: breaks ${RULE}passing-scenario\n  Must give the output and the value that the scenario expects`);
  });
});

const reasoned = (reason: string) => (folder: string): void => {
  const path = join(folder, "split.features", "halve.feature");
  writeFileSync(path, readFileSync(path, "utf8").replace("    Then the run fails", `    Then the run fails with the reason "${reason}"`));
};

test("a scenario that names the reason of a refusal passes only for exactly that reason", () => {
  withSplit(reasoned("the amount is odd"), (folder) => {
    assert.doesNotMatch(run("test", folder).stdout, /halve\.feature/u);
  });
  for (const reason of ["the amount is", "The amount is odd", "the amount is odd "]) {
    withSplit(reasoned(reason), (folder) => {
      const result = run("test", folder);
      assert.equal(result.status, 1);
      const at = result.stdout.indexOf(oddScenario(folder));
      assert.equal(result.stdout.slice(at).split("\n").slice(0, 4).join("\n"), [`${oddScenario(folder)} error: breaks ${RULE}passing-scenario`, "  Must give the output and the value that the scenario expects", "  fix: Change halve in the implementation so that it gives what the scenario expects, or correct the scenario when the contract says otherwise", '  gave: the reason "the amount is odd"'].join("\n"));
      assert.doesNotMatch(run("check", folder).stdout, /halve\.feature/u);
    });
  }
});

test("a reason can hold quotes", () => {
  const throwing = halve(`    if (input.n.compare(Decimal.of("7")) === 0) throw new Failure("urn:acme:split:operation:halve", 'the amount "7" is odd');\n    return input.n.divide(Decimal.of("2"), 0, "down") as never;`);
  withSplit(
    (folder) => {
      throwing(folder);
      reasoned('the amount "7" is odd')(folder);
    },
    (folder) => {
      assert.doesNotMatch(run("test", folder).stdout, /halve\.feature/u);
    },
  );
});

test("a different wording of a failed run breaks known-step, and its fix gives the two correct steps", () => {
  for (const step of ['Then the run fails with "the amount is odd"', 'Then the run fails because "the amount is odd"', 'Then the run fails with the reason ""', "Then the run fails with the reason odd"]) {
    withSplit(
      (folder) => {
        const path = join(folder, "split.features", "halve.feature");
        writeFileSync(path, readFileSync(path, "utf8").replace("Then the run fails", step));
      },
      (folder) => {
        const lines = run("check", folder).stdout.split("\n");
        const at = lines.findIndex((line) => line.includes("halve.feature"));
        assert.match(lines[at] ?? "", /breaks urn:urn-smith:scenario-checking:rule:known-step$/u);
        assert.equal(lines.slice(at).find((line) => line.startsWith("  fix: ")), '  fix: Write Then the run fails, or Then the run fails with the reason "<reason>"');
      },
    );
  }
});

test("an implementation that fails in the name of another operation throws, so the scenario reports implementation-returns", () => {
  withSplit(halve('    throw new Failure("urn:acme:split:operation:total", "the amount is odd");'), (folder) => {
    const result = run("test", folder);
    assert.equal(result.status, 1);
    assert.ok(result.stdout.includes(`${oddScenario(folder)} error: breaks ${RULE}implementation-returns\n  Must give an output, not throw`), result.stdout);
  });
});

test("an implementation that fails in the name of another operation for a generated input fails the property run", () => {
  const body = [
    '    const half = input.n.divide(Decimal.of("2"), 0, "down");',
    '    if (half.multiply(Decimal.of("2")).compare(input.n) === 0) return half as never;',
    '    if (input.n.compare(Decimal.of("7")) === 0) throw new Failure("urn:acme:split:operation:halve", "the amount is odd");',
    '    throw new Failure("urn:acme:split:operation:total", "the amount is odd");',
  ].join("\n");
  withSplit(halve(body), (folder) => {
    const result = run("test", folder);
    assert.equal(result.status, 1);
    assert.equal(result.stdout.split("\n").slice(0, 2).join("\n"), `${join(folder, "split.contract.yaml")}#/operations/halve error: breaks ${RULE}generated-inputs-pass\n  Must give an output that passes its rules, and not throw, for each generated input`);
  });
});

test("a scenario of a check that expects the run to fail has the wrong shape", () => {
  withSplit(
    (folder) => {
      appendFileSync(join(folder, "split.features", "halve.feature"), ['', '  Scenario: A checked amount', '    When I check a "urn:acme:split:definition:amount" with:', '      """', "      4", '      """', "    Then the run fails", ""].join("\n"));
    },
    (folder) => {
      const path = join(folder, "split.features", "halve.feature");
      const line = readFileSync(path, "utf8").split("\n").lastIndexOf("    Then the run fails") + 1;
      const result = run("check", folder);
      assert.equal(result.status, 1);
      assert.equal(result.stdout.split("\n").slice(0, 2).join("\n"), `${path}:${String(line)} error: breaks ${RULE}scenario-shape\n  Must check a value only with the step that the value is refused`);
    },
  );
});

test("a scenario reads each plain number of an input with no schema of its own as a decimal", () => {
  withSplit(
    () => undefined,
    (folder) => {
      const result = run("test", folder);
      assert.ok(!result.stdout.includes("total.feature"), result.stdout);
    },
  );
});

test("a scenario compares an output with no schema of its own by the decimals it holds", () => {
  withSplit(
    () => undefined,
    (folder) => {
      const result = run("test", folder);
      assert.ok(!result.stdout.includes("swap.feature"), result.stdout);
    },
  );
});
