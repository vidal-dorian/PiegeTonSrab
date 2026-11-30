/**
 * Bot solution of "Soutenance 3/3 · La démo" (coop10c.ts), the ways round it that must fail, and the
 * mistakes the team comes back from. Roles: R is Ruben, F0..F3 the friends in seat order; F0 walks in
 * front and Ruben at the back (the level's `rubenSpawnsLeft`), right along floor 1, then left along
 * floor 2. Map, beats and windows: docs/coop-levels/coop10c.md.
 */
import { cond, enter, friends, hold, jumpTo, mount, roleIndex, seq, use, wait, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT } from "../coopTuning";
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import type { CoopWorld } from "../world";

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const never = { jump: "never" as const };
/** Front to back: F0 leads, Ruben last. */
const line = (n: number): Role[] => [...friends(n), "R"];
const allNear = (spots: Array<[Role, number]>, tol = 0.3) => cond.all(...spots.map(([r, x]) => cond.near(r, x, tol)));
const goTo = (spots: Array<[Role, number]>, o: Parameters<typeof walk>[1] = never): Phase["do"] => Object.fromEntries(spots.map(([r, x]) => [r, walk(x, o)]));
/** Front to back from x, spaced by gap (gap > 0: the front on the right; gap < 0: on the left). */
const queue = (roles: Role[], x: number, gap = 1.0): Array<[Role, number]> => roles.map((r, k) => [r, x - gap * k]);
export const feetOf = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;
const linkOn = (expr: string) => (w: CoopWorld) => w.props.linkOn(expr);
/** Whether the linked saw `char` is all the way to its far end (p 1) or home (p 0). */
const sawAt = (char: string, p: number) => (w: CoopWorld) => w.props.saws.some((s) => s.thing.char === char && Math.abs(s.p - p) < 1e-6);

/** Holds once `seconds` have passed since `c` first held (and still holds). */
function after(seconds: number, c: (w: CoopWorld) => boolean): (w: CoopWorld) => boolean {
  let since = -1;
  return (w) => {
    if (!c(w)) {
      since = -1;
      return false;
    }
    if (since < 0) since = w.tick;
    return (w.tick - since) * COOP_DT >= seconds;
  };
}

/** True once the phase has run for `s` seconds (a fresh timer per call). */
function timer(s: number): (w: CoopWorld) => boolean {
  let t0 = -1;
  return (w) => {
    if (t0 < 0) t0 = w.tick;
    return w.tick - t0 >= Math.round(s / COOP_DT);
  };
}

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

/** Walk towards x, and from `from` on keep the direction held (onto a spring, in the air); done once standing at x. */
function ride(x: number): Goal {
  const w0 = walk(x, { ...never, tol: 0.15 });
  return {
    label: `ride to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (!b.grounded) return x > b.cx ? BIT_RIGHT : BIT_LEFT;
      return w0.step(c);
    },
    done: (c) => w0.done!(c),
  };
}

/**
 * Step `first` (off a plate onto the spring), and once thrown steer towards x; done once landed
 * again on something at least `top` high.
 */
function bounce(first: -1 | 1, x: number, top: number): Goal {
  let air = 0;
  return {
    label: `bounce towards ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (!b.grounded) air++;
      if (air === 0) return first > 0 ? BIT_RIGHT : BIT_LEFT;
      return Math.abs(x - b.cx) > 0.1 ? (x > b.cx ? BIT_RIGHT : BIT_LEFT) : 0;
    },
    done: (c) => air > 3 && c.w.bodies[c.i]!.grounded && c.w.bodies[c.i]!.y + c.w.bodies[c.i]!.height <= top + 0.01,
  };
}

