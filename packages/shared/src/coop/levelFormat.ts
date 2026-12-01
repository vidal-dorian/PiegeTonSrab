/**
 * Co-op level format.
 *
 * A level is written like a race map: one string per row, the same terrain characters
 * ("#" solid, "." empty) and the race's level-object characters ("^" floor spikes, "*" saw,
 * "T" spring). On top of that:
 *
 * - "S" is the leftmost spawn cell: the players spawn side by side to its right, in rope order
 *   (Ruben, always last in the chain, on the right), so the rope never starts crossed. There must
 *   be floor under the 5 cells S..S+4 and room above them.
 * - "K" is Ruben's USB key (at most one), "D" the door (its cells form its box, usually 1 x 2).
 * - "|" is a crate stop: empty for players, a wall for crates.
 * - "%" is glass: solid, drawn as a window (you see the key behind it).
 * - "~" is the bottom of a deadly pit: touching it kills (the level restarts).
 * - Every other character is looked up in the level's `legend`: the cells of one character form
 *   one thing (a plate, a gate, a crate, a seesaw...), whose box is their bounding box.
 * - `cells` gives characters that depend on the team size: { "1": { "2": "#", "3+": "." } } is a
 *   wall with 2 players and empty with 3 or more. A legend thing can also have `players`.
 * - Levels may be taller than one screen (deep catch pits): the group camera scrolls vertically.
 *   A body dies when it falls below the level.
 * - The top row must be solid (catapults and towers must not leave the level).
 */
import { isSolidCell, parseLevel, type Level, type LevelLabel } from "../level";
import { hazardsOf, OBJECT_DEFS, prepareObjects, withSolidObjects, type Hazard, type PlacedObject } from "../objects";
import { COOP } from "./coopTuning";

/**
 * A weight: a number of "friends" (a friend weighs 1, Ruben 2), or the team's whole weight W
 * (everyone on it) minus some. With 4 players W is 5: three friends and Ruben.
 */
export type WeightSpec = number | "W" | "W-1" | "W-2";

/** Team sizes a cell or a thing applies to: "2", "3+", "4-5", "2-3"... */
export type PlayersSpec = string;

export type SpikeDir = "up" | "down" | "left" | "right";

/**
 * What a gate, a linked platform, retractable spikes, a moving saw or a terminal's power follows:
 * a link name ("cage"), or names joined by "&" (all on: "a&b&c") or by "|" (any on: "a|b"), never
 * both; each name may start with "!" (on while that link is off: "a&!b"). Plates and terminals
 * always drive one plain link name.
 */
export type LinkExpr = string;

/** A parsed link expression: `all` (&) or any (|), and its terms. */
export interface ParsedLink {
  all: boolean;
  terms: Array<{ link: string; not: boolean }>;
}

const parsedLinks = new Map<string, ParsedLink>();

/** Parse a link expression (cached). Throws on a malformed one. */
export function parseLinkExpr(expr: LinkExpr): ParsedLink {
  const hit = parsedLinks.get(expr);
  if (hit) return hit;
  const s = expr.replace(/\s+/g, "");
  if (s.includes("&") && s.includes("|")) throw new Error(`link "${expr}": mixes & and |`);
  const all = !s.includes("|");
  const terms = s.split(all ? "&" : "|").map((t) => {
    const not = t.startsWith("!");
    const link = not ? t.slice(1) : t;
    if (!/^[A-Za-z0-9_-]+$/.test(link)) throw new Error(`link "${expr}": bad term "${t}"`);
    return { link, not };
  });
  const out = { all, terms };
  parsedLinks.set(expr, out);
  return out;
}

/** Whether a link expression is on, given which plain links are on. */
export function linkExprOn(expr: LinkExpr, on: (link: string) => boolean): boolean {
  const p = parseLinkExpr(expr);
  if (p.terms.length === 1) return on(p.terms[0]!.link) !== p.terms[0]!.not;
  if (p.all) {
    for (const t of p.terms) if (on(t.link) === t.not) return false;
    return true;
  }
  for (const t of p.terms) if (on(t.link) !== t.not) return true;
  return false;
}

/** The plain link names of an expression. */
export function linkNames(expr: LinkExpr): string[] {
  return parseLinkExpr(expr).terms.map((t) => t.link);
}

