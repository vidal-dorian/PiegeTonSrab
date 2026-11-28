/**
 * The meal tray of Le RU (coop06): a platform that moves while it carries the whole team ("need"),
 * carries a stack of five, and with `waits` stays where it is while the team gets off one by one,
 * going back only once empty. Without `waits` it goes back as soon as its load drops below `need`.
 * With `alone` (Le RU's dumbwaiter lift) it counts the heaviest body standing right on it, and only
 * when that body is there by itself: nobody on its head, inside it, or over it (in the air or on a
 * lip above): a need of 2 is Ruben by himself, never a tower of friends or two friends side by side.
 */
import { describe, expect, it } from "vitest";
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_RIGHT, COOP_DT, CoopWorld, parseCoopLevel, type CoopLevelDef, type ThingDef } from "@game/shared/coop";

const H = 0.9;
const sec = (s: number) => Math.round(s / COOP_DT);

/** A room 30 x 14: floor top at 12 on the left (x 1-9) and the right (x 17-28), a pit between; the tray "m" at (10, 13). */
function tray(m: ThingDef): CoopLevelDef {
  const rows: string[] = [];
  for (let y = 0; y < 14; y++) {
    let r = "";
    for (let x = 0; x < 30; x++) {
      const wall = y === 0 || x === 0 || x === 29;
      const floor = y >= 12 && (x <= 9 || x >= 17);
      r += wall || floor || y === 13 ? "#" : ".";
    }
    rows.push(r);
  }
  rows[11] = rows[11]!.slice(0, 2) + "S" + rows[11]!.slice(3);
  rows[12] = rows[12]!.slice(0, 10) + "m" + rows[12]!.slice(11);
  return { id: "t", name: "t", rows, legend: { m } };
}

function stackOnTray(d: CoopLevelDef, n: number): CoopWorld {
  // Ruben (last) on the tray, the friends on each other's heads above him.
  const w = new CoopWorld(parseCoopLevel(d, n), Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isRuben: i === n - 1 })));
  for (let k = 0; k < n; k++) w.placeBody(n - 1 - k, 10.1, 12 - H * (k + 1));
  return w;
}

describe("the meal tray (a mover with need W)", () => {
  it("carries a stack of five across once the whole team's weight is on it", () => {
    const w = stackOnTray(tray({ kind: "mover", need: "W", dx: 6, waits: true }), 5);
    for (let s = 0; s < sec(4); s++) w.step([0, 0, 0, 0, 0]);
    const m = w.props.movers[0]!;
    expect(m.p).toBe(1);
    expect(m.collider.x).toBeCloseTo(16, 6);
    for (let k = 0; k < 5; k++) {
      const b = w.bodies[4 - k]!;
      expect(b.cx).toBeCloseTo(16.5, 1);
      expect(b.y + H).toBeCloseTo(12 - H * k, 2);
    }
  });

  it("does not move one friend short", () => {
    const w = stackOnTray(tray({ kind: "mover", need: "W", dx: 6, waits: true }), 3);
    w.placeBody(0, 5, 12 - H); // the top friend stays on the floor
    for (let s = 0; s < sec(3); s++) w.step([0, 0, 0]);
    expect(w.props.movers[0]!.p).toBe(0);
  });

  it("with waits, stays while the team gets off one by one and goes back once empty", () => {
    const w = stackOnTray(tray({ kind: "mover", need: "W", dx: 6, waits: true }), 2);
    const m = w.props.movers[0]!;
    for (let s = 0; s < sec(3); s++) w.step([0, 0]);
    expect(m.p).toBe(1);
    // The friend walks off Ruben's head onto the far floor: the tray waits with Ruben on it.
    for (let s = 0; s < sec(0.5); s++) w.step([BIT_RIGHT, 0]);
    for (let s = 0; s < sec(2); s++) w.step([0, 0]);
    expect(w.bodies[0]!.cx).toBeGreaterThan(17.5);
    expect(w.bodies[0]!.y + H).toBeCloseTo(12, 3);
    expect(m.p).toBe(1);
    // Ruben gets off too: the tray goes back.
    for (let s = 0; s < sec(1); s++) w.step([0, BIT_RIGHT]);
    expect(w.bodies[1]!.y + H).toBeCloseTo(12, 3);
    for (let s = 0; s < sec(3); s++) w.step([0, 0]);
    expect(m.p).toBe(0);
  });

  it("with waits, does not go back from under the last one hopping straight up off it", () => {
    const w = stackOnTray(tray({ kind: "mover", need: "W", dx: 6, waits: true }), 2);
    const m = w.props.movers[0]!;
    for (let s = 0; s < sec(3); s++) w.step([0, 0]);
    for (let s = 0; s < sec(0.5); s++) w.step([BIT_RIGHT, 0]);
    for (let s = 0; s < sec(1); s++) w.step([0, 0]);
    // Ruben, alone on it, jumps straight up: in the air the tray carries nothing, but it waits.
    let lowest = 1;
    for (let s = 0; s < sec(1.5); s++) {
      w.step([0, s === 0 ? BIT_JUMP | BIT_JUMP_PRESS : s < 40 ? BIT_JUMP : 0]);
      lowest = Math.min(lowest, m.p);
    }
    expect(lowest).toBe(1);
    expect(w.bodies[1]!.y + H).toBeCloseTo(12, 3);
    expect(w.bodies[1]!.cx).toBeCloseTo(16.5, 1);
  });

  it("without waits, goes back as soon as one gets off", () => {
    const w = stackOnTray(tray({ kind: "mover", need: "W", dx: 6 }), 2);
    const m = w.props.movers[0]!;
    for (let s = 0; s < sec(3); s++) w.step([0, 0]);
    expect(m.p).toBe(1);
    for (let s = 0; s < sec(1); s++) w.step([BIT_RIGHT, 0]);
    expect(m.p).toBeLessThan(1);
  });
});

