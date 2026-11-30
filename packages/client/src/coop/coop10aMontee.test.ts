/**
 * La montée (coop10a), Soutenance 1/3: what the bots' runs do not show.
 *
 * - The freight lift never lets a body through it. While the team scrambles onto it the lift may
 *   start for an instant (a body in the air under a rider's rope weighs on it), and a body then
 *   ended a little under its one-way top and fell through into the pocket under it (about 6.5 % of
 *   random runs at the lift): one landing on it in the step it rose, or Ruben standing on it with a
 *   friend's feet (on the next one's head) over his. A mover moved by weight now stops under a body
 *   landing on it, and one that `waits` rises only as far as its riders can follow (props.ts,
 *   moveKinematic; world.ts, landingRoom).
 * - ... and never stalls with the whole team on it: two side by side on it and a third on one
 *   head with its feet also over the other's stopped it for good (the recovery « a friend on the
 *   hatch when Ruben breaks it », every drop over half the hatch). Its pile now goes up top first
 *   (world.ts, carryRisingPiles).
 * - ... and its guide rails slide a rider over its edge (head under the corridor's ceiling beside
 *   the shaft) back over it: the last friend's hop at 5 players no longer stops it part way.
 * - The trou de mémoire is the level's only deadly place, a catch pit behind a curb 1 high: an idle
 *   team holding F0 in it rests with the anchor against the curb (it stops him being dragged in),
 *   and at 5 players four friends hanging from Ruben stay above the kill line. Only the whole team
 *   in it dies.
 */
import { describe, expect, it } from "vitest";
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT, COOP_LEVELS, type CoopWorld } from "@game/shared/coop";
import { idle, jumpTo, runSolution, walk, type BotCtx, type Goal } from "@game/shared/coop/bots";
import { recoveries, shortcuts, solution } from "../../../shared/src/coop/levels/legacy/coop10a.solution";
import { coop10a } from "../../../shared/src/coop/levels/legacy/coop10a";



function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

/** The world after the solution's phases before the one whose name starts with `prefix`. */
function before(n: number, prefix: string): CoopWorld {
  const k = solution(n).findIndex((p) => p.name.startsWith(prefix));
  expect(k).toBeGreaterThan(0);
  return runSolution(coop10a, n, (m) => solution(m).slice(0, k)).world;
}

/** Drive one goal per body (null: idle) for `seconds`; returns the deaths seen. */
function drive(w: CoopWorld, goals: Array<Goal | null>, seconds: number): number {
  const ctxs: BotCtx[] = w.bodies.map((_, i) => ({ w, i, t: 0 }));
  let deaths = 0;
  for (let s = 0; s < Math.round(seconds * 120); s++) {
    w.step(goals.map((g, i) => (g ? g.step(ctxs[i]!) : 0)));
    for (const c of ctxs) c.t++;
    for (const e of w.events) if (e.kind === "death") deaths++;
  }
  return deaths;
}

describe("La montée: the freight lift", () => {
  it("never lets a body through it while the team scrambles onto it (random keys at 3 players)", () => {
    // All but one friend on the column, the last one in the corridor: the state the shortcut
    // "the lift without the whole team" tries from. Then random keys for everyone.
    const n = 3;
    const ph = shortcuts["the lift without the whole team"]!(n);
    const start = runSolution(coop10a, n, () => ph.slice(0, ph.length - 1)).world;
    const state = start.save();
    let rides = 0;
    for (let seed = 1; seed <= 24; seed++) {
      const w = runSolution(coop10a, n, () => ph.slice(0, ph.length - 1)).world;
      w.load(state);
      const lift = w.props.movers[0]!.collider;
      const r = rng(seed * 104729 + n * 13 + 97);
      let held = new Array<number>(n).fill(0);
      let rose = false;
      for (let s = 0; s < 8 * 120; s++) {
        if (s % 12 === 0)
          held = held.map(() => {
            const x = r();
            let bits = x < 0.33 ? BIT_LEFT : x < 0.66 ? BIT_RIGHT : 0;
            if (r() < 0.3) bits |= BIT_JUMP | BIT_JUMP_PRESS;
            return bits;
          });
        w.step(held.map((h) => (s % 12 === 0 ? h : h & ~BIT_JUMP_PRESS)));
        rose ||= w.props.movers[0]!.p > 0.01;
        for (const b of w.bodies) {
          // Over the lift's span, a body's top is never below the lift's top: nothing in the pocket.
          if (b.x + b.width > lift.x + 1e-6 && b.x < lift.x + lift.w - 1e-6) expect(b.y).toBeLessThan(lift.y - 0.05);
        }
      }
      if (rose) rides++;
    }
    // The scramble does start the lift in some runs (the case that used to drop bodies through it).
    expect(rides).toBeGreaterThan(0);
  });
});