export type ThingDef =
  /**
   * A floor plate (its cells replace the floor): active while it carries `need` (exactly, with
   * `exact`). `standing`: only what stands on it counts (the bodies and crates on it and on each
   * other's heads), not the friends hanging from them on the rope. `latch`: once active, it stays
   * active until the restart (a turnstile that lets the whole team through once it was all on it).
   */
  | {
      kind: "plate";
      need: WeightSpec;
      exact?: boolean;
      standing?: boolean;
      latch?: boolean;
      link: string;
      /**
       * A timer (« minuterie »): once pressed, it stays active this many seconds after its weight
       * is gone (instead of PROPS.plateHold), a countdown drawn over it. Pressed again, it starts
       * over. Not with `latch` or `toggle`.
       */
      timer?: number;
      /**
       * A light switch (« interrupteur »): each time weight arrives on it (from below `need` to at
       * least `need`), it flips its link on or off, and stays so when the weight goes. Not with
       * `latch` or `timer`.
       */
      toggle?: boolean;
      players?: PlayersSpec;
    }
  /**
   * A gate: solid unless its link is on (inverted: the other way round). Never closes on anyone.
   * `link` may be a link expression (LinkExpr): "a&b" (both on), "a|b" (either), "!a" (off).
   */
  | { kind: "gate"; link: LinkExpr; inverted?: boolean; players?: PlayersSpec }
  /**
   * A crate: needs pushers of total strength `need` in a row (a friend pushes 1, Ruben 2); weighs
   * `weight` (default: its need). Falls, can be stood on, comes back home when it leaves the level.
   * `rack`: a guided bar (a gym's cable machine). `after` seconds after it left home, wherever it is
   * (on a pad, on a head, in the air), the terminals' latch of `link` goes off (the gate under its
   * home shuts) and, once that link's gates are all shut and its home is free, it is back home: a
   * dropped bar re-arms instead of being spent. A bar whose home rests on shelves waits until they
   * are free and swaps the shelves back to their group as it comes home (the switch that dropped it
   * is re-armed). `say`: Claude's line when it is back before the key is taken (default: the
   * barbell's).
   */
  | { kind: "crate"; need: WeightSpec; weight?: WeightSpec; label?: string; rack?: { link: string; after: number; say?: string }; players?: PlayersSpec }
  /**
   * A seesaw: its cells are the plank at rest (one row, odd width >= 3, the middle cell is the
   * pivot). The heavier side goes down; a fall of COOP_PROPS.catapultFall or more onto the raised
   * side throws whoever is on the other side up. `sink` (0 to 1, default 0): the whole plank (pads
   * and cap) rests that much under the top of its row, so that, with `travel` equal to it, its raised
   * side is flush with a floor of that row's height and its level is a small step down from it
   * (Les questions du jury: Ruben steps down onto the pad, a friend hauled back over it walks on).
   */
  | { kind: "seesaw"; travel?: number; sink?: number; players?: PlayersSpec }
  /**
   * One pan of a balance (two pans share a `balance` id, left and right by position): the heavier
   * pan goes down, `step` cells per unit of weight difference, at most `travel`, at `speed` cells/s
   * (PROPS.panSpeed; set on either pan, the faster wins). `hover`: a body in the air over that pan,
   * its feet at most PROPS.moverWaitReach above it, still weighs on it (with what it carries).
   * Without it a pan rises under a rider who hops on it or hangs from the rope above it (he weighs
   * nothing in the air), so a rider tied with the other pan climbs out by hopping on the spot. And
   * something straddling the edge of a `hover` pan (or of what it carries) and a floor flush with
   * it holds the balance where it is when counting it and not counting it would move the balance
   * opposite ways; without that the balance hands its weight to the floor and back every step.
   * `stop`: the lowest this pan goes, cells above its row's top (a stop under it, so the beam holds
   * the other pan at most that far above its own row); without it a pan sinks `travel` under its
   * row. Les questions du jury: pan r, tied, stops 3.6 under the floor instead of 4, so two bodies
   * in its pit tower out while Ruben alone cannot jump out. `cap`: the most weight the pan counts
   * (what it carries beyond that does not tip the balance further; its counter then reads « max »).
   * Les questions du jury: the bridge counts at most Ruben's 2, so a friend stepping on behind him
   * does not tie the project and the friend standing on it. `beam: false` (drawing only): the
   * balance is drawn without its beam and ropes, only the pans and their counters (pans set in
   * floors under ceilings; without it that is decided from the terrain cutting both ropes).
   */
  | { kind: "pan"; balance: string; travel?: number; step?: number; speed?: number; hover?: boolean; stop?: number; cap?: number; beam?: boolean; players?: PlayersSpec }
  /**
   * A moving platform (one-way: jump through it from below). Moves between its cells and its cells
   * + (dx, dy): on the clock (`period` seconds for a return trip), or while `link` is on / while it
   * carries `need`, at `speed` cells/s. With `arc`, it swings like a lamp from the pivot cell.
   */
  | {
      kind: "mover";
      dx?: number;
      dy?: number;
      period?: number;
      /** Offset in the cycle, 0..1 (two platforms out of step). */
      phase?: number;
      /** A link expression (LinkExpr). */
      link?: LinkExpr;
      need?: WeightSpec;
      speed?: number;
      /**
       * With `link` or `need`: while off but still carrying something (a team getting off one by
       * one), or with a body just above it (hopping off it), it waits where it is instead of going
       * back; it goes back once nobody is on it or right above it. A lift going up (dy < 0) waits
       * that way only at the top: part way, the riders it still carries go back down with it
       * (whoever stepped off below it could not get back on).
       */
      waits?: boolean;
      /**
       * With `need`: it counts the own weight of the heaviest body standing right on it (a friend
       * 1, Ruben 2), and only while that body is there by itself: nothing when another body stands
       * inside it, stands on it, or is over the mover 0.5 to 4 above its top (on a lip, in the
       * air). `need: 2` is Ruben by himself, and no tower or crowd of friends.
       */
      alone?: boolean;
      arc?: { px: number; py: number; degrees: number; period: number; phase?: number };
      players?: PlayersSpec;
    }
  /**
   * A switch block: hitting it from below swaps the A and B shelves. `perJump`: a body that hit it
   * hits it again only after standing on something (a jump, a hop: one hit each), so a body held
   * up against it on the rope, bobbing there, hits it once and not every cooldown.
   */
  | { kind: "switch"; perJump?: boolean; players?: PlayersSpec }
  /**
   * A shelf: solid while its group is the active one (A at the start). A cell turns solid only once
   * free. `spareHeads`: also only once no head is right under it (within PROPS.shelfHeadroom), so it
   * never appears on a head: a climber whose own shelf went a moment early still jumps through
   * (within the coyote time) and lands on it.
   */
  | { kind: "shelf"; group: "A" | "B"; spareHeads?: boolean; players?: PlayersSpec }
  /**
   * A "Claude" terminal: ↓ in front of it sets `link` on (or off). Ruben's prompts do the
   * opposite. Terminals with the same `together` act only if all are used within a second.
   * `power`: the terminal only answers while that link is on (a plate under it: Le Prompt's heavy
   * plate); a press without power does nothing. `reply`: Claude's answer when Ruben used it (the
   * effect inverted), instead of the generic lines. `rubenOnly`: the jury's terminal (La démo): it
   * takes only Ruben's prompt and, for once, does what it says (not inverted; `reply` is then
   * Claude's answer to his good prompt); a friend's ↓ does nothing (Claude asks for Ruben).
   * `keepOn`: once `link` is on, a prompt there that would turn it off is refused the same way
   * (La démo's trap question: the grille Ruben opened stays open, so it never shuts between two
   * friends tied by the rope).
   */
  | {
      kind: "terminal";
      prompt: string;
      link: string;
      set: "on" | "off";
      together?: string;
      /** A link expression (LinkExpr): the terminal answers only while it is on. */
      power?: LinkExpr;
      /**
       * Claude's answer only lasts this long (a session that expires): `timer` seconds after a press
       * changed the link, it goes back to what it was before that press (a countdown on the monitor).
       * A new press that changes it again starts over.
       */
      timer?: number;
      reply?: string;
      rubenOnly?: boolean;
      keepOn?: boolean;
      players?: PlayersSpec;
    }
  /**
   * A fragile floor: breaks under a weight of 2 or more (Ruben, or two friends), back at the
   * restart. `heavy`: it counts only the own weight of the heaviest body standing right on it (a
   * friend 1, Ruben 2), not what that body carries or holds on the rope, nor how many stand on it:
   * Ruben breaks it, with or without friends on his head; two friends, a friend tower or a friend
   * holding Ruben on the rope never do (Soutenance 1/3's hatch over the freight lift).
   */
  | { kind: "fragile"; heavy?: boolean; players?: PlayersSpec }
  /**
   * Spikes pointing `dir` (the race's "^" are floor spikes): touching them kills. By default always
   * out. Retractable spikes (one or the other, not both):
   * - `link` (a LinkExpr): out unless the link is on (like a gate: a plate held puts them away);
   *   `inverted`: out only while it is on. Unlike a gate they come out on whoever stands there.
   * - `period` (seconds): out for the first `duty` (0..1, default 0.5) of each period, offset by
   *   `phase` (0..1). They show a warning PROPS.spikesWarn seconds before they come out.
   */
  | { kind: "spikes"; dir: SpikeDir; link?: LinkExpr; inverted?: boolean; period?: number; phase?: number; duty?: number; players?: PlayersSpec }
  /**
   * A moving saw (one cell; a square of n cells is a saw n times as big): kills on contact like the
   * race's "*", never stops anything (bodies, crates, the rope pass through). It goes between its
   * cell and its cell + (dx, dy): on the clock (`period` seconds for a return trip, `phase` 0..1),
   * or while `link` (a LinkExpr) is on, at `speed` cells/s (PROPS.sawSpeed), back while it is off
   * (`inverted`: the other way round).
   */
  | { kind: "saw"; dx?: number; dy?: number; period?: number; phase?: number; link?: LinkExpr; inverted?: boolean; speed?: number; players?: PlayersSpec }
  /** Solid terrain only with some team sizes (same as `cells`, but drawn as a dashed block). */
  | { kind: "wall"; players?: PlayersSpec }
  /**
   * A non-slip floor's end: solid terrain like "#" (bodies stand on it, the rope wraps its corners).
   * When it is a floor's last cell, an idle anchor's slide (rope.ts) never takes him off that end:
   * it stops with 0.1 of his feet still on the cell (his centre 0.3 past the corner), and up to
   * there he slides as on any floor. Walking off is unchanged. Drawn as a striped band on its top.
   * `players`: the team sizes it grips for (it is solid terrain at every size).
   */
  | { kind: "grip"; players?: PlayersSpec };

