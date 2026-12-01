/**
 * Les Partiels (coop09), the redesign: the numbers and behaviours docs/coop-levels/coop09.md relies on.
 *
 * - The wall: delay 4 s, 0.95 / 0.84 / 0.72 / 0.66 cells/s; the bots keep a wide margin, a team playing
 *   the solution 1.25 and 2 times as slow (bots.ts `paced`) still finishes, 2.5 times as slow is caught.
 * - Ponctualité: the minuterie needs the whole team and holds the bridge 3.5 s after the first one leaves.
 * - Le correcteur: the clock saws are down a third of their period, in counter-phase.
 * - Le QCM: A needs 2 (Ruben, or a friend tower); the gate opens on A & !B & C & !D; A's spikes are out
 *   while B is off.
 * - Le labo: a friend's « Fermer la session » does nothing, Ruben's opens the bridge for 6 s.
 * - The shortcuts only the small team can set up fail at 2 players.
 * - The review's holes stay closed: plate r is load-bearing (without it the last one off plate m dies
 *   on the door spikes), and the PC cannot be pushed back into épreuve 1's ditch (a crate stop).
 * - Human pace: the solution at paced(1.5) still beats every timer, clock and the wall (2 and 5 players).
 */
import { describe, expect, it } from "vitest";
import { BIT_DOWN, BIT_DOWN_PRESS, CoopWorld, parseCoopLevel } from "@game/shared/coop";
import { cond, hold, jumpTo, paced, runSolution, seq, walk, when, type Phase } from "@game/shared/coop/bots";
import { coop09 } from "../../../shared/src/coop/levels/coop09";
import { parts, smallTeamShortcuts, solution } from "../../../shared/src/coop/levels/coop09.solution";

const DT = 1 / 120;
const H = 0.9;
const sec = (s: number) => Math.round(s / DT);

function world(n: number): CoopWorld {
  return new CoopWorld(parseCoopLevel(coop09, n), Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isRuben: i === n - 1 })));
}

/** Stand body i at centre x with its feet at `feet`. */
function stand(w: CoopWorld, i: number, x: number, feet: number): void {
  w.placeBody(i, x - 0.4, feet - H);
}

function steps(w: CoopWorld, k: number, input: (s: number) => number[] = () => []): void {
  for (let s = 0; s < k; s++) w.step(input(s));
}

/** The smallest time the wall would still need to reach a body, after `from` s (as the sheet measures it). */
function margin(n: number, s = solution, from = 6): { ok: boolean; seconds: number; margin: number } {
  let worst = Infinity;
  const r = runSolution(coop09, n, s, {
    every: 1,
    trace: (w) => {
      const t = w.levelTick * DT;
      if (t < from) return;
      const d = w.level.deadline!;
      const front = w.props.deadlineX(w.levelTick)!;
      w.bodies.forEach((b, i) => {
        if (!w.inside[i]) worst = Math.min(worst, (b.x - front) / d.speed + Math.max(0, d.delay - t));
      });
    },
  });
  return { ok: r.ok, seconds: r.seconds, margin: worst };
}

describe("Les Partiels (redesign): the deadline", () => {
  it("waits 4 s, then walks slower for bigger teams", () => {
    const speeds = [2, 3, 4, 5].map((n) => parseCoopLevel(coop09, n).deadline!);
    expect(speeds.map((d) => d.delay)).toEqual([4, 4, 4, 4]);
    expect(speeds.map((d) => d.speed)).toEqual([0.95, 0.84, 0.72, 0.66]);
  });

  it("leaves the bots more than 25 s, and lets a team 1.25 and 2 times as slow through", () => {
    for (const n of [2, 3, 4, 5]) {
      const bots = margin(n);
      expect(bots.ok, `${n} players`).toBe(true);
      expect(bots.margin, `${n} players`).toBeGreaterThan(25);
      const slow = margin(n, paced(coop09, n, solution, 1.25));
      expect(slow.ok, `x1.25 at ${n} players`).toBe(true);
      expect(slow.margin, `x1.25 at ${n} players`).toBeGreaterThan(15);
      const twice = margin(n, paced(coop09, n, solution, 2));
      expect(twice.ok, `x2 at ${n} players`).toBe(true);
      expect(twice.margin, `x2 at ${n} players`).toBeGreaterThan(3);
    }
  }, 120_000);

  it("catches a team 2.5 times as slow as the bots", () => {
    for (const n of [2, 5]) {
      const r = runSolution(coop09, n, paced(coop09, n, solution, 2.5));
      expect(r.ok, `x2.5 at ${n} players`).toBe(false);
      expect(r.failure).toContain("deadline");
    }
  }, 60_000);

  it("catches a team that does nothing, Ruben (at the back) first", () => {
    const w = world(3);
    let victim = -1;
    for (let s = 0; s < sec(10) && victim < 0; s++) {
      w.step([0, 0, 0]);
      const e = w.events.find((x) => x.kind === "death");
      if (e && e.kind === "death") {
        victim = e.victim;
        expect(e.cause).toBe("deadline");
      }
    }
    expect(victim).toBe(2);
  });
});

