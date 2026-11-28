/**
 * Le Prompt (coop08): the numbers its sheet relies on (docs/coop-levels/coop08.md).
 * - No tower reaches the ledge without the platform: the tallest stacks, leaning as far as a body
 *   can stand on a head, in the dip or at the corridor's end, top out short of it.
 * - The double terminal: Ruben's and his friend's presses may be up to a second apart, either first.
 * - The heavy plate (W-2) powers the terminals: from 4 players a friend jumping for the high
 *   terminal (off Ruben's head) leaves it without power.
 * - The platform sent back up under a rider drops him into the dip; it never lifts him into a corner.
 */
import { describe, expect, it } from "vitest";
import { BIT_DOWN, BIT_DOWN_PRESS, BIT_JUMP, BIT_JUMP_PRESS, BIT_RIGHT, COOP_DT, CoopWorld, parseCoopLevel } from "@game/shared/coop";
import { roleIndex, runSolution, type Phase } from "@game/shared/coop/bots";
import { coop08 } from "../../../shared/src/coop/levels/coop08";
import { solution } from "../../../shared/src/coop/levels/coop08.solution";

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

  it("the heavy plate (W-2) powers the terminals: from 4 players the friend on Ruben's head is part of the weight", () => {
    for (const n of [2, 3, 4, 5]) {
      // Ruben alone on the plate, his neighbour beside it: he jumps for the high terminal instead of climbing.
      const w = before(n, `3. F${n - 2} climbs onto Ruben's head`);
      const nb = roleIndex(`F${n - 2}` as "F0", n);
      const ruben = roleIndex("R", n);
      let unpowered = false;
      let pressed = false;
      for (let s = 0; s < sec(1.5); s++) {
        const bits = new Array<number>(n).fill(0);
        if (s === 0) bits[nb] = BIT_JUMP | BIT_JUMP_PRESS | BIT_RIGHT;
        else if (s < 30) bits[nb] = BIT_JUMP | BIT_RIGHT;
        const b = w.bodies[nb]!;
        // ↓ the first step the jumper touches the high terminal's cell (x 36-37, row 5), Ruben with him.
        if (b.y < 6 && b.x + b.width > 36 && s > 1 && !pressed) {
          pressed = true;
          bits[nb] = bits[nb]! | BIT_DOWN | BIT_DOWN_PRESS;
          bits[ruben] = BIT_DOWN | BIT_DOWN_PRESS;
        }
        w.step(bits);
        if (w.events.some((e) => e.kind === "terminal" && e.unpowered)) unpowered = true;
      }
      const open = w.props.gates.find((g) => g.thing.char === "c")!.open;
      // W-2 is 1, 2, 3, 4: Ruben alone (2) powers it at 2-3 players, not at 4-5.
      expect(open, `n=${n}`).toBe(n <= 3);
      expect(unpowered, `n=${n}`).toBe(n >= 4);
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