export type ThingKind = ThingDef["kind"];

export interface CoopLevelDef {
  /** Stable id ("coop01"): progress and tests refer to it. */
  id: string;
  /** Name shown on the level card ("La Rentrée"). */
  name: string;
  /** Ruben's line on the level card. */
  quote?: string;
  rows: string[];
  /** What each non-reserved character of `rows` is. */
  legend?: Record<string, ThingDef>;
  /** Characters that depend on the team size: { "1": { "2": "#", "3+": "." } }. */
  cells?: Record<string, Record<PlayersSpec, string>>;
  /** Handwritten signs drawn in the level (centre in cells). */
  signs?: LevelLabel[];
  /** A deadly wall coming from the left (level 9): its front starts at x0 and moves after `delay` s. */
  deadline?: { x0: number; delay: number; speed: Record<PlayersSpec, number> };
  /**
   * Ruben spawns on the left, at S, and the friends to his right (F0 rightmost): the rope order is
   * the same, mirrored, so a team heading right walks with Ruben at the back (level 9, chased by
   * the deadline). By default Ruben spawns on the right, at the front.
   */
  rubenSpawnsLeft?: boolean;
  /**
   * Rooms drawn darker while their `dark` link expression is on (La BU's lights: `"!accueil"`).
   * Purely visual: nothing in the world reads it. Cells, top-left corner and size.
   */
  shades?: Array<{ x: number; y: number; w: number; h: number; dark: LinkExpr }>;
}