describe("Les Partiels (redesign): the beats", () => {
  it("ponctualité: the minuterie needs the whole team, and holds the bridge 3.5 s after the first one leaves", () => {
    const w = world(3);
    const bridge = () => w.props.gates.find((g) => g.thing.char === "b")!;
    stand(w, 0, 11.5, 25);
    stand(w, 1, 10.5, 25);
    stand(w, 2, 4, 25);
    steps(w, 10);
    expect(bridge().open).toBe(true); // inverted gate: open = no floor
    stand(w, 2, 9.4, 25);
    steps(w, 10);
    expect(bridge().open).toBe(false);
    stand(w, 0, 21, 25);
    steps(w, sec(3.3));
    expect(bridge().open).toBe(false);
    steps(w, sec(0.4));
    expect(bridge().open).toBe(true);
  });

  it("le correcteur: each saw is down (deadly for a standing body) a third of its period, in counter-phase", () => {
    const w = world(2);
    const g = w.props.saws.find((s) => s.thing.char === "g")!;
    const h = w.props.saws.find((s) => s.thing.char === "h")!;
    let gDown = 0;
    let bothDown = 0;
    const n = sec(6);
    for (let t = 0; t < n; t++) {
      w.props.placeSaws(t);
      const gd = g.cy + g.r > 24.2;
      const hd = h.cy + h.r > 24.2;
      if (gd) gDown++;
      if (gd && hd) bothDown++;
    }
    expect(gDown / n).toBeGreaterThan(0.3);
    expect(gDown / n).toBeLessThan(0.37);
    expect(bothDown).toBe(0);
  });

  it("le QCM: A needs 2 (a friend alone does not flip it, Ruben does); the gate opens on A & !B & C & !D", () => {
    const w = world(3);
    const gate = () => w.props.gates.find((g) => g.thing.char === "x")!.open;
    const on = (l: string) => w.props.signals.get(l) === true;
    // B on first (A's spikes go in), then a friend alone on A: no flip.
    stand(w, 0, 45.5, 19);
    stand(w, 1, 43, 21);
    stand(w, 2, 44, 21);
    steps(w, 20);
    expect(on("qb")).toBe(true);
    stand(w, 1, 47.5, 19);
    steps(w, 20);
    expect(on("qa")).toBe(false);
    stand(w, 1, 43, 21);
    stand(w, 2, 47.5, 19);
    steps(w, 20);
    expect(on("qa")).toBe(true);
    // D then C (each guard in now), D again off, then B off with nobody on A.
    stand(w, 2, 44, 21);
    stand(w, 1, 49.5, 19);
    steps(w, 20);
    stand(w, 1, 51.5, 19);
    steps(w, 20);
    stand(w, 1, 49.5, 19);
    steps(w, 20);
    expect([on("qa"), on("qb"), on("qc"), on("qd")]).toEqual([true, true, true, false]);
    expect(gate()).toBe(false);
    stand(w, 0, 43.5, 21);
    steps(w, 20);
    stand(w, 0, 45.5, 19);
    steps(w, 30);
    expect(gate()).toBe(true);
  });

  it("le QCM: whoever is on A when B goes off dies (A's spikes come out)", () => {
    const w = world(3);
    stand(w, 0, 45.5, 19);
    stand(w, 1, 43, 21);
    stand(w, 2, 44, 21);
    steps(w, 20);
    stand(w, 2, 47.5, 19);
    steps(w, 20);
    stand(w, 0, 43.5, 21);
    steps(w, 20);
    let died = false;
    stand(w, 0, 45.5, 19);
    for (let s = 0; s < 30 && !died; s++) {
      w.step([0, 0, 0]);
      died = w.events.some((e) => e.kind === "death");
    }
    expect(died).toBe(true);
  });

  it("le labo: a friend's « Fermer la session » does nothing; Ruben's opens the bridge for 6 s", () => {
    const w = world(2);
    const bridge = () => w.props.gates.find((g) => g.thing.char === "n")!;
    stand(w, 0, 56.5, 24);
    stand(w, 1, 59.5, 21);
    steps(w, 5);
    steps(w, 1, () => [BIT_DOWN | BIT_DOWN_PRESS, 0]);
    steps(w, 10);
    expect(bridge().open).toBe(true);
    stand(w, 0, 59.5, 21);
    stand(w, 1, 56.5, 24);
    steps(w, 5);
    steps(w, 1, () => [0, BIT_DOWN | BIT_DOWN_PRESS]);
    steps(w, 10);
    expect(bridge().open).toBe(false);
    steps(w, sec(5.6));
    expect(bridge().open).toBe(false);
    steps(w, sec(0.5));
    expect(bridge().open).toBe(true);
  });
});