/** The train up a lip: whoever is up (feet at most `top`) walks on to x, whoever is still below goes to the foot of the climb (`foot`) and waits to be hauled. */
function trainTo(x: number, top: number, foot: number): Goal {
  const on = walk(x, { ...never, tol: 0.3 });
  const below = walk(foot, { ...never, tol: 0.15 });
  return {
    label: `train to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      return b.y + b.height <= top + 0.05 ? on.step(c) : b.grounded ? below.step(c) : 0;
    },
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

// --- Beat 2: la question piège -----------------------------------------------------------------
/** The trap question's grille g (x 26) and its terminal q (x 21-22): F0 against g, the back of the line on q. */
const AT_GRILLE = 25.55;
/** The furthest right Ruben's centre touches q from (its box ends at 23). */
const ON_Q = 22.4;

function toQuestion(n: number): Phase[] {
  const spots = queue(line(n), AT_GRILLE, 0.95).map(([r, x]): [Role, number] => [r, r === "R" ? Math.min(x, ON_Q) : x]);
  return [{ name: "2. through the airlock to the trap question", do: goTo(spots), until: allNear(spots, 0.3), timeout: 12 }];
}

function question(): Phase[] {
  return [{ name: "2. Ruben prompts « Garde la grille fermée »: Claude does the opposite, the grille opens", do: { R: use() }, until: cond.gateOpen("g"), timeout: 2 }];
}

// --- Beat 3: l'escalier -----------------------------------------------------------------------
/** The approach (floor top 26, x 31-36), S1 (B, x 37-42, top 24), the switch s over x 37, S2h (A, x 37-38, top 23), S2 (A, x 39-42, top 22), the bridge (A, x 43-50, top 22). */
const UNDER_S = 37.5;
const CLIMB_FROM = 36.4;
/** Seat order on S1, left to right: Ruben under the switch, then his neighbour... F0 at the right. */
const s1Spots = (n: number) => queue([...line(n)].reverse(), UNDER_S, -1.0).reverse() as Array<[Role, number]>;

/** Through the grille to the staircase, then up onto S1 one by one (Ruben last, under the switch). */
function toStaircase(n: number): Phase[] {
  const l = line(n);
  const approach = queue(l, 35.6);
  const spots = s1Spots(n);
  const phases: Phase[] = [{ name: "3. through the grille to the staircase", do: goTo(approach), until: allNear(approach, 0.3), timeout: 12 }];
  l.forEach((r, k) => {
    const up: Array<[Role, number]> = spots.slice(0, k + 1).map(([q, x]) => [q, x - 1.0 * (n - 1 - k)]);
    const behind: Phase["do"] = goTo(queue(l.slice(k + 1), CLIMB_FROM - 0.9));
    phases.push({
      name: `3. ${r} up onto S1`,
      do: { ...behind, ...goTo(up.slice(0, k)), [r]: seq(walk(CLIMB_FROM, { ...never, tol: 0.15 }), jumpTo(UNDER_S, { rise: 0.15 }), walk(UNDER_S, { ...never, tol: 0.1 })) },
      until: cond.all(cond.standsAbove(r, 24), allNear(up, 0.15)),
      timeout: 6,
    });
  });
  return phases;
}

/** « 3, 2, 1, saute ! »: everyone on S1 jumps at once; Ruben's head (under the switch) hits it. */
function countdown(): Phase[] {
  return [
    {
      name: "3. the countdown: everyone jumps, Ruben's head hits the switch: S1 goes, S2 appears under them",
      do: { "*": () => hop() },
      until: cond.all((w) => w.props.active === "A", cond.allAbove(23)),
      timeout: 4,
    },
  ];
}

function escalier(n: number): Phase[] {
  return [...toStaircase(n), ...countdown()];
}

// --- Beat 4: les pics -------------------------------------------------------------------------
/** Ruben's terminal r (x 52-53), the first strip k (x 58-63), the island (x 64-69), the second strip l (x 70-75). */
const PICS_FRONT = 57.4;
const ON_R = 53.4;
const ISLAND_FRONT = 69.4;

function toPics(n: number): Phase[] {
  const spots = queue(line(n), PICS_FRONT).map(([r, x]): [Role, number] => [r, r === "R" ? Math.min(x, ON_R) : x]);
  return [{ name: "4. over the bridge, along the tunnel to the spikes", do: goTo(spots, {}), until: allNear(spots, 0.3), timeout: 12 }];
}

function pics(n: number): Phase[] {
  const island = queue(line(n), ISLAND_FRONT);
  return [
    { name: "4. Ruben prompts « Sors les pics »: the first strip goes, the second comes out", do: { R: use() }, until: linkOn("pics"), timeout: 2 },
    { name: "4. everyone over the first strip onto the island", do: goTo(island), until: allNear(island, 0.3), timeout: 6 },
    { name: "4. wait on the island for Claude's answer to run out: the second strip goes", do: {}, until: (w) => !w.props.linkOn("pics"), timeout: 8 },
  ];
}

// --- Beat 5: le ressort -----------------------------------------------------------------------
/**
 * The minuterie m (x 89-90, need 2: Ruben, or two friends) at the end of the corridor, the spring
 * (x 91, floor top 22) in the bay beyond it, the saw z at the upper corridor's mouth (x 90, row 17;
 * it slides right into the bay while m runs), the upper corridor (x 80-90, floor top 19) going back
 * left over the corridor.
 */
const PLATE_FRONT = 90.4;
const PLATE_BACK = 89.4;
const UPPER = 19;
const LANDING = 89.4;

function ressort(n: number): Phase[] {
  const l = line(n);
  const lineUpAt = (k: number): Array<[Role, number]> => l.slice(k).map((r, j) => [r, j === 0 ? PLATE_FRONT : j === 1 ? PLATE_BACK : PLATE_BACK - 1.05 * (j - 1)]);
  const phases: Phase[] = [
    { name: "5. along the corridor to the spring", do: goTo(lineUpAt(0).map(([r, x]): [Role, number] => [r, x - 2])), until: allNear(lineUpAt(0).map(([r, x]): [Role, number] => [r, x - 2]), 0.3), timeout: 12 },
    {
      name: "5. the front two onto the minuterie (need 2): the saw slides away",
      do: goTo(lineUpAt(0)),
      until: cond.all(allNear(lineUpAt(0), 0.25), cond.plateActive("m"), sawAt("z", 1)),
      timeout: 10,
    },
  ];
  // One by one onto the spring, steering left into the upper corridor; the ones up move on; the
  // next two step onto the minuterie (Ruben, last, holds it alone).
  l.forEach((r, k) => {
    const up: Array<[Role, number]> = l.slice(0, k + 1).map((q, j) => [q, LANDING - 1.0 * (k - j)]);
    const behind = lineUpAt(k + 1);
    phases.push({
      name: `5. ${r} onto the spring, up into the upper corridor`,
      do: { ...goTo(up.slice(0, k)), ...goTo(behind), [r]: seq(bounce(1, up[k]![1], UPPER), walk(up[k]![1], { ...never, tol: 0.15 })) },
      until: cond.all(cond.standsAbove(r, UPPER), allNear(up, 0.25), allNear(behind, 0.25), (w) => k === n - 1 || (cond.plateActive("m")(w) && sawAt("z", 1)(w))),
      timeout: 8,
    });
  });
  return phases;
}

// --- Beat 6: la montée -------------------------------------------------------------------------
/** The shaft (x 81-83, floor top 19, entered from the upper corridor on its right); floor 2 (top 16) ends at x 80, its face below; the clock saw c sweeps x 80.5-83.5 at row 14. */
const FACE = 81.45;
const FLOOR2 = 16;

/** The base of the train's tower: the one right behind F0 (F1, or Ruben at 2 players). */
const baseOf = (n: number): Role => (n === 2 ? "R" : "F1");
/** The clock saw's centre x. */
const sawX = (char: string) => (w: CoopWorld) => w.props.saws.find((s) => s.thing.char === char)!.cx;

/** Stand still until the clock saw `char` passes x going right. */
function sawPasses(char: string, x: number): Goal {
  let last = Infinity;
  let seen = false;
  return {
    label: `wait for the saw past ${x}`,
    step: (c) => {
      const now = sawX(char)(c.w);
      if (now > x && now > last) seen = true;
      last = now;
      return 0;
    },
    done: () => seen,
  };
}

function montee(n: number): Phase[] {
  const base = baseOf(n);
  const l = line(n);
  const behind = queue(l.slice(2), FACE + 2.05, -1.0);
  return [
    {
      name: "6. along the upper corridor to the shaft: F0 against its face, the base beside him",
      do: { ...goTo(behind), F0: walk(FACE, { ...never, tol: 0.1 }), [base]: walk(FACE + 1.05, { ...never, tol: 0.1 }) },
      until: allNear([...behind, ["F0", FACE], [base, FACE + 1.05]], 0.2),
      timeout: 12,
    },
    { name: `6. F0 climbs onto ${base}'s head`, do: { F0: mount(base, { side: -1 }) }, until: after(0.15, cond.on("F0", base)), timeout: 8 },
    {
      name: "6. F0 waits for the saw to be at the far end, and jumps up onto floor 2",
      do: { F0: seq(sawPasses("c", 83.1), jumpTo(79.3, { rise: 0.12 })) },
      until: cond.standsAbove("F0", FLOOR2),
      timeout: 8,
    },
    { name: "6. « Tire ! » the train: each one up hauls the next", do: { "*": () => trainTo(74, FLOOR2, FACE) }, until: after(0.4, cond.allAbove(FLOOR2)), timeout: 30 },
  ];
}

