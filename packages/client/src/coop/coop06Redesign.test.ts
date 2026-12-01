/**
 * Le RU (coop06), the redesign of the harder half: what coopLevels.test.ts does not check. The
 * timer plates' numbers (the badge's counter, the micro-ondes' floor, the bell's shutter, the
 * trolley's floor by team size) and the margins the bots leave on them, also at human pace
 * (`paced` 1.5); the dispenser (a throw held by the rope stays under the slicer and is steered onto
 * the shelf: the key and the ledge's gate; the group throw alone takes neither; a free throw
 * straight up dies on the slicer); the slicer shown in beat 0 out of reach; the bell rung before
 * the stack is built closes the shutter on the team from 3 players; the lamps survive any arrival
 * time. Notes: docs/coop-levels/coop06.md.
 */
import { describe, expect, it } from "vitest";
import { COOP_DT, CoopWorld, parseCoopLevel, type CoopEvent } from "@game/shared/coop";
import { jumpTo, paced, roleOf, runSolution, seq, walk, type Phase } from "@game/shared/coop/bots";
import { coop06 } from "../../../shared/src/coop/levels/coop06";
import { shortcuts, solution } from "../../../shared/src/coop/levels/coop06.solution";

const make = (n: number) => new CoopWorld(parseCoopLevel(coop06, n), Array.from({ length: n }, (_, i) => ({ name: roleOf(i, n), isRuben: i === n - 1 })));
const sec = (s: number) => Math.round(s / COOP_DT);
const H = 0.9;

function run(w: CoopWorld, steps: number, inputs: () => number[] = () => w.bodies.map(() => 0)): CoopEvent[] {
  const ev: CoopEvent[] = [];
  for (let s = 0; s < steps; s++) {
    w.step(inputs());
    ev.push(...w.events);
  }
  return ev;
}

const plate = (w: CoopWorld, link: string) => w.props.plates.find((p) => p.thing.def.kind === "plate" && p.thing.def.link === link)!;
const gate = (w: CoopWorld, ch: string) => w.props.gates.find((g) => g.thing.char === ch)!;

