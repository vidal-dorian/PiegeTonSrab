/**
 * Soutenance 3/3 · La démo (coop10c), the campaign's last level: Ruben's revenge.
 *
 * - The jury's terminal (`rubenOnly`): it takes only Ruben's prompt and, for once, does what it says
 *   (not inverted); a friend's ↓ is refused and changes nothing; without its power plate held it
 *   answers nobody. Claude's answer to Ruben there is the level's own: « Bravo Ruben, ça, c'est un
 *   bon prompt. ». Every other terminal is unchanged: Ruben's prompts are inverted.
 * - The level: the bots win at 2-5 players (2 players within 90 s), Ruben's trap question is
 *   inverted and his demo is not; the countdown of the staircase (Les Partiels' geometry) forgives
 *   the others jumping 0.3 s before or 0.25 s after Ruben; nothing in the level kills.
 * - The shortcuts the bots can only set up from 3 players fail there.
 */
import { describe, expect, it } from "vitest";
import { BIT_DOWN, BIT_DOWN_PRESS, COOP_LEVELS, CoopWorld, parseCoopLevel, terminalQuip, type CoopEvent, type CoopLevelDef, type ThingDef } from "@game/shared/coop";
import { runSolution, seq, wait, type Phase } from "@game/shared/coop/bots";
import { bigTeamShortcuts, hop, parts, solution } from "../../../shared/src/coop/levels/coop10c.solution";

const coop10c = COOP_LEVELS.find((l) => l.id === "coop10c")!;
const H = 0.9;

/** A closed room 32 x 12: walls, a ceiling, a two-row floor (top at y 10); S at (2, 9). */
function room(draw: (set: (x: number, y: number, c: string) => void) => void): string[] {
  const g: string[][] = Array.from({ length: 12 }, (_, y) => Array.from({ length: 32 }, (_, x) => (y === 0 || y >= 10 || x === 0 || x === 31 ? "#" : ".")));
  g[9]![2] = "S";
  draw((x, y, c) => {
    g[y]![x] = c;
  });
  return g.map((r) => r.join(""));
}

/** The jury's terminal j (x 12-13) over the floor, its power plate p (x 20-21), the grille g (x 26). */
function jury(power: boolean): CoopWorld {
  const rows = room((set) => {
    set(12, 9, "j");
    set(13, 9, "j");
    set(20, 10, "p");
    set(21, 10, "p");
    for (let y = 6; y < 10; y++) set(26, y, "g");
  });
  const legend: Record<string, ThingDef> = {
    j: { kind: "terminal", prompt: "Lance la démo", link: "demo", set: "on", rubenOnly: true, reply: "Bravo", ...(power ? { power: "projo" } : {}) },
    p: { kind: "plate", need: 1, link: "projo" },
    g: { kind: "gate", link: "demo" },
  };
  const def: CoopLevelDef = { id: "t", name: "t", rows, legend };
  return new CoopWorld(parseCoopLevel(def, 2), [
    { name: "F0", isRuben: false },
    { name: "R", isRuben: true },
  ]);
}

function press(w: CoopWorld, body: number): CoopEvent[] {
  const bits = [0, 0];
  bits[body] = BIT_DOWN | BIT_DOWN_PRESS;
  w.step(bits);
  const ev = [...w.events];
  w.step([0, 0]);
  return ev;
}

describe("the jury's terminal (rubenOnly)", () => {
  it("refuses a friend's prompt: nothing changes, the event says refused", () => {
    const w = jury(false);
    w.placeBody(0, 12.1, 10 - H);
    w.placeBody(1, 4, 10 - H);
    const ev = press(w, 0);
    expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 0, refused: true, inverted: false });
    expect(w.props.gates[0]!.open).toBe(false);
  });

  it("does what Ruben asks, for once: not inverted, the grille opens and stays open", () => {
    const w = jury(false);
    w.placeBody(1, 12.1, 10 - H);
    w.placeBody(0, 8, 10 - H);
    const ev = press(w, 1);
    expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 1, inverted: false, waiting: false });
    expect(ev.find((e) => e.kind === "terminal" && e.refused)).toBeUndefined();
    expect(w.props.gates[0]!.open).toBe(true);
    // Again: still open (set on twice).
    press(w, 1);
    expect(w.props.gates[0]!.open).toBe(true);
  });

  it("with a power plate, answers Ruben only while the plate holds", () => {
    const w = jury(true);
    w.placeBody(1, 12.1, 10 - H);
    w.placeBody(0, 8, 10 - H);
    let ev = press(w, 1);
    expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 1, unpowered: true });
    expect(w.props.gates[0]!.open).toBe(false);
    w.placeBody(0, 20.1, 10 - H);
    w.step([0, 0]);
    w.step([0, 0]);
    ev = press(w, 1);
    expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 1, inverted: false });
    expect(ev.find((e) => e.kind === "terminal")?.kind === "terminal" && (ev.find((e) => e.kind === "terminal") as { unpowered?: boolean }).unpowered).toBeFalsy();
    expect(w.props.gates[0]!.open).toBe(true);
  });

  it("Claude: the level's reply to Ruben's good prompt, a refusal for a friend; the other terminals unchanged", () => {
    const reply = "Bravo Ruben, ça, c'est un bon prompt.";
    expect(terminalQuip("Lance la démo", false, false, 3, reply, false, { byRuben: true })).toBe(reply);
    expect(terminalQuip("Lance la démo", false, false, 0, reply, false, { refused: true })).toMatch(/Ruben/);
    expect(terminalQuip("Lance la démo", false, false, 1, reply, false, { refused: true })).toMatch(/Ruben/);
    // A friend's prompt that works: the generic lines, never Ruben's reply.
    expect(terminalQuip("Lance la démo", false, false, 0, reply)).not.toBe(reply);
    // Ruben's inverted prompt at an ordinary terminal: still the level's reply (Le Prompt's rule).
    expect(terminalQuip("Ouvre la grille", true, false, 0, "J'ai fermé", false, { byRuben: true })).toBe("J'ai fermé");
    expect(terminalQuip("Ouvre la grille", true, false, 0, undefined, false, { byRuben: true })).toMatch(/inverse|librement|contraire/);
  });
});