// --- Beat 7: les néons -------------------------------------------------------------------------
/**
 * Floor 2 (top 16), going left: side 0 (x 69-80) with the terminal A (x 69-70), the gap X (x 66-68,
 * grille on "a|b"), side 1 (x 59-65) with B (x 59-60), the gap Y (x 56-58, on "!a"), side 2 (x
 * 50-55) with C (x 50-51), the gap Z (x 47-49, on "c&!b"), side 3 (x 45-46) and the booth.
 */
const ON_A = 69.6;
const RUBEN_ON_A = 69.4;
const SIDE1_EDGE = 65.4;
const ON_B = 59.6;
const RUBEN_ON_B = 59.4;
const SIDE2_EDGE = 55.4;
const ON_C = 50.6;

/** The line from x leftwards: F0 at x, the others to his right, 1.0 apart. */
const lineFrom = (n: number, x: number): Array<[Role, number]> => queue(line(n), x, -1.0);
/** The friends packed against a side's right edge (Ruben's neighbour at it), Ruben across the gap at x. */
const splitAt = (n: number, edge: number, rx: number): Array<[Role, number]> => [...(queue([...friends(n)].reverse(), edge, 1.0) as Array<[Role, number]>), ["R", rx]];

function neons(n: number): Phase[] {
  const s0 = lineFrom(n, ON_A);
  const s1 = lineFrom(n, ON_B);
  const s2 = lineFrom(n, ON_C);
  const back1 = splitAt(n, SIDE1_EDGE, RUBEN_ON_A);
  const back2 = splitAt(n, SIDE2_EDGE, RUBEN_ON_B);
  return [
    { name: "7. les néons: the line on side 0, F0 at the terminal A", do: goTo(s0), until: allNear(s0, 0.25), timeout: 10 },
    { name: "7. F0 prompts « Allume le néon A »: X (A or B) appears", do: { F0: use() }, until: linkOn("a"), timeout: 2 },
    { name: "7. everyone over X onto side 1, F0 at B", do: goTo(s1), until: allNear(s1, 0.25), timeout: 10 },
    { name: "7. F0 prompts « Allume le néon B »", do: { F0: use() }, until: linkOn("b"), timeout: 2 },
    { name: "7. Ruben back over X to A, his neighbour at side 1's edge", do: goTo(back1), until: allNear(back1, 0.25), timeout: 10 },
    { name: "7. Ruben prompts « Allume le néon A »: inverted, A goes out: Y (not A) appears, X holds on B", do: { R: use() }, until: (w) => !w.props.linkOn("a"), timeout: 2 },
    { name: "7. everyone over X and Y onto side 2, F0 at C", do: goTo(s2), until: allNear(s2, 0.25), timeout: 12 },
    { name: "7. F0 prompts « Allume le néon C »", do: { F0: use() }, until: linkOn("c"), timeout: 2 },
    { name: "7. Ruben back over Y to B, his neighbour at side 2's edge", do: goTo(back2), until: allNear(back2, 0.25), timeout: 10 },
    { name: "7. Ruben prompts « Allume le néon B »: inverted, B goes out: Z (C and not B) appears", do: { R: use() }, until: (w) => !w.props.linkOn("b"), timeout: 2 },
  ];
}

