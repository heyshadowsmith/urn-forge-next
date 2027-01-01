import "./full-checks.ts";
import { parentPort, workerData } from "node:worker_threads";
import { type MutantAnswer, type MutantJob, type MutantSetup, mutantRunner } from "./run.ts";

const answer = await mutantRunner(workerData as MutantSetup);
parentPort?.on("message", (job: MutantJob) => {
  void answer(job).then((result) => parentPort?.postMessage({ ...result, heap: process.memoryUsage().heapUsed } satisfies MutantAnswer));
});
