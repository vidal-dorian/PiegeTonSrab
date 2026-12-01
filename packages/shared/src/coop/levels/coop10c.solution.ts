/**
 * Bot solution of "Soutenance 3/3 · La démo" (coop10c.ts), the ways round it that must fail, and the
 * mistakes the team comes back from. Roles: R is Ruben, F0..F3 the friends in seat order; F0 walks in
 * front (on the right) and Ruben at the back (the level's `rubenSpawnsLeft`). Map, beats and windows:
 * docs/coop-levels/coop10c.md.
 */
import { cond, enter, friends, hold, jumpTo, mount, roleIndex, seq, use, wait, walk, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT } from "../coopTuning";
import { BIT_DOWN, BIT_DOWN_PRESS, BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import type { CoopWorld } from "../world";

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const never = { jump: "never" as const };
/** Front to back: F0 leads, Ruben last. */
const line = (n: number): Role[] => [...friends(n), "R"];
const allNear = (spots: Array<[Role, number]>, tol = 0.3) => cond.all(...spots.map(([r, x]) => cond.near(r, x, tol)));
const goTo = (spots: Array<[Role, number]>, o: Parameters<typeof walk>[1] = never): Phase["do"] => Object.fromEntries(spots.map(([r, x]) => [r, stride(x, o)]));

// --- The traps (2026-12-01) ----------------------------------------------------------------------
/**
 * Floor spikes on the way (cell x, floor top): the tunnel's, under the notch in its roof (x 48-52,
 * 3 high there), and the jury room's doorstep (x 63, the notch over the tunnel's last two cells,
 * x 61-62, lets the hop start in the tunnel).
 */
const SPIKES: Array<{ x: number; floor: number }> = [
  { x: 50, floor: 12 },
  { x: 63, floor: 12 },
];
/** A walking body's hazard box overlaps a spike cell while its centre is within this of it (0.4 - 0.1 inset). */
const SPIKE_REACH = 0.3;
/** Where a body on S2 or the bridge (feet 12) must not jump: under the roof spikes (x 40-43), with a cell of margin. */
const noHop = (cx: number, feet: number) => Math.abs(feet - 12) < 0.1 && cx > 39.2 && cx < 44.8;

function dirOf(d: number): number {
  return d > 0 ? BIT_RIGHT : d < 0 ? BIT_LEFT : 0;
}

/**
 * walk(x, o), plus the traps: a full jump over a floor spike on the way, taken when the centre is
 * 0.35-0.9 before the spike's danger edge (in the tunnel's 3-high notch a takeoff from 1.5 before it
 * to its edge clears it), steering on over it, then towards x once past; and no jump at all under
 * the roof spikes over the bridge (a stuck walker there waits instead of hopping).
 */
export function stride(x: number, o: Parameters<typeof walk>[1] = never): Goal {
  const inner = walk(x, o);
  let hopT = -1;
  let hopDir = 0;
  let clearX = 0;
  return {
    label: `walk ${x} (over the spikes)`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      const feet = b.y + b.height;
      if (hopT >= 0) {
        hopT++;
        if (b.grounded && hopT > 6) hopT = -1;
        else {
          const past = hopDir > 0 ? b.cx > clearX : b.cx < clearX;
          const jump = hopT < 50 ? BIT_JUMP : 0;
          if (!past) return dirOf(hopDir) | jump;
          return (inner.step(c) & ~(BIT_JUMP | BIT_JUMP_PRESS)) | jump;
        }
      }
      const d = Math.sign(x - b.cx);
      if (b.grounded && d !== 0) {
        for (const s of SPIKES) {
          if (Math.abs(feet - s.floor) > 0.05) continue;
          const lo = s.x - SPIKE_REACH;
          const hi = s.x + 1 + SPIKE_REACH;
          const ahead = d > 0 ? lo - b.cx : b.cx - hi;
          const beyond = d > 0 ? x > hi : x < lo;
          if (beyond && ahead > 0.35 && ahead < 0.9) {
            hopT = 0;
            hopDir = d;
            clearX = d > 0 ? hi + 0.2 : lo - 0.2;
            return dirOf(d) | BIT_JUMP | BIT_JUMP_PRESS;
          }
        }
      }
      const bits = inner.step(c);
      return noHop(b.cx, feet) ? bits & ~(BIT_JUMP | BIT_JUMP_PRESS) : bits;
    },
    done: (c) => hopT < 0 && inner.done!(c),
  };
}
/** Front to back from x (the front on the right), spaced by gap. */
const queue = (roles: Role[], x: number, gap = 1.0): Array<[Role, number]> => roles.map((r, k) => [r, x - gap * k]);
export const feetOf = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;