describe("La montée: the freight lift, side by side", () => {
  it("goes up with the whole team on it whatever the drop over the hatch (Ruben and a friend side by side, 3-4 players)", () => {
    for (const n of [3, 4]) {
      const all = recoveries["a friend on the hatch when Ruben breaks it"]!(n);
      const k = all.findIndex((p) => p.name.startsWith("MISTAKE"));
      const start = runSolution(coop10a, n, () => all.slice(0, k + 1)).world;
      const state = start.save();
      let up = 0;
      let straddled = 0;
      for (let x = 16.3; x <= 17.75; x += 0.075) {
        const w = runSolution(coop10a, n, () => all.slice(0, k + 1)).world;
        w.load(state);
        const lift = w.props.movers[0]!.collider;
        // The friends still in the corridor drop in one after the other at x, nearest first.
        const left = w.bodies.map((_, i) => i).filter((i) => w.bodies[i]!.y + w.bodies[i]!.height < 19.1);
        left.sort((a, b) => Math.abs(w.bodies[a]!.cx - 17) - Math.abs(w.bodies[b]!.cx - 17));
        for (const q of left) {
          const g = walk(x, { drop: true, tol: 0.05 });
          const ctx: BotCtx = { w, i: q, t: 0 };
          for (let s = 0; s < 4 * 120; s++) {
            const inp = new Array<number>(n).fill(0);
            inp[q] = g.step(ctx);
            ctx.t++;
            w.step(inp);
            const b = w.bodies[q]!;
            if (b.grounded && b.y + b.height > 19.05) break;
          }
        }
        const allIn = w.props.movers[0]!.p > 0.02 || w.bodies.every((b) => b.y + b.height > 19.05);
        // A body standing on a friend with its feet also over the other one's head.
        straddled += w.bodies.some((b, i) => {
          const s = b.support;
          if (s?.kind !== "collider" || s.body < 0) return false;
          return w.bodies.some((o, j) => j !== i && j !== s.body && b.x + b.width > o.x + 1e-3 && b.x < o.x + o.width - 1e-3 && Math.abs(o.y - (b.y + b.height)) < 0.01);
        })
          ? 1
          : 0;
        for (let s = 0; s < 7 * 120; s++) {
          w.step(new Array<number>(n).fill(0));
          for (const b of w.bodies) {
            if (b.x + b.width > lift.x + 1e-6 && b.x < lift.x + lift.w - 1e-6) expect(b.y + b.height, `${n}p x ${x.toFixed(2)}`).toBeLessThanOrEqual(lift.y + 1e-6);
          }
        }
        // Everyone dropped in (a drop at the hole's edge may stay up): the lift is at the top.
        if (allIn) {
          expect(w.props.movers[0]!.p, `${n}p x ${x.toFixed(2)}`).toBe(1);
          up++;
        }
      }
      expect(up, `${n} players`).toBeGreaterThan(12);
      // The straddle (the pose that stalled the lift) is among them.
      expect(straddled, `${n} players`).toBeGreaterThan(0);
    }
  }, 60_000);
});

