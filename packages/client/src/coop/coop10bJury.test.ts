/**
 * Les questions du jury (coop10b): the pan options it adds and the numbers its sheet relies on
 * (docs/coop-levels/coop10b.md).
 * - Pan `hover`: a body in the air just over the pan still weighs on it, so a rider hopping on a
 *   tied balance does not let it rise under him (without the option it does: the "ratchet").
 * - Pan `speed`: the balance moves at that many cells/s instead of PROPS.panSpeed.
 * - Ruben alone on pan r ties the project: the pan drops him 3.5 into its pit (onto its `stop`) and
 *   the project rises back; hopping and leaning right in many rhythms (the friends idle) he never
 *   reaches the crawl. With F0 on the project the bridge holds him.
 * - Pan `stop`: a friend dropped into the pit with Ruben climbs out by his head (not without it).
 * - Pan `cap`: friends crowding onto the bridge behind Ruben never tie it while F0 stays on the
 *   project (without it they mostly do).
 * - The shot: Ruben lands on the desk at 2-5 players with every link under 5.3 during it; the rope
 *   never goes past its stop in the whole run. A miss fires once, the question bounces under 2, is
 *   back on its shelf 1.5 s after it dropped (a guided bar), the switch re-armed, and everything
 *   comes to rest.
 * - Nobody sealed under the risen bridge: a friend landing on Ruben's head in the pit as pan r rises
 *   never sends Ruben through it (the engine carries a rising pan's pile up before anyone's own
 *   move).
 */
import { describe, expect, it } from "vitest";
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT, COOP_DT, CoopWorld, coopLevelProblems, parseCoopLevel, type CoopLevelDef, type ThingDef } from "@game/shared/coop";
import { jumpTo, mount, roleOf, runSolution, seq, walk, type CoopSolution, type Phase } from "@game/shared/coop/bots";
import { coop10b } from "../../../shared/src/coop/levels/legacy/coop10b";
import { recoveries, solution } from "../../../shared/src/coop/levels/legacy/coop10b.solution";

const sec = (s: number) => Math.round(s / COOP_DT);
const H = 0.9;
type PanOptions = Partial<Extract<ThingDef, { kind: "pan" }>>;

/** A closed 32 x 14 room, floor top 12; pans l (x 8-9) and r (x 11-12) on row 8 with 3 free rows under them. */
function balanceRoom(right: PanOptions): CoopWorld {
  const g: string[][] = Array.from({ length: 14 }, (_, y) => Array.from({ length: 32 }, (_, x) => (y === 0 || y >= 12 || x === 0 || x === 31 ? "#" : ".")));
  g[11]![2] = "S";
  g[8]![8] = g[8]![9] = "l";
  g[8]![11] = g[8]![12] = "r";
  const def: CoopLevelDef = {
    id: "t",
    name: "t",
    rows: g.map((r) => r.join("")),
    legend: { l: { kind: "pan", balance: "b" }, r: { kind: "pan", balance: "b", ...right } },
  };
  return new CoopWorld(parseCoopLevel(def, 3), [0, 1, 2].map((i) => ({ name: `P${i}`, isRuben: i === 2 })));
}

/** Two friends on pan l, Ruben (weight 2) on pan r: a tie. Ruben hops on the spot for 4 s; the pan offsets seen. */
function hopOnTie(right: PanOptions): { min: number; max: number } {
  const w = balanceRoom(right);
  w.placeBody(0, 8.05, 8 - H);
  w.placeBody(1, 9.05, 8 - H);
  w.placeBody(2, 11.55, 8 - H);
  for (let s = 0; s < sec(1); s++) w.step([]);
  const b = w.props.balances[0]!;
  expect(b.offset).toBe(0);
  let min = 0;
  let max = 0;
  for (let s = 0; s < sec(4); s++) {
    const t = s % sec(0.7);
    w.step([0, 0, t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : t < sec(0.3) ? BIT_JUMP : 0]);
    min = Math.min(min, b.offset);
    max = Math.max(max, b.offset);
  }
  return { min, max };
}

