/**
 * The things of « Les Défis » on the real physics: the checkpoint flag, the timed plate, A/B
 * spikes, the crumbling floor, the conveyor belt and the rising acid; their snapshots; and the
 * challenges' list and the session's next level within a set.
 */
import { describe, expect, it } from "vitest";
import { OVERVIEW_MAX_H, OVERVIEW_MAX_W, overviewBox } from "./deadlineCue";
import {
  BIT_JUMP,
  BIT_JUMP_PRESS,
  BIT_LEFT,
  BIT_RIGHT,
  COOP_CHALLENGES,
  COOP_DT,
  COOP_LEVELS,
  COOP_PLAYABLE,
  CoopWorld,
  coopLevelProblems,
  decodeWorld,
  encodeWorld,
  levelSetOf,
  nextInSet,
  parseCoopLevel,
  PROPS,
  type CoopEvent,
  type CoopLevelDef,
  type ThingDef,
} from "@game/shared/coop";

const H = 0.9;

/** A closed room `w` x `h`: walls, a ceiling and a two-row floor (top at y = h - 2); S at (2, h - 3). */
function room(w: number, h: number, draw: (set: (x: number, y: number, c: string) => void) => void = () => {}): string[] {
  const g: string[][] = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (y === 0 || y >= h - 2 || x === 0 || x === w - 1 ? "#" : ".")));
  g[h - 3]![2] = "S";
  g[h - 3]![w - 3] = "D";
  g[h - 4]![w - 3] = "D";
  draw((x, y, c) => {
    g[y]![x] = c;
  });
  return g.map((r) => r.join(""));
}

function def(rows: string[], legend: Record<string, ThingDef> = {}, extra: Partial<CoopLevelDef> = {}): CoopLevelDef {
  return { id: "t", name: "t", rows, legend, ...extra };
}

function world(d: CoopLevelDef, n: number): CoopWorld {
  return new CoopWorld(parseCoopLevel(d, n), Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isRuben: i === n - 1 })));
}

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
const deaths = (ev: CoopEvent[]) => ev.filter((e) => e.kind === "death");

describe("the challenges' list", () => {
  it("twenty challenges after the story; a cleared level offers the next of its own set", () => {
    expect(COOP_CHALLENGES.length).toBe(20);
    expect(COOP_PLAYABLE.slice(0, COOP_LEVELS.length)).toEqual(COOP_LEVELS);
    expect(new Set(COOP_PLAYABLE.map((l) => l.id)).size).toBe(COOP_PLAYABLE.length);
    COOP_CHALLENGES.forEach((c, i) => expect(c.id).toBe(`defi${String(i + 1).padStart(2, "0")}`));
    const story = COOP_LEVELS.length;
    const total = COOP_PLAYABLE.length;
    expect(levelSetOf(0)).toBe("story");
    expect(levelSetOf(story)).toBe("defis");
    expect(nextInSet(2, total)).toBe(3);
    // The story's finale stays there; the first challenge never comes after it.
    expect(nextInSet(story - 1, total)).toBe(story - 1);
    expect(nextInSet(story, total)).toBe(story + 1);
    expect(nextInSet(total - 1, total)).toBe(total - 1);
    for (const c of COOP_CHALLENGES) expect(c.tags, c.id).toBeTruthy();
  });
});

describe("timed plate", () => {
  const rows = room(30, 12, (set) => {
    set(6, 10, "a");
    set(7, 10, "a");
    for (let y = 6; y < 10; y++) set(15, y, "g");
  });
  it("stays active `timer` seconds after its weight is gone, then the gate shuts", () => {
    const w = world(def(rows, { a: { kind: "plate", need: 1, link: "L", timer: 2 }, g: { kind: "gate", link: "L" } }), 2);
    stand(w, 0, 6.1, 10);
    stand(w, 1, 2, 10);
    run(w, 3);
    expect(w.props.gates[0]!.open).toBe(true);
    stand(w, 0, 10, 10);
    run(w, sec(1.8));
    expect(w.props.plates[0]!.active).toBe(true);
    expect(w.props.gates[0]!.open).toBe(true);
    run(w, sec(0.4));
    expect(w.props.plates[0]!.active).toBe(false);
    expect(w.props.gates[0]!.open).toBe(false);
  });
});

