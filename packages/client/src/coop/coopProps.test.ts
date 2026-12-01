/**
 * Co-op level things on the real physics: plates and gates, crates, seesaw, balance, platforms,
 * switch blocks, fragile floors, the key and the door, terminals, deaths and their blame,
 * titles, and snapshots with props.
 */
import { describe, expect, it } from "vitest";
import {
  BIT_DOWN,
  BIT_DOWN_PRESS,
  BIT_JUMP,
  BIT_JUMP_PRESS,
  BIT_LEFT,
  BIT_RIGHT,
  COOP_DT,
  CoopWorld,
  coopLevelProblems,
  coopTitles,
  decodeWorld,
  deathQuip,
  encodeWorld,
  parseCoopLevel,
  PROPS,
  terminalQuip,
  type CoopEvent,
  type CoopLevelDef,
  type CoopPlayer,
  type CoopStats,
  type ThingDef,
} from "@game/shared/coop";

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

describe("plates and gates", () => {
  // Plate "a" in the floor at x 10-11, a 4-high gate at x 15.
  const rows = room(30, 12, (set) => {
    set(10, 10, "a");
    set(11, 10, "a");
    for (let y = 6; y < 10; y++) set(15, y, "g");
  });

  it("a plate '2' needs Ruben, or two friends; it holds 150 ms; a gate never closes on anyone", () => {
    const w = world(def(rows, { a: { kind: "plate", need: 2, link: "L" }, g: { kind: "gate", link: "L" } }), 3, 2);
    const gate = w.props.gates[0]!;
    const plate = w.props.plates[0]!;
    stand(w, 0, 5, 10);
    stand(w, 1, 7, 10);
    stand(w, 2, 10.6, 10);
    run(w, 2);
    expect(plate.load).toBe(2);
    expect(gate.open).toBe(true);

    // Friend 0 walks into the gate; Ruben steps off: the gate wants to close but someone is in it.
    stand(w, 0, 15.1, 10);
    stand(w, 1, 12.6, 10);
    stand(w, 2, 8.5, 10);
    run(w, sec(PROPS.plateHold) - 2);
    expect(gate.open).toBe(true); // still held
    run(w, sec(0.5));
    expect(plate.active).toBe(false);
    expect(gate.open).toBe(true);
    expect(gate.blocked).toBe(true);
    stand(w, 0, 16.5, 10);
    run(w, 2);
    expect(gate.open).toBe(false);

    // One friend weighs 1: not enough.
    stand(w, 1, 10.1, 10);
    run(w, 3);
    expect(plate.load).toBe(1);
    expect(gate.open).toBe(false);
  });

  it("a latching plate stays on once the whole team stood on it, until the restart", () => {
    const w = world(def(rows, { a: { kind: "plate", need: "W", standing: true, latch: true, link: "L" }, g: { kind: "gate", link: "L" } }), 2, 1);
    const gate = w.props.gates[0]!;
    const plate = w.props.plates[0]!;
    stand(w, 0, 10.1, 10);
    stand(w, 1, 5, 10);
    run(w, sec(0.5));
    expect(plate.active).toBe(false); // a friend alone: 1 of 3
    stand(w, 1, 11.1, 10);
    run(w, 2);
    expect(plate.active).toBe(true);
    stand(w, 0, 5, 10);
    stand(w, 1, 7, 10);
    run(w, sec(1));
    expect(plate.load).toBe(0);
    expect(plate.active).toBe(true);
    expect(gate.open).toBe(true);
    // The snapshot keeps it on.
    const copy = world(def(rows, { a: { kind: "plate", need: "W", standing: true, latch: true, link: "L" }, g: { kind: "gate", link: "L" } }), 2, 1);
    copy.props.load(w.props.save(), 0);
    expect(copy.props.plates[0]!.active).toBe(true);
    w.restart();
    expect(w.props.plates[0]!.active).toBe(false);
    expect(w.props.gates[0]!.open).toBe(false);
  });

  it("an exact plate '= 1' opens for a friend, not for Ruben (2) nor for both", () => {
    const w = world(def(rows, { a: { kind: "plate", need: 1, exact: true, link: "L" }, g: { kind: "gate", link: "L" } }), 2, 1);
    const gate = w.props.gates[0]!;
    stand(w, 0, 10.1, 10);
    stand(w, 1, 7, 10);
    run(w, 2);
    expect(gate.open).toBe(true);
    stand(w, 0, 7, 10);
    stand(w, 1, 10.6, 10);
    run(w, sec(0.5));
    expect(gate.open).toBe(false);
    stand(w, 0, 10.0, 10);
    stand(w, 1, 11.0, 10);
    run(w, sec(0.5));
    expect(w.props.plates[0]!.load).toBe(3);
    expect(gate.open).toBe(false);
  });

  it("team weights: with 3 players W is 4, so 'W-1' needs Ruben and a friend", () => {
    const w = world(def(rows, { a: { kind: "plate", need: "W-1", link: "L" }, g: { kind: "gate", link: "L" } }), 3, 2);
    expect(w.props.plates[0]!.need).toBe(3);
    stand(w, 0, 10.0, 10);
    stand(w, 1, 11.0, 10);
    stand(w, 2, 6, 10);
    run(w, 2);
    expect(w.props.gates[0]!.open).toBe(false);
    stand(w, 1, 7.5, 10);
    stand(w, 2, 11.0, 10);
    run(w, 2);
    expect(w.props.gates[0]!.open).toBe(true);
  });

  it("an inverted gate is open until its plate is pressed", () => {
    const w = world(def(rows, { a: { kind: "plate", need: 1, link: "L" }, g: { kind: "gate", link: "L", inverted: true } }), 2, 1);
    run(w, 1);
    expect(w.props.gates[0]!.open).toBe(true);
    stand(w, 0, 10.1, 10);
    stand(w, 1, 7, 10);
    run(w, 2);
    expect(w.props.gates[0]!.open).toBe(false);
  });

  it("a friend hanging from the rope weighs on the plate his anchor stands on", () => {
    // A ledge (top 10) with a plate at its rim (x 13-14), a deep pit from x 15.
    const tall = room(30, 26, (set) => {
      set(13, 10, "a");
      set(14, 10, "a");
      for (let y = 10; y < 26; y++) for (let x = 15; x < 29; x++) set(x, y, ".");
      for (let y = 11; y < 26; y++) for (let x = 1; x < 15; x++) set(x, y, "#");
      for (let x = 1; x < 15; x++) set(x, 10, x === 13 || x === 14 ? "a" : "#");
      set(2, 23, ".");
      set(2, 9, "S");
    });
    const w = world(def(tall, { a: { kind: "plate", need: 2, link: "L" } }), 2);
    stand(w, 0, 13.6, 10);
    w.placeBody(1, 16.5, 12);
    // The anchor stands still (pushing away would walk away and haul the friend up).
    run(w, sec(0.6));
    expect(w.bodies[1]!.hanging).toBe(true);
    expect(w.bodies[0]!.x).toBeGreaterThan(13); // it slid a little towards the pit, still on the plate
    expect(w.props.plates[0]!.load).toBe(2);
    expect(w.props.plates[0]!.active).toBe(true);
  });
});