describe("pan options", () => {
  it("`hover`: a rider hopping on a tied balance keeps weighing on it; without it the pan rises under him", () => {
    expect(hopOnTie({ hover: true })).toEqual({ min: 0, max: 0 });
    expect(hopOnTie({}).max).toBeGreaterThan(0.5); // pan l (the friends) goes down while Ruben is in the air
  });

  it("`speed`: the balance runs its travel at that speed", () => {
    const ticks = (right: PanOptions) => {
      const w = balanceRoom(right);
      w.placeBody(0, 13.2, 12 - H); // the friends on the floor beside pan r, the rope slack
      w.placeBody(1, 14.1, 12 - H);
      w.placeBody(2, 11.55, 8 - H);
      const b = w.props.balances[0]!;
      for (let s = 1; s < sec(3); s++) {
        w.step([]);
        if (b.offset <= -2 + 1e-6) return s;
      }
      return Infinity;
    };
    expect(ticks({})).toBeGreaterThanOrEqual(sec(0.75)); // 2 cells at PROPS.panSpeed 2.5
    expect(ticks({ speed: 20 })).toBeLessThanOrEqual(sec(0.15));
  });
});

describe("seesaw `sink`", () => {
  /** A closed 16 x 10 room, floor top 8; seesaw w on row 8 (x 6-8) in a 1-deep trench, sink and travel given. */
  function trench(sink: number | undefined, travel = 0.2): CoopWorld {
    const g: string[][] = Array.from({ length: 10 }, (_, y) => Array.from({ length: 16 }, (_, x) => (y === 0 || y >= 9 || x === 0 || x === 15 || (y === 8 && (x < 6 || x > 8)) ? "#" : ".")));
    g[7]![2] = "S";
    g[8]![6] = g[8]![7] = g[8]![8] = "w";
    const def: CoopLevelDef = { id: "t", name: "t", rows: g.map((r) => r.join("")), legend: { w: { kind: "seesaw", travel, ...(sink === undefined ? {} : { sink }) } } };
    return new CoopWorld(parseCoopLevel(def, 2), [0, 1].map((i) => ({ name: `P${i}`, isRuben: i === 1 })));
  }

  it("the plank rests `sink` under its row's top and tilts `travel` around that", () => {
    const w = trench(0.45);
    const s = w.props.seesaws[0]!;
    expect(s.left.y).toBeCloseTo(8.45);
    expect(s.right.y).toBeCloseTo(8.45);
    expect(s.cap.y).toBeCloseTo(8.45);
    w.placeBody(1, 6.1, 8.45 - H); // Ruben on the left pad
    w.placeBody(0, 2.5, 8 - H);
    for (let k = 0; k < sec(1.5); k++) w.step([]);
    expect(s.left.y).toBeCloseTo(8.65);
    expect(s.right.y).toBeCloseTo(8.25);
    expect(w.bodies[1]!.y + H).toBeCloseTo(8.65);
    // Without it the plank rests on the row's top.
    expect(trench(undefined).props.seesaws[0]!.left.y).toBe(8);
  });

  it("a sink outside [0, 1) is a format problem", () => {
    const def = (sink: number): CoopLevelDef => ({ ...coop10b, legend: { ...coop10b.legend, w: { kind: "seesaw", travel: 0.2, sink } } });
    expect(coopLevelProblems(def(0.45), 2).join(" ")).not.toMatch(/sink/);
    expect(coopLevelProblems(def(1), 2).join(" ")).toMatch(/sink must be in \[0, 1\)/);
  });
});

