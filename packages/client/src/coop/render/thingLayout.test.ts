/**
 * Geometry of the co-op things on screen: link symbols, wires, counters, rigs, cell groups.
 */
import { describe, expect, it } from "vitest";
import { COOP_LEVELS, parseCoopLevel, type CoopThing } from "@game/shared/coop";
import { showcaseLevel } from "../devShowcase";
import { coop08 as legacyCoop08 } from "../../../../shared/src/coop/levels/legacy/coop08";
import { coop10a as legacyCoop10a } from "../../../../shared/src/coop/levels/legacy/coop10a";
import { coop10b as legacyCoop10b } from "../../../../shared/src/coop/levels/legacy/coop10b";
import {
  alongPath,
  balanceRig,
  cellGroups,
  crateStopCells,
  doorPebbles,
  fragileFrame,
  fragileState,
  fragileStates,
  levelWires,
  LINK_SYMBOLS,
  linkMarks,
  plateLabel,
  seesawPose,
  seesawRestTop,
  terminalBelow,
  variantWallCells,
  wireCurve,
} from "./thingLayout";

const level = parseCoopLevel(showcaseLevel, 2);

function thing(char: string): CoopThing {
  const t = level.things.find((x) => x.char === char);
  if (!t) throw new Error(`no thing ${char}`);
  return t;
}

describe("link symbols", () => {
  it("one distinct symbol per link, in reading order", () => {
    const marks = linkMarks(level.things);
    expect([...marks.keys()]).toEqual(["E", "F", "A", "B", "C", "D"]);
    const symbols = [...marks.values()].map((m) => m.symbol);
    expect(new Set(symbols).size).toBe(symbols.length);
    expect(symbols[0]).toBe("circle");
  });

  it("past eight links the shapes come back with a number", () => {
    const things = Array.from({ length: 10 }, (_, i) => ({
      index: i,
      char: String(i),
      def: { kind: "plate" as const, need: 1, link: `L${i}` },
      x: i,
      y: 0,
      w: 1,
      h: 1,
    }));
    const marks = linkMarks(things);
    expect(marks.get("L7")).toEqual({ symbol: LINK_SYMBOLS[7], round: 0 });
    expect(marks.get("L8")).toEqual({ symbol: LINK_SYMBOLS[0], round: 1 });
  });

  it("a link that nothing drives gets no symbol (L'Amphi's still step)", () => {
    const amphi = parseCoopLevel(COOP_LEVELS.find((l) => l.id === "coop03")!, 2);
    const marks = linkMarks(amphi.things);
    expect(marks.has("marche")).toBe(false);
    expect(marks.has("place")).toBe(true);
    expect(marks.get("relais")?.symbol).toBe("circle");
  });
});

describe("wires", () => {
  it("from every plate or terminal to every gate or linked platform on its link", () => {
    const wires = levelWires(level);
    const pairs = wires.map((w) => `${level.things[w.source]!.char}>${level.things[w.target]!.char}`);
    expect(pairs.sort()).toEqual(["3>4", "5>7", "6>7", "a>g", "b>g", "e>h", "f>h", "i>j", "l>m"].sort());
    // A plate's end is inside its housing; a gate's in the floor under it.
    const ag = wires.find((w) => level.things[w.source]!.char === "a")!;
    expect(ag.from).toEqual({ x: 10.5, y: 29.85 });
    expect(ag.to).toEqual({ x: 13.5, y: 29.3 });
  });

  it("a wire sags between its ends and dots walk along it evenly", () => {
    const pts = wireCurve({ x: 0, y: 10 }, { x: 4, y: 10 }, 8);
    expect(pts).toHaveLength(9);
    expect(pts[0]).toEqual({ x: 0, y: 10 });
    expect(pts[8]).toEqual({ x: 4, y: 10 });
    expect(pts[4]!.y).toBeGreaterThan(10.3);
    const dots = alongPath([{ x: 0, y: 0 }, { x: 10, y: 0 }], 2, 1);
    expect(dots.map((d) => d.x)).toEqual([1, 3, 5, 7, 9]);
  });
});

describe("counters", () => {
  it("load over need; an exact plate says '= n', then whether it matches", () => {
    expect(plateLabel(1, 2, false)).toBe("1/2");
    expect(plateLabel(0, 3, false)).toBe("0/3");
    expect(plateLabel(0, 1, true)).toBe("= 1");
    expect(plateLabel(1, 1, true)).toBe("1 = 1");
    expect(plateLabel(2, 1, true)).toBe("2 ≠ 1");
  });
});