describe("a mover with alone (the dumbwaiter lift: need 2, Ruben by himself)", () => {
  /** The same room, the mover "m" 2 wide at (10-11, 12), with need 2 and `alone`. */
  function hatch(alone: boolean): CoopLevelDef {
    const d = tray({ kind: "mover", need: 2, dx: 3, alone });
    const rows = d.rows.slice();
    rows[12] = rows[12]!.slice(0, 10) + "mm" + rows[12]!.slice(12);
    return { ...d, rows };
  }
  const world = (d: CoopLevelDef, n: number) => new CoopWorld(parseCoopLevel(d, n), Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isRuben: i === n - 1 })));

  it("moves under Ruben", () => {
    const w = world(hatch(true), 2);
    w.placeBody(0, 7, 12 - H);
    w.placeBody(1, 10.6, 12 - H);
    for (let s = 0; s < sec(2); s++) w.step([0, 0]);
    expect(w.props.movers[0]!.p).toBe(1);
  });

  it("does not move under a friend on a friend, nor two friends side by side", () => {
    // A tower of two friends on it (Ruben away on the floor).
    const tower = world(hatch(true), 3);
    tower.placeBody(0, 10.6, 12 - 2 * H);
    tower.placeBody(1, 10.6, 12 - H);
    tower.placeBody(2, 7, 12 - H);
    for (let s = 0; s < sec(2); s++) tower.step([0, 0, 0]);
    expect(tower.bodies[0]!.y + H).toBeCloseTo(12 - H, 2);
    expect(tower.props.movers[0]!.p).toBe(0);
    // Two friends side by side on it.
    const pair = world(hatch(true), 3);
    pair.placeBody(0, 10.05, 12 - H);
    pair.placeBody(1, 11.0, 12 - H);
    pair.placeBody(2, 7, 12 - H);
    for (let s = 0; s < sec(2); s++) pair.step([0, 0, 0]);
    expect(pair.props.movers[0]!.p).toBe(0);
    // Without alone, the same tower weighs 2 and sets it off.
    const plain = world(hatch(false), 3);
    plain.placeBody(0, 10.6, 12 - 2 * H);
    plain.placeBody(1, 10.6, 12 - H);
    plain.placeBody(2, 7, 12 - H);
    for (let s = 0; s < sec(2); s++) plain.step([0, 0, 0]);
    expect(plain.props.movers[0]!.p).toBeGreaterThan(0);
  });

  it("does not move under Ruben with a friend on his head, in the air over him, or inside him", () => {
    // A friend standing on Ruben's head.
    const rider = world(hatch(true), 2);
    rider.placeBody(0, 10.6, 12 - 2 * H);
    rider.placeBody(1, 10.6, 12 - H);
    for (let s = 0; s < sec(2); s++) rider.step([0, 0]);
    expect(rider.bodies[0]!.y + H).toBeCloseTo(12 - H, 2);
    expect(rider.props.movers[0]!.p).toBe(0);
    // A friend dropping onto him from 2.5 above: it never moves, in the air or once he lands.
    const drop = world(hatch(true), 2);
    drop.placeBody(0, 10.6, 12 - 2 * H - 2.5);
    drop.placeBody(1, 10.6, 12 - H);
    for (let s = 0; s < sec(2); s++) {
      drop.step([0, 0]);
      expect(drop.props.movers[0]!.p).toBe(0);
    }
    // Ruben inside a friend (he landed on him): it does not move while they overlap.
    const inside = world(hatch(true), 2);
    inside.placeBody(0, 10.5, 12 - H);
    inside.placeBody(1, 10.7, 12 - H);
    for (let s = 0; s < sec(1); s++) {
      inside.step([0, 0]);
      const [f, r] = inside.bodies;
      if (Math.min(f!.x + f!.width, r!.x + r!.width) - Math.max(f!.x, r!.x) > 0.05) expect(inside.props.movers[0]!.p).toBe(0);
    }
  });

  it("moves under Ruben with a friend beside him, a toe on it", () => {
    const w = world(hatch(true), 2);
    w.placeBody(0, 9.25, 12 - H); // 0.05 of him over the mover, the rest over the floor
    w.placeBody(1, 10.6, 12 - H);
    for (let s = 0; s < sec(2); s++) w.step([0, 0]);
    expect(w.props.movers[0]!.p).toBe(1);
  });
});

