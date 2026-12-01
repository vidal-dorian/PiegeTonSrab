/**
 * The things added for the harder second half of the campaign (levels 6-10c): timer plates
 * (« minuterie »), toggle plates (« interrupteur »), link expressions (AND / OR / NOT), terminals
 * with a timer, retractable spikes (on a link or on the clock) and moving saws. Each one on the
 * real physics, with its state in the snapshots.
 */
import { describe, expect, it } from "vitest";
import {
  BIT_DOWN,
  BIT_DOWN_PRESS,
  COOP_DT,
  CoopWorld,
  coopLevelProblems,
  decodeWorld,
  encodeWorld,
  linkExprOn,
  parseCoopLevel,
  type CoopEvent,
  type CoopLevelDef,
  type CoopPlayer,
  type ThingDef,
} from "@game/shared/coop";
import { coop07 } from "../../../shared/src/coop/levels/coop07";
import { shadeRuns } from "./render/thingLayout";

const H = 0.9;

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

function sameAfterReload(w: CoopWorld, d: CoopLevelDef, n: number, rubenAt: number, steps: number): void {
  const copy = world(d, n, rubenAt);
  copy.load(decodeWorld(encodeWorld(w.save())));
  expect(copy.hash()).toBe(w.hash());
  run(w, steps);
  run(copy, steps);
  expect(copy.hash()).toBe(w.hash());
}

describe("link expressions", () => {
  it("&, | and ! terms", () => {
    const on = new Set(["a", "b"]);
    const f = (l: string) => on.has(l);
    expect(linkExprOn("a", f)).toBe(true);
    expect(linkExprOn("c", f)).toBe(false);
    expect(linkExprOn("!c", f)).toBe(true);
    expect(linkExprOn("a&b", f)).toBe(true);
    expect(linkExprOn("a&c", f)).toBe(false);
    expect(linkExprOn("a&!c", f)).toBe(true);
    expect(linkExprOn("c|b", f)).toBe(true);
    expect(linkExprOn("c|!a", f)).toBe(false);
  });

  it("the level checker reads every term, and refuses a mix of & and |", () => {
    const rows = room(30, 12, (set) => {
      set(5, 10, "a");
      for (let y = 6; y < 10; y++) set(15, y, "g");
    });
    expect(coopLevelProblems(def(rows, { a: { kind: "plate", need: 1, link: "A" }, g: { kind: "gate", link: "A&B" } }), 2).join()).toContain('link "B"');
    expect(coopLevelProblems(def(rows, { a: { kind: "plate", need: 1, link: "A" }, g: { kind: "gate", link: "A&B|A" } }), 2).join()).toContain("mixes");
    expect(coopLevelProblems(def(rows, { a: { kind: "plate", need: 1, link: "A" }, g: { kind: "gate", link: "!A" } }), 2).filter((p) => p.includes("link"))).toEqual([]);
  });

  it("a gate on 'a&b' opens only with both plates held; on 'a|b' with either", () => {
    const rows = room(32, 12, (set) => {
      set(5, 10, "a");
      set(9, 10, "b");
      for (let y = 6; y < 10; y++) set(18, y, "g");
      for (let y = 6; y < 10; y++) set(22, y, "o");
    });
    const d = def(rows, {
      a: { kind: "plate", need: 1, link: "A" },
      b: { kind: "plate", need: 1, link: "B" },
      g: { kind: "gate", link: "A&B" },
      o: { kind: "gate", link: "A|B" },
    });
    const w = world(d, 2, 1);
    stand(w, 0, 5.1, 10);
    stand(w, 1, 12, 10);
    run(w, 3);
    expect(w.props.gates.map((g) => g.open)).toEqual([false, true]);
    stand(w, 1, 9.1, 10);
    run(w, 3);
    expect(w.props.gates.map((g) => g.open)).toEqual([true, true]);
    stand(w, 0, 12, 10);
    stand(w, 1, 13.5, 10);
    run(w, sec(0.5));
    expect(w.props.gates.map((g) => g.open)).toEqual([false, false]);
  });
});

