/**
 * La montée (coop10a, Soutenance 1/3, redesign of 2026-11-30): the numbers its sheet
 * (docs/coop-levels/coop10a.md) relies on, measured on the bots' run and on placed bodies.
 *
 * - The springs: a throw held by the neighbour at the shaft's mouth stops well under a free one
 *   (the rope's reach is the beat's lesson), and still clears the floor it aims at.
 * - The timer bridges: everyone is off each bridge before it opens, with time to spare, at 2-5
 *   players; the last bridge's plate needs 2 (one friend alone does not hold it).
 * - The spiked face: a friend is against the spikes about 1.1 s, Ruben about 2.4 s, inside the
 *   3.6 s they are in.
 * - The saws: the bots never pass closer than 0.8 to any of them (their phases are the plan).
 * - The well's saw kills a friend left hanging at the key (the level's deadly pose).
 */
import { describe, expect, it } from "vitest";
import { COOP_DT, CoopWorld, parseCoopLevel, type CoopEvent } from "@game/shared/coop";
import { runSolution } from "@game/shared/coop/bots";
import { solution } from "../../../shared/src/coop/levels/coop10a.solution";
import { coop10a } from "../../../shared/src/coop/levels/coop10a";

interface Measures {
  ok: boolean;
  seconds: number;
  /** Best (lowest) feet of F0 thrown in the hall (held), and of the last one (free). */
  heldBest: number;
  freeBest: number;
  /** Seconds between the last body standing on each bridge and the bridge opening. */
  spare: Record<string, number>;
  /** Seconds each body spends against the spiked face's strip. */
  exposure: number[];
  /** Closest any body's hazard box came to each saw (minus its radius). */
  sawGap: Record<string, number>;
}

function measure(n: number): Measures {
  const lastOn: Record<string, number> = {};
  const spare: Record<string, number> = {};
  const exposure = Array.from({ length: n }, () => 0);
  const sawGap: Record<string, number> = { s: 99, w: 99, v: 99 };
  let heldBest = 99;
  let freeBest = 99;
  const r = runSolution(coop10a, n, solution, {
    every: 1,
    trace: (w, phase) => {
      const t = w.tick * COOP_DT;
      if (phase.startsWith("1. F0 onto the springs")) heldBest = Math.min(heldBest, w.bodies[0]!.y + w.bodies[0]!.height);
      if (phase.startsWith("1. R onto the springs")) freeBest = Math.min(freeBest, w.bodies[n - 1]!.y + w.bodies[n - 1]!.height);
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

describe("La montée (coop10a): the redesign's numbers", () => {
  const runs = new Map<number, Measures>();
  const get = (n: number) => {
    if (!runs.has(n)) runs.set(n, measure(n));
    return runs.get(n)!;
  };

  for (const n of [2, 3, 4, 5]) {
    it(`at ${n} players: held throw short of the free one, bridges off in time, spikes and saws cleared`, () => {
      const m = get(n);
      expect(m.ok).toBe(true);
      // Floor 1's top is 23 (4 over the hall's floor, 27): the held throw clears it, the free one goes ~2 higher.
      expect(m.heldBest).toBeLessThan(23 - 0.3);
      expect(m.heldBest).toBeGreaterThan(22);
      expect(m.freeBest).toBeLessThan(m.heldBest - 1);
      // Both timer bridges: off them at least 0.5 s before they open.
      expect(m.spare.b).toBeGreaterThan(0.5);
      expect(m.spare.c).toBeGreaterThan(0.5);
      // The spiked face: friends about 1.1 s against it, Ruben (the last hauled) about 2.4 s, all inside the 3.6 s window.
      for (let i = 1; i < n - 1; i++) expect(m.exposure[i]).toBeLessThan(1.4);
      expect(m.exposure[n - 1]).toBeGreaterThan(2.0);
      expect(m.exposure[n - 1]).toBeLessThan(3.0);
      for (const c of ["s", "w", "v"]) expect(m.sawGap[c], c).toBeGreaterThan(0.5);
    });
  }

  it("the bots' time at 2 players", () => {
    expect(get(2).seconds).toBeGreaterThan(50);
  });

  it("the last bridge's plate needs 2: one friend alone holds no bridge, Ruben does", () => {
    const w = new CoopWorld(parseCoopLevel(coop10a, 3), [
      { name: "F0", isRuben: false },
      { name: "F1", isRuben: false },
      { name: "R", isRuben: true },
    ]);
    const gate = () => w.props.gates.find((g) => g.thing.char === "c")!;
    w.placeBody(0, 14.5, 16 - 0.9);
    w.placeBody(1, 17.5, 16 - 0.9);
    w.placeBody(2, 19.5, 16 - 0.9);
    for (let s = 0; s < 30; s++) w.step([0, 0, 0]);
    expect(gate().open).toBe(true);
    w.placeBody(0, 18.5, 16 - 0.9);
    w.placeBody(2, 14.5, 16 - 0.9);
    for (let s = 0; s < 30; s++) w.step([0, 0, 0]);
    expect(gate().open).toBe(false);
  });

  it("a friend left hanging at the key is cut by the well's saw within one of its periods", () => {
    const w = new CoopWorld(parseCoopLevel(coop10a, 2), [
      { name: "F0", isRuben: false },
      { name: "R", isRuben: true },
    ]);
    // Ruben one step back from the rim (the anchor's spot), F0 hanging against the well's left wall at the key.
    w.placeBody(1, 20.5, 16 - 0.9);
    w.placeBody(0, 23.05, 18.0);
    let died = false;
    let deathY = 0;
    for (let s = 0; s < Math.round(7.5 / COOP_DT) && !died; s++) {
      w.step([0, 0]);
      died = w.events.some((e: CoopEvent) => e.kind === "death");
      if (died) deathY = w.bodies[0]!.cy;
    }
    expect(died).toBe(true);
    // Cut where he hangs (the saw sweeps the key's row), not after a fall to the bottom.
    expect(deathY).toBeGreaterThan(17);
    expect(deathY).toBeLessThan(20.5);
  });
});