/** One thing of a level, ready for the world. */
export interface CoopThing {
  /** Index in CoopLevel.things. */
  index: number;
  /** Its character in the rows. */
  char: string;
  def: ThingDef;
  /** Bounding box of its cells. */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CoopLevel {
  def: CoopLevelDef;
  /** Team size the level was built for (variants). */
  players: number;
  width: number;
  height: number;
  /** Terrain only: what the paper masses are drawn from (glass included). */
  terrain: Level;
  /**
   * Collision grid of the players: terrain plus the solid race objects ("=" placed blocks,
   * springs; never the race spikes, see raceObjectHazards). Static (the co-op things are colliders, not cells), so it is also the grid the rope
   * wraps around (CoopWorld.ropeSolid): nothing fixed stops bodies and lets the rope through.
   */
  collision: Level;
  /** Collision grid of the crates: the players' grid plus the crate stops. */
  crateGrid: Level;
  /** Race objects (spikes, saws, springs), with negative ids. */
  objects: PlacedObject[];
  things: CoopThing[];
  key: { x: number; y: number } | null;
  door: { x: number; y: number; w: number; h: number } | null;
  /** Glass cells (y * width + x), solid, drawn as windows. */
  glass: Set<number>;
  /** Non-slip floor-end cells (y * width + x): solid terrain an idle anchor never slides off. */
  grip: Set<number>;
  /** Deadly pit bottom cells (y * width + x). */
  voids: Set<number>;
  /** Spawn cells by body (index = place in the rope chain; left to right unless `rubenSpawnsLeft`). */
  spawns: Array<{ x: number; y: number }>;
  /** A body whose top goes below this dies (fell out of the level), cells. */
  killY: number;
  /** Deadline wall for this team size, or null. */
  deadline: { x0: number; delay: number; speed: number } | null;
}

/**
 * Race spikes "^" in a co-op level: how deep their deadly part is, cells, from the bottom of their
 * cell. The race turned its spikes into solid blocks that kill through their pointed face (main,
 * 2026-11-26); co-op levels keep the rule they were designed and checked with: floor spikes that
 * are not solid and kill a body in the bottom of their cell unless it moves up.
 */
export const COOP_RACE_SPIKES_DEPTH = 0.45;

/** Whether a race object of a co-op level is a solid cell (a block, a spring; not spikes, see COOP_RACE_SPIKES_DEPTH). */
export function isCoopSolidObject(obj: PlacedObject): boolean {
  return OBJECT_DEFS[obj.kind].solid && obj.kind !== "spikes";
}

/**
 * What a race object of a co-op level kills with at time `t`, seconds. The co-op format only
 * writes the race objects in their default direction ("^" floor spikes, "T" springs throwing up,
 * "*" saws): turned spikes are the co-op spikes thing (`kind: "spikes"`, with its `dir`), and no
 * co-op level has a turned spring.
 */
export function raceObjectHazards(obj: PlacedObject, t: number): Hazard[] {
  if (obj.kind !== "spikes") return hazardsOf(obj, t);
  // face 3 (up): spares a body moving up, the old "only when falling" rule.
  return [{ shape: "rect", x: obj.x, y: obj.y + 1 - COOP_RACE_SPIKES_DEPTH, w: 1, h: COOP_RACE_SPIKES_DEPTH, face: 3 }];
}

/** Characters with a fixed meaning (everything else must be in the legend). */
export const COOP_RESERVED = new Set(["#", ".", "S", "^", "*", "T", "=", "K", "D", "|", "%", "~"]);

/** Whether a team of `n` players matches a spec ("2", "3+", "4-5"). Undefined matches everyone. */
export function playersMatch(spec: PlayersSpec | undefined, n: number): boolean {
  if (spec === undefined) return true;
  const s = spec.trim();
  let m = /^(\d)\+$/.exec(s);
  if (m) return n >= Number(m[1]);
  m = /^(\d)-(\d)$/.exec(s);
  if (m) return n >= Number(m[1]) && n <= Number(m[2]);
  m = /^(\d)$/.exec(s);
  if (m) return n === Number(m[1]);
  throw new Error(`bad players spec "${spec}"`);
}

/** The team's weight: friends weigh 1, Ruben 2 (one of the players is Ruben). */
export function teamWeight(players: number): number {
  return players <= 0 ? 0 : players - 1 + COOP.rubenMass;
}

export function resolveWeight(spec: WeightSpec, players: number): number {
  if (typeof spec === "number") return spec;
  const w = teamWeight(players);
  if (spec === "W") return w;
  if (spec === "W-1") return w - 1;
  return w - 2;
}

/** The variant of `char` for a team of `n` (or the character itself). */
function variantChar(def: CoopLevelDef, char: string, n: number): string {
  const v = def.cells?.[char];
  if (!v) return char;
  for (const [spec, c] of Object.entries(v)) if (playersMatch(spec, n)) return c;
  return ".";
}

export function parseCoopLevel(def: CoopLevelDef, players: number = COOP.maxPlayers): CoopLevel {
  const height = def.rows.length;
  const width = def.rows[0]?.length ?? 0;
  const glass = new Set<number>();
  const grip = new Set<number>();
  const voids = new Set<number>();
  const stops = new Set<number>();
  const cellsOf = new Map<string, Array<[number, number]>>();
  let key: CoopLevel["key"] = null;
  const doorCells: Array<[number, number]> = [];
  const extraSolid = new Set<number>();

  // Terrain for the race parser: every co-op character becomes "." or "#".
  const rows = def.rows.map((row, y) => {
    if (row.length !== width) throw new Error(`Level "${def.name}": row ${y} has length ${row.length}, expected ${width}`);
    let out = "";
    for (let x = 0; x < width; x++) {
      const c = variantChar(def, row[x]!, players);
      const at = y * width + x;
      if (c === "K") {
        if (key) throw new Error(`Level "${def.name}": more than one key "K"`);
        key = { x, y };
        out += ".";
      } else if (c === "D") {
        doorCells.push([x, y]);
        out += ".";
      } else if (c === "|") {
        stops.add(at);
        out += ".";
      } else if (c === "%") {
        glass.add(at);
        out += "#";
      } else if (c === "~") {
        voids.add(at);
        out += ".";
      } else if (COOP_RESERVED.has(c)) {
        out += c;
      } else {
        const thing = def.legend?.[c];
        if (!thing) throw new Error(`Level "${def.name}": unknown cell "${c}" at (${x}, ${y})`);
        if (thing.kind === "grip") {
          // Terrain with a non-slip top: not a thing (no collider), the rope wraps it like "#".
          if (playersMatch(thing.players, players)) grip.add(at);
          out += "#";
          continue;
        }
        if (playersMatch(thing.players, players)) {
          if (thing.kind === "wall") extraSolid.add(at);
          else {
            const list = cellsOf.get(c) ?? [];
            list.push([x, y]);
            cellsOf.set(c, list);
          }
        }
        out += thing.kind === "wall" && playersMatch(thing.players, players) ? "#" : ".";
      }
    }
    return out;
  });

  const terrain = parseLevel({ name: def.name, rows, labels: def.signs ?? [] });
  const objects = prepareObjects(terrain, terrain.initialObjects);
  // Race spikes keep their co-op rule (raceObjectHazards): not solid, so they stay out of the
  // bodies' and crates' grid and of the rope's (La Salle de TP drops its rack into a ditch of them).
  const collision = withSolidObjects(terrain, objects.filter(isCoopSolidObject));
  const crateSolid = collision.solid.slice();
  for (const at of stops) crateSolid[at] = true;
  const crateGrid: Level = { ...collision, solid: crateSolid };

  const box = (cells: Array<[number, number]>) => {
    const xs = cells.map((c) => c[0]);
    const ys = cells.map((c) => c[1]);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x + 1, h: Math.max(...ys) - y + 1 };
  };

