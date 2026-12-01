/**
 * La BU (coop07, the redesign): the numbers and behaviours its sheet (docs/coop-levels/coop07.md)
 * relies on.
 *
 * - L'accueil: every arrival on a light switch flips it; the stacks' shelves exist only in the
 *   dark; the hall's wall is 7 high, and even a five-high tower placed by hand at the chimney (a
 *   fifth can't be climbed on from the floor) stays under the corridor.
 * - Le portillon: after one click per body the counted bridge is missing at every team size (its
 *   light depends on the team's parity), and one more click brings it; a 4- or 5-high tower in its
 *   pit stays under the far floor.
 * - La borne lourde: a friend alone does not click it, Ruben does, two friends at once do.
 * - Les rayonnages: the reading room's mouth (A shelf o + grille m on "!rayons|porte") is open only
 *   in B with the light on, or in B with someone on the mat.
 * - Les néons: the grille is open only with the first counter on and the second off.
 * - Les archives: the door opens only with both badges held and the light on; badge a (from 3
 *   players) is out of one rope link's reach from badge b.
 * - La réserve: a run and jump from the first floor across the missing middle floor ends in the pit.
 * - L'issue de secours: the strip is out unless its light switch is on; a second arrival on the
 *   switch puts it out on whoever stands on it.
 * - Le portique: the strips come out together; a run through them while out, or a hop over one,
 *   kills.
 */
import { describe, expect, it } from "vitest";
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT, COOP_DT, CoopWorld, parseCoopLevel, type CoopPlayer } from "@game/shared/coop";
import { coop07 } from "../../../shared/src/coop/levels/coop07";

const H = 0.9;

function team(n: number): CoopPlayer[] {
  return Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isRuben: i === n - 1 }));
}

function world(n: number): CoopWorld {
  return new CoopWorld(parseCoopLevel(coop07, n), team(n));
}

/** Stand body i with its centre at x and its feet at `feet`. */
function stand(w: CoopWorld, i: number, x: number, feet: number): void {
  w.placeBody(i, x - 0.4, feet - H);
}

function run(w: CoopWorld, steps: number, inputs: (s: number) => number[] = () => []): boolean {
  let died = false;
  for (let s = 0; s < steps; s++) {
    w.step(inputs(s));
    if (w.events.some((e) => e.kind === "death")) died = true;
  }
  return died;
}

const sec = (s: number) => Math.round(s / COOP_DT);
type Props = { active: string; shelves: Array<{ group: string; solid: boolean; thing: { char: string } }>; plates: Array<{ thing: { char: string }; active: boolean }> };

/** Force the switch group (with the shelves) and a light switch's state. */
function setGroup(w: CoopWorld, g: "A" | "B"): void {
  const p = w.props as unknown as Props;
  p.active = g;
  for (const s of p.shelves) s.solid = s.group === g;
}
function setLight(w: CoopWorld, char: string, on: boolean): void {
  for (const pl of (w.props as unknown as Props).plates) if (pl.thing.char === char) pl.active = on;
}
const gateOpen = (w: CoopWorld, char: string) => w.props.gates.find((g) => g.thing.char === char)!.open;
const lit = (w: CoopWorld, char: string) => w.props.plates.find((p) => p.thing.char === char)!.active;

describe("coop07 La BU: l'accueil", () => {
  it("each arrival on the light switch flips it, and the stacks' shelves are there only in the dark", () => {
    const w = world(2);
    stand(w, 0, 3, 24);
    stand(w, 1, 4.5, 24);
    run(w, 10);
    expect(lit(w, "i")).toBe(false);
    expect(["d", "e", "l"].map((c) => gateOpen(w, c))).toEqual([true, true, true]);
    stand(w, 0, 8, 24);
    run(w, sec(0.5));
    expect(lit(w, "i")).toBe(true);
    expect(["d", "e", "l"].map((c) => gateOpen(w, c))).toEqual([false, false, false]);
    // A second body arriving (the first gone) flips it back.
    stand(w, 0, 3, 24);
    run(w, sec(0.5));
    stand(w, 1, 8, 24);
    run(w, sec(0.5));
    expect(lit(w, "i")).toBe(false);
  });

  it("a five-high tower at the chimney stays under the corridor (a 7-high wall)", () => {
    for (const bx of [14.5, 15.5, 16.5]) {
      for (const rise of [0, 8, 16, 26]) {
        const w = world(5);
        // Ruben at the base, then the friends.
        [4, 3, 2, 1, 0].forEach((i, h) => w.placeBody(i, bx - 0.4 + 0.7 * h, 24 - H * (h + 1) - 0.001 * h));
        run(w, 60);
        let best = 99;
        run(w, 160, (s) => {
          const t = w.bodies[0]!;
          if (t.cx > 17.05) best = Math.min(best, t.y + H);
          const b = s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : s < 50 ? BIT_JUMP : 0;
          return [b | (s >= rise ? BIT_RIGHT : 0), 0, 0, 0, 0];
        });
        // Its top never gets its feet up to the corridor's floor (top 17) past the wall.
        expect(best, `base ${bx}, steer after ${rise}`).toBeGreaterThan(17.05);
      }
    }
  });
});