describe("crates", () => {
  const rows = room(40, 12, (set) => set(14, 9, "c"));
  const legend: Record<string, ThingDef> = { c: { kind: "crate", need: 2 } };

  it("a crate '2' does not move for one friend, moves for Ruben alone and for two friends in a row", () => {
    let w = world(def(rows, legend), 2, 1);
    stand(w, 0, 13.2, 10);
    stand(w, 1, 10, 10);
    run(w, sec(1), () => [BIT_RIGHT, 0]);
    expect(w.crates[0]!.x).toBe(14);

    w = world(def(rows, legend), 2, 1);
    stand(w, 0, 10, 10);
    stand(w, 1, 13.2, 10);
    run(w, sec(1), () => [0, BIT_RIGHT]);
    expect(w.crates[0]!.x).toBeGreaterThan(15.5);
    expect(w.crates[0]!.x).toBeLessThan(16.5); // about PROPS.pushSpeed cells in a second

    w = world(def(rows, legend), 3, 2);
    stand(w, 0, 13.2, 10);
    stand(w, 1, 12.4, 10);
    stand(w, 2, 9.5, 10);
    run(w, sec(1), () => [BIT_RIGHT, BIT_RIGHT, BIT_RIGHT]);
    expect(w.crates[0]!.x).toBeGreaterThan(15.5);
    // The pushers kept up with it.
    expect(w.crates[0]!.x - (w.bodies[0]!.x + w.bodies[0]!.width)).toBeLessThan(0.1);
  });

  it("a crate never pushes anyone; it can be stood on; it comes home when it leaves the level", () => {
    const pit = room(40, 12, (set) => {
      set(14, 9, "c");
      set(20, 10, ".");
      set(20, 11, ".");
      set(21, 10, ".");
      set(21, 11, ".");
    });
    const w = world(def(pit, { c: { kind: "crate", need: 1 } }), 2, 1);
    const crate = w.crates[0]!;
    // A friend blocks the far side: Ruben cannot push the crate into him.
    stand(w, 0, 15.0, 10);
    stand(w, 1, 13.2, 10);
    run(w, sec(0.5), () => [0, BIT_RIGHT]);
    expect(crate.x).toBe(14);
    // Standing on it.
    w.placeBody(0, 14.1, 9 - H);
    run(w, 5);
    expect(w.bodies[0]!.grounded).toBe(true);
    expect(w.bodies[0]!.support).toEqual({ kind: "collider", id: crate.collider.id, body: -1 });
    // Over the pit it falls out of the level and comes back.
    w.placeBody(0, 5, 10 - H);
    w.placeBody(1, 8, 10 - H);
    crate.x = 20.5;
    crate.y = 9;
    crate.support = null;
    crate.sync();
    run(w, sec(1));
    expect(crate.x).toBe(14);
    expect(crate.y).toBe(9);
  });

  it("a crate weighs on a plate", () => {
    const rows2 = room(40, 12, (set) => {
      set(14, 9, "c");
      set(14, 10, "a");
      for (let y = 6; y < 10; y++) set(20, y, "g");
    });
    const w = world(def(rows2, { c: { kind: "crate", need: 2 }, a: { kind: "plate", need: 2, link: "L" }, g: { kind: "gate", link: "L" } }), 1);
    run(w, 3);
    expect(w.props.plates[0]!.load).toBe(2);
    expect(w.props.gates[0]!.open).toBe(true);
  });
});