describe("pan option `hover`: a straddled edge holds the balance", () => {
  /**
   * A closed 24 x 14 room, floor top 8. Pan l (x 8) is in the floor, pan r (x 11-12) at the bottom
   * of a 4-deep pit; a 1x1 crate of weight 2 on pan l sinks it and raises pan r flush with the floor.
   */
  function edgeRoom(hover: boolean): CoopWorld {
    const g: string[][] = Array.from({ length: 14 }, (_, y) => Array.from({ length: 24 }, (_, x) => (y === 0 || y >= 13 || x === 0 || x === 23 || (y >= 8 && !((x === 8 || x === 11 || x === 12) && y <= 12)) ? "#" : ".")));
    g[7]![2] = "S";
    g[8]![8] = "l";
    g[12]![11] = g[12]![12] = "r";
    for (let y = 9; y <= 11; y++) g[y]![11] = g[y]![12] = ".";
    for (let y = 9; y <= 12; y++) g[y]![8] = ".";
    g[8]![8] = "l";
    g[7]![8] = "c";
    const def: CoopLevelDef = {
      id: "t",
      name: "t",
      rows: g.map((r) => r.join("")),
      legend: {
        l: { kind: "pan", balance: "b", step: 4, travel: 4, speed: 20, hover },
        r: { kind: "pan", balance: "b", step: 4, travel: 4, speed: 20, hover },
        c: { kind: "crate", need: 9, weight: 2 },
      },
    };
    return new CoopWorld(parseCoopLevel(def, 3), [0, 1, 2].map((i) => ({ name: `P${i}`, isRuben: i === 2 })));
  }

  /** Friend A on pan r, friend B with 0.25 of him over its right edge (on the floor beyond): the offsets seen in the last 2 of 4 s. */
  function straddle(hover: boolean): { min: number; max: number } {
    const w = edgeRoom(hover);
    w.placeBody(2, 3.5, 8 - H); // Ruben far away on the floor
    for (let k = 0; k < sec(1); k++) w.step([]);
    const b = w.props.balances[0]!;
    expect(b.offset).toBe(4); // the crate down, pan r flush
    w.placeBody(0, 11.6, 8 - H);
    w.placeBody(1, 13.15, 8 - H);
    let min = 4;
    let max = 0;
    for (let k = 0; k < sec(4); k++) {
      w.step([]);
      if (k >= sec(2)) {
        min = Math.min(min, b.offset);
        max = Math.max(max, b.offset);
      }
    }
    return { min, max };
  }

  it("with it the balance rests; without it it swaps the straddler's weight every step for ever", () => {
    expect(straddle(true)).toEqual({ min: 4, max: 4 });
    const bare = straddle(false);
    expect(bare.max - bare.min).toBeGreaterThan(0.1);
  });
});

/** The world after running `phases` up to (not including) the first whose name starts with `upTo`, or to the end if `upTo` is null. */
function after(n: number, phases: Phase[], upTo: string | null): CoopWorld {
  const k = upTo === null ? phases.length : phases.findIndex((p) => p.name.startsWith(upTo));
  expect(k, upTo ?? "").toBeGreaterThan(0);
  const r = runSolution(coop10b, n, () => phases.slice(0, k));
  expect(r.failure ?? "").toMatch(/^$|every phase ended but not everybody is through the door/);
  expect(r.world.attempt).toBe(1);
  return r.world;
}

const TOO_EARLY = "Ruben steps onto pan r before anyone stands on the project";
const MISS = "Ruben misses the desk: the question comes back, the shot again";
const FRIEND_FIRST = "a friend crosses before Ruben (at 2 players Ruben then drops into the pit)";

