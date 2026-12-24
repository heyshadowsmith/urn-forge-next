import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { caseFoldingTable, UNICODE } from "../contracts/case-folding-table.ts";
import { RUNTIME_DIRECTORY } from "./own-contracts.ts";

const response = await fetch(`https://www.unicode.org/Public/${UNICODE}/ucd/CaseFolding.txt`);
if (!response.ok) throw new Error(`unicode.org answered ${String(response.status)}`);
writeFileSync(join(RUNTIME_DIRECTORY, "case-folding.generated.ts"), caseFoldingTable(await response.text(), UNICODE));
process.stdout.write("case-folding.generated.ts\n");