/** A full jump straight up; done once landed again. */
export function hop(holdSteps = 50): Goal {
  let air = 0;
  return {
    label: "hop",
    step(c) {
      if (!c.w.bodies[c.i]!.grounded) air++;
      if (c.t === 0) return BIT_JUMP | BIT_JUMP_PRESS;
      return c.t < holdSteps ? BIT_JUMP : 0;
    },
    done: (c) => air > 2 && c.w.bodies[c.i]!.grounded,
  };
}

// --- Beat 1: le sas ----------------------------------------------------------------------------
/** The airlock, where the team spawns: the switch w over x 10, the A wall a at x 15. F0 against a, Ruben under w. */
const SAS_FRONT = 14.55;
const UNDER_W = 10.5;

function sas(n: number): Phase[] {
  const spots: Array<[Role, number]> = [...queue(friends(n), SAS_FRONT), ["R", UNDER_W]];
  return [
    { name: "1. along the airlock, Ruben at its back under the switch", do: goTo(spots), until: allNear(spots, 0.25), timeout: 10 },
    {
      name: "1. Ruben jumps into the switch (A to B): the wall a goes",
      do: { R: hop() },
      until: cond.all((w) => w.props.active === "B", (w) => w.bodies.every((b) => b.grounded)),
      timeout: 3,
    },
  ];
}

// --- Beat 2: l'escalier -----------------------------------------------------------------------
/** The approach (floor top 16, x 27-32), S1 (B, x 33-38, top 14), the switch s over x 33, S2h (A, x 33-34, top 13), S2 (A, x 35-38, top 12), the bridge (A, x 39-46, top 12). */
const UNDER_S = 33.5;
const CLIMB_FROM = 32.4;
/** The pit under the bridge (x 39-46, floor top 19): against its left wall, against its right one; the tunnel (floor top 12) starts at x 47. */
const PIT_LEFT = 39.45;
const PIT_RIGHT = 46.2;
const TUNNEL = 47;
/** Seat order on S1, left to right: Ruben under the switch, then his neighbour... F0 at the right. */
const s1Spots = (n: number) => queue([...line(n)].reverse(), UNDER_S, -1.0).reverse() as Array<[Role, number]>;

/** Through the airlock and along the corridor to the staircase, then up onto S1 one by one (Ruben last, under the switch). */
function toStaircase(n: number): Phase[] {
  const l = line(n);
  const approach = queue(l, 31.6);
  const spots = s1Spots(n);
  const phases: Phase[] = [{ name: "2. through the airlock and along the corridor to the staircase", do: goTo(approach), until: allNear(approach, 0.3), timeout: 12 }];
  // S1 fills from its left end: each one hops up at x 33.5 and the ones already up shuffle right
  // (a friend already far right would hold the next climber back by the rope).
  l.forEach((r, k) => {
    const up: Array<[Role, number]> = spots.slice(0, k + 1).map(([q, x]) => [q, x - 1.0 * (n - 1 - k)]);
    const behind: Phase["do"] = goTo(queue(l.slice(k + 1), CLIMB_FROM - 0.9));
    phases.push({
      name: `2. ${r} up onto S1`,
      do: { ...behind, ...goTo(up.slice(0, k)), [r]: seq(walk(CLIMB_FROM, { ...never, tol: 0.15 }), jumpTo(UNDER_S, { rise: 0.15 }), walk(UNDER_S, { ...never, tol: 0.1 })) },
      until: cond.all(cond.standsAbove(r, 14), allNear(up, 0.15)),
      timeout: 6,
    });
  });
  return phases;
}

