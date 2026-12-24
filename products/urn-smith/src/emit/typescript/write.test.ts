import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { writeImplementationStub, writeGenerated } from "../../shell/write.ts";

test("the writer refuses a path not named as a generated file, such as the old gen marker, and creates only a missing implementation file", () => {
  const directory = mkdtempSync(join(tmpdir(), "urn-smith-"));
  try {
    for (const file of ["invoice.ts", "invoice.implementation.ts", "generated.ts", "invoice.gen.ts", "invoice_gen.go", "generated/invoice.ts"]) {
      assert.throws(() => writeGenerated(join(directory, file), "x"), /is not named as a generated file/, file);
    }
    for (const file of ["invoice.generated.ts", "invoice_generated.go", "invoice.core.generated.ts"]) assert.equal(writeGenerated(join(directory, file), "x"), true, file);
    assert.equal(writeGenerated(join(directory, "invoice.generated.ts"), "x"), false);
    assert.throws(() => writeImplementationStub(join(directory, "invoice.generated.ts"), "x"), /is not an implementation file/);
    assert.equal(writeImplementationStub(join(directory, "invoice.implementation.ts"), "first"), true);
    assert.equal(writeImplementationStub(join(directory, "invoice.implementation.ts"), "second"), false);
    assert.equal(readFileSync(join(directory, "invoice.implementation.ts"), "utf8"), "first");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