describe("Soutenance 3/3 · La démo: the level", () => {
  it("is the campaign's level after Les Partiels, named as the plan says", () => {
    const i = COOP_LEVELS.findIndex((l) => l.id === "coop10c");
    expect(i).toBeGreaterThan(COOP_LEVELS.findIndex((l) => l.id === "coop09"));
    expect(coop10c.name).toBe("Soutenance 3/3 · La démo");
    expect(coop10c.quote).toBe("Et maintenant… la démo.");
  });

  it("the bots win at 2-5 players (2 players within 90 s): Ruben's trap question inverted, his demo not, with the jury's praise", () => {
    for (const n of [2, 3, 4, 5]) {
      const terminals: Array<Extract<CoopEvent, { kind: "terminal" }>> = [];
      const r = runSolution(coop10c, n, solution, {
        every: 1,
        trace: (w) => {
          for (const e of w.events) if (e.kind === "terminal") terminals.push(e);
        },
      });
      expect(r.ok, `${n} players: ${r.failure}`).toBe(true);
      expect(r.deaths).toBe(0);
      if (n === 2) expect(r.seconds).toBeLessThan(90);
      const level = r.world.level;
      const char = (e: { thing: number }) => level.things[e.thing]!.char;
      const q = terminals.find((e) => char(e) === "q");
      const j = terminals.find((e) => char(e) === "j");
      expect(q).toMatchObject({ body: n - 1, inverted: true });
      expect(j).toMatchObject({ body: n - 1, inverted: false });
      const jt = level.things.find((t) => t.char === "j")!;
      if (jt.def.kind !== "terminal") throw new Error("j is a terminal");
      expect(terminalQuip(jt.def.prompt, j!.inverted, j!.waiting, 0, jt.def.reply, j!.unpowered === true, { byRuben: true, refused: j!.refused === true })).toBe("Bravo Ruben, ça, c'est un bon prompt.");
    }
  }, 30_000);

  it("spawns Ruben at the back of the line (left); nothing in it kills (no spikes, saws, pits of death)", () => {
    for (const n of [2, 3, 4, 5]) {
      const level = parseCoopLevel(coop10c, n);
      expect(level.spawns[n - 1]!.x).toBe(2);
      expect(level.spawns[0]!.x).toBe(2 + n - 1);
      expect(level.voids.size).toBe(0);
      expect(level.objects.length).toBe(0);
      expect(level.things.some((t) => t.def.kind === "spikes")).toBe(false);
    }
  });

  it("the countdown forgives the others jumping 0.3 s before or 0.25 s after Ruben, not 0.5 s before or 0.35 s after", () => {
    const tryAt = (n: number, d: number): boolean => {
      let t0 = -1;
      const jump: Phase = {
        name: "jump",
        do: { "*": () => (d >= 0 ? seq(wait(d), hop()) : hop()), R: d < 0 ? seq(wait(-d), hop()) : hop() },
        until: (w) => {
          if (t0 < 0) t0 = w.tick;
          return w.tick - t0 > 240;
        },
        timeout: 3,
      };
      const r = runSolution(coop10c, n, () => [...parts.sas(n), ...parts.toStaircase(n), jump, { name: "end", do: {}, until: () => true }]);
      const w = r.world;
      return w.props.active === "A" && w.bodies.every((b) => b.grounded && b.y + b.height <= 13.05);
    };
    for (const n of [2, 5]) {
      for (const d of [-0.3, 0, 0.25]) expect(tryAt(n, d), `${n} players, others at ${d} s`).toBe(true);
      for (const d of [-0.5, 0.35]) expect(tryAt(n, d), `${n} players, others at ${d} s`).toBe(false);
    }
  }, 30_000);

  it("the shortcuts the bots set up from 3 players fail: Ruben on the plate dashing to the terminal", () => {
    for (const [name, s] of Object.entries(bigTeamShortcuts)) {
      for (const n of [3, 4, 5]) {
        const r = runSolution(coop10c, n, s);
        expect(r.ok, `${name} at ${n}`).toBe(false);
        expect(r.failure ?? "", `${name} at ${n}`).toMatch(/^ATTEMPT/);
      }
    }
  }, 30_000);
});
