/**
 * Bot solution of "Le Prompt" (coop08.ts), the ways round the puzzle that must fail, and the
 * mistakes that must not soft-lock it.
 *
 * Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Ruben spawns at
 * the front of the line (on the right) and stays there; "nb", his rope neighbour (the last friend),
 * is the one who types the friends' prompts and climbs onto his head. Map, beats and numbers:
 * docs/coop-levels/coop08.md.
 */
import { cond, enter, friends, jumpTo, mount, roleIndex, seq, use, wait, walk, type BotCtx, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT } from "../coopTuning";
import { BIT_DOWN, BIT_DOWN_PRESS, BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import type { CoopWorld } from "../world";

// --- Helpers ---------------------------------------------------------------------------------

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const feetOf = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;
const never = { jump: "never" as const };
const gateOpen = (char: string) => (w: CoopWorld) => w.props.gates.some((g) => g.thing.char === char && g.open);
const gateShut = (char: string) => (w: CoopWorld) => w.props.gates.some((g) => g.thing.char === char && !g.open);
const sawP = (w: CoopWorld, char: string) => w.props.saws.find((s) => s.thing.char === char)!.p;
const plateOn = (char: string) => (w: CoopWorld) => w.props.plates.some((p) => p.thing.char === char && p.active);
const spikesOut = (w: CoopWorld, char: string) => w.props.spikes.some((s) => s.thing.char === char && w.props.spikesOut(s, w.levelTick));
const crateX = (w: CoopWorld) => w.props.crates[0]!.x;
const platformAt = (p: number) => (w: CoopWorld) => w.props.movers.some((m) => m.thing.char === "P" && Math.abs(m.p - p) < 1e-6);

/** True once the phase has run for `s` seconds (a fresh timer per phase that uses it). */
function timer(s: number): (w: CoopWorld) => boolean {
  let t0 = -1;
  return (w) => {
    if (t0 < 0) t0 = w.tick;
    return w.tick - t0 >= Math.round(s / COOP_DT);
  };
}

/** The chain, front of the line first: Ruben, then the friends from his neighbour to F0. */
export function line(n: number): Role[] {
  return ["R", ...[...friends(n)].reverse()];
}

/** Ruben's rope neighbour (the last friend). */
const nbOf = (n: number): Role => line(n)[1]!;

/** Everyone in a line behind the front one (its centre at x), `gap` apart, in the line's order; `except` keep their own goals. */
function queue(n: number, x: number, except: Role[] = [], gap = 0.9, hop = false): Phase["do"] {
  const d: Phase["do"] = {};
  line(n).forEach((r, k) => {
    if (!except.includes(r)) d[r] = walk(x - gap * k, hop ? { tol: 0.15 } : { ...never, tol: 0.15 });
  });
  return d;
}

function queued(n: number, x: number, except: Role[] = [], gap = 0.9, tol = 0.3): (w: CoopWorld) => boolean {
  return cond.all(...line(n).flatMap((r, k) => (except.includes(r) ? [] : [cond.near(r, x - gap * k, tol)])));
}

/** Walk each role to its own spot. */
function spots(places: Array<[Role, number]>, o: { tol?: number; jump?: boolean } = {}): Phase["do"] {
  const d: Phase["do"] = {};
  for (const [r, x] of places) d[r] = walk(x, o.jump ? { tol: o.tol ?? 0.15 } : { ...never, tol: o.tol ?? 0.15 });
  return d;
}

function at(places: Array<[Role, number]>, tol = 0.3): (w: CoopWorld) => boolean {
  return cond.all(...places.map(([r, x]) => cond.near(r, x, tol)));
}

/**
 * Stand on the toggle plate `char` (cells x0..x1) until its link is `want`: step off to its left
 * and back on as often as needed (each arrival flips it). Done once on it with the wanted state.
 */
function toggleTo(char: string, x0: number, x1: number, want: boolean): Goal {
  let phase: "on" | "off" = "on";
  let settle = 0;
  const mid = (x0 + x1) / 2;
  return {
    label: `toggle ${char} ${want ? "on" : "off"}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      const active = c.w.props.plates.some((p) => p.thing.char === char && p.active);
      const onIt = b.grounded && b.x + b.width > x0 + 0.05 && b.x < x1 - 0.05 && Math.abs(b.y + b.height - Math.floor(b.y + b.height + 0.5)) < 0.05;
      if (phase === "on") {
        if (onIt && active !== want) {
          if (++settle > 24) {
            phase = "off";
            settle = 0;
          }
          return 0;
        }
        settle = 0;
        const dx = mid - b.cx;
        return Math.abs(dx) > 0.1 ? (dx > 0 ? BIT_RIGHT : BIT_LEFT) : 0;
      }
      // Off: step left until clear of the plate (and its short hold), then back on.
      if (b.x + b.width > x0 - 0.15) return BIT_LEFT;
      if (++settle > 30) {
        phase = "on";
        settle = 0;
      }
      return 0;
    },
    done(c) {
      const b = c.w.bodies[c.i]!;
      const active = c.w.props.plates.some((p) => p.thing.char === char && p.active);
      return active === want && b.grounded && Math.abs(b.cx - mid) < 0.25 && Math.abs(b.vx) < 0.5 && phase === "on";
    },
  };
}

/**
 * Hauled up a wall whose face is at `face` (the wall to the right): walk towards `spot` without
 * jumping (the rope does the work), but jump once standing at the wall's foot, so the haul only
 * has to finish the climb; then on to `spot`.
 */
function climbOut(face: number, spot: number): Goal {
  const w0 = walk(spot, { ...never, tol: 0.15 });
  let hold = 0;
  return {
    label: `climb out at ${face}, to ${spot}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (hold > 0) {
        hold--;
        return w0.step(c) | BIT_JUMP;
      }
      if (b.grounded && b.x + b.width > face - 0.25 && b.x + b.width <= face + 0.01) {
        hold = Math.round(0.42 / COOP_DT);
        return BIT_RIGHT | BIT_JUMP | BIT_JUMP_PRESS;
      }
      return w0.step(c);
    },
    done: (c) => w0.done!(c),
  };
}

/** A haul up a wall (its face at `face`): the hauler walks to his spot, the others climb out to theirs. */
function haulDo(places: Array<[Role, number]>, hauler: Role, face: number): Phase["do"] {
  const d: Phase["do"] = {};
  for (const [r, x] of places) d[r] = r === hauler ? walk(x, { ...never, tol: 0.2 }) : climbOut(face, x);
  return d;
}

/**
 * Out of the dip of La démo by its stairs: walk left along the dip floor, hop up the steps (tops 31,
 * 29, 28) and jump up through the one-way floor (top 26) over the stairwell; then step right off it.
 */