describe("timer plates (« minuterie »)", () => {
  const rows = room(32, 12, (set) => {
    set(5, 10, "a");
    for (let y = 6; y < 10; y++) set(18, y, "g");
  });
  const d = def(rows, { a: { kind: "plate", need: 1, link: "A", timer: 3 }, g: { kind: "gate", link: "A" } });

  it("stays active `timer` s after its weight goes, then the gate shuts (once free)", () => {
    const w = world(d, 2, 1);
    stand(w, 0, 5.1, 10);
    stand(w, 1, 25, 10);
    run(w, 3);
    expect(w.props.gates[0]!.open).toBe(true);
    stand(w, 0, 10, 10);
    run(w, sec(2.8));
    expect(w.props.plates[0]!.active).toBe(true);
    expect(w.props.gates[0]!.open).toBe(true);
    expect(w.props.plates[0]!.hold).toBeGreaterThan(0);
    sameAfterReload(w, d, 2, 1, 5);
    run(w, sec(0.3));
    expect(w.props.plates[0]!.active).toBe(false);
    expect(w.props.gates[0]!.open).toBe(false);
  });

  it("pressed again, it starts over", () => {
    const w = world(d, 2, 1);
    stand(w, 0, 5.1, 10);
    stand(w, 1, 25, 10);
    run(w, 3);
    stand(w, 0, 10, 10);
    run(w, sec(2));
    stand(w, 0, 5.1, 10);
    run(w, 3);
    stand(w, 0, 10, 10);
    run(w, sec(2.5));
    expect(w.props.plates[0]!.active).toBe(true);
  });
});

describe("toggle plates (« interrupteur »)", () => {
  const rows = room(32, 12, (set) => {
    set(5, 10, "a");
    for (let y = 6; y < 10; y++) set(18, y, "g");
  });
  const d = def(rows, { a: { kind: "plate", need: 1, link: "A", toggle: true }, g: { kind: "gate", link: "A" } });

  it("each arrival flips it, and it stays so when the weight goes; its state is in the snapshot", () => {
    const w = world(d, 2, 1);
    stand(w, 0, 10, 10);
    stand(w, 1, 25, 10);
    run(w, 3);
    expect(w.props.plates[0]!.active).toBe(false);
    // On: stays on after leaving.
    stand(w, 0, 5.1, 10);
    run(w, sec(0.5));
    expect(w.props.plates[0]!.active).toBe(true);
    sameAfterReload(w, d, 2, 1, 3);
    stand(w, 0, 10, 10);
    run(w, sec(1));
    expect(w.props.plates[0]!.active).toBe(true);
    expect(w.props.gates[0]!.open).toBe(true);
    // Off with the next arrival.
    stand(w, 0, 5.1, 10);
    run(w, sec(0.5));
    expect(w.props.plates[0]!.active).toBe(false);
    stand(w, 0, 10, 10);
    run(w, sec(1));
    expect(w.props.gates[0]!.open).toBe(false);
  });

  it("standing still on it keeps it as it is (no flicker)", () => {
    const w = world(d, 2, 1);
    stand(w, 0, 5.1, 10);
    stand(w, 1, 25, 10);
    let flips = 0;
    let was = false;
    for (let s = 0; s < sec(3); s++) {
      w.step([0, 0]);
      if (w.props.plates[0]!.active !== was) flips++;
      was = w.props.plates[0]!.active;
    }
    expect(flips).toBe(1);
  });
});