// --- Beat 8: la démo ---------------------------------------------------------------------------
/**
 * The booth (la régie, floor top 16 over a grille, x 14-44) over the stage (l'estrade, floor top
 * 19). The hatch h (x 42-44) in the booth's floor; Ruben's terminal u (x 38-39), the bugs x (x
 * 31-36), the wifi saw W (x 26-27) and the clock spikes i (x 21-25) on the stage; the wifi plate p
 * (x 21-25), the friends' terminal v (x 18-19) and the projo o (x 14-15) in the booth; the jury's
 * terminal j (x 14-15) on the stage.
 */
const PAST_HATCH = 41.4;
const ON_U = 39.0;
const RIGHT_OF_SAW = 28.6;
const PLATE_RIGHT = 25.4;
const BEFORE_SPIKES = 27.0;
const ON_V = 18.6;
const ON_O = 14.6;
const ON_J = 15.4;

/** The friends in the booth with Ruben's neighbour at x, the others to his left. */
const boothLine = (n: number, x: number): Array<[Role, number]> => queue([...friends(n)].reverse(), x, 1.0).reverse() as Array<[Role, number]>;

function toHatch(n: number): Phase[] {
  const fs = boothLine(n, PAST_HATCH);
  return [
    { name: "8. over Z into the booth: the friends over the hatch", do: { ...goTo(fs), R: walk(45.6, never) }, until: allNear([...fs, ["R", 45.6]], 0.3), timeout: 15 },
    {
      name: "8. Ruben onto the hatch: it breaks, he drops onto the stage",
      do: { R: walk(43.5, { ...never, drop: true, tol: 0.3 }) },
      until: (w) => w.props.fragiles.some((f) => f.thing.char === "h" && f.broken) && feetOf(w, "R") > 18.9 && body(w, "R").grounded,
      timeout: 6,
    },
  ];
}