function stairsOut(): Goal {
  const w0 = walk(13.0, { tol: 0.3 });
  let hold = 0;
  return {
    label: "out by the stairs",
    step(c) {
      const b = c.w.bodies[c.i]!;
      const feet = b.y + b.height;
      if (feet <= 26.01) return 0;
      if (hold > 0) {
        hold--;
        return BIT_JUMP | (b.cx > 15 ? BIT_LEFT : 0);
      }
      if (b.grounded && b.cx < 16.2 && feet < 28.2) {
        hold = Math.round(0.42 / COOP_DT);
        return BIT_JUMP | BIT_JUMP_PRESS;
      }
      return w0.step(c);
    },
    done: (c) => c.w.bodies[c.i]!.grounded && c.w.bodies[c.i]!.y + c.w.bodies[c.i]!.height <= 26.01,
  };
}

/**
 * Out of the dip of La démo: everyone walks back to the stairs, hops up the steps and jumps up
 * through the one-way floor; up there each one walks left, into the start's corridor, and so hauls
 * the next one up (through the stairwell or the one-way near floor). The line comes out F0 first and
 * ends left to right F0 ... Ruben, its own order when it walks right again.
 */
function outOfTheDip(): Phase[] {
  return [
    {
      name: "along the dip to the stairs, up, and left into the start's corridor (hauling the next one up)",
      do: { "*": () => seq(stairsOut(), walk(3, { ...never, tol: 0.3 })) },
      until: (w) => w.bodies.every((b) => b.grounded && b.y + b.height <= 26.01 && b.cx < 13.5 && Math.abs(b.vx) < 0.3),
      timeout: 40,
    },
  ];
}

// --- Places (x of body centres, cells; feet heights are floor tops, y down) -------------------

/** Beat 1: terminal 1 (x 7-8), grille g (x 10), its twin 2 (x 11-12). */
const AT_G = 9.5;
/** Beat 2: terminal 3 (x 23-24) at the near edge, bridge b (x 25-32), the island (x 33-37, terminal ! at x 36-37), bridge d (x 38-45), the landing from x 46. */
const EDGE = 24.55;
const ISLAND_END = 37.5;
/** Beat 3: Range (5, x 47-48), Sors (4, x 49-50), the spikes (x 51-60), L1 (top 23) from x 61. */
const AT_SORS = 50.0;
const AT_RANGE = 47.0;
const WALL1 = 60.55;
const L1_LAND = 62.4;
/** Beat 4: terminal 6 (x 68-69) on L1, L2 (top 20) from x 70, saw A over its lip (x 70-71), the pocket to x 78, L3 (top 17) from x 79, saw B over its lip (x 79-80). */
const WALL2 = 69.55;
/** Where Ruben's neighbour ends the haul onto L1 (Ruben stops 1.3 left of him). */
const L1_NB = 68.6;
const L2_LAND = 72.8;
const POCKET_END = 78.5;
const L3_LAND = 80.4;
/** Beat 4: L3's corridor (x 83-87, floor 17), terminal m (x 86-87) under the stowed platform P (x 85-87, top 13); out, P is at x 90-92, top 14.5, over the dip (x 88-92, floor 19); the chimney (x 92); the ledge (top 12) from x 93; the upper floor (top 10, going left) ends at x 91. */
const L3_END = 87.5;
const PT_TERM = 86;
const P_EDGE = 87.4;
const P_LAND = 90.45;
const P_MID = 91.4;
const P_RIGHT = 92.5;
const P_TOP = 14.5;
const LEDGE = 94.3;
const LEDGE_X0 = 93;
const LEDGE_TOP = 12;
const UPPER = 10;
/** Beat 5: the crate stop (x 89), terminal 8 (x 85-87, 3 wide: Ruben is on it wherever he is in the line), the crate (x 83), the trapdoor h (x 81-82) over a deadly pit, the heavy plate q (x 73-75), the crate stop at x 72. */
const CRATE0 = 83;
/** The first one behind the crate (against it). */
const ROW0 = 84.45;
/** The trapdoor's left edge, and the crate's left edge once against its stop, on the plate. */
const TRAP_X0 = 81;
const PLATE_X0 = 73;
/** Beat 6: the toggle i floating 2 up (x 25-26, top 8, a crawl under it), terminal a « Lance les tests » (x 27-28), terminal 9 « Garde la porte » (x 29-30), the tests' spikes (x 19-24), the big saw w (x 16-17), the twins e (x 12-13) and 0 (x 10-11), the key (x 7), the door (x 3). */
const AT_A = 27.0;
const TOGGLE: [number, number] = [24, 26];
const TOGGLE_TOP = 8;
const AT_9 = 29.45;

// --- Beats -----------------------------------------------------------------------------------

/** Beat 1, la démo: Ruben against the shut grille, his neighbour types terminal 1: it opens. */
function demo(n: number): Phase[] {
  const nb = nbOf(n);
  return [
    { name: "1. the line to the shut grille g, Ruben's neighbour at terminal 1", do: queue(n, AT_G), until: queued(n, AT_G), timeout: 8 },
    { name: `1. ${nb} asks terminal 1 « Ouvre la grille »: g opens`, do: { [nb]: use() }, until: gateOpen("g"), timeout: 2 },
  ];
}

/** Beat 2, session expirée: the line at the edge; a friend's prompt deploys bridge b for 3 s; on the island, Ruben's inverted « Replie le pont » deploys bridge d for 3 s. */
function bridge(n: number): Phase[] {
  const nb = nbOf(n);
  const island: Array<[Role, number]> = line(n).map((r, k) => [r, ISLAND_END - 0.9 * k]);
  const landing: Array<[Role, number]> = line(n).map((r, k) => [r, AT_SORS - 0.9 * k]);
  return [
    { name: "1. the line at the edge, Ruben in front, his neighbour at terminal 3", do: queue(n, EDGE), until: queued(n, EDGE, [], 0.9, 0.2), timeout: 10 },
    { name: `1. ${nb} asks « Déploie le pont »: bridge b for 3 s`, do: { [nb]: use() }, until: gateShut("b"), timeout: 2 },
    { name: "1. everyone onto the island before the session expires", do: spots(island), until: at(island), timeout: 4 },
    { name: "1. Ruben asks « Replie le pont »: Claude deploys bridge d, for 3 s", do: { R: use() }, until: gateShut("d"), timeout: 2 },
    { name: "1. everyone onto the landing before the session expires", do: spots(landing), until: at(landing), timeout: 4 },
  ];
}