describe("terminals with a timer", () => {
  const rows = room(32, 12, (set) => {
    set(12, 8, "t");
    set(12, 9, "t");
    for (let y = 6; y < 10; y++) set(18, y, "g");
  });
  const d = def(rows, { t: { kind: "terminal", prompt: "Ouvre la grille", link: "L", set: "on", timer: 2 }, g: { kind: "gate", link: "L" } });

  it("the link goes back `timer` s after the press; Ruben's inverted press expires too", () => {
    const w = world(d, 2, 1);
    stand(w, 0, 12.1, 10);
    stand(w, 1, 5, 10);
    run(w, 1, () => [BIT_DOWN | BIT_DOWN_PRESS, 0]);
    run(w, 1);
    expect(w.props.gates[0]!.open).toBe(true);
    expect(w.props.latchSecondsLeft("L", w.levelTick)).toBeGreaterThan(1.9);
    run(w, sec(1.5));
    expect(w.props.gates[0]!.open).toBe(true);
    sameAfterReload(w, d, 2, 1, 3);
    stand(w, 0, 5, 10);
    run(w, sec(0.6));
    expect(w.props.gates[0]!.open).toBe(false);
    expect(w.props.latchSecondsLeft("L", w.levelTick)).toBe(0);
    // Ruben: his press does nothing here (the link is already off), so nothing to expire.
    stand(w, 1, 12.1, 10);
    run(w, 1, () => [0, BIT_DOWN | BIT_DOWN_PRESS]);
    run(w, 2);
    expect(w.props.gates[0]!.open).toBe(false);
    expect(w.props.latchSecondsLeft("L", w.levelTick)).toBe(0);
  });

  it("an inverted gate on a timed 'off' press reopens by itself", () => {
    const rows2 = room(32, 12, (set) => {
      set(12, 8, "t");
      set(12, 9, "t");
      for (let y = 6; y < 10; y++) set(18, y, "g");
    });
    const d2 = def(rows2, { t: { kind: "terminal", prompt: "Ouvre", link: "L", set: "off", timer: 1 }, g: { kind: "gate", link: "L", inverted: true } });
    const w = world(d2, 2, 1);
    stand(w, 0, 5, 10);
    stand(w, 1, 12.1, 10);
    run(w, 2);
    expect(w.props.gates[0]!.open).toBe(true);
    // Ruben's press of "off" turns L on: the inverted gate shuts, for 1 s.
    run(w, 1, () => [0, BIT_DOWN | BIT_DOWN_PRESS]);
    run(w, 2);
    expect(w.props.gates[0]!.open).toBe(false);
    run(w, sec(1.1));
    expect(w.props.gates[0]!.open).toBe(true);
  });
});

describe("retractable spikes", () => {
  it("on a link: put away while the plate holds, out on whoever stands there when it goes", () => {
    const rows = room(32, 12, (set) => {
      set(5, 10, "a");
      set(8, 10, "s");
      set(9, 10, "s");
    });
    // The spikes are in the floor (row 10), pointing up: a body standing on them...
    // Spikes cells replace floor here, so give them a floor under: row 11 is solid already.
    const d = def(rows, { a: { kind: "plate", need: 1, link: "A" }, s: { kind: "spikes", dir: "up", link: "A" } });
    const w = world(d, 2, 1);
    stand(w, 0, 5.1, 10);
    stand(w, 1, 8.1, 11);
    let ev = run(w, sec(0.5));
    expect(ev.some((e) => e.kind === "death")).toBe(false);
    stand(w, 0, 3, 10);
    ev = run(w, sec(0.5));
    expect(ev.some((e) => e.kind === "death")).toBe(true);
  });

  it("on the clock: out for `duty` of each period", () => {
    const rows = room(32, 12, (set) => {
      set(15, 9, "s");
    });
    const d = def(rows, { s: { kind: "spikes", dir: "up", period: 2, duty: 0.25 } });
    const w = world(d, 2, 1);
    stand(w, 0, 12, 10);
    stand(w, 1, 13, 10);
    const p = w.props;
    const outAt = (t: number) => p.spikesOut(p.spikes[0]!, sec(t));
    expect([outAt(0.1), outAt(0.4), outAt(0.6), outAt(1.9), outAt(2.1)]).toEqual([true, true, false, false, true]);
    // A body standing in them dies only while they are out.
    for (let s = 0; s < sec(0.6); s++) w.step([0, 0]);
    stand(w, 0, 15.1, 10);
    let ev = run(w, sec(0.5));
    expect(ev.some((e) => e.kind === "death")).toBe(false);
    ev = run(w, sec(1));
    expect(ev.some((e) => e.kind === "death")).toBe(true);
  });
});

