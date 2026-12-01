/**
 * Soutenance 3/3 · La démo (coop10c), the campaign's last level: Ruben's revenge.
 *
 * - The jury's terminal (`rubenOnly`): it takes only Ruben's prompt and, for once, does what it says
 *   (not inverted); a friend's ↓ is refused and changes nothing; without its power plate held it
 *   answers nobody. Claude's answer to Ruben there is the level's own: « Bravo Ruben, ça, c'est un
 *   bon prompt. ». Every other terminal is unchanged: Ruben's prompts are inverted.
 * - A `keepOn` terminal (the trap question): once its link is on, a press that would turn it off is
 *   refused, so the grille Ruben opened never shuts again between two friends tied by the rope.
 * - The level: the bots win at 2-5 players (2 players within 90 s), Ruben's trap question is
 *   inverted and his demo is not; the countdown of the staircase (Les Partiels' geometry) forgives
 *   the others jumping 0.3 s before or 0.25 s after Ruben; only the three traps (2026-12-01) kill,
 *   none before the staircase's switch; no wall shuts behind the airlock's switch; the trap
 *   question's grille stays open once Ruben opened it.
 * - The shortcuts the bots can only set up from 3 players fail there.
 * - The tallest towers a team can stand in state B (the countdown and the staircase's switch skipped)
 *   do not reach the tunnel: placed by hand, their top tries every jump.
 */
import { describe, expect, it } from "vitest";
import { BIT_DOWN, BIT_DOWN_PRESS, BIT_JUMP, BIT_JUMP_PRESS, BIT_RIGHT, COOP_LEVELS, CoopWorld, parseCoopLevel, terminalQuip, type CoopEvent, type CoopLevelDef, type ThingDef } from "@game/shared/coop";
import { cond, jumpTo, mount, runSolution, seq, wait, walk, type Phase } from "@game/shared/coop/bots";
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

/** The trap question's terminal q (x 12-13, `keepOn`) and its grille g (x 20). */
function trapQuestion(): CoopWorld {
  const rows = room((set) => {
    set(12, 9, "q");
    set(13, 9, "q");
    for (let y = 6; y < 10; y++) set(20, y, "g");
  });
  const legend: Record<string, ThingDef> = {
    q: { kind: "terminal", prompt: "Garde la grille fermée", link: "question", set: "off", keepOn: true },
    g: { kind: "gate", link: "question" },
  };
  return new CoopWorld(parseCoopLevel({ id: "t", name: "t", rows, legend }, 2), [
    { name: "F0", isRuben: false },
    { name: "R", isRuben: true },
  ]);
}