describe("coop07 La BU: les rayonnages", () => {
  it("the reading room's mouth: open in B with the light on, or in B with someone on the mat", () => {
    const cases: Array<["A" | "B", boolean, boolean, boolean]> = [
      ["A", false, false, false],
      ["A", true, false, false],
      ["B", true, false, false],
      ["B", false, false, true],
      ["B", true, true, true],
    ];
    for (const [g, dark, mat, open] of cases) {
      const w = world(2);
      stand(w, 0, 10, 24);
      stand(w, 1, 11, 24);
      setGroup(w, g);
      setLight(w, "j", dark);
      if (mat) stand(w, 1, 90.45, 11);
      run(w, 3);
      const shelfO = (w.props as unknown as Props).shelves.find((s) => s.thing.char === "o")!;
      expect(gateOpen(w, "m") && !shelfO.solid, `${g} dark=${dark} mat=${mat}`).toBe(open);
    }
  });
});

describe("coop07 La BU: les archives", () => {
  it("the door opens with both badges and the light on, not otherwise", () => {
    const w = world(3);
    stand(w, 0, 72.5, 11);
    stand(w, 1, 66, 11);
    stand(w, 2, 79.3, 9);
    run(w, 5);
    expect(gateOpen(w, "g")).toBe(true);
    setLight(w, "N", true);
    run(w, 3);
    expect(gateOpen(w, "g")).toBe(false);
    setLight(w, "N", false);
    stand(w, 0, 68, 11);
    run(w, sec(0.3));
    expect(gateOpen(w, "g")).toBe(false);
  });

  it("from 3 players badge a is more than a rope link from badge b, along the straightest path", () => {
    // Ruben's centre on b, out through the pocket's mouth round its floor's corner (78, 9), to a's holder.
    const path = Math.hypot(79.3 - 78, 8.55 - 9) + Math.hypot(78 - 72.5, 9 - 10.55);
    expect(path).toBeGreaterThan(5.4 + 1.5);
  });
});

describe("coop07 La BU: la réserve and le portique", () => {
  it("a run and jump from the first floor across the missing middle floor ends in the pit", () => {
    for (const jx of [45.6, 45.4]) {
      const w = world(2);
      setGroup(w, "A");
      stand(w, 0, 48, 11);
      stand(w, 1, 49.2, 11);
      let jumped = -1;
      const died = run(w, sec(3), (s) => {
        const b = w.bodies[0]!;
        if (jumped < 0 && b.cx <= jx) jumped = s;
        let bits = BIT_LEFT;
        if (jumped === s) bits |= BIT_JUMP | BIT_JUMP_PRESS;
        else if (jumped >= 0 && s - jumped < 50) bits |= BIT_JUMP;
        return [bits, BIT_LEFT];
      });
      expect(died).toBe(true);
    }
  });

  it("the three strips come out together, half of every 3 s", () => {
    const w = world(2);
    const p = w.props;
    const clock = p.spikes.filter((s) => s.def.period !== undefined);
    const out = (t: number) => clock.map((s) => p.spikesOut(s, sec(t)));
    expect(clock.length).toBe(3);
    expect(out(0.1)).toEqual([true, true, true]);
    expect(out(1.4)).toEqual([true, true, true]);
    expect(out(1.6)).toEqual([false, false, false]);
    expect(out(2.9)).toEqual([false, false, false]);
  });

  it("a run, or a hop, over a strip while it is out kills", () => {
    for (const jumpAt of [-1, 20.8, 20.5, 20.3]) {
      const w = world(2);
      stand(w, 0, 23, 11);
      stand(w, 1, 24.2, 11);
      let jumped = -1;
      const died = run(w, sec(1.1), (s) => {
        const b = w.bodies[0]!;
        if (jumpAt > 0 && jumped < 0 && b.cx <= jumpAt) jumped = s;
        let bits = BIT_LEFT;
        if (jumped === s) bits |= BIT_JUMP | BIT_JUMP_PRESS;
        else if (jumped >= 0 && s - jumped < 50) bits |= BIT_JUMP;
        return [bits, BIT_LEFT];
      });
      expect(died, `jump at ${jumpAt}`).toBe(true);
    }
  });
});