describe("rigs", () => {
  it("the seesaw plank runs through both pads' middles and the pivot", () => {
    const w = thing("w");
    const pose = seesawPose(w, 0.75, 1);
    expect(pose.left.y).toBeCloseTo(27.75);
    expect(pose.right.y).toBeCloseTo(26.25);
    const [a, b] = pose.beam;
    // The middle of the plank is the pivot's bottom: it turns around the fulcrum.
    expect((a.x + b.x) / 2).toBeCloseTo(pose.pivot.x);
    expect((a.y + b.y) / 2).toBeCloseTo(27.3);
    expect(pose.pivot.x).toBe(56.5);
  });

  it("a seesaw with `sink` is drawn that much lower, pads and pivot", () => {
    const w = thing("w");
    const sunk = { ...w, def: { kind: "seesaw" as const, travel: 0.2, sink: 0.45 } };
    expect(seesawRestTop(sunk)).toBeCloseTo(w.y + 0.45);
    const a = seesawPose(w, 0.2, 1);
    const b = seesawPose(sunk, 0.2, 1);
    expect(b.left.y - a.left.y).toBeCloseTo(0.45);
    expect(b.right.y - a.right.y).toBeCloseTo(0.45);
    expect(b.pivot.y - a.pivot.y).toBeCloseTo(0.45);
  });

  it("the balance beam hangs under the ceiling, above the pans at their highest", () => {
    const rig = balanceRig(level.terrain, thing("x"), thing("y"), 1.5);
    expect(rig.leftX).toBe(69);
    expect(rig.rightX).toBe(74);
    expect(rig.hangTop).toBe(17);
    expect(rig.beamY).toBeGreaterThan(17.4);
    expect(rig.beamY).toBeLessThan(25.5 - 1.5);
    expect(rig.open).toBe(true);
  });

  it("pans set in a floor under a ceiling get no beam or ropes (Les questions du jury)", () => {
    const def = legacyCoop10b;
    const jury = parseCoopLevel(def, 2);
    const pan = (c: string) => jury.things.find((t) => t.char === c)!;
    expect(balanceRig(jury.terrain, pan("l"), pan("r"), 4).open).toBe(false);
    // Pan l's rope runs up the project's 4-high column, so the terrain cuts only pan r's: the level
    // says `beam: false` (without it the beam would be drawn through the crawl's ceiling).
    const l = pan("l");
    const noOption = { ...l, def: { ...l.def, beam: undefined } } as typeof l;
    expect(balanceRig(jury.terrain, noOption, pan("r"), 4).open).toBe(true);
    // Every other level's balance hangs in the open (unless it says `beam: false`).
    for (const d of COOP_LEVELS) {
      const lv = parseCoopLevel(d, 2);
      const pans = lv.things.filter((t) => t.def.kind === "pan" && t.def.beam !== false);
      for (let i = 0; i + 1 < pans.length; i += 2) {
        const travel = pans[i]!.def.kind === "pan" ? ((pans[i]!.def as { travel?: number }).travel ?? 2) : 2;
        expect(balanceRig(lv.terrain, pans[i]!, pans[i + 1]!, travel).open, d.id).toBe(true);
      }
    }
  });
});

describe("cells", () => {
  it("groups side-by-side cells", () => {
    // (0,0) (1,0) (1,1) form one group, (5,0) (5,1) another; (9,0) and (0,1) are not neighbours.
    const g = cellGroups(new Set([0, 1, 11, 5, 15]), 10);
    expect(g.map((x) => [x.x, x.y, x.w, x.h])).toEqual([
      [0, 0, 2, 2],
      [5, 0, 1, 2],
    ]);
    expect(cellGroups(level.glass, level.width).map((x) => [x.x, x.y, x.w, x.h])).toEqual([
      [56, 13, 1, 2],
      [60, 13, 1, 2],
    ]);
  });

  it("finds the variant walls and the crate stops", () => {
    expect([...variantWallCells(level)]).toEqual([14 * 100 + 52]);
    expect(variantWallCells(parseCoopLevel(showcaseLevel, 4)).size).toBe(0);
    expect([...crateStopCells(level)].sort((a, b) => a - b)).toEqual([27 * 100 + 32, 27 * 100 + 47, 28 * 100 + 32, 28 * 100 + 47]);
  });

  it("puts the pebbles of whoever is inside in the doorway", () => {
    const p = doorPebbles({ x: 5, y: 13, w: 1, h: 2 }, 3);
    expect(p).toHaveLength(3);
    for (const q of p) {
      expect(q.x).toBeGreaterThan(5);
      expect(q.x).toBeLessThan(6);
      expect(q.y).toBeGreaterThan(13);
      expect(q.y).toBeLessThan(15);
    }
    expect(p[2]!.y).toBeLessThan(p[0]!.y);
  });
});

