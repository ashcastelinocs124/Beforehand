import { createSampleDeps } from "./adapters/sample-adapters.js";
import { runDailyDigest } from "./worker/run-daily-digest.js";

const date = process.argv[2] ?? new Date().toISOString().slice(0, 10);

await runDailyDigest(createSampleDeps(date));