describe("coop07 La BU: the counters", () => {
  it("le portillon: after one click per body the bridge is missing at every size, one more brings it", () => {
    for (const n of [2, 3, 4, 5]) {
      const w = world(n);
      setLight(w, "u", n % 2 === 1);
      run(w, 3);
      const bridge = w.props.gates.find((g) => g.thing.char === "G" || g.thing.char === "H")!;
      expect(bridge.open, `${n} players after ${n} clicks`).toBe(true);
      setLight(w, "u", n % 2 === 0);
      run(w, 3);
      expect(bridge.open, `${n} players after one more click`).toBe(false);
    }
  });

  it("le portillon: a 4- or 5-high tower in the pit never gets its top onto the far floor", () => {
    for (const n of [4, 5]) {
      for (const bx of [35.5, 37.5, 38.4]) {
        for (const rise of [0, 16]) {
          const w = world(n);
          if (n % 2 === 1) setLight(w, "u", true);
          const order = [n - 1, ...Array.from({ length: n - 1 }, (_, k) => n - 2 - k)];
          order.forEach((i, h) => w.placeBody(i, bx - 0.4 + 0.7 * h, 24 - H * (h + 1) - 0.001 * h));
          run(w, 60);
          let best = 99;
          run(w, 200, (s) => {
            const t = w.bodies[0]!;
            if (t.cx > 39.05 && t.grounded) best = Math.min(best, t.y + H);
            const b = s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : s < 50 ? BIT_JUMP : 0;
            const bits = Array(n).fill(0);
            bits[0] = b | (s >= rise ? BIT_RIGHT : 0);
            return bits;
          });
          expect(best, `${n}-tower at ${bx}`).toBeGreaterThan(17.05);
        }
      }
    }
  });

  it("la borne lourde: a friend alone does not click it; two friends at once do; Ruben does", () => {
    // Chain F0-F1-R, all within the rope's reach: R and F1 left of the switch (x 42-43).
    const w = world(3);
    stand(w, 2, 38.4, 17);
    stand(w, 1, 39.6, 17);
    stand(w, 0, 40.6, 17);
    run(w, 5);
    expect(lit(w, "L")).toBe(false);
    stand(w, 0, 42.6, 17);
    run(w, sec(0.5));
    expect(lit(w, "L"), "a friend alone").toBe(false);
    stand(w, 1, 43.5, 17);
    run(w, sec(0.5));
    expect(lit(w, "L"), "two friends at once").toBe(true);
    expect(gateOpen(w, "O")).toBe(false);
    stand(w, 0, 45.6, 17);
    stand(w, 1, 44.6, 17);
    run(w, sec(0.5));
    stand(w, 2, 42.8, 17);
    run(w, sec(0.5));
    expect(lit(w, "L"), "Ruben").toBe(false);
    expect(gateOpen(w, "O")).toBe(true);
  });

  it("les néons: the grille opens only with the first counter on and the second off", () => {
    for (const [r, s2, open] of [
      [false, false, false],
      [true, true, false],
      [false, true, false],
      [true, false, true],
    ] as Array<[boolean, boolean, boolean]>) {
      const w = world(2);
      stand(w, 0, 62, 11);
      stand(w, 1, 63, 11);
      setLight(w, "r", r);
      setLight(w, "s", s2);
      run(w, 3);
      expect(gateOpen(w, "J"), `r=${r} s=${s2}`).toBe(open);
    }
  });

  it("l'issue de secours: the strip is out unless its switch is on; a second arrival kills the one on it", () => {
    const w = world(2);
    stand(w, 0, 28, 11);
    stand(w, 1, 30.4, 11);
    run(w, 3);
    const strip = w.props.spikes.find((x) => x.thing.char === "E")!;
    expect(w.props.spikesOut(strip, w.levelTick)).toBe(true);
    stand(w, 1, 31.3, 11);
    run(w, sec(0.4));
    expect(w.props.spikesOut(strip, w.levelTick)).toBe(false);
    stand(w, 0, 26.6, 11);
    expect(run(w, sec(0.4))).toBe(false);
    stand(w, 1, 30.4, 11);
    run(w, sec(0.4));
    stand(w, 1, 31.3, 11);
    expect(run(w, sec(0.5))).toBe(true);
  });
});
