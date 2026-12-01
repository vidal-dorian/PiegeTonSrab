/**
 * Online play of the redesigned second half (2026-12-01): every second, the bot solution's world is
 * saved, encoded, decoded and loaded into a shadow world, which then takes the same inputs as the
 * original; their hashes must stay equal step after step. Catches state the snapshots forget
 * (toggles, terminal timers, linked saws, latches...) on the real levels, at 2 and 5 players.
 */
import { describe, expect, it } from "vitest";
import { COOP_LEVELS, CoopWorld, decodeWorld, encodeWorld, parseCoopLevel } from "@game/shared/coop";
import { runSolution } from "@game/shared/coop/bots";
import { COOP_SOLUTIONS } from "../../../shared/src/coop/levels/solutions";

const ids = ["coop06", "coop07", "coop08", "coop09", "coop10a", "coop10b", "coop10c"];

describe("snapshots of the redesigned levels follow the original world", () => {
  for (const id of ids) {
    for (const n of [2, 5]) {
      it(`${id} at ${n} players`, () => {
        const def = COOP_LEVELS.find((l) => l.id === id)!;
        let shadow: CoopWorld | null = null;
        let wrapped = false;
        let mismatch: string | null = null;
        let checks = 0;
        const r = runSolution(def, n, COOP_SOLUTIONS[id]!.solution, {
          every: 120,
          trace: (w, phase) => {
            if (!wrapped) {
              wrapped = true;
              const step = w.step.bind(w);
              w.step = (inputs) => {
                const out = step(inputs);
                if (shadow && !mismatch) {
                  shadow.step(inputs);
                  checks++;
                  if (shadow.hash() !== w.hash()) mismatch = `tick ${w.tick} (${phase})`;
                }
                return out;
              };
            }
            const copy = new CoopWorld(parseCoopLevel(def, n), w.players.map((p) => ({ name: p.name, isRuben: p.isRuben })));
            copy.load(decodeWorld(encodeWorld(w.save())));
            if (!mismatch && copy.hash() !== w.hash()) mismatch = `reload at tick ${w.tick} (${phase})`;
            shadow = copy;
          },
        });
        expect(r.failure).toBeUndefined();
        expect(mismatch).toBeNull();
        expect(checks).toBeGreaterThan(1000);
      });
    }
  }
});