/** « 3, 2, 1, saute ! »: everyone on S1 jumps at once; Ruben's head (under the switch) hits it. */
function countdown(): Phase[] {
  return [
    {
      name: "2. « 3, 2, 1, saute ! »: everyone jumps, Ruben's head hits the switch: S1 goes, S2 appears under them",
      do: { "*": () => hop() },
      until: cond.all((w) => w.props.active === "A", cond.allAbove(13)),
      timeout: 4,
    },
  ];
}

function escalier(n: number): Phase[] {
  return [...toStaircase(n), ...countdown()];
}

// --- Beat 3: la démo -------------------------------------------------------------------------
/** The trap question's grille g (x 58) and its terminal q (x 53-54): F0 against g, the back of the line on q. */
const AT_GRILLE = 57.55;
/** The furthest right Ruben's centre touches q from (its box ends at 55). */
const ON_Q = 54.4;
/** The jury's terminal j (x 64-65) and the projector plate p (x 69-72). */
const AT_JURY = 65.6;
const plateSpots = (n: number): Array<[Role, number]> => queue(friends(n), 69.5 + (n - 2));

function toQuestion(n: number): Phase[] {
  const spots = queue(line(n), AT_GRILLE, 0.95).map(([r, x]): [Role, number] => [r, r === "R" ? Math.min(x, ON_Q) : x]);
  return [{ name: "3. off the staircase, over the bridge, along the tunnel to the trap question", do: goTo(spots, {}), until: allNear(spots, 0.3), timeout: 12 }];
}

function question(): Phase[] {
  return [{ name: "3. Ruben prompts « Garde la grille fermée »: Claude does the opposite, the grille opens", do: { R: use() }, until: cond.gateOpen("g"), timeout: 2 }];
}

function toJury(n: number): Phase[] {
  const spots: Array<[Role, number]> = [...plateSpots(n), ["R", AT_JURY]];
  return [
    {
      name: "3. into the jury room: Ruben stops at the jury's terminal, the friends walk on onto the projector plate",
      do: goTo(spots),
      until: cond.all(allNear(spots, 0.3), cond.plateActive("p")),
      timeout: 10,
    },
  ];
}

/** Behind the exit grille e (x 74): the key on the jury's desk (75, 7), the door (x 77). */
const UNDER_DESK = 75.5;

/**
 * The key on the jury's desk, out of a jump's reach: a 2-tower under it. At 2 players F0 makes room
 * by the door and climbs onto Ruben; from 3 players F1 climbs onto F0, the others wait at the grille.
 */
function desk(n: number): Phase[] {
  if (n === 2) {
    const spots: Array<[Role, number]> = [["F0", 76.5], ["R", UNDER_DESK]];
    return [
      { name: "3. behind the grille: F0 by the door, Ruben under the jury's desk", do: goTo(spots), until: allNear(spots, 0.2), timeout: 8 },
      { name: "3. F0 climbs onto Ruben and jumps for the key on the desk", do: { F0: seq(mount("R", { side: 1 }), hop()) }, until: cond.keyTaken, timeout: 6 },
    ];
  }
  const spots: Array<[Role, number]> = [["F0", UNDER_DESK], ...queue(line(n).slice(1), 74.4, 0.95)];
  return [
    { name: "3. behind the grille: F0 under the jury's desk, the others behind him", do: goTo(spots), until: allNear(spots, 0.2), timeout: 8 },
    { name: "3. F1 climbs onto F0 and jumps for the key on the desk", do: { F1: seq(mount("F0", { side: -1 }), hop()) }, until: cond.keyTaken, timeout: 6 },
  ];
}

function demo(n: number): Phase[] {
  return [
    { name: "3. Ruben prompts « Lance la démo »: for once it works, the grille e opens", do: { R: use() }, until: cond.gateOpen("e"), timeout: 2 },
    ...desk(n),
    { name: "3. the key's carrier opens the door, everyone in", do: { "*": () => enter() }, until: cond.won, timeout: 20 },
  ];
}