describe("powered and stacked terminals (Le Prompt)", () => {
  it("a wire from the heavy plate to the stack of terminals it powers; the high terminal stands on the low one", () => {
    const prompt = parseCoopLevel(legacyCoop08, 2);
    const ch = (c: string) => prompt.things.find((t) => t.char === c)!;
    const pairs = levelWires(prompt).map((w) => `${prompt.things[w.source]!.char}>${prompt.things[w.target]!.char}`);
    // One wire, to the lowest terminal of the stack.
    expect(pairs).toContain("q>v");
    expect(pairs).not.toContain("q>u");
    expect(terminalBelow(prompt.things, ch("u"))).toBe(ch("v"));
    expect(terminalBelow(prompt.things, ch("v"))).toBeNull();
    expect(terminalBelow(prompt.things, ch("1"))).toBeNull();
    // The high terminal's wire (to the cage) leaves from the stack's stand, not from inside the low one's monitor.
    const uc = levelWires(prompt).find((w) => prompt.things[w.source]!.char === "u")!;
    const ve = levelWires(prompt).find((w) => prompt.things[w.source]!.char === "v")!;
    expect(uc.from).toEqual(ve.from);
    // The plate's link has a symbol of its own (it drives the terminals' power).
    expect(linkMarks(prompt.things).has("courant")).toBe(true);
  });
});

describe("fragile floors (Soutenance 1/3)", () => {
  it("a heavy fragile floor has frames of its own; a plain one keeps its names", () => {
    const montee = parseCoopLevel(legacyCoop10a, 2);
    const ch = (c: string) => montee.things.find((t) => t.char === c)!;
    expect(fragileFrame(ch("h"), "intact")).toBe("fragile-heavy-2x1-intact");
    expect(fragileFrame(ch("h"), "broken")).toBe("fragile-heavy-2x1-broken");
    expect(fragileFrame(ch("f"), "stress")).toBe("fragile-3x1-stress");
  });

  it("only a plain fragile floor shows the stress frame under a load; the heavy hatch never does", () => {
    const montee = parseCoopLevel(legacyCoop10a, 2);
    const ch = (c: string) => montee.things.find((t) => t.char === c)!;
    // The footbridge with one friend on it: one more and it gives.
    expect(fragileState(ch("f"), false, 1)).toBe("stress");
    expect(fragileState(ch("f"), false, 0)).toBe("intact");
    // The hatch under a friend (its load is the heaviest own weight on it, 1): nothing to warn of.
    expect(fragileState(ch("h"), false, 1)).toBe("intact");
    expect(fragileState(ch("h"), true, 0)).toBe("broken");
    expect(fragileStates(ch("h"))).toEqual(["intact", "broken"]);
    expect(fragileStates(ch("f"))).toEqual(["intact", "stress", "broken"]);
  });
});

describe("link expressions on screen (the 2026-11-30 things)", () => {
  it("a gate on 'a&!b' gets one wire per plate, side by side, the '!' one crossed, joined by ET; spikes and saws get wires", async () => {
    const { showcase2Level } = await import("../devShowcase2");
    const lv = parseCoopLevel(showcase2Level, 2);
    const ch = (c: string) => lv.things.find((t) => t.char === c)!;
    const wires = levelWires(lv);
    const toH = wires.filter((w) => w.target === ch("h").index);
    expect(toH.map((w) => [lv.things[w.source]!.char, w.crossed, w.join])).toEqual([
      ["b", false, "&"],
      ["c", true, "&"],
    ]);
    expect(toH[0]!.to.x).toBeLessThan(toH[1]!.to.x);
    const marks = linkMarks(lv.things);
    expect(marks.has("L1") && marks.has("L2")).toBe(true);
    expect(marks.has("L1&!L2")).toBe(false);
    // Spikes and both linked saws follow the plate p; the inverted saw's end is crossed.
    const fromP = wires
      .filter((w) => w.source === ch("p").index)
      .map((w) => [lv.things[w.target]!.char, w.crossed] as const)
      .sort((a, b) => a[0].localeCompare(b[0]));
    expect(fromP).toEqual([
      ["W", true],
      ["s", false],
      ["y", false],
    ]);
  });
});
