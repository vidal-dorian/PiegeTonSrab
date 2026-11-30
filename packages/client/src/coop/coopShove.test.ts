/**
 * Bodies shove each other by weight (world.shoveBodies, HANDOFF.md "Co-op mode"): a grounded body
 * that has pressed into another standing level with it for COOP.shoveLean shoves it, and the
 * bodies touching ahead of it, at the crate speed, when the row pushing behind it (friend 1, Ruben
 * 2) reaches the weight pushed (with what stands on it and who hangs from it) plus the strength of
 * those pushing back. Walls, crates and bodies in the air stop it; a shove may take a friend off a
 * ledge or into a hazard (the death is the shover's), never a rope link past its stop.
 */
import { describe, expect, it } from "vitest";
import {
  BIT_JUMP,
  BIT_JUMP_PRESS,
  BIT_LEFT,
  BIT_DOWN,
  BIT_DOWN_PRESS,
  BIT_RIGHT,
  COOP,
  COOP_DT,
  CoopWorld,
  coopTitles,
  decodeWorld,
  deathQuip,
  encodeWorld,
  parseCoopLevel,
  PROPS,
  ROPE_MAX_LENGTH,
  sandboxLevel,
  SHOVE_LEAN_STEPS,
  type CoopEvent,
  type CoopLevelDef,
  type CoopPlayer,
  type ThingDef,
} from "@game/shared/coop";
import { hold, mount, roleOf, runSolution, walk, type Phase } from "@game/shared/coop/bots";
import { coop06 } from "../../../shared/src/coop/levels/legacy/coop06";
import { solution as coop06Solution } from "../../../shared/src/coop/levels/legacy/coop06.solution";
import { CoopPredictor } from "./net/predictor";

const H = 0.9;
const W = 0.8;
const R = BIT_RIGHT;
const L = BIT_LEFT;

/** A closed room `w` x `h`: walls, a ceiling and a two-row floor (top at y = h - 2); S at (2, h - 3). */
function room(w: number, h: number, draw: (set: (x: number, y: number, c: string) => void) => void = () => {}): string[] {
  const g: string[][] = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (y === 0 || y >= h - 2 || x === 0 || x === w - 1 ? "#" : ".")));
  g[h - 3]![2] = "S";
  draw((x, y, c) => {
    g[y]![x] = c;
  });
  return g.map((r) => r.join(""));
}

function def(rows: string[], legend: Record<string, ThingDef> = {}): CoopLevelDef {
  return { id: "t", name: "t", rows, legend };
}

function team(n: number, rubenAt = -1): CoopPlayer[] {
  return Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isRuben: i === rubenAt }));
}

function world(d: CoopLevelDef, n: number, rubenAt = -1): CoopWorld {
  return new CoopWorld(parseCoopLevel(d, n), team(n, rubenAt));
}

/** Body i standing with its left at x on a floor whose top is `top`. */
function stand(w: CoopWorld, i: number, x: number, top: number): void {
  w.placeBody(i, x, top - H);
}

function run(w: CoopWorld, steps: number, inputs: (s: number) => number[] = () => []): CoopEvent[] {
  const events: CoopEvent[] = [];
  for (let s = 0; s < steps; s++) {
    w.step(inputs(s));
    events.push(...w.events);
  }
  return events;
}

const sec = (s: number) => Math.round(s / COOP_DT);
const FLOOR = 10;
const flat = room(40, 12);

/** No two bodies out of the door overlap. */
function noOverlap(w: CoopWorld): boolean {
  for (let i = 0; i < w.bodies.length; i++) {
    for (let j = i + 1; j < w.bodies.length; j++) {
      const a = w.bodies[i]!;
      const b = w.bodies[j]!;
      if (a.x < b.x + W - 1e-6 && b.x < a.x + W - 1e-6 && a.y < b.y + H - 1e-6 && b.y < a.y + H - 1e-6) return false;
    }
  }
  return true;
}

/**
 * A row of bodies on the flat floor, left at the given x, each holding its input for `seconds`:
 * how far each one went.
 */
function scene(bodies: Array<{ x: number; ruben?: boolean; input?: number }>, seconds = 1): number[] {
  const rubenAt = bodies.findIndex((b) => b.ruben === true);
  const w = world(def(flat), bodies.length, rubenAt);
  bodies.forEach((b, i) => stand(w, i, b.x, FLOOR));
  const x0 = w.bodies.map((b) => b.x);
  run(w, sec(seconds), () => bodies.map((b) => b.input ?? 0));
  expect(noOverlap(w)).toBe(true);
  return w.bodies.map((b, i) => b.x - x0[i]!);
}

