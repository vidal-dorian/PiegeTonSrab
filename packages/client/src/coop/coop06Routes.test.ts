/**
 * Le RU (coop06): what coopLevels.test.ts does not check. The heat lamps keep neighbours 2.25 to
 * 3.75 apart (centres, never over 3.8) for good; beat 1 cannot kill (the lamp pit has a floor and
 * stairs, and the critic's walk-offs from the lamps end on it); only Ruben by himself rides the
 * dumbwaiter's lift up from its well, and the skeptic's poses at the plonge (a friend pressing on
 * behind him, a friend over the well) neither skip the haul nor leave anything moving; the fryer
 * kills within 2 of the rim.
 */
import { describe, expect, it } from "vitest";
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT, COOP_DT, CoopWorld, parseCoopLevel } from "@game/shared/coop";
import { roleIndex, roleOf, walk, type Phase } from "@game/shared/coop/bots";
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

/** Play phases to their end (each until its `until`, or all its goals done). */
function playUntilDone(w: CoopWorld, phases: Phase[]): void {
  const n = w.bodies.length;
  for (const phase of phases) {
    const goals = w.bodies.map((_, i) => {
      const spec = phase.do[roleOf(i, n)] ?? phase.do["*"];
      return spec ? (typeof spec === "function" ? spec(i) : spec) : null;
    });
    const ctx = w.bodies.map((_, i) => ({ w, i, t: 0 }));
    for (let s = 0; s < Math.round((phase.timeout ?? 20) / COOP_DT); s++) {
      w.step(goals.map((g, i) => (g ? g.step(ctx[i]!) : 0)));
      ctx.forEach((c) => c.t++);
      if (phase.until ? phase.until(w) : goals.every((g, i) => !g?.done || g.done(ctx[i]!))) break;
    }
  }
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
    // The fryer's oil is two below its rims (top 8), one below the tray.
    for (let x = 41; x <= 51; x++) expect(level.voids.has(10 * level.width + x)).toBe(true);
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

  it("the plonge: a well 3 deep at the corridor's end, the lift at its bottom, a shaft up to the upper floor 6 above", () => {
    const level = parseCoopLevel(coop06, 5);
    const solid = (x: number, y: number) => Boolean(level.collision.solid[y * level.width + x]);
    for (let y = 9; y <= 17; y++) expect(solid(30, y), `x 30, row ${y} open`).toBe(false);
    expect(solid(30, 18)).toBe(true);
    for (let y = 14; y <= 17; y++) expect(solid(29, y) && solid(31, y), `the well's walls at row ${y}`).toBe(true);
    expect(solid(29, 14) && !solid(29, 13) && solid(29, 12)).toBe(true); // the corridor's floor and lintel at x 29
    expect(solid(31, 8) && !solid(31, 7)).toBe(true); // the upper floor, top 8
  });

  const liftOf = (w: CoopWorld) => w.props.movers.find((m) => m.thing.char === "h")!;
  const feet = (w: CoopWorld, i: number) => w.bodies[i]!.y + w.bodies[i]!.height;

  it("only Ruben by himself rides the lift: two friends in the well, or one on Ruben's head, do not", () => {
    // Two friends: one on the lift, the next one pushing in after him (onto his head); Ruben away.
    const w = make(3);
    w.placeBody(0, 30.1, 16.1);
    w.placeBody(1, 29.1, 13.1);
    w.placeBody(2, 25.1, 13.1);
    for (let s = 0; s < Math.round(3 / COOP_DT); s++) {
      w.step([0, BIT_RIGHT, 0]);
      expect(liftOf(w).p).toBe(0);
    }
    // A friend on Ruben's head in the well, jumping off it again and again: it never goes.
    const r = make(2);
    r.placeBody(0, 30.1, 15.2);
    r.placeBody(1, 30.1, 16.1);
    for (let s = 0; s < Math.round(4 / COOP_DT); s++) {
      r.step([s % 72 === 0 ? BIT_JUMP | BIT_JUMP_PRESS : s % 72 < 30 ? BIT_JUMP : 0, 0]);
      expect(liftOf(r).p).toBe(0);
    }
    // Ruben by himself: up the shaft to the upper floor (top 8), with the key.
    const alone = make(2);
    alone.placeBody(0, 27.1, 13.1);
    alone.placeBody(1, 30.1, 16.1);
    let up = false;
    for (let s = 0; s < Math.round(3 / COOP_DT); s++) {
      alone.step([0, 0]);
      if (alone.bodies[1]!.grounded && feet(alone, 1) <= 8.001) up = true;
    }
    expect(up).toBe(true);
    expect(alone.props.keyCarrier).toBe(roleIndex("R", 2));
  });

  it("a friend standing over the well holds the lift at the bottom, at rest; once he steps back, Ruben goes up", () => {
    const w = make(2);
    w.placeBody(0, 29.5, 13.1); // on the corridor's last cell, 0.3 of him over the well
    w.placeBody(1, 30.1, 16.1);
    for (let s = 0; s < Math.round(5 / COOP_DT); s++) w.step([0, 0]);
    const before = w.bodies.map((b) => [b.x, b.y]);
    for (let s = 0; s < Math.round(5 / COOP_DT); s++) {
      w.step([0, 0]);
      expect(liftOf(w).p).toBe(0);
    }
    w.bodies.forEach((b, i) => {
      expect(Math.abs(b.x - before[i]![0]!)).toBeLessThan(0.01);
      expect(Math.abs(b.y - before[i]![1]!)).toBeLessThan(0.01);
    });
    for (let s = 0; s < Math.round(4 / COOP_DT); s++) w.step([s < Math.round(0.5 / COOP_DT) ? BIT_LEFT : 0, 0]);
    expect(feet(w, 1)).toBeLessThanOrEqual(8.001);
  });

  // The skeptic's "follow" (from the solution's queue, Ruben walks into the well while his neighbour
  // holds right for 0.4 s): it used to leave Ruben bouncing for good on the old spring at every size.
  for (const n of [2, 3, 5]) {
    for (const delay of [0, 0.05, 0.1]) {
      it(`the neighbour presses on behind Ruben (${n} players, after ${delay} s): no friend gets up unhauled, all at rest after 60 s`, () => {
        const w = make(n);
        const phases = solution(n);
        const k = phases.findIndex((p) => p.name.startsWith("2. into the plonge"));
        playUntilDone(w, phases.slice(0, k + 1));
        const nb = n - 2; // Ruben's neighbour: the last friend in seat order
        const ri = roleIndex("R", n);
        const g = walk(30.5, { jump: "never", tol: 0.1 });
        const ctx = { w, i: ri, t: 0 };
        for (let s = 0; s < Math.round(8 / COOP_DT); s++) {
          const inp = w.bodies.map(() => 0);
          inp[ri] = g.step(ctx);
          ctx.t++;
          if (s >= Math.round(delay / COOP_DT) && s < Math.round((delay + 0.4) / COOP_DT)) inp[nb] = BIT_RIGHT;
          w.step(inp);
        }
        for (let s = 0; s < Math.round(55 / COOP_DT); s++) w.step(w.bodies.map(() => 0));
        const lo = w.bodies.map((b) => [b.x, b.y]);
        const hi = w.bodies.map((b) => [b.x, b.y]);
        for (let s = 0; s < Math.round(5 / COOP_DT); s++) {
          w.step(w.bodies.map(() => 0));
          w.bodies.forEach((b, i) => {
            lo[i] = [Math.min(lo[i]![0]!, b.x), Math.min(lo[i]![1]!, b.y)];
            hi[i] = [Math.max(hi[i]![0]!, b.x), Math.max(hi[i]![1]!, b.y)];
          });
        }
        w.bodies.forEach((b, i) => {
          expect(hi[i]![0]! - lo[i]![0]!, `body ${i} x`).toBeLessThan(0.01);
          expect(hi[i]![1]! - lo[i]![1]!, `body ${i} y`).toBeLessThan(0.01);
          if (i !== ri && feet(w, i) <= 8.01) expect(feet(w, ri)).toBeLessThanOrEqual(8.01);
        });
        expect(w.events.some((e) => e.kind === "death")).toBe(false);
      });
    }
  }
});
