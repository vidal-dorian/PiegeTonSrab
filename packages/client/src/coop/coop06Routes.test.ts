/**
 * Le RU (coop06): what coopLevels.test.ts does not check. The heat lamps keep neighbours 2.25 to
 * 3.75 apart (centres, never over 3.8) for good; beat 1 cannot kill (the lamp pit has a floor and
 * stairs, and the critic's walk-offs from the lamps end on it); only Ruben's weight opens the hatch
 * over the spring; the fryer kills within 2 of the rim.
 */
import { describe, expect, it } from "vitest";
import { BIT_LEFT, BIT_RIGHT, COOP_DT, CoopWorld, parseCoopLevel } from "@game/shared/coop";
import { roleIndex, roleOf, type Phase } from "@game/shared/coop/bots";
import { coop06 } from "../../../shared/src/coop/levels/coop06";
import { solution } from "../../../shared/src/coop/levels/coop06.solution";

const make = (n: number) => new CoopWorld(parseCoopLevel(coop06, n), Array.from({ length: n }, (_, i) => ({ name: roleOf(i, n), isRuben: i === n - 1 })));

/** Play the solution's phases for `steps` steps (from the start). */
function playFor(w: CoopWorld, phases: Phase[], steps: number): void {
  const n = w.bodies.length;
  let done = 0;
  for (const phase of phases) {
    const goals = w.bodies.map((_, i) => {
      const spec = phase.do[roleOf(i, n)] ?? phase.do["*"];
      return spec ? (typeof spec === "function" ? spec(i) : spec) : null;
    });
    const ctx = w.bodies.map((_, i) => ({ w, i, t: 0 }));
    for (let s = 0; s < Math.round((phase.timeout ?? 20) / COOP_DT); s++) {
      if (done === steps) return;
      w.step(goals.map((g, i) => (g ? g.step(ctx[i]!) : 0)));
      done++;
      ctx.forEach((c) => c.t++);
      if (phase.until?.(w)) break;
    }
  }
  throw new Error("the solution ended first");
}

describe("Le RU (coop06)", () => {
  it("neighbouring heat lamps stay 2.25 to 3.75 apart, centre to centre", () => {
    const w = make(2);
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

  it("the lamp pit has a floor 7 under its lips and stairs of 2 back to the start floor; the fryer is a deadly pit", () => {
    const level = parseCoopLevel(coop06, 5);
    const solid = (x: number, y: number) => Boolean(level.collision.solid[y * level.width + x]);
    // Floor tops: 15 (x 9-10), 17 (x 11-12), 19 (x 13-14), 21 (x 15-19); open above, solid below.
    const tops: Array<[number, number]> = [[9, 15], [10, 15], [11, 17], [12, 17], [13, 19], [14, 19], [15, 21], [17, 21], [19, 21]];
    for (const [x, top] of tops) {
      expect(solid(x, top - 1), `x ${x} open above ${top}`).toBe(false);
      expect(solid(x, top), `x ${x} solid at ${top}`).toBe(true);
    }
    for (let x = 9; x <= 19; x++) for (let y = 14; y < level.height; y++) expect(level.voids.has(y * level.width + x)).toBe(false);
    // The fryer's oil is two below its rims (top 10), one below the tray.
    for (let x = 41; x <= 51; x++) expect(level.voids.has(12 * level.width + x)).toBe(true);
  });

  // The critic's cases (seconds into the solution, the lamp rider who walks off and which way):
  // a friend hanging between two lamps under idle anchors, and at 2 players a walk-off while the
  // partner hops onto the same lamp. They used to kill 19.5, 31.0 and 2.3 s later.
  const walkOffs: Array<[number, number, number, number]> = [
    [3, 7.8, 1, -1],
    [5, 10.6, 3, -1],
    [5, 10.6, 3, 1],
    [2, 4.6, 1, 1],
    [2, 7.0, 1, 1],
    [2, 7.1, 1, -1],
  ];
  for (const [n, at, who, dir] of walkOffs) {
    it(`beat 1 does not kill: ${n} players, body ${who} walks ${dir > 0 ? "right" : "left"} off at ${at} s, then 30 s idle`, () => {
      const w = make(n);
      playFor(w, solution(n), Math.round(at / COOP_DT));
      for (let s = 0; s < Math.round(30 / COOP_DT); s++) {
        const inp = w.bodies.map(() => 0);
        if (s < Math.round(0.4 / COOP_DT)) inp[who] = dir > 0 ? BIT_RIGHT : BIT_LEFT;
        w.step(inp);
        expect(w.events.some((e) => e.kind === "death")).toBe(false);
      }
    });
  }

  it("only Ruben's weight opens the hatch: a friend, or two friends side by side, do not", () => {
    const hatchP = (w: CoopWorld) => w.props.movers.find((m) => m.thing.char === "h")!.p;
    // Two friends on the hatch (x 30), one pushing in from behind; Ruben behind them.
    const w = make(3);
    w.placeBody(0, 29.0, 13.1);
    w.placeBody(1, 30.1, 13.1);
    w.placeBody(2, 27.1, 13.1);
    let open = 0;
    for (let s = 0; s < Math.round(3 / COOP_DT); s++) {
      w.step([BIT_RIGHT, BIT_RIGHT, 0]);
      open = Math.max(open, hatchP(w));
    }
    // The one pushing in gets a toe on it for a moment: it slides a third of the way, then stays.
    expect(open).toBeLessThan(0.4);
    expect(w.bodies.every((b) => b.grounded && b.y + b.height >= 13.99)).toBe(true);
    // Ruben on it: it slides away, he drops onto the spring and is thrown up the shaft onto the grille (top 10).
    const r = make(2);
    r.placeBody(0, 28.5, 13.1);
    r.placeBody(1, 30.1, 13.1);
    let up = false;
    for (let s = 0; s < Math.round(3 / COOP_DT); s++) {
      r.step([0, 0]);
      const b = r.bodies[roleIndex("R", 2)]!;
      if (b.grounded && b.y + b.height <= 10.001) up = true;
    }
    expect(up).toBe(true);
    expect(r.props.keyCarrier).toBe(roleIndex("R", 2));
  });
});