describe("a keepOn terminal (the trap question)", () => {
  it("a friend's prompt works while the link is off; once Ruben's opened the grille, a friend's is refused and it stays open", () => {
    const w = trapQuestion();
    w.placeBody(0, 12.1, 10 - H);
    w.placeBody(1, 8, 10 - H);
    // Off already: the friend's « Garde la grille fermée » is taken (nothing to change), not refused.
    let ev = press(w, 0);
    expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 0, inverted: false });
    expect(ev.find((e) => e.kind === "terminal" && e.refused)).toBeUndefined();
    expect(w.props.gates[0]!.open).toBe(false);
    // Ruben's, inverted: open.
    w.placeBody(0, 8, 10 - H);
    w.placeBody(1, 12.1, 10 - H);
    ev = press(w, 1);
    expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 1, inverted: true });
    expect(w.props.gates[0]!.open).toBe(true);
    // Ruben again: on stays on, not refused.
    ev = press(w, 1);
    expect(ev.find((e) => e.kind === "terminal" && e.refused)).toBeUndefined();
    expect(w.props.gates[0]!.open).toBe(true);
    // The friend now: refused, the grille stays open (Claude's refusal names Ruben).
    w.placeBody(1, 8, 10 - H);
    w.placeBody(0, 12.1, 10 - H);
    for (let k = 0; k < 5; k++) {
      ev = press(w, 0);
      expect(ev.find((e) => e.kind === "terminal")).toMatchObject({ body: 0, refused: true });
    }
    for (let s = 0; s < 60; s++) w.step([0, 0]);
    expect(w.props.gates[0]!.open).toBe(true);
    expect(terminalQuip("Garde la grille fermée", false, false, 0, undefined, false, { refused: true })).toMatch(/Ruben/);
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

  it("spawns Ruben at the back of the line (left); only the three traps kill, all past the staircase's switch (no saw, no pit of death)", () => {
    for (const n of [2, 3, 4, 5]) {
      const level = parseCoopLevel(coop10c, n);
      expect(level.spawns[n - 1]!.x).toBe(2);
      expect(level.spawns[0]!.x).toBe(2 + n - 1);
      expect(level.voids.size).toBe(0);
      // Traps (2026-12-01): the tunnel's floor spike under its notch, the jury room's doorstep spike,
      // and the roof spikes over the bridge. The airlock, the corridor and the staircase up to the
      // switch (x < 39) kill nothing: the first beats stay safe.
      expect(level.objects.map((o) => [o.kind, o.x, o.y])).toEqual([
        ["spikes", 50, 11],
        ["spikes", 63, 11],
      ]);
      const spikes = level.things.filter((t) => t.def.kind === "spikes");
      expect(spikes.map((t) => [t.x, t.y, t.w, t.h, t.def.kind === "spikes" ? t.def.dir : ""])).toEqual([[40, 10, 4, 1, "down"]]);
      expect(Math.min(...level.objects.map((o) => o.x), ...spikes.map((t) => t.x))).toBeGreaterThanOrEqual(39);
    }
  });

  it("no wall shuts behind the airlock's switch: a friend's hit with Ruben at its back (x 6.1) leaves nothing solid between them", () => {
    expect(coop10c.rows.some((r) => r.includes("z"))).toBe(false);
    for (const n of [2, 5]) {
      const nb = n - 2;
      const phases: Phase[] = [
        { name: "placed", do: {}, until: (w) => (w.bodies.forEach((_, i) => i !== nb && i !== n - 1 && w.placeBody(i, 14.1 - i, 16 - H)), w.placeBody(nb, 10.1, 16 - H), w.placeBody(n - 1, 5.7, 16 - H), true), timeout: 1 },
        { name: "settle", do: {}, until: (w) => w.bodies.every((b) => b.grounded), timeout: 2 },
        { name: "the neighbour hits w", do: { [`F${nb}`]: hop() }, until: (w) => w.props.active === "B" && w.bodies.every((b) => b.grounded), timeout: 3 },
        { name: "idle 20 s", do: {}, until: () => false, timeout: 20 },
      ];
      const r = runSolution(coop10c, n, () => phases);
      const w = r.world;
      expect(w.props.active).toBe("B");
      // Nothing solid in the corridor between Ruben and the switch, and the team at rest close by.
      expect(w.props.shelves.filter((sh) => sh.solid && sh.thing.x <= 15).map((sh) => sh.thing.char)).toEqual([]);
      expect(Math.max(...w.rope.map((l) => l.length))).toBeLessThan(5.0);
    }
  }, 30_000);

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

  /**
   * State B (after the airlock): a tower of every body, Ruben the base at (baseX, baseFeet), each
   * rider `offset` right of the one under him; then its layers below the top walk right or not
   * (`walkers`: a rider keeps its carriers' speed when it leaves them), and the top runs right and
   * jumps at every tick from 0 to 30. The furthest the top gets right with its feet at or over the
   * tunnel's floor (12) while in the air, the highest its feet get, and whether it lands in the tunnel.
   */
  function towerReach(n: number, baseX: number, baseFeet: number, offset: number): { maxX: number; bestFeet: number; landed: boolean } {
    const r = runSolution(coop10c, n, () => parts.sas(n));
    const w = r.world;
    expect(w.props.active).toBe("B");
    // Ruben, then his neighbours up the chain: F0 on top.
    const tower = Array.from({ length: n }, (_, k) => n - 1 - k);
    tower.forEach((i, k) => w.placeBody(i, baseX + k * offset - 0.4, baseFeet - (k + 1) * H));
    for (let s = 0; s < 60; s++) w.step([]);
    tower.forEach((i, k) => expect(w.bodies[i]!.y + H, `layer ${k} stands`).toBeCloseTo(baseFeet - k * H, 2));
    const saved = w.save();
    const top = w.bodies[0]!;
    let maxX = 0;
    let bestFeet = 99;
    let landed = false;
    for (let mask = 0; mask < 1 << (n - 1); mask++) {
      for (let j = 0; j <= 30; j++) {
        w.load(saved);
        for (let s = 0; s < 120; s++) {
          const bits = tower.map((_, k) => (k < n - 1 && mask & (1 << k) ? BIT_RIGHT : 0));
          const inputs: number[] = [];
          tower.forEach((i, k) => (inputs[i] = bits[k]!));
          inputs[0] = BIT_RIGHT | (s === j ? BIT_JUMP | BIT_JUMP_PRESS : s > j ? BIT_JUMP : 0);
          w.step(inputs);
          const feet = top.y + H;
          if (s > j) bestFeet = Math.min(bestFeet, feet);
          if (!top.grounded && feet <= 12.01) maxX = Math.max(maxX, top.cx);
          if (top.grounded && top.cx > 46.6 && feet <= 12.01) landed = true;
        }
      }
    }
    return { maxX, bestFeet, landed };
  }

  it("the tallest towers in state B do not reach the tunnel: a 5-tower walked to the pit's far wall, one leaning over it from the staircase", () => {
    // The pit under the bridge (x 39-46, floor top 19, 7 under the tunnel at x 47): a 5-tower
    // against its far wall jumps to 12.4 (0.4 short), a 4-tower to 13.3.
    const five = towerReach(5, 46.2, 19, 0);
    expect(five.landed).toBe(false);
    expect(five.bestFeet).toBeGreaterThan(12.35);
    expect(towerReach(4, 46.2, 19, 0).bestFeet).toBeGreaterThan(13.25);
    // Ruben at the staircase floor's edge (39.4, under S1's end) and every rider leaning 0.79 right
    // of the one under him (S1 keeps the first two right of x 39): the roof (10) caps the top's
    // jump and it falls back to 12 by x 45.6, a cell short of the tunnel.
    const lean = towerReach(5, 39.399, 16, 0.79);
    expect(lean.landed).toBe(false);
    expect(lean.maxX).toBeLessThan(46.3);
  }, 60_000);

  it("a team that fell into the pit (7 deep, state B) gets out: at 2 players F0 jumps out from Ruben's head and hauls him up", () => {
    for (const rx of [39.5, 40.6]) {
      const out = (w: CoopWorld) => w.bodies.every((b) => b.grounded && b.y + H <= 16.01 && b.cx < 39.4);
      const phases: Phase[] = [
        ...parts.sas(2),
        { name: "both in the pit", do: {}, until: (w) => (w.placeBody(1, rx - 0.4, 19 - H), w.placeBody(0, rx + 0.6, 19 - H), true), timeout: 1 },
        { name: "F0 onto Ruben", do: { F0: mount("R", { side: 1 }) }, until: cond.on("F0", "R"), timeout: 6 },
        { name: "F0 jumps out onto the staircase's floor", do: { F0: jumpTo(37.5) }, until: (w) => w.bodies[0]!.grounded && w.bodies[0]!.y + H <= 16.01, timeout: 3 },
        { name: "F0 hauls Ruben out", do: { F0: walk(31.6, { jump: "never" }) }, until: out, timeout: 15 },
      ];
      const r = runSolution(coop10c, 2, () => phases);
      expect(r.failure ?? "", `Ruben at ${rx}`).toMatch(/^every phase ended/);
      expect(out(r.world)).toBe(true);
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