function laDemo(n: number): Phase[] {
  return [...toQuestion(n), ...question(), ...toJury(n), ...demo(n)];
}

export const solution: CoopSolution = (n) => [...sas(n), ...escalier(n), ...laDemo(n)];

/** The solution's pieces, for probes and tests (timing sweeps, idle poses). */
export const parts = { sas, toStaircase, countdown, toQuestion, question, toJury, demo, desk };

// --- Shortcuts that must fail -----------------------------------------------------------------

// Each one plays the solution up to the beat it tries to skip, then the attempt (the phase named
// "ATTEMPT", which must fail), then what would finish the level had the attempt worked.

/** True once the phase has run for `s` seconds (a fresh timer per call). */
function timer(s: number): (w: CoopWorld) => boolean {
  let t0 = -1;
  return (w) => {
    if (t0 < 0) t0 = w.tick;
    return w.tick - t0 >= Math.round(s / COOP_DT);
  };
}

/** Run towards x and jump once the centre passes xJump, steering to x; done once landed again. */
function runJump(xJump: number, x: number): Goal {
  let air = 0;
  let pressed = -1;
  return {
    label: `run and jump at ${xJump} to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (pressed >= 0 && !b.grounded) air++;
      const dir = Math.abs(x - b.cx) > 0.1 ? (x > b.cx ? BIT_RIGHT : BIT_LEFT) : 0;
      if (pressed < 0 && (x > b.cx ? b.cx >= xJump : b.cx <= xJump)) {
        pressed = c.t;
        return dir | BIT_JUMP | BIT_JUMP_PRESS;
      }
      return dir | (pressed >= 0 && c.t - pressed < 50 ? BIT_JUMP : 0);
    },
    done: (c) => air > 3 && c.w.bodies[c.i]!.grounded,
  };
}

/** Climb onto `base` (a tower), the others idle. */
function climb(r: Role, base: Role, side?: -1 | 1): Phase {
  return { name: `${r} climbs onto ${base}`, do: { [r]: mount(base, side ? { side } : {}) }, until: cond.on(r, base), timeout: 10 };
}

/** Walk towards x pressing ↓ at every step it touches a terminal (a press as early as it can be). */
function dashAndPress(x: number): Goal {
  const w0 = walk(x, { ...never, tol: 0.1 });
  return {
    label: `dash to ${x} pressing ↓`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      const onTerminal = c.w.props.terminals.some((t) => b.x < t.thing.x + t.thing.w && t.thing.x < b.x + b.width);
      return w0.step(c) | (onTerminal && c.t % 2 === 0 ? BIT_DOWN | BIT_DOWN_PRESS : 0);
    },
  };
}

/**
 * The friends in the gap between the jury's terminal and the plate (up to its left edge, 69); from
 * 5 players the front one stands on the plate's left end, alone (1 of W-2 = 4).
 */
const shortOfPlate = (n: number): Array<[Role, number]> => queue(friends(n), 68.4 + (n >= 5 ? 0.9 : 0), 0.9);
/** The friends just onto the bridge (x 39-46), within rope of Ruben on S2h (x 34.6). */
const onBridge = (n: number): Array<[Role, number]> => queue(friends(n), 39.4 + 0.95 * (n - 2), 0.95);

/** The level after the trap question, as the solution plays it. */
const fromJury = (n: number): Phase[] => [...toJury(n), ...demo(n)];
/** Everything up to the trap question's grille, opened. */
const upToJury = (n: number): Phase[] => [...sas(n), ...escalier(n), ...toQuestion(n), ...question()];

export const shortcuts: Record<string, CoopSolution> = {
  /** Beat 2 without the countdown: from S1 (B) the best running jump for the tunnel (2 higher, 7 cells on). */
  "a jump from S1 straight to the tunnel": (n) => [
    ...sas(n),
    ...toStaircase(n),
    { name: "ATTEMPT: F0 runs along S1 and leaps for the tunnel", do: { F0: seq(walk(37, never), runJump(38.4, TUNNEL + 1)) }, until: cond.all(cond.standsAbove("F0", 12), (w) => body(w, "F0").cx > TUNNEL), timeout: 4 },
  ],

  /** The same from a friend's head on S1 (a 2-tower: the roof over S1 caps the top's jump). */
  "a 2-tower on S1 to the tunnel": (n) => {
    // F0 (S1's right end) is the base, his neighbour the top; at 2 players (Ruben, who nobody
    // stands on, is behind him) F0 leaps alone, as in the shortcut above.
    const top: Role = n === 2 ? "F0" : "F1";
    const tower: Phase[] = n === 2 ? [] : [{ name: "F0 to S1's right end", do: { F0: walk(38.5, never) }, until: cond.near("F0", 38.5, 0.15), timeout: 6 }, climb("F1", "F0")];
    return [
      ...sas(n),
      ...toStaircase(n),
      ...tower,
      { name: `ATTEMPT: ${top} leaps from S1's end (on F0's head from 3 players) for the tunnel`, do: { [top]: n === 2 ? seq(walk(37, never), runJump(38.4, TUNNEL + 1)) : jumpTo(TUNNEL + 1) }, until: cond.all(cond.standsAbove(top, 12), (w) => body(w, top).cx > TUNNEL), timeout: 4 },
    ];
  },

  /**
   * Beat 2 without the countdown, from the pit under the bridge (x 39-46, floor top 19, 7 under the
   * tunnel): everyone walks under S1 and drops in, Ruben is the base of the tallest tower the team
   * can build from the pit's floor (Ruben, then his neighbours in rope order: 4 from 4 players; a
   * fifth cannot climb on, the head of a 4-tower is at 15.4 and a jump from the floor reaches 16.0),
   * Ruben walks it right to the pit's far wall under the tunnel (riders move with their base) and
   * its top jumps for the tunnel. A 4-tower's top stands at 16.3 and jumps to 13.3; the 5-tower a
   * team could build with a lift from the staircase is pinned in coop10cDemo.test.ts (12.4).
   */
  "a tower in the pit to the tunnel": (n) => {
    const l = line(n).reverse();
    const tower = l.slice(0, Math.min(n, 4));
    const top = tower[tower.length - 1]!;
    // The one left out (F0 at 5 players) waits against the pit's left wall, the tower next to him.
    const spare = l.slice(tower.length);
    const inPit: Array<[Role, number]> = [...spare, ...tower].map((r, k): [Role, number] => [r, PIT_LEFT + 0.85 * k]);
    const climbs = tower.slice(1).map((r, k) => climb(r, tower[k]!, 1));
    return [
      ...sas(n),
      { name: "everyone under S1 and down into the pit", do: goTo(inPit, { jump: "never", drop: true, tol: 0.1 }), until: allNear(inPit, 0.15), timeout: 15 },
      ...climbs,
      {
        name: `Ruben walks the ${tower.length}-tower right to the pit's far wall`,
        do: { R: walk(PIT_RIGHT, { ...never, tol: 0.1 }), ...goTo(spare.map((r): [Role, number] => [r, PIT_RIGHT - 1.0])) },
        until: cond.all(cond.near("R", PIT_RIGHT, 0.12), cond.on(top, tower[tower.length - 2]!)),
        timeout: 10,
      },
      { name: `ATTEMPT: ${top}, on top of a ${tower.length}-tower on Ruben, jumps for the tunnel`, do: { [top]: jumpTo(TUNNEL + 2) }, until: cond.all(cond.standsAbove(top, 12), (w) => body(w, top).cx > TUNNEL), timeout: 4 },
    ];
  },

  /** Beat 3: the friends prompt the trap question themselves: « Garde la grille fermée » keeps it shut. */
  "a friend prompts the trap question": (n) => {
    const l = line(n);
    const presser = l[n - 2]!;
    // The line at the grille, Ruben's neighbour on q and Ruben behind him.
    const spots = queue(l, AT_GRILLE, 0.95).map(([r, x]): [Role, number] => [r, r === presser ? Math.min(x, ON_Q) : r === "R" ? Math.min(x, ON_Q - 0.95) : x]);
    const walker: Phase["do"] = presser === "F0" ? { F0: seq(use(), walk(61, never)) } : { [presser]: use(), F0: walk(61, never) };
    return [
      ...sas(n),
      ...escalier(n),
      { name: `the line at the trap question, ${presser} on q, Ruben behind him`, do: goTo(spots, {}), until: allNear(spots, 0.3), timeout: 12 },
      { name: `ATTEMPT: ${presser} prompts « Garde la grille fermée », F0 walks on through the grille`, do: walker, until: (w) => body(w, "F0").cx > 59, timeout: 3 },
      ...fromJury(n),
    ];
  },

  /** Beat 3: Ruben prompts the demo with nobody on the projector plate (the friends wait in front of it): no power. */
  "Ruben prompts the demo with the plate empty": (n) => {
    const gap = shortOfPlate(n);
    return [
      ...upToJury(n),
      { name: "Ruben at the jury's terminal, the friends short of the plate", do: { ...goTo(gap), R: stride(AT_JURY) }, until: cond.all(allNear([...gap, ["R", AT_JURY]], 0.3), (w) => !cond.plateActive("p")(w)), timeout: 10 },
      { name: "ATTEMPT: Ruben prompts « Lance la démo » with the plate empty", do: { R: use() }, until: cond.gateOpen("e"), timeout: 2 },
      ...fromJury(n),
    ];
  },

  /** Beat 3: the key on the jury's desk without a tower: F0 jumps for it from the floor under it (its box starts 0.35 above a jump's reach). */
  "a jump for the key on the desk": (n) => [
    ...upToJury(n),
    ...toJury(n),
    { name: "Ruben prompts « Lance la démo »: the grille e opens", do: { R: use() }, until: cond.gateOpen("e"), timeout: 2 },
    { name: "F0 under the jury's desk", do: { F0: walk(UNDER_DESK, { ...never, tol: 0.05 }) }, until: cond.near("F0", UNDER_DESK, 0.08), timeout: 6 },
    { name: "ATTEMPT: F0 jumps for the key from the floor", do: { F0: seq(hop(), hop(), runJump(76.2, UNDER_DESK)) }, until: cond.keyTaken, timeout: 3 },
    ...desk(n).slice(1),
    { name: "the key's carrier opens the door, everyone in", do: { "*": () => enter() }, until: cond.won, timeout: 20 },
  ],

  // The traps (2026-12-01): careless attempts that must fail by a death (the checker's output
  // reads « ... died (hazard) » in the ATTEMPT phase).

  /** The tunnel's spike (x 50, under the notch): the team walks along the tunnel without a hop. The front one walks onto it and dies. */
  "the team walks through the tunnel's spike": (n) => {
    const spots = queue(line(n), AT_GRILLE, 0.95).map(([r, x]): [Role, number] => [r, r === "R" ? Math.min(x, ON_Q) : x]);
    return [
      ...sas(n),
      ...escalier(n),
      { name: "ATTEMPT: off the staircase and along the tunnel to the trap question, walking over the spike", do: Object.fromEntries(spots.map(([r, x]) => [r, walk(x, {})])), until: allNear(spots, 0.3), timeout: 12 },
      ...question(),
      ...fromJury(n),
    ];
  },

  /** The roof spikes over the bridge (x 40-43): F0 hops on the bridge on his way to the tunnel. His head meets them. */
  "a hop on the bridge under the roof spikes": (n) => [
    ...sas(n),
    ...escalier(n),
    { name: "the team along S2 onto the bridge, F0 under the roof spikes", do: goTo(queue(line(n), 41.5, 0.95), {}), until: allNear(queue(line(n), 41.5, 0.95), 0.25), timeout: 8 },
    { name: "ATTEMPT: F0 hops on the bridge, then walks on into the tunnel", do: { F0: seq(hop(), walk(TUNNEL + 1, never)) }, until: cond.near("F0", TUNNEL + 1, 0.3), timeout: 4 },
    ...laDemo(n),
  ],

  /** The jury room's doorstep spike (x 63): the friends hop it on their way to the plate, Ruben walks in without a hop. */
  "Ruben walks into the jury room without hopping the doorstep spike": (n) => {
    const spots: Array<[Role, number]> = [...plateSpots(n), ["R", AT_JURY]];
    return [
      ...upToJury(n),
      { name: "ATTEMPT: into the jury room, the friends hopping the doorstep spike, Ruben walking onto it", do: { ...goTo(plateSpots(n)), R: walk(AT_JURY, never) }, until: cond.all(allNear(spots, 0.3), cond.plateActive("p")), timeout: 10 },
      ...demo(n),
    ];
  },
};