describe("coop10b: the jury's balance", () => {
  it("Ruben alone on pan r drops 3.5 with it (onto its stop), the project back up; hopping right he never reaches the crawl", () => {
    for (const n of [2, 3, 5]) {
      for (let pat = 0; pat < 8; pat++) {
        const w = after(n, recoveries[TOO_EARLY]!(n), "the friends walk back");
        const R = n - 1;
        const r = w.bodies[R]!;
        if (pat === 0) {
          expect(w.props.balances[0]!.offset, `n=${n}`).toBe(0.5);
          expect(r.y + H, `n=${n}`).toBeGreaterThan(15); // in the pit: its floor (pan r, on its stop) at 16.5, he hangs from the rope above it
        }
        const period = 8 + (pat % 4) * 9;
        const every = 10 + Math.floor(pat / 2) * 9;
        for (let s = 0; s < sec(8); s++) {
          w.step(
            w.bodies.map((_, i) => {
              if (i !== R) return 0;
              const dir = pat % 2 === 0 ? BIT_RIGHT : Math.floor(s / period) % 2 ? BIT_RIGHT : BIT_LEFT;
              return dir | (s % every === 0 ? BIT_JUMP | BIT_JUMP_PRESS : s % every < 30 ? BIT_JUMP : 0);
            }),
          );
          expect(r.cx > 15.9 && r.y + H <= 13.01, `n=${n} pattern ${pat} at ${(s * COOP_DT).toFixed(2)} s`).toBe(false);
        }
      }
    }
  });

  it("with F0 on the project the bridge holds Ruben, and nobody else moves the balance", () => {
    for (const n of [2, 3, 4, 5]) {
      const phases = solution(n);
      const k = phases.findIndex((p) => p.name.startsWith("2. Ruben hops over F0"));
      let deepest = 0;
      let low = 4;
      const r = runSolution(coop10b, n, () => phases.slice(0, k + 1), {
        every: 1,
        trace: (w, phase) => {
          const b = w.bodies[n - 1]!;
          if (b.x + b.width > 13 && b.x < 16) deepest = Math.max(deepest, b.y + H);
          if (phase.startsWith("2.")) low = Math.min(low, w.props.balances[0]!.offset);
        },
      });
      expect(r.failure ?? "").toMatch(/every phase ended but not everybody is through the door/);
      expect(deepest, `n=${n}`).toBeLessThan(13.05);
      expect(low, `n=${n}`).toBe(4);
    }
  });
});

const F0_EARLY_2 = "F0 walks off the project behind Ruben (2 players): both drop, F0 climbs out by Ruben's head and hauls him out forward";

/** coop10b with pan r's options changed (undefined removes one). */
function withPanR(o: PanOptions): CoopLevelDef {
  const r = { ...(coop10b.legend!.r as Extract<ThingDef, { kind: "pan" }>), ...o };
  for (const k of Object.keys(o) as (keyof PanOptions)[]) if (o[k] === undefined) delete r[k];
  return { ...coop10b, legend: { ...coop10b.legend, r } };
}

