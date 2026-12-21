import { ledgerPath, readLedger } from "./ledger.ts";

const args = process.argv.slice(2);
const limit = Number(args[args.indexOf("--last") + 1]) || 20;
const answers = readLedger(ledgerPath(process.cwd())).filter((answer) => answer.kind === "option").slice(-limit);

for (const answer of answers) {
  process.stdout.write(`${answer.text}${answer.recommended ? "  (recommended)" : ""}\n  question: ${answer.question}\n`);
}
