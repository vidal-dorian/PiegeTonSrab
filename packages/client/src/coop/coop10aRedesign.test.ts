/**
 * La montée (coop10a, Soutenance 1/3, redesign of 2026-11-30 and its fix round): the numbers its
 * sheet (docs/coop-levels/coop10a.md) relies on, measured on the bots' run and on placed bodies.
 *
 * - The hall's springs: a throw held by the neighbour at the shaft's mouth stops well under the
 *   last one's free throw (the typist's, F0's), and still clears floor 1.
 * - The timed floors (the hall's temporary floor r, bridges b and c): everyone is off each one
 *   before it opens, with time to spare, at 2-5 players.
 * - The spiked face: a friend is against the spikes about 1.1 s, Ruben about 2.4 s, inside the
 *   3.6 s they are in. The saws: the bots never pass closer than 0.5 to them.
 * - Human pace: the solution played 1.5 times as slow (bots.ts `paced`) still finishes, at 2 and
 *   5 players: no timer, clock window or wall is tuned to the bots' reflexes.
 * - The last bridge's plate needs 2 (one friend alone holds no bridge).
 * - The closed holes: bridge c is flush with the pillar (walking over it needs no jump), and
 *   walking off the block's end lands in the key's pit (3 deep), alive. The key cannot be reached
 *   from floor 1 below (shortcut "a tower on floor 1 jumps for the key"), and a team that crossed
 *   without the key comes back over plate e (recovery "the key forgotten…"): both in
 *   coop10a.solution.ts, run by coopLevels.test.ts.
 */
import { describe, expect, it } from "vitest";
import { BIT_RIGHT, COOP_DT, CoopWorld, parseCoopLevel, type CoopEvent } from "@game/shared/coop";
import { paced, runSolution } from "@game/shared/coop/bots";
import { solution } from "../../../shared/src/coop/levels/coop10a.solution";
import { coop10a } from "../../../shared/src/coop/levels/coop10a";

interface Measures {
  ok: boolean;
  seconds: number;
  /** Best (lowest) feet of a body thrown in the hall while held by the one at the mouth, and of F0's free throw. */
  heldBest: number;
  freeBest: number;
  /** Seconds between the last body standing on each timed floor and its opening. */
  spare: Record<string, number>;
  /** Seconds each body spends against the spiked face's strip. */
  exposure: number[];
  /** Closest any body's hazard box came to each saw (minus its radius). */
  sawGap: Record<string, number>;
}

const ROLES = ["F0", "F1", "F2", "F3"];

function measure(n: number): Measures {
  const lastOn: Record<string, number> = {};
  const spare: Record<string, number> = {};
  const exposure = Array.from({ length: n }, () => 0);
  const sawGap: Record<string, number> = { s: 99, v: 99 };
  let heldBest = 99;
  let freeBest = 99;
  const feet = (w: CoopWorld, i: number) => w.bodies[i]!.y + w.bodies[i]!.height;
  const r = runSolution(coop10a, n, solution, {
    every: 1,
    trace: (w, phase) => {
      const t = w.tick * COOP_DT;
      const held = /^1\. (\S+) onto the springs, held by/.exec(phase);
      if (held) {
        const i = held[1] === "R" ? n - 1 : ROLES.indexOf(held[1]!);
        heldBest = Math.min(heldBest, feet(w, i));
      }
      if (phase.startsWith("1. F0 types")) freeBest = Math.min(freeBest, feet(w, 0));
      for (const g of w.props.gates) {
        const c = g.thing.char;
        const on = w.bodies.some((b) => b.grounded && b.x + b.width > g.thing.x && b.x < g.thing.x + g.thing.w && Math.abs(b.y + b.height - g.thing.y) < 0.05);
        if (on) lastOn[c] = t;
        if (g.open && lastOn[c] !== undefined && spare[c] === undefined && t > lastOn[c]!) spare[c] = t - lastOn[c]!;
      }
      w.bodies.forEach((b, i) => {
        if (b.x + b.width - 0.1 > 11.55 && b.x + 0.1 < 12 && b.y + b.height - 0.1 > 16 && b.y + 0.1 < 19) exposure[i]! += COOP_DT;
      });
      w.props.placeSaws(w.levelTick);
      for (const s of w.props.saws) {
        for (const b of w.bodies) {
          const nx = Math.max(b.x + 0.1, Math.min(s.cx, b.x + b.width - 0.1));
          const ny = Math.max(b.y + 0.1, Math.min(s.cy, b.y + b.height - 0.1));
          const c = s.thing.char;
          sawGap[c] = Math.min(sawGap[c]!, Math.hypot(s.cx - nx, s.cy - ny) - s.r);
        }
      }
    },
  });
  return { ok: r.ok, seconds: r.seconds, heldBest, freeBest, spare, exposure, sawGap };
}