describe("coop10b: pan r's `stop` and `cap` (wave D2b: two bodies on the bridge)", () => {
  it("`stop`: dropped, pan r rests 0.5 over its pit's bottom: F0 on Ruben's head jumps out into the crawl; without the stop he falls 0.1 short", () => {
    const phases = recoveries[F0_EARLY_2]!(2);
    const k = phases.findIndex((p) => p.name.startsWith("F0 jumps from Ruben's head"));
    const r = runSolution(coop10b, 2, () => phases.slice(0, k));
    expect(r.failure ?? "").toMatch(/every phase ended but not everybody is through the door/);
    expect(r.world.props.balances[0]!.offset).toBe(0.5);
    const pose = r.world.save();
    for (const [def, out] of [
      [coop10b, true],
      [withPanR({ stop: undefined }), false],
    ] as const) {
      // The same pose; without the stop pan r then sinks the last 0.5 with both on it.
      const w = runSolution(def, 2, () => []).world;
      w.load(pose);
      for (let s = 0; s < sec(0.5); s++) w.step([0, 0]);
      expect(w.props.balances[0]!.offset).toBe(out ? 0.5 : 0);
      let best = 99;
      for (let s = 0; s < sec(2); s++) {
        w.step([(s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : s < sec(0.4) ? BIT_JUMP : 0) | BIT_RIGHT, 0]);
        best = Math.min(best, w.bodies[0]!.y + H);
      }
      const f = w.bodies[0]!;
      expect(f.cx > 16 && f.y + H <= 13.01, `stop ${out}`).toBe(out);
      expect(best, `stop ${out}`).toBeCloseTo(out ? 12.9 : 13.1, 2);
    }
  });

  it("`cap`: the friends crowding onto the bridge behind Ruben never tie it while F0 stands on the project; without the cap they do (3-5 players)", () => {
    for (const n of [3, 4, 5]) {
      const phases = solution(n);
      const k = phases.findIndex((p) => p.name.startsWith("2. Ruben hops over F0"));
      const crowd = (def: CoopLevelDef) => {
        const w = runSolution(def, n, () => phases.slice(0, k)).world;
        const s0 = w.save();
        let tied = 0;
        let cases = 0;
        const R = n - 1;
        for (const pause of [0, 0.5, 1, 2]) {
          for (const d of [0, 0.2]) {
            for (const th of [4, 8]) {
              w.load(s0);
              cases++;
              const stuck = w.bodies.map(() => 0);
              const held = w.bodies.map(() => 0);
              let pauseAt = -1;
              let tie = false;
              let dropped = false;
              let f0InNotch = true;
              for (let s = 0; s < sec(5); s++) {
                w.step(
                  w.bodies.map((b, i) => {
                    if (i === R) {
                      if (s === 12) return BIT_RIGHT | BIT_JUMP | BIT_JUMP_PRESS;
                      if (s < 62) return s > 12 ? BIT_RIGHT | BIT_JUMP : 0;
                      if (pause > 0 && pauseAt < 0 && b.cx > 14.3 && b.cx < 15) pauseAt = s;
                      return pauseAt >= 0 && s < pauseAt + sec(pause) ? 0 : BIT_RIGHT;
                    }
                    if (i === 0 || s < sec(d)) return 0; // F0 stays on the project
                    if (held[i]! > 0) return held[i]!--, BIT_RIGHT | BIT_JUMP;
                    stuck[i] = b.grounded && Math.abs(b.vx) < 0.5 && b.cx < 12.95 ? stuck[i]! + 1 : 0;
                    if (stuck[i]! >= th) return (stuck[i] = 0), (held[i] = 50), BIT_RIGHT | BIT_JUMP | BIT_JUMP_PRESS;
                    return BIT_RIGHT;
                  }),
                );
                const b = w.props.balances[0]!;
                // The bridge starts down while pan l carries 3 (F0 still on the project): the
                // friends behind Ruben tied it. (F0 dragged off the project by the rope is not that.)
                if (!dropped && b.offset < 4 - 1e-6) {
                  dropped = true;
                  if (f0InNotch) tie = true;
                }
                const f0 = w.bodies[0]!;
                f0InNotch = f0.grounded && Math.abs(f0.cx - 11.5) < 0.45 && Math.abs(f0.y + H - 14) < 0.05;
              }
              if (tie) tied++;
            }
          }
        }
        return tied / cases;
      };
      expect(crowd(coop10b), `n=${n}`).toBe(0);
      expect(crowd(withPanR({ cap: undefined })), `n=${n} without the cap`).toBeGreaterThan(0.5);
    }
  });
});