describe("seesaw and balance", () => {
  // A seesaw on row 15 (x 10-16, pivot 13), its fulcrum below; floor top at 18.
  const rows = room(32, 20, (set) => {
    for (let x = 10; x <= 16; x++) set(x, 15, "w");
    set(13, 16, "#");
    set(13, 17, "#");
  });
  const legend: Record<string, ThingDef> = { w: { kind: "seesaw" } };

  it("the heavier side goes down", () => {
    const w = world(def(rows, legend), 2, 1);
    const s = w.props.seesaws[0]!;
    w.placeBody(0, 10.5, 15 - H);
    stand(w, 1, 7, 18);
    run(w, sec(1));
    expect(s.t).toBe(1);
    expect(s.left.y).toBeCloseTo(15 + s.travel, 6);
    expect(w.bodies[0]!.y + H).toBeCloseTo(s.left.y, 3); // carried down with it
    // Ruben (2) on the other side wins.
    w.placeBody(1, 15.5, s.right.y - H);
    run(w, sec(1.5));
    expect(s.t).toBe(-1);
  });

  it("a hard landing on the raised side throws whoever is on the other side up", () => {
    // One friend and a heavy crate dropped from high up (no rope with a single player).
    const rows2 = rows.slice();
    const w = world(def(rows2.map((r, y) => (y === 2 ? r.slice(0, 15) + "c" + r.slice(16) : r)), { ...legend, c: { kind: "crate", need: 9, weight: 2 } }), 1);
    const s = w.props.seesaws[0]!;
    const crate = w.crates[0]!;
    // Keep the crate up until the friend has tipped the seesaw towards him.
    crate.y = 2;
    w.placeBody(0, 10.5, 15 - H);
    for (let k = 0; k < sec(0.8); k++) {
      crate.y = 2;
      crate.vy = 0;
      crate.sync();
      w.step([]);
    }
    expect(s.t).toBe(1);
    const padTop = s.left.y;
    let events: CoopEvent[] = [];
    let top = Infinity;
    for (let k = 0; k < sec(1.5); k++) {
      w.step([]);
      events = events.concat(w.events);
      top = Math.min(top, w.bodies[0]!.y + H);
    }
    const shot = events.find((e) => e.kind === "catapult");
    expect(shot).toBeDefined();
    // The crate fell about 11 cells (capped speed): the friend flies far higher than a jump (3).
    expect(padTop - top).toBeGreaterThan(5);
  });

  it("a balance: the heavier pan goes down one cell per unit of difference", () => {
    const rows3 = room(32, 14, (set) => {
      set(8, 8, "p");
      set(9, 8, "p");
      set(13, 8, "q");
      set(14, 8, "q");
    });
    const w = world(def(rows3, { p: { kind: "pan", balance: "b" }, q: { kind: "pan", balance: "b" } }), 2, 0);
    w.placeBody(0, 8.5, 8 - H);
    w.placeBody(1, 13.5, 8 - H);
    run(w, sec(2));
    const b = w.props.balances[0]!;
    expect(b.offset).toBe(1); // Ruben 2 vs friend 1
    expect(b.left.collider.y).toBe(9);
    expect(b.right.collider.y).toBe(7);
    expect(w.bodies[1]!.y + H).toBeCloseTo(7, 3);
  });

  it("a pan going up never passes up through its rider when a friend lands on his head", () => {
    // Ruben (body 1) sinks pan r (x 13-14, step 2, fast); a heavy crate falls onto pan l and pan r
    // rises with him. Friend 0 is dropped over Ruben's head from heights swept finely enough that
    // he lands on it during the rise. He steps before Ruben: the pan used to rise by the gap over
    // Ruben's head, the friend fell into part of it first, Ruben was carried only up to the friend's
    // feet and left inside the pan, which went on up through him (Soutenance 2/3: Ruben sealed
    // under the bridge; 48 of these 60 heights). Now the pan's pile is carried up before anyone's
    // own move (world.ts carryRisingPiles), as on a freight lift: the friend lands on Ruben's head.
    const rows = room(32, 16, (set) => {
      set(8, 8, "p");
      set(9, 8, "p");
      set(13, 8, "q");
      set(14, 8, "q");
      set(8, 1, "c");
      // A ledge for the friend (close enough that the rope leaves Ruben alone).
      for (let x = 18; x <= 20; x++) set(x, 8, "#");
    });
    const legend: Record<string, ThingDef> = {
      p: { kind: "pan", balance: "b", step: 2, travel: 2, speed: 20 },
      q: { kind: "pan", balance: "b", step: 2, travel: 2, speed: 20 },
      c: { kind: "crate", need: 9, weight: 4 },
    };
    let landed = 0;
    for (let k = 0; k < 60; k++) {
      const w = world(def(rows, legend), 2, 1);
      w.placeBody(0, 18.5, 8 - H);
      w.placeBody(1, 13.5, 8 - H);
      const b = w.props.balances[0]!;
      const pan = b.right.collider;
      // Pan r down with Ruben, the crate still falling: drop the friend as pan r starts up.
      let s = 0;
      while (b.offset <= b.lo + 1e-9 || s < sec(0.3)) {
        w.step([]);
        if (++s > sec(3)) break;
      }
      w.placeBody(0, 13.4, pan.y - H - H - 0.03 - k * 0.04);
      for (let t = 0; t < sec(1.5); t++) {
        w.step([]);
        const r = w.bodies[1]!;
        // Over the pan's span, Ruben's feet are never under its top.
        if (r.x + r.width > pan.x && r.x < pan.x + pan.w) expect(r.y + H).toBeLessThanOrEqual(pan.y + 1e-6);
      }
      expect(w.bodies[1]!.y + H).toBeCloseTo(pan.y, 3);
      if (w.bodies[0]!.support?.kind === "collider" && w.bodies[0]!.y + H > 1) landed++;
    }
    expect(landed).toBe(60);
  });

  it("a pan going up never passes up through its rider when a friend walks off a ledge over his head", () => {
    // The same balance; friend 0 stands on a ledge (x 15-17, top 6) with his toe over Ruben's span
    // and walks left off it from a swept step while pan q rises with Ruben. Stepping before Ruben he
    // dropped a little into the room the pan had counted over Ruben's head (up to his own feet):
    // 23 of these 80 starts left Ruben inside the pan, which went on through him (the pile is now
    // carried up before anyone's own move, as on a freight lift).
    const rows = room(32, 16, (set) => {
      set(8, 8, "p");
      set(9, 8, "p");
      set(13, 8, "q");
      set(14, 8, "q");
      set(8, 1, "c");
      for (let x = 15; x <= 17; x++) set(x, 6, "#");
    });
    const legend: Record<string, ThingDef> = {
      p: { kind: "pan", balance: "b", step: 2, travel: 2, speed: 20 },
      q: { kind: "pan", balance: "b", step: 2, travel: 2, speed: 20 },
      c: { kind: "crate", need: 9, weight: 4 },
    };
    for (let k = 0; k < 80; k++) {
      const w = world(def(rows, legend), 2, 1);
      w.placeBody(0, 15.6, 6 - H);
      w.placeBody(1, 13.7, 8 - H);
      const pan = w.props.balances[0]!.right.collider;
      for (let t = 0; t < sec(3); t++) {
        w.step([t >= k ? BIT_LEFT : 0, 0]);
        const r = w.bodies[1]!;
        if (r.x + r.width > pan.x && r.x < pan.x + pan.w) expect(r.y + H, `k ${k} t ${t}`).toBeLessThanOrEqual(pan.y + 1e-6);
      }
      expect(w.bodies[1]!.y + H).toBeCloseTo(pan.y, 3);
    }
  });
});

