import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { writeImplementationStub, writeGenerated } from "./write.ts";

test("the writer refuses a path with no gen marker, and creates only a missing implementation file", () => {
  const directory = mkdtempSync(join(tmpdir(), "urn-smith-"));
  try {
    for (const file of ["invoice.ts", "invoice.implementation.ts", "gen.ts", "invoice.generated.ts", "gen/invoice.ts"]) {
      assert.throws(() => writeGenerated(join(directory, file), "x"), /has no gen marker/, file);
    }
    for (const file of ["invoice.gen.ts", "invoice_gen.go", "invoice.core.gen.ts"]) assert.equal(writeGenerated(join(directory, file), "x"), true, file);
    assert.equal(writeGenerated(join(directory, "invoice.gen.ts"), "x"), false);
    assert.throws(() => writeImplementationStub(join(directory, "invoice.gen.ts"), "x"), /is not an implementation file/);
    assert.equal(writeImplementationStub(join(directory, "invoice.implementation.ts"), "first"), true);
    assert.equal(writeImplementationStub(join(directory, "invoice.implementation.ts"), "second"), false);
    assert.equal(readFileSync(join(directory, "invoice.implementation.ts"), "utf8"), "first");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
