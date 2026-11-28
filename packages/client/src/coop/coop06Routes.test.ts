/**
 * Le RU (coop06): what coopLevels.test.ts does not check. The other order up the plonge (a friend
 * thrown first, Ruben hauled) finishes at 2 players; the heat lamps keep neighbours 2.25 to 3.75
 * apart (centres, never over 3.8) for good; the catch pit under them is deep enough for a chain of
 * four (6 per possible hanger); the fryer kills within 2 of the rim.
 */
import { describe, expect, it } from "vitest";
import { COOP_DT, CoopWorld, parseCoopLevel } from "@game/shared/coop";
import { drawWorld, runSolution } from "@game/shared/coop/bots";
import { coop06 } from "../../../shared/src/coop/levels/coop06";
import { twoPlayerRoutes } from "../../../shared/src/coop/levels/coop06.solution";

describe("Le RU (coop06)", () => {
  for (const [name, route] of Object.entries(twoPlayerRoutes)) {
    it(`the route "${name}" finishes at 2 players`, () => {
      const r = runSolution(coop06, 2, route);
      if (!r.ok) console.log(`coop06 "${name}": ${r.failure}\n${drawWorld(r.world)}`);
      expect(r.failure).toBeUndefined();
      expect(r.seconds).toBeLessThanOrEqual(90);
    });
  }

  it("neighbouring heat lamps stay 2.25 to 3.75 apart, centre to centre", () => {
    const w = new CoopWorld(parseCoopLevel(coop06, 2), [
      { name: "a", isRuben: false },
      { name: "b", isRuben: true },
    ]);
    const lamps = w.props.movers.filter((m) => m.def.arc);
    expect(lamps).toHaveLength(3);
    let lo = 99;
    let hi = 0;
    for (let s = 0; s < Math.round(6 / COOP_DT); s++) {
      w.step([0, 0]);
      for (let k = 0; k < 2; k++) {
        const d = lamps[k + 1]!.collider.x - lamps[k]!.collider.x;
        lo = Math.min(lo, d);
        hi = Math.max(hi, d);
      }
    }
    expect(lo).toBeGreaterThan(2.2);
    expect(hi).toBeLessThan(3.8);
  });

  it("the lamp pit is a catch pit for a chain of four, the fryer a deadly pit", () => {
    const level = parseCoopLevel(coop06, 5);
    // Lamp pit x 9-19, rims at 14: kill line 6 per possible hanger (four) below them.
    expect(level.killY - 14).toBeGreaterThanOrEqual(24);
    // The fryer's oil is two below its rims (top 10), one below the tray.
    for (let x = 41; x <= 51; x++) expect(level.voids.has(12 * level.width + x)).toBe(true);
  });
});