/** The clock spikes i: just put away (in their safe part, with most of it ahead). */
const spikesJustIn = (w: CoopWorld) => {
  const s = w.props.spikes.find((k) => k.thing.char === "i")!;
  const ph = w.props.spikesPhase(s, w.levelTick);
  return ph > 0.41 && ph < 0.45;
};

/** Where the friends stand at the end, over Ruben at the jury's terminal: F0 at the projo, Ruben's neighbour at v. */
function atEnd(n: number): Array<[Role, number]> {
  const fs = friends(n);
  if (n === 2) return [["F0", ON_V]];
  const mid = fs.slice(1, -1).map((r, k): [Role, number] => [r, 16.6 + k]);
  return [["F0", ON_O], ...mid, [fs[fs.length - 1]!, ON_V]];
}

function demo(n: number): Phase[] {
  const fs = friends(n);
  const nb = fs[fs.length - 1]!;
  const plate = boothLine(n, PLATE_RIGHT);
  const over = boothLine(n, 38.0);
  const end = atEnd(n);
  return [
    { name: "8. Ruben to his terminal, the friends over him", do: { ...goTo(over), R: walk(ON_U, { ...never, tol: 0.2 }) }, until: allNear([...over, ["R", ON_U]], 0.3), timeout: 8 },
    { name: "8. Ruben prompts « Annule la mise à jour »: inverted, the update starts and the bugs go", do: { R: use() }, until: linkOn("maj"), timeout: 2 },
    {
      name: "8. Ruben over the bugs to the saw; every friend onto the wifi plate: the saw goes up into the booth",
      do: { ...goTo(plate), R: walk(RIGHT_OF_SAW, { ...never, tol: 0.15 }) },
      until: cond.all(allNear([...plate, ["R", RIGHT_OF_SAW]], 0.3), linkOn("wifi"), sawAt("W", 1)),
      timeout: 12,
    },
    { name: "8. Ruben under the risen saw, up to the clock spikes", do: { R: walk(BEFORE_SPIKES, { ...never, tol: 0.15 }) }, until: cond.near("R", BEFORE_SPIKES, 0.2), timeout: 4 },
    {
      name: "8. Ruben runs over the clock spikes as they go in, to the jury's terminal; the friends along the booth over him",
      do: { ...Object.fromEntries(end.map(([r, x]) => [r, when((w) => body(w, "R").cx < 23, walk(x, never))])), R: seq({ label: "wait for the spikes", step: () => 0, done: (c) => spikesJustIn(c.w) }, walk(ON_J, { ...never, tol: 0.15 })) },
      until: allNear([...end, ["R", ON_J]], 0.3),
      timeout: 10,
    },
    { name: `8. ${nb} prompts « Annule la mise à jour »: the update stops (the bugs are out again)`, do: { [nb]: use() }, until: (w) => !w.props.linkOn("maj"), timeout: 2 },
    ...(n === 2 ? [{ name: "8. F0 to the projo", do: { F0: walk(ON_O, { ...never, tol: 0.15 }) }, until: cond.near("F0", ON_O, 0.2), timeout: 4 } as Phase] : []),
    { name: "8. F0 prompts « Allume le projo »", do: { F0: use() }, until: linkOn("projo"), timeout: 2 },
    { name: "8. Ruben prompts « Lance la démo »: for once it works", do: { R: use() }, until: linkOn("demo"), timeout: 2 },
  ];
}

