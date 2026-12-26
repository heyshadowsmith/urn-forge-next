import assert from "node:assert/strict";
import { test } from "node:test";
import { exitCode, PathsSchema, RunResultSchema } from "./command-line.generated.ts";
import { Failure, list, NOT_WRITTEN, object, parse, type Rule, ruleCheck, string } from "./runtime.ts";

const FITS = "urn:urn-smith:core:rule:value-fits-type";
const RESULT = { understood: true, strict: false, errors: false, warnings: false };

const rule = (name: string, severity: Rule["severity"]): Rule => ({ urn: `urn:acme:shop:rule:${name}`, severity, message: [`Must be ${name}`], fix: [`Make it ${name}`] });

const thrownBy = (run: () => unknown): unknown => {
  try {
    run();
  } catch (error) {
    return error;
  }
  return undefined;
};

test("a good value comes back as ok, value and warnings, and a warning has the four fields of an issue", () => {
  assert.deepEqual(parse(PathsSchema, ["shop"]), { ok: true, value: ["shop"], warnings: [] });
  const short = string(ruleCheck(rule("short", "warning"), () => false, {}));
  assert.deepEqual(parse(object({ names: list(short) }), { names: ["a long name"] }), {
    ok: true,
    value: { names: ["a long name"] },
    warnings: [{ rule: "urn:acme:shop:rule:short", path: ["names", 0], message: "Must be short", fix: "Make it short" }],
  });
});

test("a bad value comes back as ok, issues and warnings, and the path of an issue has names and indexes", () => {
  assert.deepEqual(parse(RunResultSchema, { ...RESULT, strict: "yes" }), {
    ok: false,
    issues: [{ rule: FITS, path: ["strict"], message: "Must be true or false", fix: "Use true or false" }],
    warnings: [],
  });
  assert.deepEqual(parse(PathsSchema, ["shop", true]), { ok: false, issues: [{ rule: FITS, path: [1], message: "Must be a string", fix: "Use a string" }], warnings: [] });
});

test("an issue has a fifth field, unwritten, only when the check of its rule is not written yet", () => {
  const missing = (): never => {
    throw new Failure("urn:acme:shop:operation:short-check", NOT_WRITTEN);
  };
  const result = parse(string(ruleCheck(rule("short", "error"), missing, {})), "a");
  assert.deepEqual(result.ok ? [] : result.issues.map((issue) => [Object.keys(issue).sort(), issue.unwritten]), [[["fix", "message", "path", "rule", "unwritten"], "urn:acme:shop:operation:short-check"]]);
});

test("a failed run throws a Failure with the operation, the reason and the issues, and nothing else", () => {
  const operation = "urn:urn-smith:command-line:operation:exit-code";
  const failure = thrownBy(() => exitCode({ ...RESULT, errors: 1 } as never));
  assert.ok(failure instanceof Failure && failure instanceof Error);
  assert.deepEqual(Object.keys(failure).sort(), ["issues", "name", "operation", "reason"]);
  assert.deepEqual([failure.name, failure.operation, failure.message], ["Failure", operation, `${operation}: ${failure.reason}`]);
  assert.deepEqual(failure.issues, [{ rule: FITS, path: ["errors"], message: "Must be true or false", fix: "Use true or false" }]);
  assert.equal(failure.reason, "Must be true or false");
  assert.deepEqual(new Failure(operation, "is closed").issues, []);
});
