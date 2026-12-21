import { readFileSync } from "node:fs";
import { answersFrom, appendLedger, ledgerPath, type HookInput } from "./ledger.ts";

try {
  const input: HookInput = JSON.parse(readFileSync(0, "utf8"));
  appendLedger(ledgerPath(process.env.CLAUDE_PROJECT_DIR ?? process.cwd()), answersFrom(input, new Date().toISOString()));
} catch (error) {
  process.stderr.write(`The why ledger could not record the answers: ${(error as Error).message}\n`);
}
process.exit(0);