describe("platforms, switch blocks, fragile floors", () => {
  it("a platform on the clock carries whoever stands on it", () => {
    const rows = room(32, 12, (set) => {
      for (let x = 8; x <= 10; x++) set(x, 7, "m");
    });
    const w = world(def(rows, { m: { kind: "mover", dx: 6, period: 4 } }), 1);
    w.placeBody(0, 8.6, 7 - H);
    run(w, sec(2));
    const m = w.props.movers[0]!;
    expect(m.collider.x).toBeCloseTo(14, 6);
    expect(w.bodies[0]!.x).toBeCloseTo(14.6, 2);
  });

  it("a lift going up never lets a body landing on it through: it stops under it and carries it", () => {
    // A 4-wide lift (top 11) over the floor (top 12): the 0.6 pocket under it is shorter than a
    // body. Friend 0 stands on its left half and starts it (need 1); friend 1 drops onto its right
    // half from heights swept finely enough that some landings start a step within the lift's rise
    // of its top. The lift used to rise into those, and the body fell through into the pocket.
    // (A rider who cannot follow it is La montée's test: coop10aMontee.test.ts.)
    const rows = room(20, 14, (set) => {
      for (let x = 8; x <= 11; x++) set(x, 11, "P");
    });
    const legend: Record<string, ThingDef> = { P: { kind: "mover", need: 1, dy: -6, speed: 3, waits: true } };
    let landed = 0;
    for (let k = 0; k < 60; k++) {
      const w = world(def(rows, legend), 2);
      stand(w, 0, 8.1, 11);
      w.placeBody(1, 10.6, 11 - H - 0.2 - k * 0.0137);
      const lift = w.props.movers[0]!.collider;
      for (let s = 0; s < sec(1.5); s++) {
        w.step([]);
        const b = w.bodies[1]!;
        // Never inside the lift's slab from above: its feet stay at or over the top.
        if (b.x + b.width > lift.x && b.x < lift.x + lift.w) expect(b.y + H).toBeLessThanOrEqual(lift.y + 1e-6);
      }
      expect(w.props.movers[0]!.p).toBeGreaterThan(0.3);
      expect(w.bodies[1]!.y + H).toBeCloseTo(lift.y, 3);
      if (w.bodies[1]!.support?.kind === "collider") landed++;
    }
    expect(landed).toBe(60);
  });

  it("a lift that waits goes up with a friend straddling two riders' heads, and leaves nobody behind", () => {
    // A 2-wide lift (top 11, need 3) with friends 0 and 1 side by side on it and friend 2 on 0's
    // head, its feet also over 1's. The lift rose only as far as 1 could follow, and the straddler's
    // feet (over 1 but standing on 0) stopped him: it never left (La montée, W/W for ever). Going
    // up anyway, the bottom-up order carried 1 into the straddler's feet still where they were (or
    // where its own step dropped them, walking off 0 onto 1), and the lift went up through him.
    // Now the pile goes up top first (world.ts, carryRisingPiles). Friend 2 walks right for k
    // steps from the start, swept from standing still to crossing onto 1's head.
    const rows = room(20, 14, (set) => {
      set(8, 11, "P");
      set(9, 11, "P");
    });
    const legend: Record<string, ThingDef> = { P: { kind: "mover", need: 3, dy: -6, speed: 3, waits: true } };
    let crossed = 0;
    for (let k = 0; k <= 24; k += 2) {
      const w = world(def(rows, legend), 3);
      stand(w, 0, 8.0, 11);
      stand(w, 1, 9.2, 11);
      stand(w, 2, 8.48, 11 - H);
      const lift = w.props.movers[0]!.collider;
      for (let s = 0; s < sec(3); s++) {
        w.step([0, 0, s < k ? BIT_RIGHT : 0]);
        for (const b of w.bodies) {
          // Over the lift's span, nobody's feet are ever under its top.
          if (b.x + b.width > lift.x + 1e-6 && b.x < lift.x + lift.w - 1e-6) expect(b.y + H, `k ${k}`).toBeLessThanOrEqual(lift.y + 1e-6);
        }
      }
      expect(w.props.movers[0]!.p, `k ${k}`).toBe(1);
      expect(w.bodies[0]!.y + H).toBeCloseTo(5, 3);
      expect(w.bodies[1]!.y + H).toBeCloseTo(5, 3);
      expect(w.bodies[2]!.y + H).toBeCloseTo(5 - H, 2);
      const on = w.bodies[2]!.support;
      if (on?.kind === "collider" && on.body === 1) crossed++;
    }
    // Some of them walked over onto 1's head on the way up.
    expect(crossed).toBeGreaterThan(0);
  });

  it("a lift going up that waits goes back down part way once a rider steps off, not while one hops on it", () => {
    // A 2-wide lift (top 11, need 2, up 6) with two friends on it. Part way up friend 1 steps off
    // its edge onto the floor: it used to wait there for good with friend 0 (La montée: the one off
    // it then stood under its slab in the corridor and could not get back on); it now takes friend
    // 0 back down. A hop straight up on it holds it while he is in the air, and it goes on.
    const rows = room(20, 14, (set) => {
      set(8, 11, "P");
      set(9, 11, "P");
    });
    const legend: Record<string, ThingDef> = { P: { kind: "mover", need: 2, dy: -6, speed: 3, waits: true } };
    const lift = (w: CoopWorld) => w.props.movers[0]!;
    const off = world(def(rows, legend), 2);
    stand(off, 0, 8.05, 11);
    stand(off, 1, 9.15, 11);
    run(off, sec(0.5));
    const part = lift(off).p;
    expect(part).toBeGreaterThan(0.1);
    run(off, sec(0.6), () => [0, BIT_RIGHT]);
    expect(off.bodies[1]!.y + H).toBeCloseTo(12, 3);
    run(off, sec(3));
    expect(lift(off).p).toBe(0);
    expect(off.bodies[0]!.y + H).toBeCloseTo(11, 3);

    const hop = world(def(rows, legend), 2);
    stand(hop, 0, 8.05, 11);
    stand(hop, 1, 9.15, 11);
    run(hop, sec(0.5));
    let p = lift(hop).p;
    let dips = 0;
    for (let s = 0; s < sec(2); s++) {
      hop.step([0, s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : s < sec(0.2) ? BIT_JUMP : 0]);
      if (lift(hop).p < p - 1e-9) dips++;
      p = lift(hop).p;
    }
    expect(dips).toBe(0);
    run(hop, sec(2));
    expect(lift(hop).p).toBe(1);
  });

  it("hitting a switch block from below swaps the A and B shelves; a shelf turns solid only once free", () => {
    // Switch at (10, 6); A shelf at x 14-16 on row 7; B cells at x 12-13 on row 9 (just above the floor).
    const rows = room(32, 12, (set) => {
      set(10, 6, "k");
      for (let x = 14; x <= 16; x++) set(x, 7, "a");
      set(12, 9, "b");
      set(13, 9, "b");
    });
    const w = world(def(rows, { k: { kind: "switch" }, a: { kind: "shelf", group: "A" }, b: { kind: "shelf", group: "B" } }), 2);
    const solidOf = (g: "A" | "B") => w.props.shelves.filter((s) => s.group === g).map((s) => s.solid);
    expect(solidOf("A")).toEqual([true, true, true]);
    expect(solidOf("B")).toEqual([false, false]);
    stand(w, 0, 10.1, 10);
    stand(w, 1, 12.1, 10); // friend 1 stands where the first B cell will appear
    const ev = run(w, sec(0.5), (s) => [s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : BIT_JUMP, 0]);
    expect(ev.some((e) => e.kind === "switch")).toBe(true);
    expect(w.props.active).toBe("B");
    expect(solidOf("A")).toEqual([false, false, false]);
    expect(solidOf("B")).toEqual([false, true]); // the cell friend 1 is in waits for him
    run(w, sec(0.5), () => [0, BIT_LEFT]);
    expect(solidOf("B")).toEqual([true, true]);
  });

  it("a 'spareHeads' shelf never appears on a head: it waits while one is right under it", () => {
    // Switch at (10, 6); B cells 0.1 over a standing head: "b" (spareHeads) at x 12-13, "c" (plain) at x 16, row 8.
    const rows = room(32, 12, (set) => {
      set(10, 6, "k");
      set(12, 8, "b");
      set(13, 8, "b");
      set(16, 8, "c");
    });
    const w = world(def(rows, { k: { kind: "switch" }, b: { kind: "shelf", group: "B", spareHeads: true }, c: { kind: "shelf", group: "B" } }), 3);
    const solid = () => w.props.shelves.map((s) => s.solid);
    stand(w, 0, 10.1, 10);
    stand(w, 1, 12.1, 10); // under the first spareHeads cell, head 0.1 under it
    stand(w, 2, 16.1, 10); // under the plain cell
    run(w, sec(0.5), (s) => [s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : BIT_JUMP, 0, 0]);
    expect(w.props.active).toBe("B");
    expect(solid()).toEqual([false, true, true]); // the plain cell shut over friend 2's head
    // Friend 1 jumps: the cell waits while he rises through it and turns solid under him.
    run(w, sec(0.25), (s) => [0, s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : BIT_JUMP, 0]);
    run(w, sec(1));
    expect(solid()).toEqual([true, true, true]);
    expect(w.bodies[1]!.y + H).toBeCloseTo(8, 3); // he stands on it
  });

  it("a fragile floor holds a friend and breaks under Ruben", () => {
    const rows = room(32, 12, (set) => {
      set(12, 10, "f");
      set(13, 10, "f");
    });
    const w = world(def(rows, { f: { kind: "fragile" } }), 2, 1);
    stand(w, 0, 12.1, 10);
    stand(w, 1, 9, 10);
    run(w, sec(0.5));
    expect(w.props.fragiles[0]!.broken).toBe(false);
    stand(w, 0, 9, 10);
    stand(w, 1, 12.6, 10);
    const ev = run(w, 3);
    expect(w.props.fragiles[0]!.broken).toBe(true);
    expect(ev.some((e) => e.kind === "crack")).toBe(true);
    // Back after a restart.
    w.restart();
    expect(w.props.fragiles[0]!.broken).toBe(false);
  });

  it("a heavy fragile floor holds any number of friends and breaks only under Ruben standing wholly on it", () => {
    // A raised floor (top 10) with a heavy fragile "h" at x 12-13 over a 2-deep pit (floor top 12),
    // and a plain fragile "f" at x 16-17 over another, for the control.
    const rows = room(32, 14, (set) => {
      for (let x = 1; x < 31; x++) for (const y of [10, 11]) set(x, y, "#");
      set(2, 9, "S");
      for (const x of [12, 13]) {
        set(x, 10, "h");
        set(x, 11, ".");
      }
      for (const x of [16, 17]) {
        set(x, 10, "f");
        set(x, 11, ".");
      }
    });
    const w = world(def(rows, { h: { kind: "fragile", heavy: true }, f: { kind: "fragile" } }), 3, 2);
    const heavy = w.props.fragiles.find((f) => f.thing.char === "h")!;
    const plain = w.props.fragiles.find((f) => f.thing.char === "f")!;
    // Two friends side by side on each: the plain one gives, the heavy one holds.
    stand(w, 0, 12.05, 10);
    stand(w, 1, 13.1, 10);
    stand(w, 2, 9, 10);
    run(w, sec(0.5));
    expect(heavy.broken).toBe(false);
    expect(heavy.load).toBe(1);
    stand(w, 0, 16.05, 10);
    stand(w, 1, 17.1, 10);
    stand(w, 2, 14.1, 10);
    run(w, sec(0.5));
    expect(plain.broken).toBe(true);
    // A friend on a friend's head on it: still 1, it holds.
    stand(w, 0, 12.6, 10);
    stand(w, 1, 12.6, 10 - H);
    stand(w, 2, 9, 10);
    run(w, sec(0.5));
    expect(w.bodies[1]!.support?.kind).toBe("collider");
    expect(heavy.broken).toBe(false);
    expect(heavy.load).toBe(1);
    // Ruben with a foot on the floor beside it (0.3 over x 11): it holds, and he stays up.
    stand(w, 0, 8, 10);
    stand(w, 1, 9.5, 10);
    stand(w, 2, 11.7, 10);
    run(w, sec(0.5));
    expect(heavy.broken).toBe(false);
    expect(heavy.load).toBe(0);
    expect(w.bodies[2]!.y + H).toBeCloseTo(10, 3);
    // Ruben wholly on it, a friend on his head: it gives, they fall into the pit.
    stand(w, 2, 12.6, 10);
    stand(w, 1, 12.6, 10 - H);
    const ev = run(w, sec(1));
    expect(heavy.broken).toBe(true);
    expect(ev.some((e) => e.kind === "crack")).toBe(true);
    expect(w.bodies[2]!.y + H).toBeCloseTo(12, 3);
    w.restart();
    expect(heavy.broken).toBe(false);
  });
});

