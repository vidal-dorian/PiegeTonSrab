/**
 * Le Prompt (coop08, the redesign): the numbers and behaviours its sheet relies on
 * (docs/coop-levels/coop08.md).
 * - No two terminals touch (a body between two would type the left one).
 * - La démo: a fall from either bridge is not a soft-lock: the team climbs out of the dip by the
 *   stairs and gets onto the island again, at every size.
 * - Les tests: « Range les piques » lasts 3 s and a second press does not extend it; Ruben's
 *   « Sors les piques » puts them away for good; Ruben's « Range » during a friend's session brings
 *   them out at once.
 * - La CI: the saws at rest and during the session; the twin 7 restarts the session from the pocket
 *   when only Ruben is still below (2 players: his own press at 6 does nothing).
 * - La CI: no stack on L1 gets its top into the pocket past saw A at home.
 * - La plateforme: no tower in the dip or at the corridor's end reaches the ledge.
 * - Le bac à sable: the plate needs 7, more than any team weighs; the crate that fell into the pit
 *   comes home inside the pushers (the engine does not wait for a free home) and they walk out of it.
 * - La mise en prod: the toggle floats over a crawl: walking under it never flips it.
 * - Fix round after the review: the solution at 1.5x human pace (2 and 5 players); the carried
 *   « Range » (a stack typing it from Ruben's head) dies on L1's face spikes, and gets through
 *   without them (control); saw B parked up is safe under the lip's ceiling; the platform's session
 *   per team size; the display case over the start shows the saw and spikes safely.
 */
import { describe, expect, it } from "vitest";
import { BIT_DOWN, BIT_DOWN_PRESS, BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT, COOP_DT, CoopWorld, parseCoopLevel, type CoopEvent } from "@game/shared/coop";
import { paced, runSolution, type Phase } from "@game/shared/coop/bots";
import { coop08 } from "../../../shared/src/coop/levels/coop08";
import { dipTrial, recoveries, shortcuts, solution } from "../../../shared/src/coop/levels/coop08.solution";

const sec = (s: number) => Math.round(s / COOP_DT);
const H = 0.9;

function world(n: number): CoopWorld {
  return new CoopWorld(
    parseCoopLevel(coop08, n),
    Array.from({ length: n }, (_, i) => ({ name: `p${i}`, isRuben: i === n - 1 })),
  );
}

function run(w: CoopWorld, steps: number, inputs: (s: number) => number[] = () => []): CoopEvent[] {
  const ev: CoopEvent[] = [];
  for (let s = 0; s < steps; s++) {
    w.step(inputs(s));
    ev.push(...w.events);
  }
  return ev;
}

/** One press of ↓ by body i (then a step without). */
function press(w: CoopWorld, i: number): void {
  const bits = new Array<number>(w.bodies.length).fill(0);
  bits[i] = BIT_DOWN | BIT_DOWN_PRESS;
  w.step(bits);
  w.step([]);
}

const latch = (w: CoopWorld, link: string) => w.props.signals.get(link) === true;
const sawP = (w: CoopWorld, char: string) => w.props.saws.find((s) => s.thing.char === char)!.p;

