/**
 * Le RU (coop06): what coopLevels.test.ts does not check. The heat lamps keep neighbours 2.25 to
 * 3.75 apart (centres, never over 3.8) for good; beat 1 cannot kill (the lamp pit has a floor and
 * stairs, and the critic's walk-offs from the lamps end on it); only Ruben by himself rides the
 * dumbwaiter's lift up from its well, and the skeptic's poses at the plonge (a friend pressing on
 * behind him, a friend over the well, the neighbour jumping as the lift leaves: the old "lintel
 * lock") neither skip the haul nor leave anything moving or stretched past the rope's stop; the
 * lift never drags Ruben's rope past its stop (random play included); the fryer kills within 2 of
 * the rim.
 */
import { describe, expect, it } from "vitest";
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT, COOP_DT, CoopWorld, parseCoopLevel, ROPE_MAX_LENGTH } from "@game/shared/coop";
import { roleIndex, roleOf, walk, type Phase } from "@game/shared/coop/bots";
import { coop06 } from "../../../shared/src/coop/levels/legacy/coop06";
import { solution } from "../../../shared/src/coop/levels/legacy/coop06.solution";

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
    // 3 high up to the well, no lintel: a friend pulled up to the shaft's mouth hangs under its corner.
    expect(solid(29, 14) && !solid(29, 13) && !solid(29, 12) && !solid(29, 11) && solid(29, 10)).toBe(true);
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

  // The corridor is 3 high (ceiling at 11): a tower at the well's edge can lean into the shaft, but
  // only a body whose head is still at or under the ceiling can be climbed on (whoever climbs comes
  // from the corridor, and the tower fills the 1-wide shaft above it). So its tallest is 4, the top
  // standing on a head at 11.3; teleported there at every lean, the top's jump reaches feet 8.34 at
  // best, 0.34 short of the upper floor (8). (Teleported, a tower of five would get its top up, but
  // nobody can climb onto the fourth: his head is over the ceiling, in the shaft that he fills.)
  for (const n of [4, 5]) {
    it(`a tower of four in the corridor leaning into the shaft (${n} players): its top's jump falls short of the upper floor`, () => {
      const H = 0.9;
      let best = 99;
      for (const x0 of [28.6, 28.8, 29.0, 29.19]) {
        for (const dx of [0.1, 0.2, 0.3, 0.4, 0.45]) {
          for (const dir of [0, BIT_RIGHT, BIT_LEFT]) {
            const w = make(n);
            // Ruben at the base, then the friends up to the top (at 5, F0 stands in the corridor).
            const tower = [n - 1, n - 2, n - 3, n - 4];
            tower.forEach((b, k) => w.placeBody(b, Math.min(x0 + k * dx, 30.15), 14 - (k + 1) * H));
            if (n === 5) w.placeBody(0, x0 - 1.2, 14 - H);
            for (let s = 0; s < 30; s++) w.step(w.bodies.map(() => 0));
            const top = tower[3]!;
            for (let s = 0; s < Math.round(2 / COOP_DT); s++) {
              const inp = w.bodies.map(() => 0);
              inp[top] = (s < 40 ? BIT_JUMP | (s === 0 ? BIT_JUMP_PRESS : 0) : 0) | dir;
              w.step(inp);
              best = Math.min(best, feet(w, top));
              expect(w.bodies[top]!.grounded && feet(w, top) <= 8.05, `x0 ${x0} dx ${dx}: the top got up`).toBe(false);
            }
          }
        }
      }
      expect(best).toBeGreaterThan(8.2);
    });
  }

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
  /** The solution up to the team queued in the plonge, Ruben in front. */
  const queued = (n: number): CoopWorld => {
    const w = make(n);
    const phases = solution(n);
    playUntilDone(w, phases.slice(0, phases.findIndex((p) => p.name.startsWith("2. into the plonge")) + 1));
    return w;
  };
  const longestLink = (w: CoopWorld) => Math.max(...w.rope.map((l) => l.length));
  /** Ruben walks onto the lift; `other(s)` gives the others' inputs, step s. Returns the longest link seen. */
  const ride = (w: CoopWorld, steps: number, other: (s: number, inp: number[]) => void): number => {
    const ri = w.bodies.length - 1;
    const g = walk(30.5, { jump: "never", tol: 0.1 });
    const ctx = { w, i: ri, t: 0 };
    let longest = 0;
    for (let s = 0; s < steps; s++) {
      const inp = w.bodies.map(() => 0);
      inp[ri] = g.step(ctx);
      ctx.t++;
      other(s, inp);
      w.step(inp);
      longest = Math.max(longest, longestLink(w));
    }
    return longest;
  };

  // The skeptic's "lintel lock": the lift used to drag Ruben up whatever his rope said, and his
  // neighbour, jumping at the queue spot as Ruben rode up, froze in the air against the lintel with
  // a link of 6.86 for good. The lift now waits at the rope's stop, and the lintel is gone.
  for (const n of [2, 3, 5]) {
    it(`the neighbour jumps at the queue as the lift leaves (${n} players): never stuck, never past the stop, hauled up`, () => {
      for (const tj of [1.6, 1.7, 1.75, 1.8, 1.9]) {
        const w = queued(n);
        const nb = n - 2;
        const at = Math.round(tj / COOP_DT);
        const longest = ride(w, Math.round(10 / COOP_DT), (s, inp) => {
          if (s === at) inp[nb] = BIT_JUMP | BIT_JUMP_PRESS;
          else if (s > at && s < at + 15) inp[nb] = BIT_JUMP;
        });
        for (let s = 0; s < Math.round(20 / COOP_DT); s++) w.step(w.bodies.map(() => 0));
        expect(longest, `tj ${tj}: longest link`).toBeLessThan(ROPE_MAX_LENGTH + 0.1);
        expect(longestLink(w), `tj ${tj}: link at rest`).toBeLessThan(ROPE_MAX_LENGTH + 0.1);
        // Ruben walks on: his neighbour is hauled up through the grille.
        const ri = roleIndex("R", n);
        const g = walk(40, { jump: "never", tol: 0.2 });
        const ctx = { w, i: ri, t: 0 };
        let up = false;
        for (let s = 0; s < Math.round(8 / COOP_DT) && !up; s++) {
          const inp = w.bodies.map(() => 0);
          inp[ri] = g.step(ctx);
          ctx.t++;
          w.step(inp);
          up = w.bodies[nb]!.grounded && feet(w, nb) <= 8.05;
        }
        expect(up, `tj ${tj}: neighbour hauled up`).toBe(true);
        expect(w.events.some((e) => e.kind === "death")).toBe(false);
      }
    });
  }

  // Wave C's skeptic: Ruben rides up and waits on the grille, the team spread out behind him. In a
  // corridor 2 high his neighbour was pulled up to the shaft's mouth and stayed there in the air,
  // his head at the corridor's ceiling (x 29.65-29.91, feet 12.90): 63 of 65 of these at 3 players.
  for (const n of [3, 5]) {
    it(`Ruben waits on the grille, the team spread out (${n} players): nobody rests in the air, his neighbour hangs in the shaft`, () => {
      for (const d of [3, 4, 5]) {
        const w = queued(n);
        const ri = n - 1;
        const nb = n - 2;
        const back = n - 3;
        // The friend behind the neighbour steps back d from him.
        const g = walk(w.bodies[nb]!.cx - d, { jump: "never", tol: 0.05 });
        const ctx = { w, i: back, t: 0 };
        for (let s = 0; s < Math.round(5 / COOP_DT); s++) {
          const inp = w.bodies.map(() => 0);
          if (!g.done!(ctx)) inp[back] = g.step(ctx);
          ctx.t++;
          w.step(inp);
        }
        // Ruben walks into the well, then nobody touches anything for 40 s.
        let on = false;
        for (let s = 0; s < Math.round(40 / COOP_DT); s++) {
          const inp = w.bodies.map(() => 0);
          if (!on) inp[ri] = BIT_RIGHT;
          if (feet(w, ri) > 16.9) on = true;
          w.step(inp);
        }
        expect(feet(w, ri), `d ${d}: Ruben up`).toBeLessThanOrEqual(8.01);
        w.bodies.forEach((b, i) => expect(b.grounded || b.hanging, `d ${d}: body ${i} at rest in the air`).toBe(true));
        expect(w.bodies[nb]!.x, `d ${d}: the neighbour in the shaft`).toBeGreaterThanOrEqual(30 - 0.01);
        expect(longestLink(w)).toBeLessThan(ROPE_MAX_LENGTH);
      }
    });
  }

  // Wave C's skeptic: Ruben presses left as the rising lift passes the corridor. With a toe on it
  // he still counted, and the lift pressed him into the corridor's ceiling: the lift stuck mid-well
  // (p 0.454), Ruben jittering for good. Over its edge he does not ride it now: it goes back down.
  /** The queue as the skeptic's probe reached it: each phase ends once a goal with an end is done. */
  const queuedStrict = (n: number): CoopWorld => {
    const w = make(n);
    const phases = solution(n);
    for (const phase of phases.slice(0, phases.findIndex((p) => p.name.startsWith("2. into the plonge")) + 1)) {
      const goals = w.bodies.map((_, i) => {
        const spec = phase.do[roleOf(i, n)] ?? phase.do["*"];
        return spec ? (typeof spec === "function" ? spec(i) : spec) : null;
      });
      const ctx = w.bodies.map((_, i) => ({ w, i, t: 0 }));
      for (let s = 0; s < Math.round((phase.timeout ?? 20) / COOP_DT); s++) {
        w.step(goals.map((g, i) => (g ? g.step(ctx[i]!) : 0)));
        ctx.forEach((c) => c.t++);
        const done = goals.every((g, i) => !g?.done || g.done(ctx[i]!)) && goals.some((g) => g?.done);
        if (phase.until ? phase.until(w) : done) break;
      }
    }
    return w;
  };
  for (const n of [2, 3]) {
    it(`Ruben steps off the rising lift into the corridor (${n} players): never pinned, everything at rest`, { timeout: 30000 }, () => {
      const ri = n - 1;
      for (const [t0, hold] of [[0.6, 60], [0.633, 60], [0.667, 60], [0.967, 20], [1.0, 20], [1.667, 60]] as const) {
        const w = queuedStrict(n);
        const T0 = Math.round(t0 / COOP_DT);
        const lift = liftOf(w);
        let at30: number[] = [];
        for (let s = 0; s < Math.round(33 / COOP_DT); s++) {
          const inp = w.bodies.map(() => 0);
          if (s < T0 && feet(w, ri) < 16.9) inp[ri] = BIT_RIGHT;
          if (s >= T0 && s < T0 + hold) inp[ri] = inp[ri]! | BIT_LEFT | (t0 > 1.5 ? BIT_JUMP | (s === T0 ? BIT_JUMP_PRESS : 0) : 0);
          w.step(inp);
          if (s === Math.round(30 / COOP_DT)) at30 = [lift.p, ...w.bodies.flatMap((b) => [b.x, b.y])];
        }
        expect(lift.p === 0 || lift.p === 1, `t0 ${t0}: lift at ${lift.p}`).toBe(true);
        const now = [lift.p, ...w.bodies.flatMap((b) => [b.x, b.y])];
        now.forEach((v, k) => expect(Math.abs(v - at30[k]!), `t0 ${t0}: still moving (${k})`).toBeLessThan(0.005));
      }
    });
  }

  it("the lift waits at the rope's stop for a neighbour who holds back, and goes on with him", () => {
    const w = queued(2);
    const lift = liftOf(w);
    let held = 0;
    const longest = ride(w, Math.round(6 / COOP_DT), (s, inp) => {
      // The neighbour walks away from the well while the lift goes up, for 1.5 s.
      if (lift.p > 0 && s < Math.round(1.5 / COOP_DT)) inp[0] = BIT_LEFT;
      if (s === Math.round(1.5 / COOP_DT)) held = lift.p;
    });
    expect(held).toBeGreaterThan(0);
    expect(held).toBeLessThan(0.9);
    expect(longest).toBeLessThan(ROPE_MAX_LENGTH + 0.1);
    expect(feet(w, 1)).toBeLessThanOrEqual(8.01); // Ruben up, his neighbour in the shaft under him
    expect(feet(w, 0)).toBeLessThan(14);
  });

  // Random play from the queue (a fixed generator): 14 s of random inputs (the friends a little
  // biased towards the well; Ruben random, or walking onto the lift first), then 10 s idle. The old
  // lift dragged links to 7.7-8.7 and left 4-15 seeds in 300 frozen past the stop.
  it("random play in the plonge never stretches a link past the stop, at rest or for long", () => {
    for (const n of [2, 3, 4, 5]) {
      for (let seed = 0; seed < 8; seed++) {
        const w = queued(n);
        let a = (seed * 104729 + n * 31) >>> 0;
        const rnd = () => {
          a = (a + 0x6d2b79f5) >>> 0;
          let t = a;
          t = Math.imul(t ^ (t >>> 15), t | 1);
          t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
        const left = w.bodies.map(() => 0);
        const cur = w.bodies.map(() => 0);
        const prevJump = w.bodies.map(() => false);
        const ri = n - 1;
        const walkIn = seed % 2 === 1;
        let past = 0;
        let longest = 0;
        const longestRun = ride(w, Math.round(14 / COOP_DT), (_s, inp) => {
          for (let i = 0; i < n; i++) {
            if (i === ri && walkIn && feet(w, ri) > 8.05) continue; // Ruben walks onto the lift first
            if (left[i]! <= 0) {
              left[i] = Math.floor(6 + rnd() * 66);
              const h = rnd() + (i === ri ? 0 : 0.15);
              let b = h < 0.3 ? BIT_LEFT : h < 0.75 ? BIT_RIGHT : 0;
              if (rnd() < 0.45) b |= BIT_JUMP;
              cur[i] = b;
            }
            left[i]!--;
            const j = (cur[i]! & BIT_JUMP) !== 0;
            inp[i] = cur[i]! | (j && !prevJump[i] ? BIT_JUMP_PRESS : 0);
            prevJump[i] = j;
          }
          const l = longestLink(w);
          past = l > 5.6 ? past + 1 : 0;
          longest = Math.max(longest, past);
        });
        for (let s = 0; s < Math.round(10 / COOP_DT); s++) w.step(w.bodies.map(() => 0));
        expect(longestRun, `${n} players, seed ${seed}: longest link`).toBeLessThan(5.7);
        expect(longest * COOP_DT, `${n} players, seed ${seed}: time past 5.6`).toBeLessThan(0.1);
        expect(longestLink(w), `${n} players, seed ${seed}: link at rest`).toBeLessThan(5.5);
      }
    }
  });
});