describe("Le RU (coop06), redesign", () => {
  it("the timers: badge 3 s (the team but one), micro-ondes 3.2 s at every size, bell 5 s, trolley 5.5 / 5.5 / 8 / 11 s", () => {
    const timers = [2, 3, 4, 5].map((n) => {
      const w = make(n);
      const t = (link: string) => (plate(w, link).thing.def as { timer?: number }).timer;
      expect(plate(w, "self").thing.def).toMatchObject({ need: "W-1" });
      return [t("self"), t("micro"), t("rideau"), t("chariot")];
    });
    expect(timers).toEqual([
      [3, 3.2, 5, 5.5],
      [3, 3.2, 5, 5.5],
      [3, 3.2, 5, 8],
      [3, 3.2, 5, 11],
    ]);
  });

  it("at human pace (paced 1.5: a pause before every phase) the solution still finishes at 2 and 5 players", () => {
    for (const n of [2, 5]) {
      const r = runSolution(coop06, n, paced(coop06, n, solution, 1.5));
      expect(r.failure, `${n} players`).toBeUndefined();
    }
  });

  it("the counter: Ruben alone (2) is not enough from 3 players; Ruben with a friend on his head is (W-1); it stays 3 s after", () => {
    const w = make(3);
    w.placeBody(2, 8.1, 19 - H);
    w.placeBody(0, 3, 19 - H);
    w.placeBody(1, 4, 19 - H);
    run(w, sec(0.3));
    expect(plate(w, "self").active).toBe(false);
    expect(gate(w, "f").open).toBe(true); // inverted: open (no floor) while the link is off
    w.placeBody(1, 8.1, 19 - 2 * H - 0.02);
    run(w, sec(0.3));
    expect(gate(w, "f").open).toBe(false);
    w.placeBody(2, 4.5, 19 - H);
    w.placeBody(1, 5.5, 19 - H);
    run(w, sec(2.8));
    expect(gate(w, "f").open).toBe(false);
    run(w, sec(0.4));
    expect(gate(w, "f").open).toBe(true);
  });

  it("the crawl before the dumbwaiter is 1 high (x 26-28): nobody gets past anybody in it", () => {
    const level = parseCoopLevel(coop06, 5);
    const solid = (x: number, y: number) => Boolean(level.collision.solid[y * level.width + x]);
    for (let x = 26; x <= 28; x++) {
      expect(solid(x, 17), `ceiling at ${x}`).toBe(true);
      expect(solid(x, 18)).toBe(false);
      expect(solid(x, 19)).toBe(true);
    }
  });

  it("the till's floor needs weight 2 on the till: a friend alone does not hold it, the trolley does, for good", () => {
    const w = make(2);
    w.placeBody(1, 44.9, 19 - H);
    w.placeBody(0, 42.5, 19 - H);
    run(w, sec(0.3));
    expect(gate(w, "y").open).toBe(true);
    const cr = w.props.crates[0]!;
    cr.x = 42.02;
    cr.y = 18;
    w.placeBody(0, 44.2, 19 - H);
    run(w, sec(5));
    expect(gate(w, "y").open).toBe(false);
  });

  it("the way back over the trolley's floor: its twin plate on the shelf (x 44, 2 up) brings it for 5.5 s", () => {
    const w = make(2);
    w.placeBody(0, 44.5, 17 - H);
    w.placeBody(1, 43, 19 - H);
    run(w, sec(0.3));
    expect(gate(w, "e").open).toBe(false);
    w.placeBody(0, 42.5, 19 - H);
    run(w, sec(5.2));
    expect(gate(w, "e").open).toBe(false);
    run(w, sec(0.5));
    expect(gate(w, "e").open).toBe(true);
  });

  it("the bots leave at least 0.5 s on every timer, at every team size", () => {
    for (const n of [2, 3, 4, 5]) {
      const left: Record<string, number> = {};
      let passed = false;
      const r = runSolution(coop06, n, solution, {
        every: 1,
        trace: (w) => {
          const onGate = (ch: string) => w.bodies.some((b) => b.grounded && b.support?.kind === "collider" && b.support.id === gate(w, ch).collider.id);
          const note = (link: string) => {
            const p = plate(w, link);
            left[link] = Math.min(left[link] ?? 99, p.active ? p.hold : 0);
          };
          if (onGate("f")) note("self");
          if (onGate("n")) note("micro");
          // The trolley's floor: two timer plates on the link, whichever has more time left.
          if (onGate("e") || w.props.crates.some((c) => c.support?.kind === "collider" && c.support.id === gate(w, "e").collider.id)) {
            const best = Math.max(0, ...w.props.plates.filter((p) => p.thing.def.kind === "plate" && p.thing.def.link === "chariot").map((p) => (p.active ? p.hold : 0)));
            left.chariot = Math.min(left.chariot ?? 99, best);
          }
          // The bell: until the stack is in the shutter's cells (x 63-64), tray at 71 moving left 10.
          const tray = w.props.movers.find((m) => m.thing.char === "p")!;
          if (tray.p >= 0.71) passed = true;
          if (!passed && tray.p > 0) note("rideau");
        },
      });
      expect(r.failure, `${n} players`).toBeUndefined();
      for (const link of ["self", "micro", "rideau", "chariot"]) expect(left[link], `${link} at ${n} players`).toBeGreaterThan(0.5);
    }
  });

  it("the dispenser: held by a friend right behind, a throw stays under the slicer and short of the ledge; free, straight up, it dies on the slicer", () => {
    // Held: Ruben dropped onto the spring at x 42, F0 standing at 40.2.
    const w = make(2);
    w.placeBody(0, 40.2, 13 - H);
    w.placeBody(1, 42.1, 12);
    let top = 99;
    const ev = run(w, sec(1.2), () => {
      top = Math.min(top, w.bodies[1]!.y);
      return [0, 0];
    });
    expect(ev.some((e) => e.kind === "death")).toBe(false);
    // Its head stays at least 0.7 under the slicer's blade (row 5: its circle reaches 5.95).
    expect(top).toBeGreaterThan(5.95 + 0.7);
    // Held, the throw falls short of the ledge (top 7) but rises above the shelf (top 9).
    expect(top + H).toBeGreaterThan(7.3);
    expect(top + H).toBeLessThan(9 - 0.4);
    // Straight up it does not reach the key (on the shelf, x 40) nor open the ledge's gate.
    expect(w.props.keyCarrier).toBe(-1);
    expect(gate(w, "G").open).toBe(false);
    // Free (nobody holding: the friend thrown with him), straight up: the slicer.
    const f = make(2);
    f.placeBody(0, 42.1, 11.5);
    f.placeBody(1, 42.1, 12.4);
    const ev2 = run(f, sec(1.2));
    expect(ev2.some((e) => e.kind === "death")).toBe(true);
  });

  it("the shelf: the held throw steered left lands on it (the key, the gate opens for good); the group throw alone never takes the key", () => {
    for (const n of [2, 3, 4, 5]) {
      // The solution up to the group throw: the key taken and the gate open, nobody dead.
      const all = solution(n);
      const upTo = all.findIndex((p) => p.name.startsWith("3. back in a line before the dispenser"));
      const r = runSolution(coop06, n, () => all.slice(0, upTo));
      expect(r.world.props.keyCarrier, `${n} players`).toBe(n - 1);
      expect(gate(r.world, "G").open, `${n} players`).toBe(true);
      // The reviewer's repro: the solution without the held throw. Nobody ever picks the key up, the
      // ledge's gate stays shut (the run ends there).
      let taken = false;
      const g = runSolution(coop06, n, shortcuts["the group throw without the shelf"]!, { every: 1, trace: (w) => (taken ||= w.props.keyCarrier !== -1) });
      expect(taken, `${n} players`).toBe(false);
      expect(g.failure ?? "", `${n} players`).toMatch(/^ATTEMPT: 3\. « tous ensemble ! »/);
      expect(gate(g.world, "G").open).toBe(false);
    }
  });

  it("the slicer shown in beat 0 (27, 4) is out of reach: nobody's head comes within 1 cell of it", () => {
    for (const n of [2, 5]) {
      let top = 99;
      runSolution(coop06, n, solution, {
        every: 1,
        trace: (w, phase) => {
          if (phase.startsWith("0.")) for (const b of w.bodies) if (b.cx > 20) top = Math.min(top, b.y);
        },
      });
      expect(top, `${n} players`).toBeGreaterThan(4.95 + 1);
    }
    // Thrown by the springs (heads to 4.1) the team is back down long before x 26.
    const level = parseCoopLevel(coop06, 2);
    expect(level.objects.some((o) => o.kind === "saw" && o.x === 27 && o.y === 4)).toBe(true);
  });

  it("the bell rung before the stack is built (Ruben rings it on his way to the tray): the shutter shuts on the team from 3 players", () => {
    for (const n of [3, 4, 5]) {
      const all = solution(n);
      const down = all.findIndex((p) => p.name.startsWith("6. Ruben steps down"));
      const ring = all.findIndex((p) => p.name.startsWith("6. the last one jumps up onto the shelf"));
      const rubenRings: Phase = {
        name: "Ruben rings the bell first",
        do: { R: seq(walk(73.02, { jump: "never", tol: 0.1 }), jumpTo(74.45, { rise: 0.22 })) },
        until: (w) => w.props.plates.some((p) => p.thing.char === "b" && p.active) && w.bodies[n - 1]!.y + H <= 17.01 && w.bodies[n - 1]!.grounded,
        timeout: 6,
      };
      const phases = [...all.slice(0, down), rubenRings, ...all.slice(down, ring), ...all.slice(ring + 1)];
      const r = runSolution(coop06, n, () => phases);
      expect(r.ok, `${n} players`).toBe(false);
      expect(r.failure ?? "", `${n} players`).toMatch(/died/);
    }
  });

  it("the lamps (deadly) take any arrival time: the team waits 0 to 2.8 s at the lip", () => {
    for (const n of [2, 5]) {
      for (let k = 0; k < 6; k++) {
        const d = (2.8 * k) / 6;
        const phases = solution(n);
        const at = phases.findIndex((p) => p.name.startsWith("5."));
        let t0 = -1;
        const pause: Phase = { name: "pause", do: {}, until: (w) => (t0 < 0 && (t0 = w.tick), w.tick - t0 >= sec(d)), timeout: d + 1 };
        const r = runSolution(coop06, n, () => [...phases.slice(0, at), pause, ...phases.slice(at)]);
        expect(r.failure, `${n} players, ${d.toFixed(2)} s late`).toBeUndefined();
      }
    }
  });

  it("no tower jumps in the micro-ondes' room (5 high): a tower of five does not fit under its ceiling", () => {
    const level = parseCoopLevel(coop06, 5);
    const solid = (x: number, y: number) => Boolean(level.collision.solid[y * level.width + x]);
    for (let x = 45; x <= 66; x++) expect(solid(x, 1), `ceiling at ${x}`).toBe(true);
    // Room rows 2-6 over the floor (top 7): 5 high, a tower of five is 4.5.
    for (let x = 45; x <= 52; x++) for (let y = 2; y <= 6; y++) expect(solid(x, y)).toBe(false);
  });
});