/**
 * Shortcuts the bots can only set up from 3 players (coop10cDemo.test.ts plays them at 3-5): at 2
 * players Ruben at the jury's terminal drags the only friend onto the plate by the rope (3 cells
 * from it, he cannot stand further than 5.4), which is the solution itself.
 */
export const bigTeamShortcuts: Record<string, CoopSolution> = {
  /**
   * Beat 3: Ruben weighs on the plate himself (2), with the friends but two (W-2 with him), then
   * dashes to the jury's terminal pressing ↓ from the first step he touches it. The plate holds
   * 0.15 s after he leaves it; its left edge is 3 cells from the terminal (2.2 cells of running).
   */
  "Ruben holds the plate and dashes to the terminal": (n) => {
    const fs = friends(n);
    // F0 off the plate against e (its right end is 73, e is at 74); his followers on the plate's
    // right part; Ruben on its left end.
    const onPlate = queue(fs.slice(1), 72.2, 0.9);
    const offPlate = (w: CoopWorld) => body(w, "F0").x >= 73.02;
    return [
      ...upToJury(n),
      {
        name: "into the jury room: Ruben on the plate's left end, F0 off it against e, the others on it",
        do: { ...goTo(onPlate), F0: stride(73.56, { ...never, tol: 0.06 }), R: stride(69.5) },
        until: cond.all(allNear([...onPlate, ["R", 69.5]], 0.25), offPlate, (w) => body(w, "F0").grounded, cond.plateActive("p")),
        timeout: 10,
      },
      {
        name: "ATTEMPT: Ruben dashes left to the jury's terminal, pressing ↓ as soon as he touches it (F0 braces against e)",
        do: { R: dashAndPress(65.2), F0: hold(1) },
        until: cond.gateOpen("e"),
        timeout: 2,
      },
      ...fromJury(n),
    ];
  },
};