describe("A/B spikes", () => {
  // Switch at (5, 6), floor spikes of group B at x 8-9 (on the floor, row 9), group A at x 14.
  const rows = room(24, 12, (set) => {
    set(5, 6, "s");
    set(8, 9, "b");
    set(9, 9, "b");
    set(14, 9, "a");
  });
  const legend: Record<string, ThingDef> = {
    s: { kind: "switch" },
    b: { kind: "spikes", dir: "up", group: "B" },
    a: { kind: "spikes", dir: "up", group: "A" },
  };
  it("only the active group's spikes kill; a hit swaps them at once (under whoever stands there)", () => {
    expect(coopLevelProblems(def(rows, legend), 2)).toEqual([]);
    const w = world(def(rows, legend), 2);
    stand(w, 0, 8.4, 10);
    stand(w, 1, 4.6, 10);
    expect(deaths(run(w, sec(0.5)))).toEqual([]);
    // Ruben jumps into the switch: B comes out under the friend.
    const ev = run(w, sec(1), (s) => [0, s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : s < 20 ? BIT_JUMP : 0]);
    expect(w.props.active === "B" || deaths(ev).length > 0).toBe(true);
    expect(deaths(ev)[0]).toMatchObject({ victim: 0, cause: "hazard" });
  });
  it("the A spikes kill at the start, not after the swap", () => {
    const w = world(def(rows, legend), 2);
    stand(w, 0, 14.1, 10);
    stand(w, 1, 2, 10);
    expect(deaths(run(w, 3)).length).toBe(1);
  });
  it("a switch is required", () => {
    const rows2 = room(24, 12, (set) => set(8, 9, "b"));
    expect(coopLevelProblems(def(rows2, { b: legend.b! }), 2).join()).toMatch(/without a switch/);
  });
});

describe("crumbling floor", () => {
  // A 3-wide crumbling floor at x 10-12 over the void (a fall out of the level).
  const fixed = room(24, 12, (set) => {
    set(10, 10, "c");
    set(11, 10, "c");
    set(12, 10, "c");
    set(10, 11, ".");
    set(11, 11, ".");
    set(12, 11, ".");
  });
  it("gives way `delay` after a body steps on it, whatever stands there, then comes back once free", () => {
    const w = world(def(fixed, { c: { kind: "crumble" } }), 2);
    stand(w, 0, 10.5, 10);
    stand(w, 1, 3, 10);
    run(w, sec(PROPS.crumbleDelay - 0.1));
    const c = w.props.crumbles[0]!;
    expect(c.broken).toBe(false);
    expect(w.bodies[0]!.grounded).toBe(true);
    // The friend steps off: it gives way all the same.
    stand(w, 0, 6, 10);
    const ev = run(w, sec(0.2));
    expect(c.broken).toBe(true);
    expect(ev.some((e) => e.kind === "crack")).toBe(true);
    run(w, sec(PROPS.crumbleBack + 0.1));
    expect(c.broken).toBe(false);
  });
  it("a body on it falls through when it goes", () => {
    const w = world(def(fixed, { c: { kind: "crumble" } }), 1);
    stand(w, 0, 10.5, 10);
    const ev = run(w, sec(PROPS.crumbleDelay + 1));
    expect(deaths(ev)[0]).toMatchObject({ victim: 0, cause: "fall" });
  });
  it("snapshots carry it", () => {
    const w = world(def(fixed, { c: { kind: "crumble" } }), 2);
    stand(w, 0, 10.5, 10);
    run(w, sec(0.3));
    const copy = world(def(fixed, { c: { kind: "crumble" } }), 2);
    copy.load(decodeWorld(encodeWorld(w.save())));
    run(w, sec(1));
    run(copy, sec(1));
    expect(copy.hash()).toBe(w.hash());
  });
});

describe("conveyor belt", () => {
  // A belt to the left at x 8-15 in the floor's top row.
  const rows = room(30, 12, (set) => {
    for (let x = 8; x <= 15; x++) set(x, 10, "b");
  });
  it("carries an idle body towards its way; walking against it is slower but works", () => {
    const w = world(def(rows, { b: { kind: "belt", dir: -1 } }), 1);
    stand(w, 0, 12, 10);
    const x0 = w.bodies[0]!.x;
    run(w, sec(1));
    expect(x0 - w.bodies[0]!.x).toBeCloseTo(PROPS.beltSpeed, 0);
    // Walking right against it gets off its far end.
    run(w, sec(2), () => [BIT_RIGHT]);
    expect(w.bodies[0]!.x).toBeGreaterThan(16);
  });
  it("a crate on it rides it", () => {
    const rows2 = room(30, 12, (set) => {
      for (let x = 8; x <= 15; x++) set(x, 10, "b");
      set(13, 9, "k");
    });
    const w = world(def(rows2, { b: { kind: "belt", dir: -1 }, k: { kind: "crate", need: 1 } }), 1);
    stand(w, 0, 20, 10);
    run(w, sec(1.5));
    expect(w.crates[0]!.x).toBeLessThan(10.5);
  });
});