describe("coop10b: nobody sealed under the risen bridge (wave D3)", () => {
  it("3 players: the neighbour climbs onto Ruben's head in pan r's pit while F0 jumps back onto the project; pan r never rises through Ruben", () => {
    // The skeptic's seal sweep (wave D2c): F0 walks off the project early and the bridge drops Ruben
    // and his neighbour into the pit; then the neighbour climbs onto Ruben's head (the sign) while F0
    // jumps back onto the risen project d s later. The stack counts 2 (`cap`), so pan r rises at
    // speed 20 with them; the neighbour landing on Ruben's head in the step the pan rose left Ruben
    // inside it, and it went on up through him: sealed in the pit's bottom row under the bridge
    // (13 of these 111 cases before the engine carried a rising pan's pile up before anyone's own
    // move, world.ts carryRisingPiles).
    const n = 3;
    const R = 2;
    const NB = 1;
    const phases = solution(n);
    const k = phases.findIndex((p) => p.name.startsWith("2. Ruben hops"));
    const w = runSolution(coop10b, n, () => phases.slice(0, k)).world;
    const s0 = w.save();
    const tf = 1.4;
    let poses = 0;
    let cases = 0;
    let sealed = 0;
    for (const rx of [14.2, 14.6, 15.0]) {
      w.load(s0);
      const hd = w.bodies.map(() => 0);
      for (let t = 0; t < sec(5); t++) {
        w.step(
          w.bodies.map((b, i) => {
            if (i === R) {
              if (t === 12) return BIT_RIGHT | BIT_JUMP | BIT_JUMP_PRESS;
              if (t < 62) return t > 12 ? BIT_RIGHT | BIT_JUMP : 0;
              return b.cx < rx ? BIT_RIGHT : 0;
            }
            if (i === NB) {
              if (t < 40) return 0;
              if (hd[i]! > 0) return hd[i]!--, BIT_RIGHT | BIT_JUMP;
              if (b.cx < rx - 0.9) {
                if (b.grounded && Math.abs(b.vx) < 0.3 && t > 60) return (hd[i] = 40), BIT_RIGHT | BIT_JUMP | BIT_JUMP_PRESS;
                return BIT_RIGHT;
              }
              return 0;
            }
            if (t < tf * 120) return 0;
            if (t < tf * 120 + 40) return BIT_RIGHT | BIT_JUMP | (t === Math.ceil(tf * 120) ? BIT_JUMP_PRESS : 0);
            return b.cx < 12.5 ? BIT_RIGHT : 0;
          }),
        );
      }
      const nbIn = w.bodies[NB]!.y + H > 15;
      const f0Out = w.bodies[0]!.y + H <= 13.01 && w.bodies[0]!.cx < 13;
      if (w.props.balances[0]!.offset > 0.6 || !nbIn || !f0Out) continue;
      poses++;
      const p0 = w.save();
      for (let d = -0.3; d <= 1.2001; d += 1 / 24) {
        w.load(p0);
        cases++;
        const a0 = w.attempt;
        const gN = mount("R");
        const gF = seq(walk(12.5, { jump: "never", tol: 0.1 }), jumpTo(11.5), walk(11.5, { jump: "never", tol: 0.1 }));
        const cN = { w, i: NB, t: 0 };
        const cF = { w, i: 0, t: 0 };
        const nStart = Math.max(0, Math.round(-d * 120));
        const fStart = Math.max(0, Math.round(d * 120));
        let bad = false;
        for (let t = 0; t < sec(7); t++) {
          w.step(
            w.bodies.map((_, i) => {
              if (i === NB && t >= nStart) {
                if (gN.done?.(cN)) return 0;
                const v = gN.step(cN);
                cN.t++;
                return v;
              }
              if (i === 0 && t >= fStart) {
                if (gF.done?.(cF)) return 0;
                const v = gF.step(cF);
                cF.t++;
                return v;
              }
              return 0;
            }),
          );
          const pan = w.props.balances[0]!.right.collider;
          for (const b of w.bodies) if (b.x + b.width > 13.05 && b.x < 15.95 && b.y > pan.y + 0.01) bad = true;
        }
        expect(w.attempt).toBe(a0);
        if (bad) sealed++;
      }
    }
    expect(poses).toBe(3);
    expect(cases).toBe(111);
    expect(sealed).toBe(0);
  });
});