// --- Recoveries: mistakes the team comes back from --------------------------------------------

export const recoveries: Record<string, CoopSolution> = {
  /**
   * A friend hits the airlock's switch while Ruben is still at its back (x 6.1, where La BU's B wall
   * would have shut him out): a goes and nothing shuts between them, so everyone just walks on.
   */
  "a friend hits the switch with Ruben at the back": (n) => {
    const nb = line(n)[n - 2]!;
    const front: Array<[Role, number]> = [...queue(friends(n), SAS_FRONT).slice(0, n - 2), [nb, UNDER_W]];
    return [
      { name: `the friends along the airlock, ${nb} under the switch, Ruben at the back`, do: { ...goTo(front), R: walk(6.1, never) }, until: allNear([...front, ["R", 6.1]], 0.25), timeout: 10 },
      { name: `${nb} jumps into the switch: A to B, a goes`, do: { [nb]: hop() }, until: cond.all((w) => w.props.active === "B", (w) => w.bodies.every((b) => b.grounded)), timeout: 3 },
      ...escalier(n),
      ...laDemo(n),
    ];
  },

  /**
   * The countdown with F0 late (0.6 s after the others): S1 goes from under him and he drops to the
   * floor while the others land on S2. Ruben, on S2h right under the switch, jumps again: S2 goes,
   * everyone drops back (onto S1 or the floor), and the countdown starts again.
   */
  "a late jumper at the countdown": (n) => [
    ...sas(n),
    ...toStaircase(n),
    { name: "2. the countdown, F0 0.6 s late", do: { "*": () => hop(), F0: seq(wait(0.6), hop()) }, until: cond.all((w) => w.props.active === "A", (w) => w.bodies.every((b) => b.grounded), timer(1.5)), timeout: 4 },
    {
      name: "2. Ruben jumps again on S2h, under the switch: S2 goes, the others drop back onto S1",
      do: { R: hop() },
      until: cond.all((w) => w.props.active === "B", (w) => w.bodies.every((b) => b.grounded), (w) => w.bodies.every((b) => b.y + b.height > 13.5)),
      timeout: 4,
    },
    ...rejoinS1(n),
    ...countdown(),
    ...laDemo(n),
  ],

  /**
   * Ruben hops on S2h (to step up onto S2, say) once the friends are on the bridge: his head hits the
   * switch (A to B), the bridge goes and the friends drop into the pit (floor top 19). Ruben hauls
   * them out onto the staircase's floor (3 up) and the staircase starts again.
   */
  "Ruben hops under the switch with the friends on the bridge": (n) => [
    ...sas(n),
    ...escalier(n),
    { name: "2. the friends along S2 onto the bridge, Ruben stays on S2h", do: goTo(onBridge(n), {}), until: allNear(onBridge(n), 0.3), timeout: 8 },
    { name: "2. Ruben hops on S2h right under the switch: B, the bridge goes, the friends drop into the pit", do: { R: seq(walk(33.6, { ...never, tol: 0.1 }), hop()) }, until: cond.all((w) => w.props.active === "B", (w) => w.bodies.every((b) => b.grounded), timer(1.0)), timeout: 4 },
    ...rejoinS1(n),
    ...countdown(),
    ...laDemo(n),
  ],

  /**
   * A friend prompts the trap question again once Ruben opened it, the team on both sides of the
   * grille: refused (`keepOn`), the grille stays open and the team walks on.
   */
  "a friend prompts the trap question again": (n) => {
    // The friends but Ruben's neighbour through the grille; the neighbour back on q, Ruben behind him.
    const nb = line(n)[n - 2]!;
    const through = queue(friends(n).filter((r) => r !== nb), 59.65 + 0.95 * (n - 3), 0.95);
    const spots: Array<[Role, number]> = [...through, [nb, ON_Q], ["R", ON_Q - 1.0]];
    return [
      ...upToJury(n),
      { name: `the friends through the grille, ${nb} back on q, Ruben behind him`, do: goTo(spots), until: allNear(spots, 0.3), timeout: 8 },
      { name: `${nb} prompts « Garde la grille fermée »: refused, the grille stays open`, do: { [nb]: use() }, until: cond.all(timer(0.5), cond.gateOpen("g")), timeout: 2 },
      ...fromJury(n),
    ];
  },

  /** Ruben prompts the demo before every friend is on the projector plate (no power), then again once they are. */
  "Ruben prompts the demo too early": (n) => {
    const short = shortOfPlate(n);
    return [
      ...upToJury(n),
      { name: "Ruben at the jury's terminal, the friends still short of the plate", do: { ...goTo(short), R: stride(AT_JURY) }, until: cond.all(allNear([...short, ["R", AT_JURY]], 0.3), (w) => !cond.plateActive("p")(w)), timeout: 10 },
      { name: "Ruben prompts too early: no power, nothing happens", do: { R: use() }, until: cond.all(timer(0.5), (w) => !cond.gateOpen("e")(w)), timeout: 2 },
      ...fromJury(n),
    ];
  },
};

/**
 * After a failed countdown, back in B: everyone down to the approach (the ones on S1 walk off its
 * left end, the ones in the pit or on the floor walk back under it), then up onto S1 again.
 */
function rejoinS1(n: number): Phase[] {
  const approach = queue(line(n), 31.6);
  return [{ name: "2. everyone back to the approach", do: goTo(approach, { drop: true }), until: allNear(approach, 0.3), timeout: 12 }, ...toStaircase(n).slice(1)];
}