/** Beat 3, les tests: Ruben asks « Sors les piques »: inverted and without a timer, they are put away for good; the climb onto L1. */
function tests(n: number): Phase[] {
  const nb = nbOf(n);
  const order = line(n);
  const atWall: Array<[Role, number]> = order.map((r, k) => [r, WALL1 - 0.9 * k]);
  // On L1: nb first (deepest), then Ruben, then the others behind him.
  const l1: Array<[Role, number]> = [[nb, L1_NB], ["R", L1_NB - 1.3], ...order.slice(2).map((r, k) => [r, L1_NB - 2.2 - 0.9 * k] as [Role, number])];
  return [
    { name: "2. Ruben asks « Sors les piques »: they go away, for good", do: { R: use() }, until: (w) => !spikesOut(w, "p"), timeout: 2 },
    { name: "2. everyone across the strip to the wall", do: spots(atWall), until: at(atWall), timeout: 6 },
    { name: `2. ${nb} climbs onto Ruben's head`, do: { [nb]: mount("R") }, until: cond.on(nb, "R"), timeout: 6 },
    { name: `2. ${nb} jumps onto L1`, do: { [nb]: seq(jumpTo(L1_LAND), walk(L1_LAND, { ...never, tol: 0.2 })) }, until: cond.all(cond.standsAbove(nb, 23), (w) => body(w, nb).cx > 61.5), timeout: 4 },
    { name: "2. the haul onto L1", do: haulDo(l1, nb, 61), until: cond.all(cond.allAbove(23), at(l1)), timeout: 15 },
  ];
}

/** Beat 4, une scie chasse l'autre: the prompt sends saw A away for 9 s and brings saw B in; up onto L2 in time; wait for the session to expire; up onto L3. */
function saws(n: number): Phase[] {
  const nb = nbOf(n);
  const order = line(n);
  const pocket: Array<[Role, number]> = [[nb, POCKET_END], ["R", POCKET_END - 0.95], ...order.slice(2).map((r, k) => [r, POCKET_END - 0.95 * (k + 2)] as [Role, number])];
  const corridor: Array<[Role, number]> = [[nb, L3_END], ["R", L3_END - 0.9], ...order.slice(2).map((r, k) => [r, L3_END - 1.8 - 0.9 * k] as [Role, number])];
  const behind: Array<[Role, number]> = order.slice(2).map((r, k) => [r, WALL2 - 0.95 * (k + 1)]);
  return [
    { name: `3. ${nb} climbs onto Ruben's head (from the right)`, do: { [nb]: mount("R", { side: 1 }) }, until: cond.on(nb, "R"), timeout: 5 },
    {
      name: `3. Ruben carries ${nb} to the wall, the others behind`,
      do: { ...spots(behind), R: walk(WALL2, { ...never, tol: 0.1 }) },
      until: cond.all(cond.near("R", WALL2, 0.15), cond.on(nb, "R"), at(behind)),
      timeout: 6,
    },
    { name: `3. ${nb}, on Ruben's head, asks « Écarte la scie »: saw A goes up (9 s), saw B comes down over L3's lip`, do: { [nb]: use() }, until: (w) => sawP(w, "A") > 0.6, timeout: 3 },
    { name: `3. ${nb} jumps onto L2`, do: { [nb]: seq(jumpTo(L2_LAND), walk(L2_LAND, { ...never, tol: 0.2 })) }, until: cond.all(cond.standsAbove(nb, 20), (w) => body(w, nb).cx > 72.3), timeout: 4 },
    { name: "3. the haul into the pocket before saw A comes back", do: haulDo(pocket, nb, 70), until: cond.all(cond.allAbove(20), at(pocket)), timeout: 12 },
    { name: "3. the session expires: saw A back over L2's lip, saw B up out of L3's", do: {}, until: (w) => sawP(w, "A") === 0 && sawP(w, "B") > 0.999, timeout: 12 },
    { name: `3. ${nb} climbs onto Ruben's head (from the right)`, do: { [nb]: mount("R", { side: 1 }) }, until: cond.on(nb, "R"), timeout: 5 },
    { name: `3. ${nb} jumps onto L3`, do: { [nb]: seq(jumpTo(L3_LAND, { rise: 0.1 }), walk(L3_LAND + 0.5, { ...never, tol: 0.2 })) }, until: cond.all(cond.standsAbove(nb, 17), (w) => body(w, nb).cx > 79.4), timeout: 4 },
    { name: "3. the haul onto L3", do: haulDo(corridor, nb, 79), until: cond.all(cond.allAbove(17), at(corridor)), timeout: 15 },
  ];
}

/**
 * The line on the upper floor, going left, front first (leftmost): the friends from F0, then Ruben,
 * then his neighbour, who climbed first and so stands deepest on the ledge.
 */
function upperLine(n: number): Role[] {
  const order = line(n);
  return [...order.slice(2).reverse(), order[1]!, "R"];
}

/** The order of the platform climb: the chain from Ruben's end (each climber has at most one rope neighbour still below). */
function climbOrder(n: number): Role[] {
  return line(n);
}

/** Beat 4, la plateforme: Ruben asks « Monte la plateforme »: Claude brings it down and out for its session (12 s at 2-3 players, 16 s at 4-5). */
function platform(n: number): Phase[] {
  const nb = nbOf(n);
  return [
    { name: `4. Ruben to the corridor's end, ${nb} steps back over him`, do: { R: walk(P_EDGE, { ...never, tol: 0.1 }), [nb]: walk(P_EDGE - 0.95, { tol: 0.15 }) }, until: cond.all(cond.near("R", P_EDGE, 0.15), cond.near(nb, P_EDGE - 0.95, 0.3)), timeout: 6 },
    { name: "4. « Ruben, vas-y, toi ! »: Ruben asks « Monte la plateforme », it comes down for its session", do: { R: use() }, until: platformAt(1), timeout: 4 },
  ];
}

/**
 * Beat 4, the climb: in the climbing order, each one hops from the corridor's end onto the
 * platform's left third, the one before him (waiting on its middle) steps to its right third, in the
 * chimney, and jumps onto the ledge while he takes the middle: the rope always reaches.
 */