describe("the key, the door and the terminals", () => {
  const rows = room(32, 12, (set) => {
    set(10, 9, "K");
    set(20, 8, "D");
    set(20, 9, "D");
  });

  it("the key is picked up on contact, taken with ↓, opens the door; everybody in wins", () => {
    const w = world(def(rows), 2, 1);
    stand(w, 0, 9.7, 10);
    stand(w, 1, 7, 10);
    let ev = run(w, 1);
    expect(w.props.keyCarrier).toBe(0);
    expect(ev.find((e) => e.kind === "key")).toMatchObject({ body: 0, from: -1 });
    // Ruben, next to the carrier, takes it.
    stand(w, 1, 8.7, 10);
    ev = run(w, 1, () => [0, BIT_DOWN | BIT_DOWN_PRESS]);
    expect(w.props.keyCarrier).toBe(1);
    // The carrier opens the door by touching it.
    stand(w, 1, 19.9, 10);
    stand(w, 0, 17, 10);
    ev = run(w, 1);
    expect(w.props.doorOpen).toBe(true);
    expect(w.stats.opener).toBe(1);
    expect(w.props.keyCarrier).toBe(-2);
    // Ruben goes in, comes out, goes in again; then his friend: won.
    run(w, 1, () => [0, BIT_DOWN | BIT_DOWN_PRESS]);
    expect(w.inside[1]).toBe(true);
    run(w, 1);
    ev = run(w, 1, () => [0, BIT_DOWN | BIT_DOWN_PRESS]);
    expect(w.inside[1]).toBe(false);
    expect(ev.some((e) => e.kind === "exit")).toBe(true);
    run(w, 2);
    run(w, 1, () => [0, BIT_DOWN | BIT_DOWN_PRESS]);
    expect(w.inside[1]).toBe(true);
    stand(w, 0, 20.1, 10);
    ev = run(w, 1, () => [BIT_DOWN | BIT_DOWN_PRESS, 0]);
    expect(w.won).toBe(true);
    expect(ev.some((e) => e.kind === "win")).toBe(true);
    expect(w.stats.firstIn).toBe(1);
  });

  it("a terminal sets its link; Ruben's prompt does the opposite", () => {
    const rows2 = room(32, 12, (set) => {
      set(12, 8, "t");
      set(12, 9, "t");
      for (let y = 6; y < 10; y++) set(18, y, "g");
    });
    const w = world(def(rows2, { t: { kind: "terminal", prompt: "Ouvre la grille", link: "L", set: "on" }, g: { kind: "gate", link: "L" } }), 2, 1);
    stand(w, 0, 12.1, 10);
    stand(w, 1, 9, 10);
    let ev = run(w, 1, () => [BIT_DOWN | BIT_DOWN_PRESS, 0]);
    expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 0, inverted: false });
    run(w, 1);
    expect(w.props.gates[0]!.open).toBe(true);
    stand(w, 0, 9, 10);
    stand(w, 1, 12.1, 10);
    ev = run(w, 1, () => [0, BIT_DOWN | BIT_DOWN_PRESS]);
    expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 1, inverted: true });
    run(w, 1);
    expect(w.props.gates[0]!.open).toBe(false);
  });

  it("a terminal with power answers only while its plate holds; Claude's own reply to Ruben", () => {
    // A 2-wide plate "p" (need 2) at x 10-11, the terminal over it at head height... of a standing body (row 9).
    const rows2 = room(32, 12, (set) => {
      set(10, 10, "p");
      set(11, 10, "p");
      set(10, 9, "t");
      set(11, 9, "t");
      for (let y = 6; y < 10; y++) set(18, y, "g");
    });
    const legend: Record<string, ThingDef> = {
      p: { kind: "plate", need: 2, link: "P" },
      t: { kind: "terminal", prompt: "Ouvre la grille", link: "L", set: "on", power: "P", reply: "Non." },
      g: { kind: "gate", link: "L" },
    };
    const w = world(def(rows2, legend), 2, 1);
    stand(w, 0, 10.1, 10);
    stand(w, 1, 5, 10);
    run(w, 2);
    expect(w.props.terminalPowered(w.props.terminals[0]!)).toBe(false);
    // One friend (weight 1) on the plate: no power, the press does nothing.
    let ev = run(w, 1, () => [BIT_DOWN | BIT_DOWN_PRESS, 0]);
    expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 0, unpowered: true });
    run(w, 2);
    expect(w.props.gates[0]!.open).toBe(false);
    expect(w.props.terminals[0]!.usedAt).toBe(-1);
    // Ruben joins him on the plate (1 + 2): the terminal answers.
    stand(w, 1, 11.1, 10);
    run(w, 2);
    expect(w.props.terminalPowered(w.props.terminals[0]!)).toBe(true);
    ev = run(w, 1, () => [BIT_DOWN | BIT_DOWN_PRESS, 0]);
    expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 0, inverted: false });
    expect(ev.find((e) => e.kind === "terminal")).not.toHaveProperty("unpowered", true);
    run(w, 2);
    expect(w.props.gates[0]!.open).toBe(true);
    // Ruben's prompt, powered: the opposite, and the level's own reply.
    ev = run(w, 1, () => [0, BIT_DOWN | BIT_DOWN_PRESS]);
    expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 1, inverted: true });
    run(w, 2);
    expect(w.props.gates[0]!.open).toBe(false);
    expect(terminalQuip("Ouvre la grille", true, false, 3, "Non.")).toBe("Non.");
    expect(terminalQuip("Ouvre la grille", false, false, 3, "Non.")).not.toBe("Non.");
    expect(terminalQuip("Ouvre la grille", true, false, 3, "Non.", true)).toMatch(/plaque/);
    // The level checker wants a plate on a power link.
    const bad = def(rows2, { ...legend, p: { kind: "plate", need: 2, link: "Q" } });
    expect(coopLevelProblems(bad, 2).some((p) => p.includes("terminal power of") && p.includes('link "P"'))).toBe(true);
    expect(coopLevelProblems(def(rows2, legend), 2).filter((p) => p.includes("power"))).toEqual([]);
  });

  it("terminals used together: both effects within the window, each as its typist makes it", () => {
    // a (x 8) and b (x 14): a « Ouvre » on link A, b « Ferme » on link B; gates on A and B.
    const rows2 = room(32, 12, (set) => {
      set(8, 9, "a");
      set(14, 9, "b");
      for (let y = 6; y < 10; y++) set(20, y, "x");
      for (let y = 6; y < 10; y++) set(24, y, "y");
    });
    const legend: Record<string, ThingDef> = {
      a: { kind: "terminal", prompt: "Ouvre A", link: "A", set: "on", together: "T" },
      b: { kind: "terminal", prompt: "Ferme B", link: "B", set: "off", together: "T" },
      x: { kind: "gate", link: "A" },
      y: { kind: "gate", link: "B" },
    };
    for (const [late, opens] of [
      [0.95, true],
      [1.05, false],
    ] as const) {
      const w = world(def(rows2, legend), 2, 1);
      stand(w, 0, 8.1, 10);
      stand(w, 1, 14.1, 10);
      run(w, 2);
      const ev = run(w, sec(late) + 1, (s) => [s === 0 ? BIT_DOWN | BIT_DOWN_PRESS : 0, s === sec(late) ? BIT_DOWN | BIT_DOWN_PRESS : 0]);
      run(w, 2);
      // The friend's « Ouvre A » opens A; Ruben's « Ferme B » opens B.
      expect(w.props.gates[0]!.open, `late ${late}`).toBe(opens);
      expect(w.props.gates[1]!.open, `late ${late}`).toBe(opens);
      expect(ev.filter((e) => e.kind === "terminal").map((e) => (e as { waiting: boolean }).waiting)).toEqual([true, !opens]);
    }
  });
});

