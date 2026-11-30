/**
 * Le Prompt (coop08): the numbers its sheet relies on (docs/coop-levels/coop08.md).
 * - No tower reaches the ledge without the platform: the tallest stacks, leaning as far as a body
 *   can stand on a head, in the dip or at the corridor's end, top out short of it.
 * - The double terminal: Ruben's and his friend's presses may be up to a second apart, either first.
 * - The heavy plate needs the whole team (W): with one friend off it nothing answers, so no pair is
 *   ever made with someone past a grille it shuts. A friend beside Ruben on the plate may hop into the
 *   high terminal within the plate's 0.15 s hold (accepted: the stack on Ruben's head is the hint).
 * - Controls: the plate at W-2 (the first version) lets Ruben shut the cage behind his friend for
 *   good; without the twin terminals, a grille Ruben shuts behind the team stays shut.
 * - The platform sent back up under a rider drops him into the dip; it never lifts him into a corner.
 */
import { describe, expect, it } from "vitest";
import { BIT_DOWN, BIT_DOWN_PRESS, BIT_JUMP, BIT_JUMP_PRESS, BIT_RIGHT, COOP_DT, CoopWorld, parseCoopLevel } from "@game/shared/coop";
import { cond, jumpTo, roleIndex, runSolution, seq, walk, type Phase } from "@game/shared/coop/bots";
import { coop08 } from "../../../shared/src/coop/levels/legacy/coop08";
import { recoveries, shortcuts, solution } from "../../../shared/src/coop/levels/legacy/coop08.solution";

const sec = (s: number) => Math.round(s / COOP_DT);
const LEDGE_TOP = 7;

/** The world after the solution's phases up to (not including) the first whose name starts with `upTo`. */
function before(n: number, upTo: string): CoopWorld {
  const phases = solution(n);
  const k = phases.findIndex((p: Phase) => p.name.startsWith(upTo));
  expect(k, upTo).toBeGreaterThan(0);
  const r = runSolution(coop08, n, () => phases.slice(0, k));
  expect(r.world.attempt).toBe(1);
  return r.world;
}

/** n bodies stacked bottom-up (Ruben the base) at centres xs, the base's feet at `feet`; the top jumps and steers right. Its best feet height. */
function towerTop(n: number, xs: number[], feet: number): { best: number; onLedge: boolean } {
  const w = new CoopWorld(
    parseCoopLevel(coop08, n),
    Array.from({ length: n }, (_, i) => ({ name: `p${i}`, isRuben: i === n - 1 })),
  );
  const order = [n - 1, ...Array.from({ length: n - 1 }, (_, k) => n - 2 - k)];
  order.forEach((b, lvl) => w.placeBody(b, xs[lvl]! - 0.4, feet - 0.9 * (lvl + 1)));
  for (let s = 0; s < 60; s++) w.step([]);
  const top = order[order.length - 1]!;
  let best = 99;
  let onLedge = false;
  for (let s = 0; s < sec(2); s++) {
    const bits = new Array<number>(n).fill(0);
    bits[top] = (s < 50 ? BIT_JUMP : 0) | (s === 0 ? BIT_JUMP_PRESS : 0) | (s >= sec(0.1) ? BIT_RIGHT : 0);
    w.step(bits);
    const b = w.bodies[top]!;
    best = Math.min(best, b.y + b.height);
    if (b.grounded && b.y + b.height <= LEDGE_TOP + 0.01 && b.x > 25.9) onLedge = true;
  }
  return { best, onLedge };
}