describe("coop10b: the question", () => {
  for (const n of [2, 3, 4, 5]) {
    it(`at ${n} players: one shot lands Ruben on the desk, every link under 5.3 during it (the rope caps the flight), none past the stop`, () => {
      let longest = 0;
      let duringShot = 0;
      let shots = 0;
      const r = runSolution(coop10b, n, solution, {
        every: 1,
        trace: (w, phase) => {
          for (const l of w.rope) {
            longest = Math.max(longest, l.length);
            if (phase.startsWith("3. « Vas-y")) duringShot = Math.max(duringShot, l.length);
          }
          shots += w.events.filter((e) => e.kind === "catapult").length;
        },
      });
      expect(r.failure).toBeUndefined();
      expect(shots).toBe(1);
      expect(duringShot).toBeLessThan(5.3);
      expect(longest).toBeLessThan(5.4 + 1e-3);
    });
  }

  it("a miss: the question fires once (Ruben falling back bounces it under 2), is back on its shelf 1.5 s after it dropped, the switch re-armed, and everything comes to rest", () => {
    for (const n of [2, 5]) {
      const all = recoveries[MISS]!(n);
      const k = all.findIndex((p: Phase) => p.name.startsWith("the question is back"));
      expect(k).toBeGreaterThan(0);
      let shots = 0;
      let left = -1; // the tick it left its shelf
      let home = -1; // the tick it was back
      let landed = -1; // the question's y once it sits on pad B
      let top = Infinity; // then the highest it bounces, before it goes home
      const upToMiss: CoopSolution = () => all.slice(0, k);
      const r = runSolution(coop10b, n, upToMiss, {
        every: 1,
        trace: (w) => {
          shots += w.events.filter((e) => e.kind === "catapult" && e.by !== n - 1).length;
          const q = w.props.crates.find((x) => x.thing.char === "c")!;
          if (left < 0 && !q.atHome) left = w.tick;
          if (left >= 0 && home < 0 && w.events.some((e) => e.kind === "rack")) home = w.tick;
          if (home >= 0) return;
          if (shots > 0 && landed < 0 && q.support !== null) landed = q.y;
          if (landed >= 0) top = Math.min(top, q.y);
        },
      });
      expect(r.failure ?? "").toMatch(/every phase ended but not everybody is through the door/);
      expect(landed).toBeGreaterThan(0);
      const w = r.world;
      const c = w.props.crates.find((x) => x.thing.char === "c")!;
      let moved = 0;
      for (let s = 0; s < sec(6); s++) {
        const y0 = c.y;
        w.step([]);
        shots += w.events.filter((e) => e.kind === "catapult" && e.by !== n - 1).length;
        if (home < 0 && w.events.some((e) => e.kind === "rack")) home = w.tick;
        if (home < 0) top = Math.min(top, c.y);
        if (s >= sec(4)) moved += Math.abs(c.y - y0) + w.bodies.reduce((a, b) => a + Math.abs(b.vx) + Math.abs(b.vy), 0) * COOP_DT;
      }
      expect(shots, `n=${n}`).toBe(1);
      expect(landed - top, `n=${n}: the question's bounce`).toBeLessThan(2);
      expect((home - left) * COOP_DT, `n=${n}: back on its shelf`).toBeCloseTo(1.5, 1);
      expect(c.atHome && w.props.active === "A", `n=${n}: re-armed`).toBe(true);
      expect(moved, `n=${n}: still moving 4-6 s after the miss`).toBeLessThan(0.05);
      expect(w.attempt, `n=${n}: nobody died`).toBe(1);
    }
  });
});