describe("bodies shove each other by weight", () => {
  it("nothing moves before 0.25 s of leaning, then the friend in front is shoved", () => {
    expect(SHOVE_LEAN_STEPS).toBe(Math.round(COOP.shoveLean / COOP_DT));
    expect(SHOVE_LEAN_STEPS).toBe(30);
    const w = world(def(flat), 2);
    stand(w, 0, 10, FLOOR);
    stand(w, 1, 10 + W, FLOOR);
    run(w, SHOVE_LEAN_STEPS - 1, () => [R, 0]);
    expect(w.bodies[1]!.x).toBe(10 + W);
    expect(w.bodies[0]!.leanSteps).toBe(SHOVE_LEAN_STEPS - 1);
    run(w, 2, () => [R, 0]);
    expect(w.bodies[1]!.x).toBeGreaterThan(10 + W);
  });

  it("a friend shoves an idle friend at the crate speed and keeps leaning on him", () => {
    const w = world(def(flat), 2);
    stand(w, 0, 10, FLOOR);
    stand(w, 1, 10 + W, FLOOR);
    run(w, SHOVE_LEAN_STEPS + 10, () => [R, 0]);
    const x0 = w.bodies[1]!.x;
    let widest = 0;
    run(w, sec(1), () => {
      widest = Math.max(widest, w.bodies[1]!.x - (w.bodies[0]!.x + W));
      return [R, 0];
    });
    const v = (w.bodies[1]!.x - x0) / 1;
    expect(v).toBeGreaterThan(PROPS.pushSpeed - 0.1);
    expect(v).toBeLessThan(PROPS.pushSpeed + 0.1);
    expect(widest).toBeLessThan(PROPS.pushTouch);
    expect(w.bodies[0]!.leanSteps).toBe(SHOVE_LEAN_STEPS + 1);
  });

  describe("the weight table", () => {
    const moved = (dx: number) => Math.abs(dx) > 0.5;
    const still = (dx: number) => Math.abs(dx) < 1e-9;

    it("a friend shoves an idle friend", () => {
      const d = scene([{ x: 10, input: R }, { x: 10.8 }]);
      expect(moved(d[1]!)).toBe(true);
    });

    it("a friend cannot shove idle Ruben", () => {
      const d = scene([{ x: 10, input: R }, { x: 10.8, ruben: true }]);
      expect(still(d[1]!)).toBe(true);
      expect(still(d[0]!)).toBe(true);
    });

    it("Ruben shoves two idle friends", () => {
      const d = scene([{ x: 10, ruben: true, input: R }, { x: 10.8 }, { x: 11.6 }]);
      expect(moved(d[1]!)).toBe(true);
      expect(moved(d[2]!)).toBe(true);
    });

    it("Ruben cannot shove three idle friends", () => {
      const d = scene([{ x: 10, ruben: true, input: R }, { x: 10.8 }, { x: 11.6 }, { x: 12.4 }]);
      expect(d.slice(1).every(still)).toBe(true);
    });

    it("two friends in a row shove idle Ruben", () => {
      const d = scene([{ x: 10, input: R }, { x: 10.8, input: R }, { x: 11.6, ruben: true }]);
      expect(moved(d[2]!)).toBe(true);
    });

    it("a friend against a friend pushing back: stalemate", () => {
      const d = scene([{ x: 10, input: R }, { x: 10.8, input: L }]);
      expect(still(d[0]!)).toBe(true);
      expect(still(d[1]!)).toBe(true);
    });

    it("Ruben drives back a friend pushing against him", () => {
      const d = scene([{ x: 10, ruben: true, input: R }, { x: 10.8, input: L }]);
      expect(d[1]!).toBeGreaterThan(0.5);
    });

    it("two friends against Ruben pushing back: stalemate", () => {
      const d = scene([{ x: 10, input: R }, { x: 10.8, input: R }, { x: 11.6, ruben: true, input: L }]);
      expect(d.every(still)).toBe(true);
    });
  });

  it("a friend carrying a rider weighs 2: a friend cannot shove him, Ruben can and the rider rides along", () => {
    for (const ruben of [false, true]) {
      const w = world(def(flat), 3, ruben ? 0 : -1);
      stand(w, 0, 10, FLOOR);
      stand(w, 1, 10.8, FLOOR);
      w.placeBody(2, 10.8, FLOOR - 2 * H);
      run(w, 5);
      expect(w.bodies[2]!.support).toMatchObject({ kind: "collider", body: 1 });
      const x1 = w.bodies[1]!.x;
      run(w, sec(1), () => [R, 0, 0]);
      expect(noOverlap(w)).toBe(true);
      if (!ruben) {
        expect(w.bodies[1]!.x).toBe(x1);
        continue;
      }
      expect(w.bodies[1]!.x - x1).toBeGreaterThan(1.5);
      expect(w.bodies[2]!.support).toMatchObject({ kind: "collider", body: 1 });
      expect(w.bodies[2]!.x - w.bodies[1]!.x).toBeCloseTo(0, 6);
    }
  });

  it("a rider whose head meets a lip stays behind and drops off the shoved base", () => {
    // A block at head height of the rider (row 8: y 8-9), clear of the base (y 9.1-10).
    const rows = room(40, 12, (set) => set(14, 8, "#"));
    const w = world(def(rows), 3, 0);
    stand(w, 0, 10, FLOOR);
    stand(w, 1, 10.8, FLOOR);
    w.placeBody(2, 10.8, FLOOR - 2 * H);
    run(w, 5);
    run(w, sec(2), () => [R, 0, 0]);
    expect(noOverlap(w)).toBe(true);
    expect(w.bodies[1]!.x).toBeGreaterThan(14);
    // The rider never went into the block.
    expect(w.bodies[2]!.x + W).toBeLessThanOrEqual(14 + 1e-6);
    expect(w.bodies[2]!.support).not.toMatchObject({ kind: "collider", body: 1 });
  });

  it("an anchor holding a hanging friend weighs 2: one friend cannot shove it, Ruben can", () => {
    // A ledge from x 20 (top at 14); the anchor on it, its friend hanging over the edge.
    const rows: string[] = [];
    for (let y = 0; y < 27; y++) {
      let r = "";
      for (let x = 0; x < 40; x++) r += y === 0 || x === 0 || x === 39 || y >= 20 || (x >= 20 && y >= 14) ? "#" : ".";
      rows.push(r);
    }
    rows[19] = `${rows[19]!.slice(0, 2)}S${rows[19]!.slice(3)}`;
    const drift = (pusher: number, press: boolean) => {
      const w = new CoopWorld(parseCoopLevel(def(rows)), team(3, pusher === 2 ? 2 : -1));
      stand(w, 1, 21.5, 14);
      w.placeBody(0, 19.1, 14 + 3.4);
      stand(w, 2, 22.3, 14);
      run(w, 60);
      expect(w.bodies[0]!.grounded, "hanging").toBe(false);
      expect(w.weightOf(1)).toBe(2);
      const x0 = w.bodies[1]!.x;
      run(w, sec(1), () => [0, 0, press ? L : 0]);
      return x0 - w.bodies[1]!.x;
    };
    // A friend leaning on the anchor changes nothing to its slow slide towards the void.
    expect(Math.abs(drift(-1, true) - drift(-1, false))).toBeLessThan(0.01);
    // Ruben (2) shoves it (2): much faster than the slide.
    expect(drift(2, true) - drift(2, false)).toBeGreaterThan(0.3);
  });

  it("a train against a wall or a crate goes nowhere, and the crate does not move", () => {
    // Wall: two friends against the right wall, Ruben shoving.
    let d = scene([{ x: 36.6, ruben: true, input: R }, { x: 37.4 }, { x: 38.2 - 1e-9 }]);
    expect(d.every((v) => Math.abs(v) < 1e-6)).toBe(true);

    const rows = room(40, 12, (set) => set(14, 9, "c"));
    const w = world(def(rows, { c: { kind: "crate", need: 1 } }), 2, 0);
    stand(w, 0, 12.4, FLOOR);
    stand(w, 1, 13.2, FLOOR);
    run(w, sec(1), () => [R, 0]);
    expect(w.crates[0]!.x).toBe(14);
    expect(w.bodies[1]!.x).toBeCloseTo(13.2, 9);
    expect(noOverlap(w)).toBe(true);
    d = [w.bodies[0]!.x - 12.4];
    expect(Math.abs(d[0]!)).toBeLessThan(1e-6);
  });

  it("an idle friend in a crate's row is a wall for it, even with the others shoving him", () => {
    const rows = room(40, 12, (set) => set(14, 9, "c"));
    const w = world(def(rows, { c: { kind: "crate", need: 2 } }), 3);
    stand(w, 0, 13.2, FLOOR);
    stand(w, 1, 12.4, FLOOR);
    stand(w, 2, 11.6, FLOOR);
    run(w, sec(1.5), () => [0, R, R]);
    expect(w.crates[0]!.x).toBe(14);
    expect(w.bodies[0]!.x).toBeCloseTo(13.2, 9);
  });

  it("a body in the air neither shoves nor is shoved, and stops a train", () => {
    // Friend 0 hops at friend 1 while pressing into him, under a low ceiling (he cannot get over
    // him): every hop restarts his lean.
    const low = room(40, 12, (set) => {
      for (let x = 5; x < 30; x++) set(x, 8, "#");
    });
    let w = world(def(low), 2);
    stand(w, 0, 10, FLOOR);
    stand(w, 1, 10.8, FLOOR);
    let lean = 0;
    run(w, sec(1.5), (s) => {
      lean = Math.max(lean, w.bodies[0]!.leanSteps);
      return [R | (s % 12 === 0 ? BIT_JUMP | BIT_JUMP_PRESS : 0), 0];
    });
    expect(lean).toBeGreaterThan(0);
    expect(lean).toBeLessThan(SHOVE_LEAN_STEPS);
    expect(w.bodies[1]!.x).toBe(10.8);

    // Ruben shoves friend 1 towards friend 2, who jumps in place: friend 2 never moves sideways
    // and nobody goes through anybody.
    w = world(def(flat), 3, 0);
    stand(w, 0, 10, FLOOR);
    stand(w, 1, 10.8, FLOOR);
    stand(w, 2, 11.6, FLOOR);
    let lastX = w.bodies[2]!.x;
    let wasGrounded = true;
    let clean = true;
    let airMoves = 0;
    let airSteps = 0;
    run(w, sec(3), (s) => {
      if (!noOverlap(w)) clean = false;
      const b = w.bodies[2]!;
      if (s > 0 && !b.grounded) {
        // In the air with no key held and no speed of its own (jumping off a moving head keeps
        // some): nothing moves it sideways.
        airSteps++;
        if (b.x !== lastX && !wasGrounded && b.vx === 0) airMoves++;
      }
      lastX = b.x;
      wasGrounded = b.grounded;
      return [R, 0, s % 90 === 0 ? BIT_JUMP | BIT_JUMP_PRESS : 0];
    });
    expect(clean).toBe(true);
    expect(airSteps).toBeGreaterThan(30);
    expect(airMoves).toBe(0);
  });

  it("a shove can take a friend over the edge of a pit: the death is the shover's", () => {
    const pit = room(40, 12, (set) => {
      for (const x of [16, 17, 18]) for (const y of [10, 11]) set(x, y, ".");
    });
    const w = world(def(pit), 2);
    stand(w, 0, 14.2, FLOOR);
    stand(w, 1, 15.0, FLOOR);
    const ev = run(w, sec(3), () => [R, 0]);
    const death = ev.find((e) => e.kind === "death") as Extract<CoopEvent, { kind: "death" }> | undefined;
    expect(death).toMatchObject({ victim: 1, blame: 0, why: "shove", cause: "fall" });
    expect(w.stats.caused[0]).toBe(1);
    expect(w.stats.own[1]).toBe(0);
    expect(deathQuip(death!, ["Léo", "Inès"], 1)).toContain("Léo");
    expect(coopTitles(w.stats).find((t) => t.id === "traitor")?.holders).toEqual([0]);
  });

  it("a shove can push a friend into spikes: the death is the shover's", () => {
    const rows = room(40, 12, (set) => set(16, 9, "v"));
    const w = world(def(rows, { v: { kind: "spikes", dir: "up" } }), 2);
    stand(w, 0, 14.2, FLOOR);
    stand(w, 1, 15.0, FLOOR);
    const ev = run(w, sec(3), () => [R, 0]);
    expect(ev.find((e) => e.kind === "death")).toMatchObject({ victim: 1, blame: 0, why: "shove", cause: "hazard" });
  });

  it("walking into spikes on one's own long after a shove is one's own fault", () => {
    const rows = room(40, 12, (set) => set(15, 9, "v"));
    const w = world(def(rows, { v: { kind: "spikes", dir: "up" } }), 2);
    stand(w, 0, 10, FLOOR);
    stand(w, 1, 10.8, FLOOR);
    run(w, sec(1), () => [R, 0]);
    run(w, sec(1), () => [0, 0]);
    const ev = run(w, sec(3), () => [0, R]);
    expect(ev.find((e) => e.kind === "death")).toMatchObject({ victim: 1, blame: 1, why: "self" });
  });

  it("a shove never takes a rope link past its stop", () => {
    const wide = room(60, 12);
    const w = world(def(wide), 3);
    stand(w, 0, 10, FLOOR);
    // Friend 1 a little short of the stop from friend 0; friend 2 between them shoves him away.
    stand(w, 1, 10 + ROPE_MAX_LENGTH - 0.3, FLOOR);
    stand(w, 2, 10 + ROPE_MAX_LENGTH - 0.3 - W, FLOOR);
    let worst = 0;
    let shoved = false;
    run(w, sec(3), () => {
      worst = Math.max(worst, w.rope[0]!.length);
      if (w.bodies[2]!.leanSteps >= SHOVE_LEAN_STEPS) shoved = true;
      return [0, 0, R];
    });
    expect(shoved).toBe(true);
    expect(worst).toBeLessThanOrEqual(ROPE_MAX_LENGTH + 1e-6);
  });

  it("the same scene with the players in another order gives the same positions, exactly", () => {
    // Ruben shoves two idle friends.
    const xs = [10, 10.8, 11.6];
    const inputs = [R, 0, 0];
    const play = (perm: number[]) => {
      // perm[k]: the body index of scene body k.
      const n = perm.length;
      const w = new CoopWorld(parseCoopLevel(def(flat), n), Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isRuben: i === perm[0] })));
      perm.forEach((b, k) => stand(w, b, xs[k]!, FLOOR));
      run(w, sec(1.5), () => {
        const bits = new Array<number>(n).fill(0);
        perm.forEach((b, k) => (bits[b] = inputs[k]!));
        return bits;
      });
      return perm.map((b) => [w.bodies[b]!.x, w.bodies[b]!.y]);
    };
    const a = play([0, 1, 2]);
    expect(a[1]![0]! - 10.8).toBeGreaterThan(0.5);
    for (const perm of [
      [2, 0, 1],
      [1, 2, 0],
      [2, 1, 0],
    ]) {
      expect(play(perm)).toEqual(a);
    }
  });

  it("a « shove » event fires once per shove, and not again after a save and load in the middle of it", () => {
    const w = world(def(flat), 2);
    stand(w, 0, 10, FLOOR);
    stand(w, 1, 10.8, FLOOR);
    const shoves = (ev: CoopEvent[]) => ev.filter((e) => e.kind === "shove");
    const first = run(w, sec(0.4), () => [R, 0]);
    expect(shoves(first)).toEqual([{ kind: "shove", body: 1, by: 0 }]);
    const saved = JSON.parse(JSON.stringify(w.save()));
    expect(saved.bodies[0].leanSteps).toBe(SHOVE_LEAN_STEPS + 1);
    const copy = world(def(flat), 2);
    copy.load(saved);
    expect(shoves(run(copy, sec(0.5), () => [R, 0]))).toEqual([]);
    expect(shoves(run(w, sec(0.5), () => [R, 0]))).toEqual([]);
    expect(copy.hash()).toBe(w.hash());
    // Let go, then lean again: a new shove.
    run(w, 5);
    expect(shoves(run(w, sec(0.5), () => [R, 0]))).toHaveLength(1);
  });

  it("is deterministic and survives a save and load, lean included", () => {
    // Everyone spawned touching, holding a direction (or nothing) for 0.3 to 0.8 s at a time.
    const n = 5;
    let seed = 12345;
    const rnd = () => {
      seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
      return seed / 4294967296;
    };
    const plan: number[][] = [];
    const held = new Array<number>(n).fill(0);
    const left = new Array<number>(n).fill(0);
    for (let s = 0; s < 1600; s++) {
      plan.push(
        held.map((_, i) => {
          if (left[i]! <= 0) {
            left[i] = sec(0.3) + Math.floor(rnd() * sec(0.5));
            held[i] = [0, R, L, R, L][Math.floor(rnd() * 5)]!;
          }
          left[i] = left[i]! - 1;
          return held[i]!;
        }),
      );
    }
    const make = () => {
      const w = new CoopWorld(parseCoopLevel(sandboxLevel, n), team(n, n - 1));
      const s = w.level.spawns[0]!;
      for (let i = 0; i < n; i++) w.placeBody(i, s.x + 0.1 + i * W, s.y + 1 - H);
      return w;
    };
    const a = make();
    const b = make();
    let shoves = 0;
    let saved: ReturnType<CoopWorld["save"]> | null = null;
    for (let s = 0; s < plan.length; s++) {
      a.step(plan[s]!);
      b.step(plan[s]!);
      shoves += a.events.filter((e) => e.kind === "shove").length;
      if (s === 800) saved = JSON.parse(JSON.stringify(a.save()));
      if (s % 100 === 0) expect(a.hash()).toBe(b.hash());
    }
    expect(a.hash()).toBe(b.hash());
    expect(shoves).toBeGreaterThan(0);
    const c = make();
    c.load(saved!);
    for (let s = 801; s < plan.length; s++) c.step(plan[s]!);
    expect(c.save()).toEqual(a.save());
  });

  it("a predicted shove matches the server's bit for bit", () => {
    const level = parseCoopLevel(def(flat), 2);
    const players = team(2, 0);
    const server = new CoopWorld(level, players);
    stand(server, 0, 10, FLOOR);
    stand(server, 1, 10.8, FLOOR);
    // The snapshot lands in the middle of Ruben's lean.
    for (let t = 0; t < 12; t++) server.step([R, 0]);
    const predictor = new CoopPredictor(new CoopWorld(level, players), 1);
    predictor.onSnapshot(server.tick, decodeWorld(encodeWorld(server.save())), [R, 0], [], [0, 0]);
    predictor.advanceTo(server.tick + 90);
    for (let t = 0; t < 90; t++) server.step([R, 0]);
    expect(server.bodies[1]!.x).toBeGreaterThan(11.5);
    expect(predictor.world.hash()).toBe(server.hash());
  });

  it("the snapshot carries each body's lean (version 5)", () => {
    const w = world(def(flat), 2);
    stand(w, 0, 10, FLOOR);
    stand(w, 1, 10.8, FLOOR);
    run(w, 17, () => [R, 0]);
    const bytes = encodeWorld(w.save());
    expect(bytes[0]).toBe(5);
    const back = decodeWorld(bytes);
    expect(back.bodies[0]!.leanSteps).toBe(17);
    expect(back).toEqual(w.save());
    const copy = world(def(flat), 2);
    copy.load(back);
    expect(copy.hash()).toBe(w.hash());
  });

  // --- Review fixes (2026-11-30) ---------------------------------------------------------------

  type Death = Extract<CoopEvent, { kind: "death" }>;
  const deathOf = (ev: CoopEvent[]) => ev.find((e): e is Death => e.kind === "death");

  it("a lean that moves nobody blames nobody: the trapdoor's death stays the plate's", () => {
    // A plate at 11 holds inverted gates at 14 and 15 shut over lava; a wall at (15, 9) stops any shove.
    const rows = room(32, 12, (set) => {
      set(11, 10, "a");
      set(14, 10, "g");
      set(15, 10, "g");
      set(14, 11, "~");
      set(15, 11, "~");
      set(15, 9, "#");
    });
    const legend: Record<string, ThingDef> = { a: { kind: "plate", need: 1, link: "L" }, g: { kind: "gate", link: "L", inverted: true } };
    const blame = (press: boolean) => {
      const w = world(def(rows, legend), 3, 1);
      stand(w, 1, 11.1, FLOOR); // Ruben on the plate
      stand(w, 0, 7, FLOOR);
      stand(w, 2, 5, FLOOR);
      run(w, 2);
      stand(w, 0, 14.2, FLOOR); // on the trapdoor, against the wall
      stand(w, 2, 13.4, FLOOR); // leaning on him
      run(w, 2);
      const x0 = w.bodies[0]!.x;
      run(w, sec(0.5), () => [0, 0, press ? R : 0]);
      expect(w.bodies[0]!.x).toBe(x0);
      stand(w, 1, 10.1, FLOOR); // Ruben steps off the plate
      return deathOf(run(w, sec(1), () => [0, 0, press ? R : 0]));
    };
    expect(blame(false)).toMatchObject({ victim: 0, blame: 1, why: "plate" });
    expect(blame(true)).toMatchObject({ victim: 0, blame: 1, why: "plate" });
  });

  it("a rider who walks off a shoved base's head into spikes by himself dies by his own doing", () => {
    for (const shove of [false, true]) {
      const rows = room(40, 12, (set) => {
        for (const x of [13, 14]) set(x, 9, "v");
      });
      const w = world(def(rows, { v: { kind: "spikes", dir: "up" } }), 3, 0);
      stand(w, 0, 10, FLOOR); // Ruben
      stand(w, 1, 10.8, FLOOR); // the base
      w.placeBody(2, 10.8, FLOOR - 2 * H); // the rider
      run(w, 5);
      const ev = run(w, sec(2), (s) => [shove && s < sec(0.4) ? R : 0, 0, s > sec(0.3) ? R : 0]);
      expect(deathOf(ev), `shove ${shove}`).toMatchObject({ victim: 2, blame: 2, why: "self" });
    }
  });

  it("a shoved friend who then walks into spikes himself dies by his own doing", () => {
    const rows = room(40, 12, (set) => set(17, 9, "v"));
    const w = world(def(rows, { v: { kind: "spikes", dir: "up" } }), 2);
    stand(w, 0, 14.2, FLOOR);
    stand(w, 1, 15.0, FLOOR);
    let walking = false;
    const ev = run(w, sec(2), () => {
      if (w.bodies[1]!.x >= 16.1) walking = true;
      return walking ? [0, R] : [R, 0];
    });
    expect(walking).toBe(true);
    expect(deathOf(ev)).toMatchObject({ victim: 1, blame: 1, why: "self" });
  });

  it("a shove off a ledge is on the heaviest of the row pushing (Ruben behind a friend)", () => {
    const pit = room(40, 12, (set) => {
      for (const x of [17, 18, 19]) for (const y of [10, 11]) set(x, y, ".");
    });
    const w = world(def(pit), 4, 0);
    stand(w, 0, 13.4, FLOOR); // Ruben, behind
    stand(w, 1, 14.2, FLOOR); // a friend in front of him (1 alone could not shove 2)
    stand(w, 2, 15.0, FLOOR);
    stand(w, 3, 15.8, FLOOR);
    const ev = run(w, sec(3), () => [R, R, 0, 0]);
    expect(deathOf(ev)).toMatchObject({ victim: 3, blame: 0, why: "shove" });
    const upToDeath = ev.slice(0, ev.findIndex((e) => e.kind === "death"));
    expect(upToDeath.filter((e) => e.kind === "shove")).toEqual([{ kind: "shove", body: 2, by: 0 }]);
  });

  it("the « shove » event fires when the shove starts, even after a stalemate or with a helper joining", () => {
    const shoves = (ev: CoopEvent[]) => ev.filter((e) => e.kind === "shove");
    // A stalemate, then the friend in front lets go.
    let w = world(def(flat), 2);
    stand(w, 0, 10, FLOOR);
    stand(w, 1, 10.8, FLOOR);
    expect(shoves(run(w, sec(1), () => [R, L]))).toEqual([]);
    const x1 = w.bodies[1]!.x;
    expect(shoves(run(w, sec(1), () => [R, 0]))).toEqual([{ kind: "shove", body: 1, by: 0 }]);
    expect(w.bodies[1]!.x - x1).toBeGreaterThan(1);
    // A friend leans on Ruben (too heavy), a second friend comes and helps: one event.
    w = world(def(flat), 3, 2);
    stand(w, 0, 10, FLOOR);
    stand(w, 2, 10 + W, FLOOR);
    stand(w, 1, 6, FLOOR);
    const r0 = w.bodies[2]!.x;
    const ev = run(w, sec(2), (s) => [R, s >= 60 ? R : 0, 0]);
    expect(w.bodies[2]!.x - r0).toBeGreaterThan(1);
    expect(shoves(ev)).toHaveLength(1);
    expect(shoves(ev)[0]).toMatchObject({ body: 2 });
  });

  it("a shove never drives a body further into one it already overlaps", () => {
    const ovx = (w: CoopWorld, i: number, j: number) => Math.min(w.bodies[i]!.x, w.bodies[j]!.x) + W - Math.max(w.bodies[i]!.x, w.bodies[j]!.x);
    // A against the left wall, B overlapping him by 0.01, P shoving B into him.
    for (const aIn of [0, L]) {
      const w = world(def(flat), 3);
      stand(w, 0, 1, FLOOR);
      stand(w, 1, 1 + W - 0.01, FLOOR);
      stand(w, 2, 1 + 2 * W - 0.01, FLOOR);
      run(w, sec(2), () => [aIn, 0, L]);
      expect(ovx(w, 0, 1)).toBeLessThanOrEqual(0.01 + 1e-9);
    }
    // Ruben shoves two friends overlapping by 0.02 into the wall.
    const w = world(def(flat), 3, 2);
    stand(w, 0, 1, FLOOR);
    stand(w, 1, 1 + W - 0.02, FLOOR);
    stand(w, 2, 1 + 2 * W - 0.02, FLOOR);
    run(w, sec(3), () => [0, 0, L]);
    expect(ovx(w, 0, 1)).toBeLessThanOrEqual(0.02 + 1e-9);
    expect(w.bodies[1]!.x).toBeGreaterThan(1.5);
  });

  it("the shove weighs bodies from the saved state: a reload the step after a door entry from a friend's head changes nothing", () => {
    const rows = room(40, 12, (set) => {
      set(20, 8, "D");
      set(20, 9, "D");
      set(19, 8, "K");
    });
    const level = parseCoopLevel(def(rows), 3);
    const players = team(3);
    const live = new CoopWorld(level, players);
    live.placeBody(0, 18.8, FLOOR - H); // leans on k the whole time
    live.placeBody(1, 19.6, FLOOR - H); // k, by the door
    live.placeBody(2, 19.6, FLOOR - 2 * H); // on k's head: takes the key, opens the door, goes in
    const ENTER = 80;
    const inputs = (s: number) => [R, 0, s === ENTER ? BIT_DOWN | BIT_DOWN_PRESS : 0];
    for (let s = 0; s < 140; s++) {
      const client = new CoopWorld(level, players);
      client.load(decodeWorld(encodeWorld(live.save())));
      live.step(inputs(s));
      client.step(inputs(s));
      expect(client.hash(), `step ${s}`).toBe(live.hash());
    }
    expect(live.inside[2]).toBe(true);
    expect(live.bodies[1]!.x).toBeGreaterThan(19.7);
  });

  it("a friend straddling two heads weighs on the one he stands on most, whatever the players' order", () => {
    // P shoves L leftwards; S stands across both heads.
    const narrow = room(26, 12);
    for (const sx of [10.8, 11.0, 11.2]) {
      const trial = (order: string[]) => {
        const w = new CoopWorld(parseCoopLevel(def(narrow), 3), order.map((r) => ({ name: r, isRuben: false })));
        const at = (r: string) => order.indexOf(r);
        w.placeBody(at("L"), 10.6, FLOOR - H);
        w.placeBody(at("P"), 11.4, FLOOR - H);
        w.placeBody(at("S"), sx, FLOOR - 2 * H);
        run(w, sec(1), () => order.map((r) => (r === "P" ? L : 0)));
        return ["L", "P", "S"].map((r) => [w.bodies[at(r)]!.x, w.bodies[at(r)]!.y]);
      };
      const a = trial(["P", "L", "S"]);
      for (const order of [["L", "P", "S"], ["S", "P", "L"], ["S", "L", "P"], ["L", "S", "P"], ["P", "S", "L"]]) {
        expect(trial(order), `S at ${sx}, ${order.join("")}`).toEqual(a);
      }
      // Mostly over L: L weighs 2 and one friend cannot shove him; mostly over P: L is shoved.
      if (sx < 11) expect(a[0]![0]).toBe(10.6);
      if (sx > 11) expect(a[0]![0]).toBeLessThan(10);
    }
  });

  it("a body on the floor cannot shove a friend standing on a head beside it (not level with it)", () => {
    // A notch one cell deep: Ruben in it, a friend on his head (feet 0.1 above the floor's top).
    const rows = room(40, 12, (set) => {
      for (let x = 1; x < 39; x++) set(x, 9, "#");
      set(20, 9, ".");
      set(2, 8, "S");
    });
    const w = world(def(rows), 3, 1);
    stand(w, 1, 20.1, FLOOR); // Ruben in the notch
    w.placeBody(2, 20.1, FLOOR - 2 * H);
    stand(w, 0, 19.2, 9); // on the floor, touching the rider
    run(w, 5);
    expect(w.bodies[2]!.support).toMatchObject({ kind: "collider", body: 1 });
    const x2 = w.bodies[2]!.x;
    run(w, sec(1.5), () => [R, 0, 0]);
    expect(w.bodies[2]!.x).toBe(x2);
    expect(w.bodies[0]!.leanSteps).toBe(0);
  });

  it("coop06: a friend pressing into the tray tower from the upper floor shoves nobody into the fryer", () => {
    for (const n of [3, 4, 5]) {
      for (const rx of [41.5, 41.6, 41.8]) {
        const all = coop06Solution(n);
        const k = all.findIndex((p) => p.name === "3. Ruben steps down onto the tray");
        const climbers = all
          .slice(k + 1)
          .map((p) => p.name.match(/^3\. (F\d) climbs onto/)?.[1])
          .filter((r): r is string => r !== undefined);
        const [c1, c2] = climbers as [string, string];
        const phases: Phase[] = [
          ...all.slice(0, k + 1),
          {
            name: `Ruben at cx ${rx}`,
            do: { R: walk(rx, { jump: "never", tol: 0.05 }) },
            until: (w) => Math.abs(w.bodies[n - 1]!.cx - rx) < 0.08 && w.bodies[n - 1]!.grounded && Math.abs(w.bodies[n - 1]!.vx) < 0.05,
            timeout: 4,
          },
          { name: `${c1} climbs onto Ruben`, do: { [c1]: mount("R") }, timeout: 8 },
          { name: `${c2} presses into the tower`, do: { [c2]: hold(1) }, timeout: 3 },
        ];
        const r = runSolution(coop06, n, () => phases);
        expect(r.failure ?? "", `${n} players, Ruben at ${rx}`).toMatch(/presses into the tower: timed out/);
        expect(r.deaths).toBe(0);
        expect(roleOf(n - 1, n)).toBe("R");
      }
    }
  });
});