/** A world with n placed bodies (F0.., Ruben last), nothing moving yet. */
function world(n: number): CoopWorld {
  return new CoopWorld(
    parseCoopLevel(coop10a, n),
    Array.from({ length: n }, (_, i) => (i === n - 1 ? { name: "R", isRuben: true } : { name: ROLES[i]!, isRuben: false })),
  );
}

const settle = (w: CoopWorld, n: number, seconds = 0.3) => {
  for (let s = 0; s < Math.round(seconds / COOP_DT); s++) w.step(Array.from({ length: n }, () => 0));
};

describe("La montée (coop10a): the redesign's numbers", () => {
  const runs = new Map<number, Measures>();
  const get = (n: number) => {
    if (!runs.has(n)) runs.set(n, measure(n));
    return runs.get(n)!;
  };

  for (const n of [2, 3, 4, 5]) {
    it(`at ${n} players: held throws short of the free one, timed floors left in time, spikes and saws cleared`, () => {
      const m = get(n);
      expect(m.ok).toBe(true);
      // Floor 1's top is 23 (4 over the hall's floor, 27): a held throw clears it, F0's free one goes higher.
      expect(m.heldBest).toBeLessThan(23 - 0.3);
      expect(m.heldBest).toBeGreaterThan(21.5);
      expect(m.freeBest).toBeLessThan(m.heldBest - 0.5);
      // The hall's temporary floor and both bridges: off them at least 0.5 s before they open.
      for (const c of ["r", "b", "c"]) expect(m.spare[c], c).toBeGreaterThan(0.5);
      // The spiked face: friends about 1.1 s against it, Ruben (the last hauled) about 2.4 s, all inside the 3.6 s window.
      for (let i = 1; i < n - 1; i++) expect(m.exposure[i]).toBeLessThan(1.4);
      expect(m.exposure[n - 1]).toBeGreaterThan(1.8);
      expect(m.exposure[n - 1]).toBeLessThan(3.0);
      for (const c of ["s", "v"]) expect(m.sawGap[c], c).toBeGreaterThan(0.5);
    });
  }

  it("the bots' time at 2 players", () => {
    expect(get(2).seconds).toBeGreaterThan(40);
  });

  for (const n of [2, 5]) {
    it(`at ${n} players, the solution played 1.5 times as slow still finishes`, () => {
      const r = runSolution(coop10a, n, paced(coop10a, n, solution, 1.5));
      expect(r.failure ?? "").toBe("");
      expect(r.ok).toBe(true);
    });
  }

  it("the last bridge's plate needs 2: one friend alone holds no bridge, Ruben does", () => {
    const w = world(3);
    const gate = () => w.props.gates.find((g) => g.thing.char === "c")!;
    w.placeBody(0, 17.5, 16 - 0.9);
    w.placeBody(1, 15.5, 16 - 0.9);
    w.placeBody(2, 14.0, 16 - 0.9);
    settle(w, 3);
    expect(gate().open).toBe(true);
    w.placeBody(0, 15.5, 16 - 0.9);
    w.placeBody(1, 14.5, 16 - 0.9);
    w.placeBody(2, 17.5, 16 - 0.9);
    settle(w, 3);
    expect(gate().open).toBe(false);
  });

  it("bridge c is flush with the pillar: a friend walks from the pillar to floor 4 without jumping", () => {
    const w = world(2);
    // Ruben on plate a holds the bridge; F0 on the pillar (x 22), within the rope's reach.
    w.placeBody(1, 17.5, 16 - 0.9);
    w.placeBody(0, 22.5, 16 - 0.9);
    settle(w, 2);
    let lowest = 0;
    for (let s = 0; s < Math.round(1.6 / COOP_DT); s++) {
      w.step([BIT_RIGHT, 0]);
      lowest = Math.max(lowest, w.bodies[0]!.y + w.bodies[0]!.height);
    }
    expect(w.events.some((e: CoopEvent) => e.kind === "death")).toBe(false);
    expect(lowest).toBeLessThan(16.05);
    expect(w.bodies[0]!.cx).toBeGreaterThan(24.5);
  });

  it("walking off the block's end lands in the key's pit, alive (it catches, the well is beyond the pillar)", () => {
    const w = world(2);
    w.placeBody(1, 17.5, 16 - 0.9);
    w.placeBody(0, 19.4, 16 - 0.9);
    settle(w, 2);
    let died = false;
    for (let s = 0; s < Math.round(2 / COOP_DT); s++) {
      w.step([BIT_RIGHT, 0]);
      died ||= w.events.some((e: CoopEvent) => e.kind === "death");
    }
    expect(died).toBe(false);
    expect(w.bodies[0]!.y + w.bodies[0]!.height).toBeCloseTo(19, 1);
    expect(w.bodies[0]!.cx).toBeGreaterThan(20);
    expect(w.bodies[0]!.cx).toBeLessThan(22);
  });
});