function climb(n: number): Phase[] {
  const order = climbOrder(n);
  const phases: Phase[] = [];
  const ledgeSpot = (k: number, j: number) => LEDGE + 0.95 * (j - 1 - k);
  for (let j = 0; j < order.length; j++) {
    const r = order[j]!;
    const prev = j > 0 ? order[j - 1]! : null;
    const up: Phase["do"] = {};
    const upAfter: Phase["do"] = {};
    for (let k = 0; k < j - 1; k++) {
      up[order[k]!] = walk(ledgeSpot(k, j - 1), { ...never, tol: 0.2 });
      upAfter[order[k]!] = walk(ledgeSpot(k, j), { ...never, tol: 0.2 });
    }
    const below: Phase["do"] = {};
    const belowAt = order.slice(j + 1).map((q, k) => [q, P_EDGE - 0.95 * (k + 1)] as const);
    for (const [q, x] of belowAt) below[q] = walk(x, { ...never, tol: 0.2 });
    phases.push(
      {
        name: `4. ${r} to the corridor's end, the others behind him`,
        do: { ...up, ...below, [r]: walk(P_EDGE, { ...never, tol: 0.1 }) },
        until: cond.all(cond.near(r, P_EDGE, 0.2), ...belowAt.map(([q, x]) => cond.near(q, x, 0.35))),
        timeout: 8,
      },
      { name: `4. ${r} hops onto the platform`, do: { ...up, ...below, [r]: seq(jumpTo(P_LAND), walk(P_LAND, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove(r, P_TOP), cond.near(r, P_LAND, 0.25)), timeout: 4 },
    );
    if (prev) {
      phases.push(
        { name: `4. ${prev} into the chimney (the platform's right third)`, do: { ...up, [prev]: walk(P_RIGHT, { ...never, tol: 0.1 }) }, until: cond.near(prev, P_RIGHT, 0.15), timeout: 4 },
        { name: `4. ${r} to the platform's middle`, do: { ...upAfter, [r]: walk(P_MID, { ...never, tol: 0.1 }) }, until: cond.near(r, P_MID, 0.15), timeout: 4 },
        { name: `4. ${prev} jumps onto the ledge`, do: { ...upAfter, [prev]: seq(jumpTo(LEDGE), walk(LEDGE, { ...never, tol: 0.2 })) }, until: cond.all(cond.standsAbove(prev, LEDGE_TOP), (w) => body(w, prev).cx > LEDGE_X0 + 0.1), timeout: 4 },
      );
    } else {
      phases.push({ name: `4. ${r} to the platform's middle`, do: { [r]: walk(P_MID, { ...never, tol: 0.1 }) }, until: cond.near(r, P_MID, 0.15), timeout: 4 });
    }
  }
  const last = order[order.length - 1]!;
  phases.push(
    { name: `4. ${last} into the chimney`, do: { [last]: walk(P_RIGHT, { ...never, tol: 0.1 }) }, until: cond.near(last, P_RIGHT, 0.15), timeout: 4 },
    { name: `4. ${last} jumps onto the ledge`, do: { [last]: jumpTo(LEDGE) }, until: cond.all(cond.standsAbove(last, LEDGE_TOP), (w) => body(w, last).cx > LEDGE_X0 + 0.1), timeout: 4 },
  );
  return phases;
}

/** From the ledge up onto the upper floor, then left to the crate, the whole line behind it. */
function toCrate(n: number): Phase[] {
  const atCrate: Array<[Role, number]> = upperLine(n).map((r, k) => [r, ROW0 + 0.85 * k] as [Role, number]);
  return [{ name: "5. up onto the upper floor and along to the crate, the whole line behind it", do: spots(atCrate, { jump: true }), until: cond.all(cond.allAbove(UPPER), at(atCrate, 0.2)), timeout: 15 }];
}

/** Beat 5, le bac à sable: Ruben, in the line behind the crate, asks « Ouvre la trappe »: it shuts for 7 s; the whole line pushes the crate over it onto the heavy plate. */
function crate(n: number): Phase[] {
  const row = upperLine(n);
  const end: Array<[Role, number]> = row.map((r, k) => [r, PLATE_X0 + 1.4 + 0.85 * k] as [Role, number]);
  const d: Phase["do"] = {};
  for (const [r, x] of end) d[r] = walk(x, { ...never, tol: 0.1 });
  return [
    { name: "5. Ruben asks « Ouvre la trappe »: it shuts, for 7 s", do: { R: use() }, until: gateShut("h"), timeout: 2 },
    {
      name: "5. the whole line pushes the crate over the trapdoor onto the plate",
      do: d,
      until: (w) => crateX(w) <= PLATE_X0 + 0.15 && w.bodies.every((b) => b.x + b.width <= TRAP_X0 - 0.05),
      timeout: 7,
    },
    { name: "5. the session expires: the trapdoor opens again", do: {}, until: gateOpen("h"), timeout: 6 },
  ];
}

/** Beat 6, la mise en prod: tests, toggle on, Ruben's « Garde la porte », toggle off, then everyone over the tests' spikes and past the big saw. */
function prod(n: number): Phase[] {
  const row = upperLine(n);
  const nb = nbOf(n);
  // In the line's order: the other friends wait under the toggle, Ruben's neighbour at terminal a, Ruben at terminal 9.
  const others = row.slice(0, n - 2);
  const pos: Array<[Role, number]> = [...others.map((r, k) => [r, AT_A - 0.9 * (others.length - k)] as [Role, number]), [nb, AT_A], ["R", AT_9]];
  const onToggle = (w: CoopWorld) => cond.standsAbove(nb, TOGGLE_TOP)(w) && body(w, nb).x + body(w, nb).width > TOGGLE[0] + 0.05 && body(w, nb).x < TOGGLE[1] - 0.05;
  return [
    { name: `6. along to the control room: Ruben to terminal 9, ${nb} to terminal a`, do: spots(pos, { jump: true }), until: cond.all(cond.allAbove(UPPER), at(pos)), timeout: 15 },
    { name: `6. ${nb} asks « Lance les tests »: the tests' spikes go away for 7 s`, do: { [nb]: use() }, until: (w) => !spikesOut(w, "x"), timeout: 2 },
    { name: `6. ${nb} jumps onto the toggle: on`, do: { [nb]: seq(jumpTo(TOGGLE[0] + 1.0), wait(0.05)) }, until: cond.all(onToggle, plateOn("i")), timeout: 3 },
    { name: "6. Ruben asks « Garde la porte »: the session starts", do: { R: use() }, until: (w) => w.props.signals.get("porte") === true, timeout: 2 },
    { name: `6. ${nb} jumps on the toggle again: off, the big saw goes up`, do: { [nb]: seq(jumpTo(TOGGLE[0] + 1.0), wait(0.05)) }, until: (w) => onToggle(w) && !plateOn("i")(w) && sawP(w, "w") > 0.3, timeout: 3 },
    { name: "6. everyone over the spikes, past the saw, to the door", do: { "*": () => enter() }, until: cond.won, timeout: 20 },
  ];
}

export const solution: CoopSolution = (n) => [...demo(n), ...bridge(n), ...tests(n), ...saws(n), ...platform(n), ...climb(n), ...toCrate(n), ...crate(n), ...prod(n)];

// --- Shortcuts that must fail --------------------------------------------------------------

// Each one plays the solution up to the beat it tries to skip, then the attempt (the phases named
// "ATTEMPT", which must fail), then what would finish the level had the attempt worked.

/** The solution from the given beat on (what would finish the level after an attempt). */
function from(n: number, beat: "tests" | "saws" | "platform" | "crate" | "prod"): Phase[] {
  const all = { tests: tests(n), saws: saws(n), platform: [...platform(n), ...climb(n)], crate: [...toCrate(n), ...crate(n)], prod: prod(n) };
  const keys = ["tests", "saws", "platform", "crate", "prod"] as const;
  return keys.slice(keys.indexOf(beat)).flatMap((k) => all[k]);
}

/** Jump straight up now and press ↓ `at` seconds into the jump; done once landed. */
function hopUse(at = 0.08): Goal {
  let air = 0;
  const press = Math.round(at / COOP_DT);
  return {
    label: "hop and type",
    step(c) {
      if (!c.w.bodies[c.i]!.grounded) air++;
      let bits = c.t === 0 ? BIT_JUMP | BIT_JUMP_PRESS : c.t < 50 ? BIT_JUMP : 0;
      if (c.t === press) bits |= BIT_DOWN | BIT_DOWN_PRESS;
      return bits;
    },
    done: (c) => air > 2 && c.w.bodies[c.i]!.grounded,
  };
}

/**
 * The tallest tower the team can build (Ruben the base: nobody stands on a friend... he carries),
 * bottom up in line order, every one standing `offset` right of the one under him, then the top
 * jumps towards `target` (rising first). `x` is the base's place.
 */
function tower(n: number, x: number, offset: number, target: number, label: string, done: (w: CoopWorld, top: Role) => boolean, built = 1): Phase[] {
  const order = line(n);
  const phases: Phase[] = built > 1 ? [] : [{ name: `ATTEMPT: ${label}: Ruben, the base, to x ${x}`, do: { R: walk(x, { ...never, tol: 0.08, drop: true }) }, until: cond.near("R", x, 0.12), timeout: 6 }];
  for (let i = built; i < order.length; i++) {
    const r = order[i]!;
    const under = order[i - 1]!;
    phases.push({
      name: `ATTEMPT: ${label}: ${r} climbs onto ${under}`,
      do: { [r]: mount(under, { side: -1 }) },
      until: cond.on(r, under),
      timeout: 10,
    });
    if (offset !== 0) {
      phases.push({
        name: `ATTEMPT: ${label}: ${r} steps ${offset} to the side on ${under}'s head`,
        do: { [r]: { label: "lean", step: (c: BotCtx) => (Math.abs(c.w.bodies[c.i]!.cx - (body(c.w, under).cx + offset)) > 0.03 ? (c.w.bodies[c.i]!.cx < body(c.w, under).cx + offset ? BIT_RIGHT : BIT_LEFT) : 0) } },
        until: cond.all(cond.on(r, under), (w) => Math.abs(body(w, r).cx - (body(w, under).cx + offset)) < 0.06),
        timeout: 3,
      });
    }
  }
  const top = order[order.length - 1]!;
  phases.push({ name: `ATTEMPT: ${label}: the top, ${top}, jumps`, do: { [top]: seq(jumpTo(target, { rise: 0.1 }), wait(0.1)) }, until: (w) => done(w, top), timeout: 4 });
  return phases;
}

/** Up to the start of a beat: the solution's phases before it. */
function upTo(n: number, beat: "tests" | "saws" | "platform" | "crate" | "prod"): Phase[] {
  const parts: Record<string, Phase[]> = { demo: [...demo(n), ...bridge(n)], tests: tests(n), saws: saws(n), platform: [...platform(n), ...climb(n)], crate: [...toCrate(n), ...crate(n)] };
  const keys = ["demo", "tests", "saws", "platform", "crate", "prod"];
  return keys.slice(0, keys.indexOf(beat)).flatMap((k) => parts[k]!);
}

/** The landing of beat 2: everyone there, Ruben at « Sors » (the solution up to it). */
const atLanding = (n: number) => [...demo(n), ...bridge(n)];

export const shortcuts: Record<string, CoopSolution> = {
  /** La démo without the bridge: Ruben, in front, runs and jumps the first gap (8 wide) at full speed. */
  "a running jump over the first gap": (n) => [
    ...demo(n),
    { name: "the line steps back for a run-up, no prompt", do: queue(n, EDGE - 5), until: queued(n, EDGE - 5, [], 0.9, 0.3), timeout: 10 },
    { name: "ATTEMPT: everyone runs, Ruben jumps the gap at full speed", do: line(n).reduce((d, r, k) => ({ ...d, [r]: walk(ISLAND_END - 0.9 * k, { tol: 0.3 }) }), {} as Phase["do"]), until: cond.all(cond.standsAbove("R", 26), (w) => body(w, "R").cx > 33.2 && body(w, "R").cx < 38), timeout: 6 },
    ...bridge(n).slice(3),
    ...from(n, "tests"),
  ],

  /** La démo without the bridge: the tallest tower at the near edge, everyone leaning out over the gap, the top jumps for the island. The 4-high ceiling caps it. */
  "a tower at the near edge, leaning out over the gap": (n) => [
    ...demo(n),
    { name: "the line at the edge, no prompt", do: queue(n, EDGE), until: queued(n, EDGE, [], 0.9, 0.2), timeout: 10 },
    ...tower(n, EDGE, 0.6, ISLAND_END, "a tower at the near edge", (w, top) => cond.standsAbove(top, 26)(w) && body(w, top).cx > 33.2 && body(w, top).cx < 38),
    ...bridge(n).slice(3),
    ...from(n, "tests"),
  ],

  /** The island's bridge by a friend: « Replie le pont » as written does nothing (it is folded); the friend then tries the gap. */
  "a friend types « Replie le pont »": (n) => {
    const b = bridge(n);
    const nb = nbOf(n);
    return [
      ...demo(n),
      ...b.slice(0, 3),
      { name: `ATTEMPT: ${nb}, on terminal ! beside Ruben, types « Replie le pont » twice, then everyone walks on for the landing`, do: { [nb]: seq(use(), wait(0.5), use(), wait(0.3), walk(AT_SORS - 0.9, { tol: 0.3 })), R: seq(wait(1.4), walk(AT_SORS, { tol: 0.3 })) }, until: cond.all(cond.standsAbove(nb, 26), (w) => body(w, nb).cx > 46.2), timeout: 5 },
      ...b.slice(4),
      ...from(n, "tests"),
    ];
  },

  /**
   * Les tests the obvious way: a friend types « Range les piques » (3 s) and the team races across
   * the strip and up onto L1. The spikes come back while someone still stands on them.
   */
  "a friend's « Range les piques » and a race to L1": (n) => {
    const nb = nbOf(n);
    const order = line(n);
    const atWall: Array<[Role, number]> = order.map((r, k) => [r, WALL1 - 0.9 * k]);
    const l1: Array<[Role, number]> = [[nb, L1_NB], ["R", L1_NB - 1.3], ...order.slice(2).map((r, k) => [r, L1_NB - 2.2 - 0.9 * k] as [Role, number])];
    return [
      ...atLanding(n),
      { name: `${nb} to terminal 5, Ruben beside him`, do: { [nb]: walk(AT_RANGE, { tol: 0.15 }), R: walk(AT_RANGE + 1.0, { tol: 0.2 }) }, until: cond.all(cond.near(nb, AT_RANGE, 0.2), cond.near("R", AT_RANGE + 1.0, 0.3)), timeout: 5 },
      { name: `ATTEMPT: ${nb} types « Range les piques »`, do: { [nb]: use() }, until: (w) => !spikesOut(w, "p"), timeout: 2 },
      { name: "ATTEMPT: everyone across the strip to the wall", do: spots(atWall), until: at(atWall), timeout: 4 },
      { name: `ATTEMPT: ${nb} climbs onto Ruben's head`, do: { [nb]: mount("R") }, until: cond.on(nb, "R"), timeout: 4 },
      { name: `ATTEMPT: ${nb} jumps onto L1`, do: { [nb]: seq(jumpTo(L1_LAND), walk(L1_LAND, { ...never, tol: 0.2 })) }, until: cond.all(cond.standsAbove(nb, 23), (w) => body(w, nb).cx > 61.5), timeout: 4 },
      { name: "ATTEMPT: the haul onto L1", do: haulDo(l1, nb, 61), until: cond.all(cond.allAbove(23), at(l1)), timeout: 12 },
      ...from(n, "saws"),
    ];
  },

  /**
   * Les tests, the review's carry: a tower on Ruben (up to 4: the landing is 4 high), the friend on
   * his head types the timed « Range les piques » from up there, Ruben sprints the strip with the
   * tower, the riders jump from the heads onto L1 (top first) and haul, Ruben jumps at the wall's foot.
   * Before the face spikes (f) Ruben hung against L1's face above the floor strip when the 3 s ran out
   * and was hauled up at 2-4 players; now the face spikes come out with the floor ones and kill him.
   */
  "a tower carried to the wall on a friend's « Range les piques »": (n) => {
    const line0 = line(n);
    const stack = line0.slice(0, Math.min(n, 4)); // bottom up: Ruben, his neighbour, ...
    const walkers = line0.slice(stack.length);
    const rubenRun: Goal = (() => {
      let jumped = 0;
      return {
        label: "sprint and jump at the wall's foot",
        step: (c) => {
          const b = c.w.bodies[c.i]!;
          if (jumped > 0) {
            jumped++;
            return BIT_RIGHT | (jumped < 50 ? BIT_JUMP : 0);
          }
          if (b.grounded && b.x + b.width > 60.7) {
            jumped = 1;
            return BIT_RIGHT | BIT_JUMP | BIT_JUMP_PRESS;
          }
          return BIT_RIGHT;
        },
      };
    })();
    const rideJump = (at: number, land: number, end: number): Goal => {
      let j: Goal | null = null;
      let t = 0;
      return {
        label: "ride, jump onto L1, walk on",
        step: (c) => {
          if (!j && body(c.w, "R").cx >= at) j = seq(jumpTo(land), walk(end, { ...never, tol: 0.2 }));
          return j ? j.step({ ...c, t: t++ }) : 0;
        },
      };
    };
    const phases: Phase[] = [...atLanding(n)];
    for (let i = 1; i < stack.length; i++) {
      phases.push({ name: `ATTEMPT: the carry: ${stack[i]} climbs onto ${stack[i - 1]}`, do: { [stack[i]!]: mount(stack[i - 1]!) }, until: cond.on(stack[i]!, stack[i - 1]!), timeout: 8 });
    }
    const allOn = (w: CoopWorld) => stack.slice(1).every((r, i) => cond.on(r, stack[i]!)(w));
    phases.push(
      { name: "ATTEMPT: the carry: Ruben to terminal 5 with the tower", do: { R: walk(47.6, { ...never, tol: 0.08 }) }, until: (w) => Math.abs(body(w, "R").cx - 47.6) < 0.1 && Math.abs(body(w, "R").vx) < 0.2 && allOn(w), timeout: 8 },
      { name: `ATTEMPT: the carry: ${stack[1]}, on Ruben's head, types « Range les piques »`, do: { [stack[1]!]: use() }, until: (w) => !spikesOut(w, "p"), timeout: 1 },
    );
    const d: Phase["do"] = { R: rubenRun };
    // The review's jump points (top rider first): [Ruben's x when he jumps, where he lands, where he walks].
    const jumps: Record<number, Array<[number, number, number]>> = {
      2: [[58.5, 62.4, 66]],
      3: [[57.5, 63.4, 67.5], [58.8, 62.4, 66.4]],
      4: [[56.5, 63.4, 68], [57.7, 62.5, 67], [58.9, 61.6, 66]],
    };
    const plan = jumps[Math.min(n, 4)]!;
    stack.slice(1).reverse().forEach((r, i) => (d[r] = rideJump(...plan[i]!)));
    walkers.forEach((r) => (d[r] = walk(64, { tol: 0.3 })));
    phases.push({ name: "ATTEMPT: the carry: sprint, jumps onto L1, haul", do: d, until: (w) => w.bodies.every((b) => b.grounded && b.y + b.height <= 23.01) && body(w, "R").cx > 61.2, timeout: 8 });
    return [...phases, ...from(n, "saws")];
  },

  /** Les tests without a prompt: the tallest tower at the landing's end (the 4-high corridor), leaning towards L1, the top jumps. */
  "a tower at the landing's end, over the spikes": (n) => [
    ...atLanding(n),
    ...tower(n, AT_SORS + 0.45, 0.6, L1_LAND, "a tower at the landing's end", (w, top) => cond.standsAbove(top, 23)(w) && body(w, top).cx > 61.2),
    ...from(n, "saws"),
  ],

  /** La CI without the prompt: the stack at the wall, the top jumps onto L2 with saw A at home over its lip. */
  "onto L2 without the prompt": (n) => {
    const nb = nbOf(n);
    const s = saws(n);
    return [
      ...upTo(n, "saws"),
      ...s.slice(0, 2),
      { name: `ATTEMPT: ${nb} jumps onto L2, saw A at home`, do: { [nb]: seq(jumpTo(L2_LAND), walk(L2_LAND, { ...never, tol: 0.2 })) }, until: cond.all(cond.standsAbove(nb, 20), (w) => body(w, nb).cx > 72.3), timeout: 4 },
      ...s.slice(4),
      ...from(n, "platform"),
    ];
  },

  /** La CI without the prompt: the tallest tower on L1 against L2's wall, the top jumps over saw A into L2's 2-high mouth. */
  "a tower on L1 over saw A": (n) => [
    ...upTo(n, "saws"),
    ...saws(n).slice(0, 2),
    ...(n === 2
      ? [{ name: "ATTEMPT: a tower on L1: the top, F0, jumps", do: { F0: seq(jumpTo(L2_LAND + 1, { rise: 0.1 }), wait(0.1)) }, until: (w: CoopWorld) => cond.standsAbove("F0", 20)(w) && body(w, "F0").cx > 72.3, timeout: 4 }]
      : tower(n, WALL2, 0.25, L2_LAND + 1, "a tower on L1", (w, top) => cond.standsAbove(top, 20)(w) && body(w, top).cx > 72.3, 2)),
    ...from(n, "platform"),
  ],

  /** La CI too early: everyone in the pocket, the session still running (saw B at home over L3's lip), the stack and the jump onto L3. */
  "onto L3 while saw B is down": (n) => {
    const nb = nbOf(n);
    const s = saws(n);
    return [
      ...upTo(n, "saws"),
      ...s.slice(0, 5),
      { name: `ATTEMPT: ${nb} climbs onto Ruben's head at once`, do: { [nb]: mount("R", { side: 1 }) }, until: cond.on(nb, "R"), timeout: 5 },
      { name: `ATTEMPT: ${nb} jumps onto L3, saw B at home`, do: { [nb]: seq(jumpTo(L3_LAND, { rise: 0.1 }), walk(L3_LAND + 0.5, { ...never, tol: 0.2 })) }, until: cond.all(cond.standsAbove(nb, 17), (w) => body(w, nb).cx > 79.4), timeout: 4 },
      ...s.slice(8),
      ...from(n, "platform"),
    ];
  },

  /** La plateforme by a friend: « Monte la plateforme » as written keeps it stowed; the friend hops for where it would be. */
  "a friend types « Monte la plateforme »": (n) => {
    const nb = nbOf(n);
    return [
      ...upTo(n, "platform"),
      { name: `${nb} to terminal m, Ruben behind`, do: { [nb]: walk(PT_TERM + 0.6, { tol: 0.1 }), R: walk(PT_TERM - 1.0, { tol: 0.3 }) }, until: cond.all(cond.near(nb, PT_TERM + 0.6, 0.2), cond.near("R", PT_TERM - 1.0, 0.4)), timeout: 6 },
      { name: `ATTEMPT: ${nb} types « Monte la plateforme » twice, then hops for the platform`, do: { [nb]: seq(use(), wait(0.5), use(), wait(0.3), walk(P_EDGE, never), jumpTo(P_LAND)) }, until: cond.all(cond.standsAbove(nb, P_TOP + 0.1), (w) => body(w, nb).cx > 89.2), timeout: 5 },
      ...from(n, "platform"),
    ];
  },

  /** La plateforme without it: the tallest tower in the dip (floor 19), leaning into the chimney, the top jumps for the ledge (7 above the dip's floor). */
  "a tower in the dip, leaning into the chimney": (n) => [
    ...upTo(n, "platform"),
    platform(n)[0]!,
    ...tower(n, 91.6, 0.35, P_RIGHT + 0.1, "a tower in the dip", (w, top) => cond.standsAbove(top, LEDGE_TOP)(w) && body(w, top).cx > LEDGE_X0),
    ...from(n, "crate"),
  ],

  /** La plateforme without it: the same from the corridor's end (floor 17) under the 4-high ceiling that runs on over the dip's left part. */
  "a tower at the corridor's end, leaning into the chimney": (n) => [
    ...upTo(n, "platform"),
    platform(n)[0]!,
    ...tower(n, P_EDGE + 0.2, 0.6, P_RIGHT + 0.1, "a tower at the corridor's end", (w, top) => cond.standsAbove(top, LEDGE_TOP)(w) && body(w, top).cx > LEDGE_X0),
    ...from(n, "crate"),
  ],

  /** Le bac à sable without Ruben's prompt: the line pushes the crate over the open trapdoor (the pushers stop at its edge): it falls into the pit and goes back home. */
  "the crate pushed over the open trapdoor": (n) => {
    const row = upperLine(n);
    const d: Phase["do"] = {};
    row.forEach((r, k) => (d[r] = walk(TRAP_X0 + 2 + 0.02 + 0.85 * k, { ...never, tol: 0.06 })));
    return [
      ...upTo(n, "crate"),
      ...toCrate(n),
      { name: "ATTEMPT: the line pushes the crate onto the open trapdoor and stops at its edge", do: d, until: (w) => crateX(w) <= PLATE_X0 + 0.15, timeout: 6 },
      ...crate(n).slice(1),
      ...from(n, "prod"),
    ];
  },

  /** La mise en prod without the crate on the plate (beat 5 skipped): everything else right, Ruben's prompt finds no power. */
  "the prod without the crate on the plate": (n) => {
    const p = prod(n);
    return [
      ...upTo(n, "crate"),
      { name: "up onto the upper floor and along, past the crate", do: { "*": () => walk(60, { tol: 3 }) }, until: (w) => w.bodies.every((b) => b.grounded && b.y + b.height <= UPPER + 1e-3 && b.cx < 70), timeout: 20 },
      ...p.slice(0, 3),
      { name: "ATTEMPT: Ruben asks « Garde la porte »: no power without the crate", do: { R: use() }, until: (w) => w.props.signals.get("porte") === true, timeout: 2 },
      ...p.slice(4),
    ];
  },

  /** La mise en prod with the toggle never turned on: Ruben's prompt finds no power. */
  "Ruben types before the toggle is on": (n) => {
    const p = prod(n);
    return [...upTo(n, "prod"), ...p.slice(0, 2), { name: "ATTEMPT: Ruben asks « Garde la porte », the toggle off", do: { R: use() }, until: (w) => w.props.signals.get("porte") === true, timeout: 2 }, ...p.slice(4)];
  },

  /** La mise en prod with the toggle left on: Claude answers, but the big saw stays down ("porte&!inter"); the team walks into the run. */
  "the toggle left on": (n) => {
    const p = prod(n);
    return [...upTo(n, "prod"), ...p.slice(0, 4), { name: "ATTEMPT: everyone over the spikes and past the saw, the toggle still on", do: { "*": () => enter() }, until: cond.won, timeout: 8 }];
  },

  /** La mise en prod by a friend: « Garde la porte » as written keeps the saw down. */
  "a friend types « Garde la porte »": (n) => {
    const p = prod(n);
    const nb = nbOf(n);
    return [
      ...upTo(n, "prod"),
      ...p.slice(0, 3),
      { name: `ATTEMPT: ${nb} drops off the toggle to terminal 9 and types it`, do: { [nb]: seq(walk(AT_9 - 0.3, { tol: 0.15 }), use(), wait(0.2)) }, until: (w) => w.props.signals.get("porte") === true, timeout: 4 },
      ...p.slice(4),
    ];
  },
};

// --- Recoveries: a mistake, then the way back, played to the end ---------------------------

/** Holds once the crate has left its home and come back to it (it fell into the pit). */
function fellIn(): (w: CoopWorld) => boolean {
  let left = false;
  return (w) => {
    const c = w.props.crates[0]!;
    if (!c.atHome) left = true;
    return left && c.atHome;
  };
}

/**
 * La démo's likely mistake, a bridge folding under a late line, played until the team is back on the
 * island (coop08Redesign.test.ts; not in `recoveries`, which must finish the level: after a trip
 * through the dip two middle friends of a 4-5 player line can come out swapped, which the rest of the
 * bots' route, written for one order, does not handle; players simply hop over each other). Ends with
 * "every phase ended but not everybody is through the door" when it worked.
 */
export function dipTrial(which: "first" | "second"): CoopSolution {
  return (n) => {
    const b = bridge(n);
    const friendsUse: Phase["do"] = {};
    for (const f of friends(n)) friendsUse[f] = use();
    return [
      ...demo(n),
      ...b.slice(0, which === "first" ? 2 : 4),
      {
        name: `MISTAKE: everyone waits 2.5 s, then runs: bridge ${which === "first" ? "b" : "d"} folds under them`,
        do: { "*": () => seq(wait(2.5), walk(which === "first" ? ISLAND_END : AT_SORS, { ...never, tol: 0.3 })) },
        until: (w) => w.bodies.every((b2) => b2.grounded && b2.y + b2.height > 29.5),
        timeout: 6,
      },
      ...outOfTheDip(),
      { name: "the line at the edge again", do: { "*": () => walk(EDGE, { ...never, tol: 0.15 }) }, until: (w) => w.bodies.every((b2) => b2.grounded && b2.y + b2.height <= 26.01 && b2.cx > 17.5 && Math.abs(b2.vx) < 0.2), timeout: 10 },
      { name: "whichever friend stands on terminal 3 deploys bridge b again", do: friendsUse, until: gateShut("b"), timeout: 2 },
      { name: "everyone onto the island", do: { "*": () => walk(ISLAND_END, { ...never, tol: 0.2 }) }, until: (w) => w.bodies.every((b2) => b2.grounded && b2.y + b2.height <= 26.01 && b2.cx > 33.39 && b2.cx < 37.61), timeout: 4 },
    ];
  };
}

export const recoveries: Record<string, CoopSolution> = {
  /** La démo: Ruben, in front, walks through g and types its twin 2 on the far side: g shuts between him and the friends; his neighbour, still at terminal 1, types it again. */
  "Ruben shuts g from its far side": (n) => {
    const nb = nbOf(n);
    return [
      ...demo(n),
      { name: "Ruben through g onto the twin 2, the friends stay put", do: { R: walk(11.6, { ...never, tol: 0.15 }) }, until: cond.near("R", 11.6, 0.2), timeout: 4 },
      { name: "MISTAKE: Ruben types the twin 2 « Ouvre la grille »: g shuts between him and the team", do: { R: use() }, until: gateShut("g"), timeout: 2 },
      { name: "everyone idle 3 s", do: {}, until: timer(3), timeout: 4 },
      { name: `${nb} types terminal 1 again: g opens`, do: { [nb]: use() }, until: gateOpen("g"), timeout: 2 },
      ...bridge(n),
      ...from(n, "tests"),
    ];
  },

  /** La CI: the stack is ready, the prompt typed, and then everybody hesitates: the session runs out before anyone climbs (saw A back over the lip); the friend on Ruben's head types it again. */
  "the session runs out before the climb": (n) => {
    const nb = nbOf(n);
    const s2 = saws(n);
    return [
      ...upTo(n, "saws"),
      ...s2.slice(0, 3),
      { name: "MISTAKE: everybody hesitates: the session runs out, saw A comes back down", do: {}, until: (w) => sawP(w, "A") === 0 && w.props.signals.get("scie") !== true, timeout: 14 },
      { name: `${nb}, still on Ruben's head, types « Écarte la scie » again`, do: { [nb]: use() }, until: (w) => sawP(w, "A") > 0.6, timeout: 3 },
      ...s2.slice(3),
      ...from(n, "platform"),
    ];
  },

  /** La plateforme: Ruben, first up, waits on it until the session runs out: it goes back up and drops him into the dip; he hops out and types again. */
  "the platform goes back up under Ruben": (n) => {
    const p = platform(n);
    const c = climb(n);
    return [
      ...upTo(n, "platform"),
      ...p,
      ...c.slice(0, 2),
      { name: "MISTAKE: Ruben waits on the platform: the session runs out, it goes back up", do: {}, until: cond.all(platformAt(0), (w) => body(w, "R").grounded), timeout: 22 },
      { name: "Ruben is in the dip (or back on the corridor)", do: {}, until: (w) => body(w, "R").grounded && feetOf(w, "R") >= 17 - 1e-3, timeout: 3 },
      { name: "Ruben hops out of the dip to the corridor's end", do: { R: walk(P_EDGE, { tol: 0.12 }) }, until: cond.near("R", P_EDGE, 0.2), timeout: 6 },
      platform(n)[1]!,
      ...climb(n),
      ...from(n, "crate"),
    ];
  },

  /** Le bac à sable: the line pushes the crate before Ruben's prompt: it falls into the pit and goes back home; then the right way. */
  "the crate pushed into the pit": (n) => {
    const row = upperLine(n);
    const d: Phase["do"] = {};
    row.forEach((r, k) => (d[r] = walk(TRAP_X0 + 2 + 0.02 + 0.85 * k, { ...never, tol: 0.06 })));
    const back: Array<[Role, number]> = row.map((r, k) => [r, ROW0 + 0.05 + 0.85 * k] as [Role, number]);
    return [
      ...upTo(n, "crate"),
      ...toCrate(n),
      { name: "MISTAKE: the line pushes the crate onto the open trapdoor: it falls in", do: d, until: fellIn(), timeout: 6 },
      { name: "the crate is back home (over the front pushers): the line out of it and behind it again", do: spots(back, { jump: true, tol: 0.06 }), until: at(back, 0.1), timeout: 8 },
      ...crate(n),
      ...from(n, "prod"),
    ];
  },

  /** La mise en prod: Ruben types before the toggle is on (no power); the toggle on, Ruben again. */
  "Ruben types before the toggle": (n) => {
    const p = prod(n);
    return [
      ...upTo(n, "prod"),
      ...p.slice(0, 2),
      { name: "MISTAKE: Ruben asks « Garde la porte », the toggle off: no power", do: { R: use() }, until: timer(0.5), timeout: 2 },
      { name: "nothing happened", do: {}, until: (w) => w.props.signals.get("porte") !== true, timeout: 1 },
      ...p.slice(2),
    ];
  },

  /** La mise en prod: the toggle left on after Ruben's prompt: the saw stays down; everyone waits for both sessions to run out, then the whole sequence again. */
  "the toggle left on: everything again": (n) => {
    const p = prod(n);
    return [
      ...upTo(n, "prod"),
      ...p.slice(0, 4),
      { name: "MISTAKE: nobody flips the toggle off: the saw stays down until both sessions run out", do: {}, until: (w) => w.props.signals.get("porte") !== true && w.props.signals.get("tests") !== true, timeout: 10 },
      { name: `${nbOf(n)} back to terminal a`, do: { [nbOf(n)]: walk(AT_A, { tol: 0.15 }) }, until: cond.near(nbOf(n), AT_A, 0.25), timeout: 4 },
      prod(n)[1]!,
      { name: "Ruben asks « Garde la porte » again (the toggle is still on)", do: { R: use() }, until: (w) => w.props.signals.get("porte") === true, timeout: 2 },
      ...p.slice(4),
    ];
  },
};

void feetOf;
void CRATE0;