/** The jury's desk: the key at (8, 14), the door at x 6, the exit grille e at x 13. */
const UNDER_DESK = 8.5;

function desk(n: number): Phase[] {
  const spots: Array<[Role, number]> = [["F0", 6.6], ["R", UNDER_DESK], ...queue(friends(n).slice(1), 9.6, -1.0)];
  return [
    { name: "8. down onto the stage and through e: F0 by the door, Ruben under the desk", do: goTo(spots), until: allNear(spots, 0.2), timeout: 10 },
    { name: "8. F0 climbs onto Ruben and jumps for the key on the desk", do: { F0: seq(mount("R", { side: -1 }), hop()) }, until: cond.keyTaken, timeout: 6 },
  ];
}

function laDemo(n: number): Phase[] {
  return [...toHatch(n), ...demo(n), ...desk(n), { name: "8. the key's carrier opens the door, everyone in", do: { "*": () => enter() }, until: cond.won, timeout: 20 }];
}

export const solution: CoopSolution = (n) => [...sas(n), ...toQuestion(n), ...question(), ...escalier(n), ...toPics(n), ...pics(n), ...ressort(n), ...montee(n), ...neons(n), ...laDemo(n)];

export const shortcuts: Record<string, CoopSolution> = {};
export const recoveries: Record<string, CoopSolution> = {};