describe("coop10b: no fumble of the shot costs a restart (the question is a guided bar)", () => {
  // The skeptic's fumbles (wave D2): (a) Ruben hops in the mouth before walking onto pad A; (b) the
  // friend behind him (his neighbour, the friend second in line) hops while Ruben is in the mouth; (c) Ruben jumps on « Vas-y ! »; (d1) at the press the hitter walks
  // back left at once; (d3) Ruben does not steer. Each one then plays the shot again: once the
  // question is back and the switch re-armed, the neighbour in the mouth jumps into it, Ruben steers.
  type Fumble = (t: number, w: CoopWorld, bits: number[], R: number, nb: number) => void;
  const steer = (w: CoopWorld, bits: number[], R: number) => {
    const r = w.bodies[R]!;
    if (!r.grounded && r.y + H < 12.5) bits[R]! |= BIT_LEFT;
  };
  const cases: Array<[string, "walk" | "shot", Fumble, number]> = [
    ["a: Ruben hops in the mouth", "walk", (t, _w, bits, R) => void (t < 10 && (bits[R] = t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : BIT_JUMP)), sec(0.3)],
    ["b: the friend behind him hops", "walk", (t, _w, bits, _R, nb) => void (t < 10 && (bits[nb] = t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : BIT_JUMP)), sec(0.5)],
    ["c: Ruben jumps on the press", "shot", (t, w, bits, R, nb) => {
      if (t < 20) bits[nb] = t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : BIT_JUMP;
      if (t < 50) bits[R] = t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : BIT_JUMP;
      steer(w, bits, R);
    }, sec(3)],
    ["d1: the hitter walks back at once", "shot", (t, w, bits, R, nb) => {
      if (t < 20) bits[nb] = t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : BIT_JUMP;
      if (t >= 6 && t < 54) bits[nb]! |= BIT_LEFT;
      steer(w, bits, R);
    }, sec(3)],
    ["d3: Ruben does not steer", "shot", (t, _w, bits, _R, nb) => void (t < 20 && (bits[nb] = t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : BIT_JUMP)), sec(3)],
  ];
  for (const n of [2, 3, 4, 5]) {
    it(`at ${n} players: Ruben is on the desk within 5 s of each fumble`, () => {
      const phases = solution(n);
      const walkK = phases.findIndex((p) => p.name.startsWith("3. Ruben walks out"));
      const shotK = phases.findIndex((p) => p.name.startsWith("3. « Vas-y"));
      const at = { walk: runSolution(coop10b, n, () => phases.slice(0, walkK)).world, shot: runSolution(coop10b, n, () => phases.slice(0, shotK)).world };
      const saved = { walk: at.walk.save(), shot: at.shot.save() };
      const R = n - 1;
      const nb = n - 2;
      for (const [name, from, fumble, steps] of cases) {
        const w = at[from];
        w.load(saved[from]);
        const q = w.props.crates.find((c) => c.thing.char === "c")!;
        let pressAt = -1;
        let t = 0;
        let up = false;
        for (; t < sec(8) && !up; t++) {
          const r = w.bodies[R]!;
          const b = w.bodies[nb]!;
          const bits = w.bodies.map(() => 0);
          if (t < steps) fumble(t, w, bits, R, nb);
          else {
            // The retry: Ruben onto pad A, the neighbour back under the switch, the press once armed.
            if (r.grounded && r.cx < 22.4 && r.y + H > 12) bits[R] = BIT_RIGHT;
            steer(w, bits, R);
            if (b.grounded && pressAt < 0) bits[nb] = b.cx < 21.3 ? BIT_RIGHT : b.cx > 21.7 ? BIT_LEFT : 0;
            const armed = q.atHome && w.props.active === "A" && w.props.switchCooldown === 0;
            if (pressAt < 0 && armed && r.grounded && r.cx > 22.3 && r.y + H > 13.55 && b.grounded && Math.abs(b.cx - 21.5) < 0.25) pressAt = t;
            if (pressAt >= 0) {
              const k = t - pressAt;
              if (k < 20) bits[nb] = k === 0 ? BIT_JUMP | BIT_JUMP_PRESS : BIT_JUMP;
              if (k > 240) pressAt = -1;
            }
          }
          w.step(bits);
          up = r.grounded && r.y + H <= 9.01 && r.cx < 21.95;
        }
        expect(up, `n=${n} ${name}`).toBe(true);
        expect(t * COOP_DT, `n=${n} ${name}`).toBeLessThan(5);
        expect(w.attempt, `n=${n} ${name}`).toBe(1);
      }
    });
  }
});

describe("coop10b: hauled forward out of pan r's pit (2 players), Ruben never hangs under the far lip", () => {
  it("F0 holding → for any time from 1 to 6 s, then everyone idle: everything comes to rest; Ruben is out before F0 is on pad A", () => {
    const w = after(2, recoveries[FRIEND_FIRST]!(2), "F0 walks on and hauls");
    const s0 = w.save();
    let outBy = Infinity;
    for (let h = 1; h <= 6.001; h += 0.25) {
      w.load(s0);
      for (let s = 0; s < sec(h); s++) {
        w.step([BIT_RIGHT, 0]);
        const r = w.bodies[1]!;
        if (r.cx > 16 && r.y + H <= 13.01 && r.grounded) outBy = Math.min(outBy, w.bodies[0]!.cx);
      }
      let moved = 0;
      for (let s = 0; s < sec(20); s++) {
        const p0 = w.bodies.map((b) => [b.x, b.y] as const);
        w.step([0, 0]);
        if (s >= sec(18)) moved += w.bodies.reduce((a, b, i) => a + Math.abs(b.x - p0[i]![0]) + Math.abs(b.y - p0[i]![1]), 0);
      }
      expect(moved, `${h.toFixed(2)} s of →`).toBeLessThan(0.01);
    }
    // Pad A starts at x 22 (F0's centre 22.4 on it): Ruben is on the floor beyond the lip before.
    expect(outBy).toBeLessThan(22);
  });
});