describe("a guided bar (crate `rack`)", () => {
  // The bar b (20, 4) on the gate g (20, 5), opened by the terminal t (x 8); the floor's top at 10.
  const rows = room(32, 12, (set) => {
    set(8, 9, "t");
    set(20, 4, "b");
    set(20, 5, "g");
  });
  const legend: Record<string, ThingDef> = {
    t: { kind: "terminal", prompt: "Lâche", link: "L", set: "on" },
    g: { kind: "gate", link: "L" },
    b: { kind: "crate", need: 2, weight: 2, rack: { link: "L", after: 1 } },
  };
  const press = (w: CoopWorld) => run(w, 2, (s) => [s === 0 ? BIT_DOWN | BIT_DOWN_PRESS : 0, 0]);

  it("drops when its gate opens, and `after` s later is back home on its shut gate, the link off: it can drop again", () => {
    const w = world(def(rows, legend), 2, 1);
    stand(w, 0, 8.1, 10);
    stand(w, 1, 3, 10);
    run(w, 2);
    const bar = w.crates[0]!;
    for (let round = 0; round < 2; round++) {
      press(w);
      run(w, sec(0.9));
      expect(bar.y, `round ${round}: fallen`).toBeCloseTo(9, 5);
      expect(w.props.signals.get("L"), `round ${round}`).toBe(true);
      const ev = run(w, sec(0.2));
      expect(ev.filter((e) => e.kind === "rack")).toHaveLength(1);
      expect([bar.x, bar.y], `round ${round}: home`).toEqual([20, 4]);
      expect(w.props.signals.get("L")).toBeUndefined();
      expect(w.props.gates[0]!.open).toBe(false);
      run(w, sec(1));
      expect(bar.y, `round ${round}: it rests on its gate`).toBe(4);
    }
  });

  it("waits while its home is taken, and its timer is in the snapshot", () => {
    const w = world(def(rows, legend), 2, 1);
    stand(w, 0, 8.1, 10);
    stand(w, 1, 3, 10);
    run(w, 2);
    press(w);
    run(w, sec(0.5));
    const copy = world(def(rows, legend), 2, 1);
    copy.load(decodeWorld(encodeWorld(w.save())));
    expect(copy.hash()).toBe(w.hash());
    run(w, sec(0.3));
    run(copy, sec(0.3));
    expect(copy.crates[0]!.away).toBe(w.crates[0]!.away);
    expect(copy.hash()).toBe(w.hash());
    // Ruben held in the bar's home (in its gate's way too): it stays down while he is there.
    for (let s = 0; s < sec(1); s++) {
      w.placeBody(1, 20.1, 4.05);
      w.step([0, 0]);
    }
    expect(w.crates[0]!.y).toBeCloseTo(9, 5);
    w.placeBody(1, 3, 10 - H);
    run(w, 3);
    expect([w.crates[0]!.x, w.crates[0]!.y]).toEqual([20, 4]);
  });
});