describe("La montée: the freight lift's guide rails", () => {
  it("at 5 players the last friend's hop onto the column never stops the lift under the corridor's ceiling", () => {
    // The column (Ruben and three friends) tops out 0.6 over the corridor's floor; the last friend
    // hops or walks onto it, landing anywhere on the top head. Landing over the shaft's edge put his
    // head under the corridor's ceiling beside the shaft, and the lift (which never leaves a rider
    // who cannot follow) stopped 0.5 up for good: 22 of 112 tries. Its guide rails now slide him
    // back over it (props.ts PROPS.liftGuideSpeed, world.ts guideRiders).
    const n = 5;
    const w = before(n, `4. the friend nearest the hatch (${n - 1}/${n - 1})`);
    const state = w.save();
    const q = w.bodies.findIndex((b, i) => i !== n - 1 && b.grounded && Math.abs(b.y + b.height - 19) < 0.05);
    expect(q).toBeGreaterThanOrEqual(0);
    let started = 0;
    for (let x = 16.0; x <= 18.25; x += 0.075) {
      w.load(state);
      const g = jumpTo(x);
      const ctx: BotCtx = { w, i: q, t: 0 };
      for (let s = 0; s < 4 * 120 && w.props.movers[0]!.p <= 0.001; s++) {
        const inp = new Array<number>(n).fill(0);
        inp[q] = g.step(ctx);
        ctx.t++;
        w.step(inp);
      }
      for (let s = 0; s < 8 * 120; s++) w.step(new Array<number>(n).fill(0));
      const p = w.props.movers[0]!.p;
      // Either he missed the column (the lift never left) or it is at the top with everyone.
      if (p > 0.001) {
        started++;
        expect(p, `hop to ${x.toFixed(3)}`).toBe(1);
      }
    }
    expect(started).toBeGreaterThan(15);
  }, 60_000);
});

describe("La montée: the trou de mémoire", () => {
  it("an idle team holding F0 in it rests against the curb, nobody dies (2-5 players)", () => {
    for (const n of [2, 3, 4, 5]) {
      const w = before(n, "6. « Rattrape");
      const attempt = w.attempt;
      // F0 jumps over the curb into it; everyone else idle, then everyone idle for 60 s.
      let deaths = drive(w, w.bodies.map((_, i) => (i === 0 ? jumpTo(3.8) : idle())), 3);
      deaths += drive(w, w.bodies.map(() => null), 60);
      expect(deaths, `${n} players`).toBe(0);
      expect(w.attempt).toBe(attempt);
      const f0 = w.bodies[0]!;
      expect(f0.grounded).toBe(false);
      expect(f0.y + f0.height).toBeLessThan(10);
      // The anchor slid up to the curb (its face at x 6) and stopped there, on the room's floor.
      expect(w.bodies[1]!.cx).toBeGreaterThan(6.35);
      expect(w.bodies[1]!.cx).toBeLessThan(6.6);
      expect(w.bodies[1]!.y + w.bodies[1]!.height).toBeCloseTo(6, 3);
      // ... and he took the key on the way down (it is in the pit, 1 under the room's floor).
      expect(w.props.keyCarrier).toBe(0);
    }
  });

  it("at 5 players four friends hanging in it from Ruben stay above the kill line", () => {
    const n = 5;
    const w = before(n, "6. « Rattrape");
    const attempt = w.attempt;
    const deaths = drive(w, w.bodies.map((_, i) => (i < n - 1 ? jumpTo(3.8) : idle())), 3) + drive(w, w.bodies.map(() => null), 60);
    expect(deaths).toBe(0);
    expect(w.attempt).toBe(attempt);
    const deepest = Math.max(...w.bodies.map((b) => b.y + b.height));
    expect(deepest).toBeGreaterThan(20);
    expect(deepest).toBeLessThan(w.level.killY - 2);
  });
});