describe("Le Prompt (coop08 redesign)", () => {
  it("no two terminals touch", () => {
    for (const n of [2, 5]) {
      const ts = parseCoopLevel(coop08, n).things.filter((t) => t.def.kind === "terminal");
      for (const a of ts) {
        for (const b of ts) {
          if (a === b || a.y !== b.y) continue;
          const gap = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w));
          expect(gap, `${a.char} and ${b.char}`).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });

  it("a fall from either bridge: out of the dip by the stairs, and onto the island again, at every size", () => {
    for (const which of ["first", "second"] as const) {
      for (const n of [2, 3, 4, 5]) {
        const r = runSolution(coop08, n, dipTrial(which));
        expect(r.failure, `${which} bridge at ${n}`).toBe("every phase ended but not everybody is through the door");
        expect(r.deaths).toBe(0);
      }
    }
  });

  it("Range lasts 3 s and is not extended by a second press; Ruben's Sors is for good; Ruben's Range in a session brings them out", () => {
    // The landing: a friend on Range (x 46-47), Ruben on Sors (x 49-50), floor top 26.
    const w = world(2);
    w.placeBody(0, 46.1, 26 - H);
    w.placeBody(1, 49.1, 26 - H);
    run(w, 10);
    press(w, 0);
    expect(latch(w, "piques")).toBe(true);
    run(w, sec(1.5));
    press(w, 0); // changes nothing: the session is not restarted
    run(w, sec(1.6));
    expect(latch(w, "piques")).toBe(false);
    // Ruben's Sors: on, with no timer.
    press(w, 1);
    expect(latch(w, "piques")).toBe(true);
    run(w, sec(20));
    expect(latch(w, "piques")).toBe(true);
    // A friend's session, then Ruben types Range (inverted, "off"): out at once.
    const w2 = world(2);
    w2.placeBody(0, 46.1, 26 - H);
    w2.placeBody(1, 46.95, 26 - H);
    run(w2, 10);
    press(w2, 0);
    run(w2, sec(1));
    press(w2, 1);
    expect(latch(w2, "piques")).toBe(false);
  });

  it("the saws: A home and B up at rest; one session swaps them for 10 s", () => {
    const w = world(2);
    run(w, sec(3));
    expect(sawP(w, "A")).toBe(0);
    expect(sawP(w, "B")).toBe(1);
    // A friend on terminal 6 (x 68-69 on L1, top 23).
    w.placeBody(0, 68.1, 23 - H);
    w.placeBody(1, 65, 23 - H);
    run(w, 5);
    press(w, 0);
    run(w, sec(2.5));
    expect(sawP(w, "A")).toBe(1);
    expect(sawP(w, "B")).toBe(0);
    run(w, sec(10));
    expect(sawP(w, "A")).toBe(0);
    expect(sawP(w, "B")).toBe(1);
  });

  it("the twin 7: at 2 players, with the friend up in the pocket and Ruben below, only the twin restarts the session", () => {
    const w = world(2);
    run(w, sec(2)); // saw B up
    w.placeBody(0, 73.0, 20 - H); // the pocket, on the twin 7 (x 73-74)
    w.placeBody(1, 69.15, 23 - H); // L1 against L2's wall, on terminal 6 (x 68-69)
    run(w, 5);
    press(w, 1); // Ruben's « Écarte la scie »: inverted, "off", already off: nothing
    expect(w.props.signals.get("scie") === true).toBe(false);
    press(w, 0);
    run(w, sec(2.5));
    expect(sawP(w, "A")).toBe(1);
  });

  it("no tower in the dip or at the corridor's end reaches the ledge without the platform", () => {
    const LEDGE_TOP = 12;
    let best = 99;
    for (const n of [4, 5]) {
      for (const [feet, x0] of [
        [17, 87.8],
        [17, 88.1],
        [19, 88.5],
        [19, 90.5],
        [19, 91.5],
      ] as const) {
        for (const off of [0.35, 0.6, 0.78]) {
          const w = world(n);
          const order = [n - 1, ...Array.from({ length: n - 1 }, (_, k) => n - 2 - k)];
          order.forEach((b, lvl) => w.placeBody(b, Math.min(92.55, x0 + off * lvl) - 0.4, feet - H * (lvl + 1)));
          run(w, 60);
          const top = order[order.length - 1]!;
          let onLedge = false;
          run(w, sec(2), (s) => {
            const bits = new Array<number>(n).fill(0);
            bits[top] = (s < 50 ? BIT_JUMP : 0) | (s === 0 ? BIT_JUMP_PRESS : 0) | (s >= sec(0.1) ? BIT_RIGHT : 0);
            const b = w.bodies[top]!;
            best = Math.min(best, b.y + b.height);
            if (b.grounded && b.y + b.height <= LEDGE_TOP + 0.01 && b.x > 92.9) onLedge = true;
            return bits;
          });
          expect(onLedge, `n=${n} feet=${feet} x0=${x0} off=${off}`).toBe(false);
        }
      }
    }
    expect(best).toBeGreaterThanOrEqual(LEDGE_TOP + 0.3);
  });

  it("no tower on L1 gets anyone into the pocket past saw A at home (it dies or falls back)", () => {
    for (const n of [4, 5]) {
      for (const off of [0, -0.3, -0.6]) {
        for (const steerAt of [0, 0.1, 0.25]) {
          const w = world(n);
          run(w, sec(1));
          const order = [n - 1, ...Array.from({ length: n - 1 }, (_, k) => n - 2 - k)];
          order.forEach((b, lvl) => w.placeBody(b, 69.55 + off * lvl - 0.4, 23 - H * (lvl + 1)));
          run(w, 60);
          const top = order[order.length - 1]!;
          let inPocket = false;
          run(w, sec(2.5), (s) => {
            const bits = new Array<number>(n).fill(0);
            bits[top] = (s < 50 ? BIT_JUMP : 0) | (s === 0 ? BIT_JUMP_PRESS : 0) | (s >= sec(steerAt) ? BIT_RIGHT : 0);
            const b = w.bodies[top]!;
            if (w.attempt === 1 && b.grounded && b.y + b.height <= 20.01 && b.x > 71.9) inPocket = true;
            return bits;
          });
          expect(inPocket, `n=${n} off=${off} steer=${steerAt}`).toBe(false);
        }
      }
    }
  });

  it("the plate needs 7: the whole team on it never powers « Garde la porte »", () => {
    for (const n of [2, 5]) {
      const w = world(n);
      // Everyone on the plate q (x 73-75, top 10), stacked on heads where needed.
      w.bodies.forEach((_, i) => w.placeBody(i, 73.1 + 0.9 * (i % 3), 10 - H * (1 + Math.floor(i / 3))));
      run(w, sec(1));
      expect(w.props.plates.find((p) => p.thing.char === "q")!.active).toBe(false);
    }
  });

  it("the crate that fell into the pit comes home over the pushers (engine: no wait), and they walk out of it", () => {
    const rec = recoveries["the crate pushed into the pit"]!;
    for (const n of [2, 5]) {
      const phases = rec(n);
      const k = phases.findIndex((p: Phase) => p.name.startsWith("the crate is back home"));
      const overlaps = (w: CoopWorld) => {
        const c = w.props.crates[0]!;
        return w.bodies.filter((b) => b.x < c.x + c.w - 0.01 && c.x < b.x + b.width - 0.01 && b.y < c.y + c.h - 0.01 && c.y < b.y + b.height - 0.01).length;
      };
      const r1 = runSolution(coop08, n, () => phases.slice(0, k));
      expect(r1.world.props.crates[0]!.atHome).toBe(true);
      expect(overlaps(r1.world)).toBeGreaterThan(0);
      const r2 = runSolution(coop08, n, () => rec(n).slice(0, k + 1)); // fresh phases: goals keep state
      expect(r2.failure).toBe("every phase ended but not everybody is through the door");
      expect(overlaps(r2.world)).toBe(0);
    }
  });

  it("the toggle floats over a crawl: walking under it never flips it", () => {
    const w = world(2);
    // Floor top 10; the toggle i at x 24-25, top 8, a 1-high crawl under it.
    w.placeBody(0, 28.1, 10 - H);
    w.placeBody(1, 29.1, 10 - H);
    run(w, 10);
    const toggle = () => w.props.plates.find((p) => p.thing.char === "i")!.active;
    let under = false;
    run(w, sec(0.9), () => [BIT_LEFT, BIT_LEFT]);
    if (w.bodies[0]!.cx < 26) under = true;
    run(w, sec(0.9), () => [BIT_RIGHT, BIT_RIGHT]);
    expect(under).toBe(true);
    expect(toggle()).toBe(false);
    // Landing on it flips it.
    w.placeBody(0, 24.1, 8 - H);
    run(w, sec(0.5));
    expect(toggle()).toBe(true);
  });

  // --- Fix round after the review (2026-12-01) ---------------------------------------------------

  it("human pace: the whole solution played 1.5 times as slow still finishes, at 2 and 5 players", () => {
    for (const n of [2, 5]) {
      const r = runSolution(coop08, n, paced(coop08, n, solution, 1.5));
      expect(r.failure, `${n} players`).toBeUndefined();
    }
  });

  it("the review's carried « Range »: dies on L1's face spikes now; without them (control) the carry gets onto L1 at 2-4", () => {
    const carry = shortcuts["a tower carried to the wall on a friend's « Range les piques »"]!;
    const noFace = { ...coop08, rows: coop08.rows.map((r) => r.replace(/f/g, ".")) };
    for (const n of [2, 3, 4]) {
      const r = runSolution(coop08, n, carry);
      expect(r.failure ?? "", `${n} players`).toMatch(/^ATTEMPT: the carry: sprint.*died/);
      const c = runSolution(noFace, n, carry);
      expect(c.failure ?? "", `control at ${n}`).not.toMatch(/^ATTEMPT/);
    }
  });

  it("saw B parked up is safe: a full hop on L3's lip, or a stack's top jumping there, never touches it", () => {
    for (const x of [79.4, 80.0, 80.6]) {
      for (const stacked of [false, true]) {
        const w = world(2);
        run(w, sec(3)); // B up
        expect(sawP(w, "B")).toBe(1);
        // Ruben on the lip (floor top 17), the friend on his head or beside him on L3.
        w.placeBody(1, x - 0.4, 17 - H);
        if (stacked) w.placeBody(0, x - 0.4, 17 - 2 * H);
        else w.placeBody(0, 83.6, 17 - H);
        run(w, 20);
        const jumper = stacked ? 0 : 1;
        const ev = run(w, sec(1.5), (s) => {
          const bits = [0, 0];
          bits[jumper] = (s === 0 ? BIT_JUMP_PRESS : 0) | (s < 60 ? BIT_JUMP : 0);
          return bits;
        });
        expect(ev.some((e) => e.kind === "death"), `x=${x} stacked=${stacked}`).toBe(false);
      }
    }
  });

  it("the platform's session: 12 s at 2-3 players, 16 s at 4-5", () => {
    for (const [n, s] of [[2, 12], [3, 12], [4, 16], [5, 16]] as const) {
      const t = parseCoopLevel(coop08, n).things.find((x) => x.def.kind === "terminal" && x.def.link === "plateforme")!;
      expect(t.def.kind === "terminal" && t.def.timer, `${n} players`).toBe(s);
    }
  });

  it("the display case over the start: the grille's prompt moves the saw and puts the spikes away, behind glass", () => {
    const w = world(2);
    w.placeBody(0, 7.1, 26 - H); // on terminal 1
    w.placeBody(1, 3, 26 - H);
    run(w, 10);
    const caseSpikes = w.props.spikes.find((s) => s.thing.char === "Y")!;
    expect(w.props.spikesOut(caseSpikes, w.levelTick)).toBe(true);
    press(w, 0);
    const ev = run(w, sec(3.5));
    expect(sawP(w, "Z")).toBe(1);
    expect(w.props.spikesOut(caseSpikes, w.levelTick)).toBe(false);
    expect(ev.some((e) => e.kind === "death")).toBe(false);
    // Nobody can reach it: glass under it, rock around it (the most a body can rise in the corridor is its 4-high ceiling).
    const lv = parseCoopLevel(coop08, 2);
    for (let x = 2; x <= 8; x++) expect(lv.glass.has(21 * lv.width + x)).toBe(true);
  });
});