describe("a guided bar on a shelf (crate `rack` over a switch's shelf: Les questions du jury)", () => {
  // The bar q (20, 4) on the A shelf h (20, 5); the switch k at (17, 6); the floor's top at 10.
  const rows = room(32, 12, (set) => {
    set(17, 6, "k");
    set(20, 4, "q");
    set(20, 5, "h");
  });
  const legend: Record<string, ThingDef> = {
    k: { kind: "switch" },
    h: { kind: "shelf", group: "A" },
    q: { kind: "crate", need: 6, weight: 10, rack: { link: "Q", after: 1 } },
  };
  const hit = (w: CoopWorld) => run(w, sec(0.6), (s) => [s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : s < 50 ? BIT_JUMP : 0, 0]);

  it("drops when the switch is hit, and `after` s later is back on its shelf with the switch re-armed (after its cooldown)", () => {
    const w = world(def(rows, legend), 2, 1);
    stand(w, 0, 17.1, 10);
    stand(w, 1, 14, 10);
    run(w, 2);
    const q = w.crates[0]!;
    for (let round = 0; round < 2; round++) {
      hit(w);
      expect(w.props.active, `round ${round}`).toBe("B");
      expect(q.y, `round ${round}: fallen onto the floor`).toBeCloseTo(9, 5);
      const ev = run(w, sec(0.8));
      expect(ev.filter((e) => e.kind === "rack"), `round ${round}`).toHaveLength(1);
      expect([q.x, q.y], `round ${round}: home`).toEqual([20, 4]);
      expect(w.props.active, `round ${round}: the shelves swapped back`).toBe("A");
      expect(w.props.shelves[0]!.solid).toBe(true);
      run(w, sec(1));
      expect(q.y, `round ${round}: it rests on its shelf`).toBe(4);
    }
    // As it comes back the switch takes its usual cooldown (a seesaw under it tilts back meanwhile).
    hit(w);
    let back = false;
    for (let s = 0; s < sec(1) && !back; s++) {
      w.step([]);
      back = w.events.some((e) => e.kind === "rack");
    }
    expect(back).toBe(true);
    expect(w.props.switchCooldown).toBeCloseTo(PROPS.switchCooldown - COOP_DT, 6);
  });

  it("waits while its shelf cell is taken, then comes home on the shelf", () => {
    const w = world(def(rows, legend), 2, 1);
    stand(w, 0, 17.1, 10);
    stand(w, 1, 14, 10);
    run(w, 2);
    hit(w);
    // The friend held in the shelf's cell (not the bar's home): the bar stays down while he is there.
    stand(w, 1, 18, 10);
    for (let s = 0; s < sec(1.5); s++) {
      w.placeBody(0, 20.1, 5.05);
      w.step([0, 0]);
    }
    expect(w.crates[0]!.y).toBeCloseTo(9, 5);
    expect(w.props.active).toBe("B");
    stand(w, 0, 16, 10);
    run(w, 3);
    expect([w.crates[0]!.x, w.crates[0]!.y]).toEqual([20, 4]);
    expect(w.props.active).toBe("A");
    run(w, sec(1));
    expect(w.crates[0]!.y).toBe(4);
  });
});