describe("rising acid", () => {
  const rows = room(20, 30, (set) => {
    // A ledge high up at x 10-14, row 8.
    for (let x = 10; x <= 14; x++) set(x, 8, "#");
  });
  const acid = { y0: 28, delay: 1, speed: { "2+": 4 } };
  it("rises after its delay and kills what it reaches; never above its top", () => {
    const w = world(def(rows, {}, { acid }), 2);
    stand(w, 0, 3, 28);
    stand(w, 1, 5, 28);
    expect(deaths(run(w, sec(0.9)))).toEqual([]);
    const ev = run(w, sec(0.5));
    expect(deaths(ev)[0]).toMatchObject({ cause: "deadline" });
    const w2 = world(def(rows, {}, { acid: { ...acid, top: 20 } }), 2);
    expect(w2.props.acidY(sec(100))).toBe(20);
  });
});

describe("checkpoint flag", () => {
  // Flag zone at x 14-19 (rows 8-9), spikes at x 24, the start at x 2.
  const rows = room(30, 12, (set) => {
    for (let x = 14; x <= 19; x++) for (let y = 8; y <= 9; y++) set(x, y, "f");
    set(8, 6, "s");
    for (let y = 6; y < 10; y++) set(22, y, "g");
    set(10, 10, "p");
    set(24, 9, "^");
  });
  const legend: Record<string, ThingDef> = {
    f: { kind: "flag", wall: 12 },
    s: { kind: "switch" },
    g: { kind: "gate", link: "L" },
    p: { kind: "plate", need: 1, link: "L", latch: true },
  };
  it("once the whole team stands in it, a death brings everyone back there, the things as they were then", () => {
    expect(coopLevelProblems(def(rows, legend), 3)).toEqual([]);
    const w = world(def(rows, legend), 3);
    // The latched plate opens the gate; then everyone walks into the flag.
    stand(w, 0, 10.1, 10);
    stand(w, 1, 4, 10);
    stand(w, 2, 6, 10);
    run(w, 3);
    expect(w.props.gates[0]!.open).toBe(true);
    stand(w, 0, 15, 10);
    stand(w, 1, 16, 10);
    const ev = run(w, 2);
    expect(w.props.checkpoint).toBe(-1);
    stand(w, 2, 17, 10);
    expect(run(w, 2).concat(ev).some((e) => e.kind === "flag")).toBe(true);
    expect(w.props.checkpoint).toBe(0);
    // Someone dies on the spikes: back at the flag, the gate still open (the latch kept).
    stand(w, 0, 24, 10);
    run(w, sec(3));
    expect(w.attempt).toBe(2);
    for (const b of w.bodies) expect(b.x).toBeGreaterThanOrEqual(14);
    expect(w.props.gates[0]!.open).toBe(true);
    // A snapshot carries the checkpoint.
    const copy = world(def(rows, legend), 3);
    copy.load(decodeWorld(encodeWorld(w.save())));
    expect(copy.props.checkpoint).toBe(0);
    expect(copy.hash()).toBe(w.hash());
  });
  it("a flag needs room for the team", () => {
    const small = room(30, 12, (set) => {
      for (let x = 14; x <= 16; x++) set(x, 9, "f");
    });
    expect(coopLevelProblems(def(small, { f: { kind: "flag" } }), 2).join()).toMatch(/at least 5 wide/);
  });
  it("the wall starts again from the flag's `wall`", () => {
    const w = world(def(rows, legend, { deadline: { x0: 0, delay: 100, speed: { "2+": 1 } } }), 3);
    expect(w.props.deadlineX(0)).toBe(0);
    w.props.checkpoint = 0;
    w.props.restoreCheckpoint();
    expect(w.props.deadlineX(0)).toBe(12);
  });
  it("a flag with a `turn` sends the wall back the other way at once, from its `wall`, after the delay", () => {
    const turning = { ...legend, f: { kind: "flag", wall: 26, turn: -1 } } as Record<string, ThingDef>;
    const w = world(def(rows, turning, { deadline: { x0: 0, delay: 1, speed: { "2+": 1 } } }), 3);
    expect(coopLevelProblems(def(rows, turning, { deadline: { x0: 0, delay: 1, speed: { "2+": 1 } } }), 3)).toEqual([]);
    run(w, sec(3));
    expect(w.props.deadlineX(w.levelTick)).toBeCloseTo(2, 1);
    for (const [i, x] of [15, 16, 17].entries()) stand(w, i, x, 10);
    run(w, 2);
    const t0 = w.levelTick;
    expect(w.props.wallDir).toBe(-1);
    // The delay again, then it comes from x 26 leftwards: what is right of its front dies.
    expect(w.props.deadlineX(t0 + sec(0.5))).toBeCloseTo(26);
    expect(w.props.deadlineX(t0 + sec(3))).toBeCloseTo(24, 1);
    expect(w.props.killsBox(24.5, 9, 0.8, 0.8, t0 + sec(3))).toBe("deadline");
    expect(w.props.killsBox(22.5, 9, 0.8, 0.8, t0 + sec(3))).toBe(null);
    // A restart at the flag: the wall again from 26, heading left.
    stand(w, 0, 27, 10);
    run(w, sec(4));
    expect(w.attempt).toBe(2);
    expect(w.props.wallDir).toBe(-1);
    expect(w.props.deadlineX(0)).toBe(26);
    // A snapshot carries the wall's leg.
    const copy = world(def(rows, turning, { deadline: { x0: 0, delay: 1, speed: { "2+": 1 } } }), 3);
    copy.load(decodeWorld(encodeWorld(w.save())));
    expect(copy.props.wallDir).toBe(-1);
    expect(copy.hash()).toBe(w.hash());
  });
  it("reaching a flag leaves the wall where it is; it starts again from the flag only at a restart", () => {
    const w = world(def(rows, legend, { deadline: { x0: 0, delay: 0, speed: { "2+": 1 } } }), 3);
    for (const [i, x] of [15, 16, 17].entries()) stand(w, i, x, 10);
    run(w, 2);
    expect(w.props.checkpoint).toBe(0);
    expect(w.props.deadlineX(sec(5))).toBeCloseTo(5);
    // A death: back at the flag, the wall at its `wall` again.
    stand(w, 0, 24, 10);
    run(w, sec(3));
    expect(w.attempt).toBe(2);
    expect(w.props.deadlineX(0)).toBe(12);
  });
  it("each flag is a checkpoint once, in whatever order the team reaches them", () => {
    // Two flags on the floor: h (x 4-9) comes first in the map, f (x 14-19) second.
    const two = room(30, 12, (set) => {
      for (let x = 14; x <= 19; x++) for (let y = 8; y <= 9; y++) set(x, y, "f");
      for (let x = 4; x <= 9; x++) for (let y = 8; y <= 9; y++) set(x, y, "h");
    });
    const w = world(def(two, { f: { kind: "flag" }, h: { kind: "flag" } }), 2);
    for (const [i, x] of [15, 16].entries()) stand(w, i, x, 10);
    run(w, 2);
    expect(w.props.checkpoint).toBe(1);
    for (const [i, x] of [5, 6].entries()) stand(w, i, x, 10);
    run(w, 2);
    expect(w.props.checkpoint).toBe(0);
    for (const [i, x] of [15, 16].entries()) stand(w, i, x, 10);
    run(w, 2);
    expect(w.props.checkpoint).toBe(0);
    expect(w.props.flagsReached).toBe(3);
  });
});

void BIT_LEFT;

describe("the overview on a long challenge", () => {
  it("frames the route ahead of the team, not the whole level", () => {
    const team = [{ x: 400, y: 120, w: 4, h: 2 }];
    const box = overviewBox(1200, 280, team);
    expect(box.w).toBe(OVERVIEW_MAX_W);
    expect(box.h).toBe(OVERVIEW_MAX_H);
    expect(box.x).toBe(390);
    expect(box.y).toBeLessThan(120);
    expect(box.y + box.h).toBeGreaterThan(122);
    // A level that fits is shown whole, as before.
    expect(overviewBox(88, 30, team)).toEqual({ x: 0, y: 0, w: 88, h: 30 });
    // At its edges, the box stays inside the level.
    expect(overviewBox(1200, 280, [{ x: 1195, y: 2, w: 2, h: 2 }])).toEqual({ x: 1200 - OVERVIEW_MAX_W, y: 0, w: OVERVIEW_MAX_W, h: OVERVIEW_MAX_H });
  });
});