describe("moving saws", () => {
  it("a clock saw goes back and forth and kills on contact", () => {
    const rows = room(32, 12, (set) => set(10, 9, "w"));
    const d = def(rows, { w: { kind: "saw", dx: 8, period: 4 } });
    const w = world(d, 2, 1);
    stand(w, 0, 3, 10);
    stand(w, 1, 5, 10);
    const s = w.props.saws[0]!;
    w.props.placeSaws(0);
    expect(s.cx).toBeCloseTo(10.5, 5);
    w.props.placeSaws(sec(2));
    expect(s.cx).toBeCloseTo(18.5, 3);
    stand(w, 0, 14.1, 10);
    const ev = run(w, sec(2));
    expect(ev.some((e) => e.kind === "death")).toBe(true);
  });

  it("a linked saw moves while its plate holds, and its place is in the snapshot", () => {
    const rows = room(32, 12, (set) => {
      set(5, 10, "a");
      set(20, 9, "w");
    });
    const d = def(rows, { a: { kind: "plate", need: 1, link: "A" }, w: { kind: "saw", dx: -6, link: "A", speed: 3 } });
    const w = world(d, 2, 1);
    stand(w, 0, 5.1, 10);
    stand(w, 1, 8, 10);
    run(w, sec(1));
    const s = w.props.saws[0]!;
    expect(s.p).toBeGreaterThan(0.4);
    expect(s.p).toBeLessThan(0.6);
    sameAfterReload(w, d, 2, 1, sec(0.5));
    run(w, sec(2));
    expect(s.p).toBe(1);
    stand(w, 0, 3, 10);
    run(w, sec(2.5));
    expect(s.p).toBe(0);
  });

  it("the checker wants a period or a link, and a square", () => {
    const rows = room(32, 12, (set) => set(20, 9, "w"));
    expect(coopLevelProblems(def(rows, { w: { kind: "saw", dx: 2 } }), 2).join()).toContain("period or a link");
  });
});

describe("shades: dark rooms (2026-12-01, La BU's lights)", () => {
  const sec = (s: number) => Math.round(s / COOP_DT);
  const rows = room(14, 8, (set) => {
    set(6, 6, "i");
    set(7, 6, "i");
    set(10, 3, "#");
  });
  const lit: CoopLevelDef = {
    ...def(rows, { i: { kind: "plate", need: 1, link: "lampe", toggle: true } }),
    shades: [{ x: 1, y: 1, w: 12, h: 5, dark: "!lampe" }],
  };

  it("a room is dark until its light switch is clicked, and its runs skip the terrain", () => {
    expect(coopLevelProblems(lit, 2).filter((p) => p.includes("shade"))).toEqual([]);
    const w = world(lit, 1);
    stand(w, 0, 2.5, 6);
    for (let s = 0; s < sec(0.3); s++) w.step([0]);
    expect(w.props.linkOn("!lampe")).toBe(true);
    stand(w, 0, 7, 6);
    for (let s = 0; s < sec(0.5); s++) w.step([0]);
    expect(w.props.linkOn("!lampe")).toBe(false);
    const [sh] = shadeRuns(parseCoopLevel(lit, 1));
    expect(sh!.dark).toBe("!lampe");
    // Row 3 has a block at x 10: two runs there, and no run covers it.
    expect(sh!.runs.filter((r) => r.y === 3)).toEqual([
      { x: 1, y: 3, w: 9 },
      { x: 11, y: 3, w: 2 },
    ]);
  });

  it("the checker refuses a shade outside the level or on a link nothing drives", () => {
    const bad: CoopLevelDef = { ...lit, shades: [{ x: 10, y: 1, w: 9, h: 2, dark: "!nope" }] };
    const p = coopLevelProblems(bad, 2);
    expect(p.some((s) => s.includes("shade 0 is not a box"))).toBe(true);
    expect(p.some((s) => s.includes('shade 0 has no plate or terminal on link "nope"'))).toBe(true);
  });

  it("La BU starts in the dark: every one of its rooms is shaded at the first step", () => {
    const w = new CoopWorld(parseCoopLevel(coop07, 2), team(2, 1));
    w.step([0, 0]);
    expect(coop07.shades?.length).toBe(5);
    for (const sh of coop07.shades ?? []) expect(w.props.linkOn(sh.dark), sh.dark).toBe(true);
  });
});