describe("Les Partiels (redesign): the review's holes stay closed", () => {
  it("plate r is load-bearing: on a copy without it, the solution dies on the door spikes (x 37)", () => {
    const { r: _r, ...legend } = coop09.legend as Record<string, unknown>;
    void _r;
    const noR = { ...coop09, rows: coop09.rows.map((row) => row.replace(/rr/g, "##")), legend } as typeof coop09;
    for (const n of [2, 3, 4, 5]) {
      const r = runSolution(noR, n, solution);
      expect(r.ok, `${n} players`).toBe(false);
      expect(r.failure ?? "", `${n} players`).toMatch(/died \(hazard\) at \(3[78]\./);
    }
  });

  it("the PC cannot be pushed back into épreuve 1's ditch (2 players walk into it from its right)", () => {
    const s = (m: number): Phase[] => [
      ...parts.ponctualite(m),
      { name: "over the PC, one by one, while the first saw is up", do: { F0: seq(jumpTo(25.9), walk(25.9, { jump: "never", tol: 0.15 })), R: seq(when((w) => w.bodies[0]!.cx > 25.4, jumpTo(25.0)), walk(25.0, { jump: "never", tol: 0.15 })) }, until: cond.all(cond.near("F0", 25.9, 0.2), cond.near("R", 25.0, 0.2)), timeout: 8 },
      { name: "both walk back left into the PC", do: { F0: hold(-1), R: hold(-1) }, until: (w) => w.tick > 0 && false, timeout: 3 },
    ];
    const r = runSolution(coop09, 2, s);
    expect(r.failure ?? "").toMatch(/^both walk back left into the PC: timed out/);
    const pc = r.world.props.crates.find((c) => c.thing.char === "c")!;
    expect(pc.x).toBeGreaterThanOrEqual(24 - 1e-3);
    expect(pc.y).toBeCloseTo(23, 3);
  });

  it("human pace: the solution at paced(1.5) finishes under the wall at 2 and 5 players", () => {
    for (const n of [2, 5]) {
      const m = margin(n, paced(coop09, n, solution, 1.5));
      expect(m.ok, `x1.5 at ${n} players`).toBe(true);
      expect(m.margin, `x1.5 at ${n} players`).toBeGreaterThan(5);
    }
  }, 60_000);
});

describe("Les Partiels (redesign): the shortcuts the small team can set up", () => {
  for (const [name, s] of Object.entries(smallTeamShortcuts)) {
    it(`"${name}" fails in its attempt at 2 players`, () => {
      const r = runSolution(coop09, 2, s);
      expect(r.ok).toBe(false);
      expect(r.failure ?? "").toMatch(/^ATTEMPT/);
    });
  }
});
