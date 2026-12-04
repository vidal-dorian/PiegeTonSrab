/**
 * Plays a level's shortcuts (each must fail in its ATTEMPT phase) and recoveries (each must
 * finish), at 2 to 5 players: npx tsx packages/shared/scripts/check-defi-extras.ts defi01 [...]
 */
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { CoopLevelDef } from "../src/coop/index";
import { runSolution, type CoopSolution } from "../src/coop/bots";

const here = dirname(fileURLToPath(import.meta.url));
const levelsDir = join(here, "../src/coop/levels");

async function main(): Promise<void> {
  let bad = false;
  for (const id of process.argv.slice(2)) {
    const mod = (await import(pathToFileURL(join(levelsDir, `${id}.ts`)).href)) as Record<string, unknown>;
    const def = Object.values(mod).find((v): v is CoopLevelDef => !!v && typeof v === "object" && "rows" in v)!;
    const sol = (await import(pathToFileURL(join(levelsDir, `${id}.solution.ts`)).href)) as {
      shortcuts?: Record<string, CoopSolution>;
      recoveries?: Record<string, CoopSolution>;
    };
    for (const [name, s] of Object.entries(sol.shortcuts ?? {})) {
      for (const n of [2, 3, 4, 5]) {
        const r = runSolution(def, n, s);
        const ok = !r.ok && /^ATTEMPT/.test(r.failure ?? "");
        if (!ok) bad = true;
        console.log(`${ok ? "ok  " : "BAD "} ${id} shortcut "${name}" at ${n}: ${r.ok ? "SUCCEEDED" : r.failure}`);
      }
    }
    for (const [name, s] of Object.entries(sol.recoveries ?? {})) {
      for (const n of [2, 3, 4, 5]) {
        const r = runSolution(def, n, s);
        if (!r.ok) bad = true;
        console.log(`${r.ok ? "ok  " : "BAD "} ${id} recovery "${name}" at ${n}: ${r.ok ? `${r.seconds.toFixed(1)} s` : r.failure}`);
      }
    }
  }
  if (bad) process.exitCode = 1;
}

void main();