describe("deaths and their blame", () => {
  it("whoever steps off the plate that held a trapdoor shut is blamed for the friend who falls through", () => {
    // Plate at x 11; an inverted gate as a trapdoor in the floor at x 14-15, a deadly pit under it.
    const rows = room(32, 12, (set) => {
      set(11, 10, "a");
      set(14, 10, "g");
      set(15, 10, "g");
      set(14, 11, "~");
      set(15, 11, "~");
    });
    const w = world(def(rows, { a: { kind: "plate", need: 1, link: "L" }, g: { kind: "gate", link: "L", inverted: true } }), 2, 1);
    stand(w, 1, 11.1, 10);
    stand(w, 0, 7, 10);
    run(w, 2);
    expect(w.props.gates[0]!.open).toBe(false);
    stand(w, 0, 14.5, 10);
    run(w, 2);
    stand(w, 1, 10.1, 10); // Ruben steps off the plate
    const ev = run(w, sec(1));
    const death = ev.find((e) => e.kind === "death");
    expect(death).toMatchObject({ victim: 0, blame: 1, why: "plate", cause: "hazard" });
    expect(w.stats.caused[1]).toBe(1);
    expect(deathQuip(death as Extract<CoopEvent, { kind: "death" }>, ["Léo", "Inès"], 1)).toContain("Inès");
  });

  it("spikes pointing down kill whoever jumps into them; a fall of one's own is one's own fault", () => {
    const rows = room(32, 12, (set) => set(15, 7, "v"));
    const w = world(def(rows, { v: { kind: "spikes", dir: "down" } }), 1);
    stand(w, 0, 15.1, 10);
    const ev = run(w, sec(1), (s) => [s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : BIT_JUMP]);
    expect(ev.find((e) => e.kind === "death")).toMatchObject({ victim: 0, blame: 0, why: "self" });
    expect(w.stats.own[0]).toBe(1);
  });
});

describe("titles", () => {
  it("at most four, never for zero, ties share, with the number that earned them", () => {
    const stats: CoopStats = {
      caused: [2, 0, 2],
      own: [0, 1, 0],
      catches: [0, 0, 0],
      carried: [0.4, 12.7, 0],
      hung: [3, 0, 0],
      plates: [0, 0, 20],
      kamikaze: [0, 0, 0],
      opener: 1,
      firstIn: 0,
      deadline: [0, 0, 0],
      lastIn: -1,
      lastInMargin: 0,
    };
    const t = coopTitles(stats);
    expect(t.map((x) => x.id)).toEqual(["hero", "traitor", "boulet", "porter"]);
    expect(t[1]).toMatchObject({ name: "Le Traître", holders: [0, 2], value: "2 morts causées" });
    expect(t[3]!.value).toBe("12 s avec quelqu'un sur la tête");
  });
});

describe("snapshots and determinism with props", () => {
  const rows = room(40, 14, (set) => {
    set(9, 12, "a");
    for (let y = 8; y < 12; y++) set(13, y, "g");
    set(16, 11, "c");
    for (let x = 20; x <= 24; x++) set(x, 9, "w");
    set(22, 10, "#");
    set(22, 11, "#");
    for (let x = 27; x <= 29; x++) set(x, 8, "m");
    set(33, 7, "k");
    set(35, 9, "s");
    set(36, 9, "s");
    set(12, 11, "K");
    set(38, 10, "D");
    set(38, 11, "D");
  });
  const legend: Record<string, ThingDef> = {
    a: { kind: "plate", need: 1, link: "L" },
    g: { kind: "gate", link: "L" },
    c: { kind: "crate", need: 1 },
    w: { kind: "seesaw" },
    m: { kind: "mover", dx: 0, dy: -2, period: 3 },
    k: { kind: "switch" },
    s: { kind: "shelf", group: "B" },
  };

  function rng(seed: number) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function play(seed: number, steps: number): CoopWorld {
    const w = world(def(rows, legend), 3, 2);
    const r = rng(seed);
    let bits = [0, 0, 0];
    for (let s = 0; s < steps; s++) {
      if (s % 20 === 0) {
        bits = bits.map(() => {
          const v = r();
          let b = v < 0.45 ? BIT_RIGHT : v < 0.6 ? BIT_LEFT : 0;
          if (r() < 0.3) b |= BIT_JUMP | BIT_JUMP_PRESS;
          if (r() < 0.1) b |= BIT_DOWN | BIT_DOWN_PRESS;
          return b;
        });
      } else bits = bits.map((b) => b & ~(BIT_JUMP_PRESS | BIT_DOWN_PRESS));
      w.step(bits);
    }
    return w;
  }

  it("the same inputs give the same world, and a snapshot restores it exactly", () => {
    const a = play(11, 1500);
    const b = play(11, 1500);
    expect(a.hash()).toBe(b.hash());
    const copy = world(def(rows, legend), 3, 2);
    copy.load(decodeWorld(encodeWorld(a.save())));
    expect(copy.hash()).toBe(a.hash());
    // ... and both go on identically.
    for (let s = 0; s < 300; s++) {
      const bits = [BIT_RIGHT | (s % 50 === 0 ? BIT_JUMP | BIT_JUMP_PRESS : 0), BIT_RIGHT, s % 90 === 0 ? BIT_DOWN | BIT_DOWN_PRESS : BIT_LEFT];
      a.step(bits);
      copy.step(bits);
    }
    expect(copy.hash()).toBe(a.hash());
  });
});
