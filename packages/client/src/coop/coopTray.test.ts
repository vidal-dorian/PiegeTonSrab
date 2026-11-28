/**
 * The meal tray of Le RU (coop06): a platform that moves while it carries the whole team ("need"),
 * carries a stack of five, and with `waits` stays where it is while the team gets off one by one,
 * going back only once empty. Without `waits` it goes back as soon as its load drops below `need`.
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