  // Things in reading order of their first cell (a stable order: collider ids follow it).
  const things: CoopThing[] = [];
  const order = [...cellsOf.entries()].sort((a, b) => {
    const [ax, ay] = a[1][0]!;
    const [bx, by] = b[1][0]!;
    return ay - by || ax - bx;
  });
  for (const [char, cells] of order) {
    const b = box(cells);
    things.push({ index: things.length, char, def: def.legend![char]!, ...b });
  }

  const { x: sx, y: sy } = terrain.start;
  const spawns: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < COOP.maxPlayers; i++) {
    // Mirrored for the team's own size: Ruben (the last body) at S, F0 at S + players - 1.
    const k = def.rubenSpawnsLeft && i < players ? players - 1 - i : i;
    spawns.push({ x: sx + k, y: sy });
  }

  let deadline: CoopLevel["deadline"] = null;
  if (def.deadline) {
    const entry = Object.entries(def.deadline.speed).find(([spec]) => playersMatch(spec, players));
    if (entry) deadline = { x0: def.deadline.x0, delay: def.deadline.delay, speed: entry[1] };
  }

  return {
    def,
    players,
    width,
    height,
    terrain,
    collision,
    crateGrid,
    objects,
    things,
    key,
    door: doorCells.length > 0 ? box(doorCells) : null,
    glass,
    grip,
    voids,
    spawns,
    killY: height + 1,
    deadline,
  };
}

