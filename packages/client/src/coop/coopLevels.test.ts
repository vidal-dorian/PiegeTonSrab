/**
 * Every campaign level and every challenge (« Les Défis ») is solved by the test bots at 2, 3, 4 and 5 players on the real physics,
 * in at most 90 s at 2 players for the campaign and in at least 2 minutes for a challenge (the long
 * ones, 10, 14 and 20, in at least 4 and a half), with no problem reported by coopLevelProblems; every documented
 * shortcut fails; and every documented recovery (a mistake, then the way back) finishes. Levels
 * are designed with packages/shared/scripts/check-coop-level.ts (see docs/coop-levels.md).
 */
import { describe, expect, it } from "vitest";
import { COOP_CHALLENGES, COOP_LEVELS, coopLevelProblems } from "@game/shared/coop";
import { drawWorld, runSolution } from "@game/shared/coop/bots";
import { COOP_SOLUTIONS } from "../../../shared/src/coop/levels/solutions";

const campaign = [...COOP_LEVELS.filter((l) => l.id !== "sandbox"), ...COOP_CHALLENGES];
const MARATHONS = ["defi10", "defi14", "defi20"];

describe("co-op campaign levels and challenges", () => {
  it("every campaign level and challenge has a bot solution", () => {
    for (const def of campaign) expect(COOP_SOLUTIONS[def.id], def.id).toBeDefined();
  });

  for (const def of campaign) {
    const entry = COOP_SOLUTIONS[def.id];
    if (!entry) continue;
    for (const n of [2, 3, 4, 5]) {
      it(`${def.id} ${def.name}: no problems and solved by the bots at ${n} players`, () => {
        const challenge = COOP_CHALLENGES.includes(def);
        expect(coopLevelProblems(def, n)).toEqual([]);
        const r = runSolution(def, n, entry.solution);
        if (!r.ok) console.log(`${def.id} at ${n}: ${r.failure}\n${drawWorld(r.world)}`);
        expect(r.failure).toBeUndefined();
        if (n === 2 && !challenge) expect(r.seconds).toBeLessThanOrEqual(90);
        if (challenge) expect(r.seconds).toBeGreaterThanOrEqual(MARATHONS.includes(def.id) ? 270 : 120);
      });
    }
    for (const [name, shortcut] of Object.entries(entry.shortcuts ?? {})) {
      it(`${def.id}: the shortcut "${name}" fails at its attempt`, () => {
        for (const n of [2, 3, 4, 5]) {
          const r = runSolution(def, n, shortcut);
          expect(r.ok, `${name} at ${n} players`).toBe(false);
          expect(r.failure ?? "", `${name} at ${n} players fails in its ATTEMPT phase`).toMatch(/^ATTEMPT/);
        }
      });
    }
    for (const [name, recovery] of Object.entries(entry.recoveries ?? {})) {
      it(`${def.id}: the recovery "${name}" finishes`, () => {
        for (const n of [2, 3, 4, 5]) {
          const r = runSolution(def, n, recovery);
          if (!r.ok) console.log(`${def.id} recovery "${name}" at ${n}: ${r.failure}\n${drawWorld(r.world)}`);
          expect(r.failure, `${name} at ${n} players`).toBeUndefined();
        }
      });
    }
  }
});
