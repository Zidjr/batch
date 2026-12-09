/**
 * Unified live database & two-role security verification runner.
 * Invokes Stage 2, Stage 4, Stage 6, and Stage 7 live verification scripts sequentially.
 *
 * Run once real Supabase credentials are placed in .env.local:
 *   node --env-file=.env.local scripts/verify-all-live.mjs
 */
import { spawnSync } from "node:child_process";
import path from "node:path";

const SCRIPTS = [
  "scripts/verify-stage2-live.mjs",
  "scripts/verify-stage4-live.mjs",
  "scripts/verify-stage6-live.mjs",
  "scripts/verify-stage7-live.mjs",
];

function main() {
  for (const relScript of SCRIPTS) {
    const absScript = path.resolve(process.cwd(), relScript);
    console.log(`\n=== Running ${relScript} ===`);
    const result = spawnSync(process.execPath, [absScript], {
      stdio: "inherit",
      env: process.env,
    });
    if (result.error) {
      console.error(`ERROR spawning ${relScript}:`, result.error);
      process.exit(1);
    }
    if (result.status !== 0) {
      console.error(`FAILED: ${relScript} exited with status ${result.status}`);
      process.exit(result.status ?? 1);
    }
  }
  console.log("\n=== All live verification scripts completed with exit 0 ===");
}

main();