/** What is wrong with a co-op level for a team of `players`, in English for level designers (empty: fine). */
export function coopLevelProblems(def: CoopLevelDef, players: number = COOP.maxPlayers): string[] {
  const problems: string[] = [];
  let level: CoopLevel;
  try {
    level = parseCoopLevel(def, players);
  } catch (e) {
    return [e instanceof Error ? e.message : String(e)];
  }
  const { terrain } = level;
  const at = (x: number, y: number) => y * terrain.width + x;
  if (terrain.width > 100) problems.push(`width ${terrain.width} is over 100 cells (terrain texture limit)`);
  for (let x = 0; x < terrain.width; x++) {
    if (!isSolidCell(terrain, x, 0)) {
      problems.push(`top row is not solid at x=${x}`);
      break;
    }
  }

  // Things: one rectangle per character, sensible sizes and links.
  const thingCell = new Set<number>();
  for (const t of level.things) {
    let count = 0;
    def.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (variantChar(def, row[x]!, players) === t.char) count++;
    });
    if (count !== t.w * t.h) problems.push(`thing "${t.char}" (${t.def.kind}) is not a filled rectangle`);
    for (let y = t.y; y < t.y + t.h; y++) for (let x = t.x; x < t.x + t.w; x++) thingCell.add(at(x, y));
    const d = t.def;
    if (d.kind === "seesaw" && (t.h !== 1 || t.w < 3 || t.w % 2 === 0)) problems.push(`seesaw "${t.char}" must be one row of odd width >= 3`);
    if (d.kind === "seesaw" && d.sink !== undefined && !(d.sink >= 0 && d.sink < 1)) problems.push(`seesaw "${t.char}": sink must be in [0, 1)`);
    if (d.kind === "pan" && d.stop !== undefined && !Number.isFinite(d.stop)) problems.push(`pan "${t.char}": stop must be a number`);
    if (d.kind === "pan" && d.cap !== undefined && !(d.cap > 0)) problems.push(`pan "${t.char}": cap must be positive`);
    if (d.kind === "pan" && level.things.filter((o) => o.def.kind === "pan" && o.def.balance === d.balance).length !== 2) {
      problems.push(`balance "${d.balance}" must have exactly two pans`);
    }
    const driven = (link: string) => level.things.some((o) => (o.def.kind === "plate" || o.def.kind === "terminal") && o.def.link === link);
    const checkExpr = (what: string, expr: LinkExpr | undefined, needDriven: boolean) => {
      if (expr === undefined) return;
      let names: string[];
      try {
        names = linkNames(expr);
      } catch (e) {
        problems.push(`${what} "${t.char}": ${e instanceof Error ? e.message : String(e)}`);
        return;
      }
      if (!needDriven) return;
      for (const n of names) if (!driven(n)) problems.push(`${what} "${t.char}" has no plate or terminal on link "${n}"`);
    };
    if (d.kind === "gate") checkExpr("gate", d.link, true);
    if (d.kind === "mover") checkExpr("mover", d.link, false);
    if (d.kind === "terminal") checkExpr("terminal power of", d.power, true);
    if (d.kind === "spikes") {
      checkExpr("spikes", d.link, true);
      if (d.link !== undefined && d.period !== undefined) problems.push(`spikes "${t.char}": link or period, not both`);
      if (d.period !== undefined && !(d.period > 0)) problems.push(`spikes "${t.char}": period must be positive`);
      if (d.duty !== undefined && !(d.duty > 0 && d.duty < 1)) problems.push(`spikes "${t.char}": duty must be in (0, 1)`);
    }
    if (d.kind === "saw") {
      checkExpr("saw", d.link, true);
      if ((d.link === undefined) === (d.period === undefined)) problems.push(`saw "${t.char}" needs a period or a link (one of them)`);
      if (t.w !== t.h) problems.push(`saw "${t.char}" must be a square`);
      if (d.period !== undefined && !(d.period > 0)) problems.push(`saw "${t.char}": period must be positive`);
    }
    if (d.kind === "plate") {
      if (d.timer !== undefined && !(d.timer > 0)) problems.push(`plate "${t.char}": timer must be positive`);
      if ([d.timer !== undefined, d.toggle === true, d.latch === true].filter(Boolean).length > 1) problems.push(`plate "${t.char}": timer, toggle and latch exclude each other`);
    }
    if (d.kind === "terminal" && d.timer !== undefined && !(d.timer > 0)) problems.push(`terminal "${t.char}": timer must be positive`);
    if (d.kind === "plate" && t.h !== 1) problems.push(`plate "${t.char}" must be one row high`);
    if (d.kind === "mover" && d.arc && (d.arc.period <= 0 || d.arc.degrees <= 0)) problems.push(`mover "${t.char}" has a bad arc`);
    if (d.kind === "mover" && !d.arc && d.link === undefined && d.need === undefined && !(d.period && d.period > 0)) {
      problems.push(`mover "${t.char}" needs a period, a link, a need or an arc`);
    }
  }
  if (level.things.some((t) => t.def.kind === "shelf") && !level.things.some((t) => t.def.kind === "switch")) {
    problems.push("shelves without a switch block");
  }

  // Key and door.
  if (!level.door) problems.push('no door "D"');
  else if (level.door.w * level.door.h !== def.rows.reduce((n, r) => n + [...r].filter((c) => variantChar(def, c, players) === "D").length, 0)) {
    problems.push("the door cells are not one rectangle");
  }

  // Spawns: empty, with headroom and floor.
  const objectAt = new Set(level.objects.map((o) => at(o.x, o.y)));
  for (const [i, s] of level.spawns.entries()) {
    const occupied = (x: number, y: number) => isSolidCell(terrain, x, y) || objectAt.has(at(x, y)) || thingCell.has(at(x, y));
    if (occupied(s.x, s.y)) problems.push(`spawn ${i} at (${s.x}, ${s.y}) is not empty`);
    if (occupied(s.x, s.y - 1)) problems.push(`spawn ${i} at (${s.x}, ${s.y}) has no headroom`);
    const below = s.y + 1;
    const ground =
      isSolidCell(terrain, s.x, below) &&
      !level.objects.some((o) => o.x === s.x && o.y === below && OBJECT_DEFS[o.kind].family === "kill");
    if (!ground) problems.push(`spawn ${i} at (${s.x}, ${s.y}) has no floor below`);
  }

  // Bottomless columns are catch pits: the kill line must be at least 6 cells below their rim
  // (the lower of the two grounds around the pit), so a friend hanging from the rope never dies
  // there. A deadly pit has "~" cells instead.
  const bottom = terrain.height - 1;
  const ground = (x: number): number | null => {
    if (!isSolidCell(terrain, x, bottom)) return null;
    let y = bottom;
    while (y > 0 && isSolidCell(terrain, x, y - 1)) y--;
    return y;
  };
  const deadlyColumn = (x: number) => {
    for (let y = 0; y < terrain.height; y++) if (level.voids.has(at(x, y))) return true;
    return false;
  };
  for (let x = 1; x < terrain.width - 1; x++) {
    if (ground(x) !== null || deadlyColumn(x)) continue;
    let l = x - 1;
    while (l > 0 && ground(l) === null) l--;
    let r = x + 1;
    while (r < terrain.width - 1 && ground(r) === null) r++;
    const rim = Math.max(ground(l) ?? 0, ground(r) ?? 0);
    const depth = level.killY - rim;
    if (depth < 6) {
      problems.push(`catch pit at x=${x} is only ${depth} cells deep (6 needed), or end it with "~"`);
      x = r;
    }
  }
  (def.shades ?? []).forEach((sh, i) => {
    if (!(sh.w > 0 && sh.h > 0 && sh.x >= 0 && sh.y >= 0 && sh.x + sh.w <= level.width && sh.y + sh.h <= level.height)) {
      problems.push(`shade ${i} is not a box inside the level`);
    }
    let names: string[] = [];
    try {
      names = linkNames(sh.dark);
    } catch (e) {
      problems.push(`shade ${i}: ${e instanceof Error ? e.message : String(e)}`);
    }
    const driven = (link: string) => level.things.some((o) => (o.def.kind === "plate" || o.def.kind === "terminal") && o.def.link === link);
    for (const n of names) if (!driven(n)) problems.push(`shade ${i} has no plate or terminal on link "${n}"`);
  });
  return problems;
}
