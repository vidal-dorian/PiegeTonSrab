/**
 * Map likeness checker: makes sure a map is not a copy, or a near copy, of another one.
 *
 *   npx tsx packages/shared/scripts/compare-levels.ts level11 [level12 ...]
 *   npx tsx packages/shared/scripts/compare-levels.ts --all
 *
 * Compares each named level (a file in packages/shared/src/levels) with every other race
 * level file in that folder (testLevel excluded), using levelSimilarity (src/levelSimilarity.ts):
 * solid cells, standing cells and coarse silhouette, each the best over small shifts and a
 * left-right mirror. For each map it prints its closest maps on each measure, marked
 * "LIMIT" above SIMILARITY_LIMITS (the test refuses it) and "target" above SIMILARITY_TARGETS
 * (the stricter goal for a new map). With --all, every pair of race maps is compared.
 *
 * Exits non-zero if any pair is above the limits, or if two maps have the same name.
 */
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  levelSimilarity,
  SIMILARITY_LIMITS,
  SIMILARITY_TARGETS,
  type LevelDefinition,
  type LevelSimilarity,
} from "../src/index";

const here = dirname(fileURLToPath(import.meta.url));
const levelsDir = join(here, "../src/levels");

async function load(file: string): Promise<LevelDefinition> {
  const mod = (await import(pathToFileURL(join(levelsDir, file)).href)) as Record<string, unknown>;
  const def = Object.values(mod).find((v): v is LevelDefinition => !!v && typeof v === "object" && "rows" in v);
  if (!def) throw new Error(`${file}: no LevelDefinition exported`);
  return def;
}

const KEYS: Array<keyof LevelSimilarity> = ["solid", "floor", "shape"];

function mark(s: LevelSimilarity, k: keyof LevelSimilarity): string {
  if (s[k] > SIMILARITY_LIMITS[k]) return " LIMIT";
  if (s[k] > SIMILARITY_TARGETS[k]) return " target";
  return "";
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const files = readdirSync(levelsDir)
    .filter((f) => f.endsWith(".ts") && f !== "testLevel.ts" && !f.includes(".test."))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const all = new Map<string, LevelDefinition>();
  for (const f of files) all.set(f.replace(/\.ts$/, ""), await load(f));

  const names = args.includes("--all") ? [...all.keys()] : args.map((a) => a.replace(/\.ts$/, ""));
  if (names.length === 0) {
    console.error("usage: compare-levels.ts level11 [level12 ...] | --all");
    process.exit(2);
  }
  let failed = false;

  // Duplicate names.
  const byName = new Map<string, string[]>();
  for (const [file, def] of all) byName.set(def.name, [...(byName.get(def.name) ?? []), file]);
  for (const [name, list] of byName) {
    if (list.length > 1) {
      console.log(`DUPLICATE NAME "${name}": ${list.join(", ")}`);
      failed = true;
    }
  }

  console.log(`limits  solid ${SIMILARITY_LIMITS.solid}  floor ${SIMILARITY_LIMITS.floor}  shape ${SIMILARITY_LIMITS.shape}`);
  console.log(`targets solid ${SIMILARITY_TARGETS.solid}  floor ${SIMILARITY_TARGETS.floor}  shape ${SIMILARITY_TARGETS.shape}`);
  const seen = new Set<string>();
  for (const name of names) {
    const def = all.get(name);
    if (!def) {
      console.error(`${name}: no such level file`);
      process.exit(2);
    }
    const rows: Array<{ other: string; s: LevelSimilarity }> = [];
    for (const [otherFile, other] of all) {
      if (otherFile === name) continue;
      const key = [name, otherFile].sort().join("|");
      const s = levelSimilarity(def, other);
      rows.push({ other: `${otherFile} ${other.name}`, s });
      if (KEYS.some((k) => s[k] > SIMILARITY_LIMITS[k]) && !seen.has(key)) failed = true;
      seen.add(key);
    }
    console.log(`\n=== ${name} — ${def.name}`);
    for (const k of KEYS) {
      const top = [...rows].sort((a, b) => b.s[k] - a.s[k]).slice(0, 3);
      console.log(`  ${k.padEnd(5)} ${top.map((r) => `${r.s[k].toFixed(3)}${mark(r.s, k)} ${r.other}`).join("  |  ")}`);
    }
    const over = rows.filter((r) => KEYS.some((k) => r.s[k] > SIMILARITY_LIMITS[k]));
    const near = rows.filter((r) => !over.includes(r) && KEYS.some((k) => r.s[k] > SIMILARITY_TARGETS[k]));
    console.log(`  verdict: ${over.length ? `TOO CLOSE to ${over.map((r) => r.other).join(", ")}` : near.length ? `ok (above target for ${near.map((r) => r.other).join(", ")})` : "ok, below every target"}`);
  }
  process.exit(failed ? 1 : 0);
}

void main();
