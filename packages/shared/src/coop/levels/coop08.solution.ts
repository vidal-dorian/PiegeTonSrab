/**
 * Bot solution of "Le Prompt" (coop08.ts), the ways round the puzzle that must fail, and the
 * mistakes that must not soft-lock it.
 *
 * Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Ruben spawns at
 * the front of the line (on the right) and stays there; "nb", his rope neighbour (the last friend),
 * is the one who types the friends' prompts and climbs onto his head. Map, beats and numbers:
 * docs/coop-levels/coop08.md.
 */
import { cond, enter, friends, jumpTo, mount, roleIndex, seq, use, wait, walk, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT } from "../coopTuning";
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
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
    { name: "2. the line at the edge, Ruben in front, his neighbour at terminal 3", do: queue(n, EDGE), until: queued(n, EDGE, [], 0.9, 0.2), timeout: 10 },
    { name: `2. ${nb} asks « Déploie le pont »: bridge b for 3 s`, do: { [nb]: use() }, until: gateShut("b"), timeout: 2 },
    { name: "2. everyone onto the island before the session expires", do: spots(island), until: at(island), timeout: 4 },
    { name: "2. Ruben asks « Replie le pont »: Claude deploys bridge d, for 3 s", do: { R: use() }, until: gateShut("d"), timeout: 2 },
    { name: "2. everyone onto the landing before the session expires", do: spots(landing), until: at(landing), timeout: 4 },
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
    { name: "3. Ruben asks « Sors les piques »: they go away, for good", do: { R: use() }, until: (w) => !spikesOut(w, "p"), timeout: 2 },
    { name: "3. everyone across the strip to the wall", do: spots(atWall), until: at(atWall), timeout: 6 },
    { name: `3. ${nb} climbs onto Ruben's head`, do: { [nb]: mount("R") }, until: cond.on(nb, "R"), timeout: 6 },
    { name: `3. ${nb} jumps onto L1`, do: { [nb]: seq(jumpTo(L1_LAND), walk(L1_LAND, { ...never, tol: 0.2 })) }, until: cond.all(cond.standsAbove(nb, 23), (w) => body(w, nb).cx > 61.5), timeout: 4 },
    { name: "3. the haul onto L1", do: haulDo(l1, nb, 61), until: cond.all(cond.allAbove(23), at(l1)), timeout: 15 },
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
    { name: `4. ${nb} climbs onto Ruben's head (from the right)`, do: { [nb]: mount("R", { side: 1 }) }, until: cond.on(nb, "R"), timeout: 5 },
    {
      name: `4. Ruben carries ${nb} to the wall, the others behind`,
      do: { ...spots(behind), R: walk(WALL2, { ...never, tol: 0.1 }) },
      until: cond.all(cond.near("R", WALL2, 0.15), cond.on(nb, "R"), at(behind)),
      timeout: 6,
    },
    { name: `4. ${nb}, on Ruben's head, asks « Écarte la scie »: saw A goes up (9 s), saw B comes down over L3's lip`, do: { [nb]: use() }, until: (w) => sawP(w, "A") > 0.6, timeout: 3 },
    { name: `4. ${nb} jumps onto L2`, do: { [nb]: seq(jumpTo(L2_LAND), walk(L2_LAND, { ...never, tol: 0.2 })) }, until: cond.all(cond.standsAbove(nb, 20), (w) => body(w, nb).cx > 72.3), timeout: 4 },
    { name: "4. the haul into the pocket before saw A comes back", do: haulDo(pocket, nb, 70), until: cond.all(cond.allAbove(20), at(pocket)), timeout: 12 },
    { name: "4. the session expires: saw A back over L2's lip, saw B up out of L3's", do: {}, until: (w) => sawP(w, "A") === 0 && sawP(w, "B") > 0.999, timeout: 12 },
    { name: `4. ${nb} climbs onto Ruben's head (from the right)`, do: { [nb]: mount("R", { side: 1 }) }, until: cond.on(nb, "R"), timeout: 5 },
    { name: `4. ${nb} jumps onto L3`, do: { [nb]: seq(jumpTo(L3_LAND, { rise: 0.1 }), walk(L3_LAND + 0.5, { ...never, tol: 0.2 })) }, until: cond.all(cond.standsAbove(nb, 17), (w) => body(w, nb).cx > 79.4), timeout: 4 },
    { name: "4. the haul onto L3", do: haulDo(corridor, nb, 79), until: cond.all(cond.allAbove(17), at(corridor)), timeout: 15 },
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

/** Beat 4, la plateforme: Ruben asks « Monte la plateforme »: Claude brings it down and out for 12 s. */
function platform(n: number): Phase[] {
  const nb = nbOf(n);
  return [
    { name: `4. Ruben to the corridor's end, ${nb} steps back over him`, do: { R: walk(P_EDGE, { ...never, tol: 0.1 }), [nb]: walk(P_EDGE - 0.95, { tol: 0.15 }) }, until: cond.all(cond.near("R", P_EDGE, 0.15), cond.near(nb, P_EDGE - 0.95, 0.3)), timeout: 6 },
    { name: "4. « Ruben, vas-y, toi ! »: Ruben asks « Monte la plateforme », it comes down for 12 s", do: { R: use() }, until: platformAt(1), timeout: 4 },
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

export const shortcuts: Record<string, CoopSolution> = {};

export const recoveries: Record<string, CoopSolution> = {};

void feetOf;
void wait;
void AT_RANGE;
void CRATE0;