describe("Le Prompt (coop08)", () => {
  it("no tower reaches the ledge without the platform, leaning as far as a head allows", () => {
    let best = 99;
    for (const n of [4, 5]) {
      for (const [feet, x0] of [
        [12, 20.8],
        [12, 21.1],
        [14, 21.5],
        [14, 23.5],
        [14, 24.5],
      ] as const) {
        for (const off of [0.35, 0.6, 0.78]) {
          const r = towerTop(n, Array.from({ length: n }, (_, k) => Math.min(25.55, x0 + off * k)), feet);
          expect(r.onLedge, `n=${n} feet=${feet} x0=${x0} off=${off}`).toBe(false);
          best = Math.min(best, r.best);
        }
      }
    }
    // The highest top (a 5-tower in the dip) stays 0.3 or more under the ledge's top.
    expect(best).toBeGreaterThanOrEqual(LEDGE_TOP + 0.3);
  });

  it("the double terminal forgives up to a second between the two presses, either first", () => {
    const cases: Array<[number, boolean]> = [
      [-1.2, false],
      [-0.95, true],
      [-0.3, true],
      [-0.05, true],
      [0, true],
      [0.1, true],
      [0.5, true],
      [0.95, true],
      [1.2, false],
    ];
    for (const n of [2, 5]) {
      const base = before(n, "3. « 3, 2, 1, Entrée ! »");
      const nb = roleIndex(n === 2 ? "F0" : "F3", n);
      const ruben = roleIndex("R", n);
      for (const [delay, opens] of cases) {
        const w = new CoopWorld(base.level, base.bodies.map((_, i) => ({ name: `p${i}`, isRuben: i === ruben })));
        w.load(base.save());
        const tR = delay < 0 ? sec(-delay) : 0;
        const tF = delay < 0 ? 0 : sec(delay);
        for (let s = 0; s <= Math.max(tR, tF) + 2; s++) {
          const bits = new Array<number>(n).fill(0);
          if (s === tR) bits[ruben] = BIT_DOWN | BIT_DOWN_PRESS;
          if (s === tF) bits[nb] = bits[nb]! | BIT_DOWN | BIT_DOWN_PRESS;
          w.step(bits);
        }
        const open = (c: string) => w.props.gates.find((g) => g.thing.char === c)!.open;
        expect([open("c"), open("e")], `n=${n}, friend ${delay} s after Ruben`).toEqual([opens, opens]);
      }
    }
  });

  it("the heavy plate needs the whole team: with one friend off it, nothing answers", () => {
    for (const n of [2, 3, 4, 5]) {
      // The pose of the right pair, then F0 (at 2 players the friend on Ruben's head) walks off the plate (x 32-37) to x 31.
      const phases = solution(n);
      const k = phases.findIndex((p: Phase) => p.name.startsWith("3. « 3, 2, 1, Entrée ! »"));
      const r = runSolution(coop08, n, () => [
        ...phases.slice(0, k),
        { name: "F0 off the plate", do: { F0: walk(31.0, { jump: "never", tol: 0.1 }) }, until: cond.all(cond.near("F0", 31.0, 0.15), (w) => w.bodies[roleIndex("F0", n)]!.grounded), timeout: 6 },
      ]);
      const w = r.world;
      const ruben = roleIndex("R", n);
      const nb = roleIndex(`F${n - 2}` as "F0", n);
      let unpowered = false;
      // Past the plate's 0.15 s hold, both type what they touch (the rope may have pulled the
      // neighbour off Ruben's head towards F0: one more reason nobody types from off the plate).
      for (let s = 0; s < sec(0.8); s++) {
        const bits = new Array<number>(n).fill(0);
        if (s === sec(0.3)) bits[ruben] = bits[nb] = BIT_DOWN | BIT_DOWN_PRESS;
        w.step(bits);
        if (w.events.some((e) => e.kind === "terminal" && e.unpowered)) unpowered = true;
      }
      const open = (c: string) => w.props.gates.find((g) => g.thing.char === c)!.open;
      expect(unpowered, `n=${n}`).toBe(true);
      expect([open("c"), open("e")], `n=${n}`).toEqual([false, false]);
    }
  });

  it("accepted: a friend beside Ruben on the plate may hop into the high terminal within the plate's 0.15 s hold", () => {
    for (const n of [2, 3, 4, 5]) {
      // Everyone on the plate, Ruben under the terminals (x 36.5), his neighbour on the plate's right half (x 37.45), not on his head.
      const phases = solution(n);
      const k = phases.findIndex((p: Phase) => p.name.includes("climbs onto Ruben's head"));
      const nbRole = `F${n - 2}` as "F0";
      const r = runSolution(coop08, n, () => [
        ...phases.slice(0, k),
        {
          name: "the neighbour beside Ruben",
          do: { [nbRole]: seq(jumpTo(37.45), walk(37.45, { jump: "never", tol: 0.1 })) },
          until: cond.all(cond.near(nbRole, 37.45, 0.15), (w) => w.bodies[roleIndex(nbRole, n)]!.grounded, (w) => w.props.plates[0]!.active),
          timeout: 6,
        },
      ]);
      const base = r.world;
      const nb = roleIndex(nbRole, n);
      const ruben = roleIndex("R", n);
      for (const [press, opens] of [
        [2, true],
        [8, true],
        [16, true],
        [18, false],
        [30, false],
      ] as const) {
        const w = new CoopWorld(base.level, base.bodies.map((_, i) => ({ name: `p${i}`, isRuben: i === ruben })));
        w.load(base.save());
        // He jumps straight up and types the high terminal `press` steps after take-off, Ruben the low one on the same step.
        for (let s = 0; s < sec(1); s++) {
          const bits = new Array<number>(n).fill(0);
          if (s === 0) bits[nb] = BIT_JUMP | BIT_JUMP_PRESS;
          else if (s < 50) bits[nb] = BIT_JUMP;
          if (s === press) {
            bits[nb] = bits[nb]! | BIT_DOWN | BIT_DOWN_PRESS;
            bits[ruben] = BIT_DOWN | BIT_DOWN_PRESS;
          }
          w.step(bits);
        }
        const open = (c: string) => w.props.gates.find((g) => g.thing.char === c)!.open;
        expect([open("c"), open("e")], `n=${n}, press ${press} steps after take-off`).toEqual([opens, opens]);
      }
    }
  });

  it("control: with the plate at W-2 (the first version), Ruben alone shuts the cage behind his friend for good", () => {
    const old = { ...coop08, legend: { ...coop08.legend, q: { kind: "plate" as const, need: "W-2" as const, link: "courant" } } };
    for (const n of [2, 3]) {
      const r = runSolution(old, n, shortcuts["Ruben shuts the cage behind his friend"]!);
      // The attempt succeeds (the cage shuts) and the team never gets through the door.
      expect(r.failure ?? "", `n=${n}`).toMatch(/^3\. everyone through the door/);
      expect(r.world.props.gates.find((g) => g.thing.char === "c")!.open, `n=${n}`).toBe(false);
      // With the whole team needed, the same attempt shuts nothing.
      const now = runSolution(coop08, n, shortcuts["Ruben shuts the cage behind his friend"]!);
      expect(now.failure ?? "", `n=${n}`).toMatch(/^ATTEMPT/);
    }
  });

  it("control: without the twin terminals, a grille Ruben shuts behind the team stays shut", () => {
    const { "4": _t1, "5": _t2, ...legend } = coop08.legend!;
    const old = { ...coop08, rows: coop08.rows.map((row) => row.replace(/[45]/g, ".")), legend };
    for (const name of ["Ruben shuts g behind the team", "Ruben shuts h behind the team"]) {
      for (const n of [2, 5]) {
        const r = runSolution(old, n, recoveries[name]!);
        expect(r.failure ?? "", `${name}, n=${n}`).toMatch(/^F0 types terminal [12]'s twin/);
        expect(r.deaths).toBe(0);
      }
    }
  });

  it("the platform sent back up under Ruben drops him into the dip without lifting him into a corner", () => {
    for (const n of [2, 5]) {
      const w = before(n, "2. R to the platform's middle");
      const ruben = w.bodies[roleIndex("R", n)]!;
      const nb = roleIndex(`F${n - 2}` as "F0", n);
      const startFeet = ruben.y + ruben.height;
      let highest = startFeet;
      let longest = 0;
      for (let s = 0; s < sec(4); s++) {
        const bits = new Array<number>(n).fill(0);
        if (s === 0) bits[nb] = BIT_DOWN | BIT_DOWN_PRESS; // « Monte la plateforme », as written
        w.step(bits);
        highest = Math.min(highest, ruben.y + ruben.height);
        for (const l of w.rope) longest = Math.max(longest, l.length);
      }
      expect(w.props.movers[0]!.p).toBe(0);
      expect(startFeet - highest).toBeLessThan(0.7);
      // On a floor again: the dip (14), or the corridor (12) when the platform carried him back under the ceiling.
      expect(ruben.grounded).toBe(true);
      expect(ruben.y + ruben.height).toBeGreaterThan(11.99);
      expect(longest).toBeLessThanOrEqual(5.4);
    }
  });
});
