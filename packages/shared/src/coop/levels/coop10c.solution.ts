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
 * 31-36), the wifi saw W (x 26) and the clock spikes i (x 21-24) on the stage; the wifi plate p
 * (x 21-24), the friends' terminal v (x 18-19) and the projo o (x 14-15) in the booth; the jury's
 * terminal j (x 14-15) on the stage.
 */
const PAST_HATCH = 41.4;
const ON_U = 39.0;
const RIGHT_OF_SAW = 27.5;
const PLATE_RIGHT = 24.4;
const BEFORE_SPIKES = 25.5;
const ON_V = 29.6;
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

/** Where the friends stand at the end, over Ruben at the jury's terminal: F0 at the projo, the others to his right (not over Ruben). */
function atEnd(n: number): Array<[Role, number]> {
  return friends(n).map((r, k): [Role, number] => [r, k === 0 ? ON_O : 15.6 + k]);
}

function demo(n: number): Phase[] {
  const fs = friends(n);
  const nb = fs[fs.length - 1]!;
  const plate = boothLine(n, PLATE_RIGHT);
  const over = boothLine(n, 38.0);
  const atV = boothLine(n, ON_V);
  const end = atEnd(n);
  return [
    { name: "8. Ruben to his terminal, the friends over him", do: { ...goTo(over), R: walk(ON_U, { ...never, tol: 0.2 }) }, until: allNear([...over, ["R", ON_U]], 0.3), timeout: 8 },
    { name: "8. Ruben prompts « Annule la mise à jour »: inverted, the update starts and the bugs go", do: { R: use() }, until: linkOn("maj"), timeout: 2 },
    { name: "8. Ruben over the bugs to the saw; the friends along the booth to v", do: { ...goTo(atV), R: walk(RIGHT_OF_SAW, { ...never, tol: 0.15 }) }, until: allNear([...atV, ["R", RIGHT_OF_SAW]], 0.3), timeout: 10 },
    { name: `8. ${nb} prompts « Annule la mise à jour »: the update stops, the bugs come out behind Ruben`, do: { [nb]: use() }, until: (w) => !w.props.linkOn("maj"), timeout: 2 },
    {
      name: "8. every friend onto the wifi plate: the saw goes up into the booth, behind them",
      do: goTo(plate),
      until: cond.all(allNear(plate, 0.3), linkOn("wifi"), sawAt("W", 1)),
      timeout: 10,
    },
    { name: "8. Ruben under the risen saw, up to the clock spikes", do: { R: walk(BEFORE_SPIKES, { ...never, tol: 0.15 }) }, until: cond.near("R", BEFORE_SPIKES, 0.2), timeout: 4 },
    {
      name: "8. Ruben runs over the clock spikes as they go in, to the jury's terminal; the friends along the booth over him",
      do: { ...Object.fromEntries(end.map(([r, x]) => [r, when((w) => body(w, "R").cx < 23, walk(x, never))])), R: seq({ label: "wait for the spikes", step: () => 0, done: (c) => spikesJustIn(c.w) }, walk(ON_J, { ...never, tol: 0.15 })) },
      until: allNear([...end, ["R", ON_J]], 0.3),
      timeout: 10,
    },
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

/** The solution's pieces, for probes and tests. */
export const parts = { sas, toQuestion, question, toStaircase, countdown, toPics, pics, ressort, montee, neons, toHatch, demo, desk };

// --- Shortcuts that must fail -----------------------------------------------------------------

// Each one plays the solution up to the beat it tries to skip, then the attempt (the phase named
// "ATTEMPT", which must fail: it times out, or someone dies in it).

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

/** The pit under the staircase's bridge (x 43-50, floor top 29): against its left wall, against its right one; the tunnel (floor top 22) starts at x 51. */
const PIT_LEFT = 43.45;
const PIT_RIGHT = 50.2;
const TUNNEL = 51;

/** Everything up to the spikes' terminal. */
const upToPics = (n: number): Phase[] => [...sas(n), ...toQuestion(n), ...question(), ...escalier(n), ...toPics(n)];
/** Everything up to the spring. */
const upToRessort = (n: number): Phase[] => [...upToPics(n), ...pics(n)];
/** Everything up to les néons. */
const upToNeons = (n: number): Phase[] => [...upToRessort(n), ...ressort(n), ...montee(n)];
/** Everything up to the stage, Ruben on it. */
const upToStage = (n: number): Phase[] => [...upToNeons(n), ...neons(n), ...toHatch(n)];

export const shortcuts: Record<string, CoopSolution> = {
  /** The staircase without the countdown: from S1 (B) the best running jump for the tunnel (2 higher, 8 cells on). */
  "a jump from S1 straight to the tunnel": (n) => [
    ...sas(n),
    ...toQuestion(n),
    ...question(),
    ...toStaircase(n),
    { name: "ATTEMPT: F0 runs along S1 and leaps for the tunnel", do: { F0: seq(walk(41, never), runJump(42.4, TUNNEL + 1)) }, until: cond.all(cond.standsAbove("F0", 22), (w) => body(w, "F0").cx > TUNNEL), timeout: 4 },
  ],

  /** The same from a friend's head on S1 (a 2-tower: the roof over S1 caps the top's jump). */
  "a 2-tower on S1 to the tunnel": (n) => {
    const top: Role = n === 2 ? "F0" : "F1";
    const tower: Phase[] = n === 2 ? [] : [{ name: "F0 to S1's right end", do: { F0: walk(42.5, never) }, until: cond.near("F0", 42.5, 0.15), timeout: 6 }, climb("F1", "F0")];
    return [
      ...sas(n),
      ...toQuestion(n),
      ...question(),
      ...toStaircase(n),
      ...tower,
      { name: `ATTEMPT: ${top} leaps from S1's end (on F0's head from 3 players) for the tunnel`, do: { [top]: n === 2 ? seq(walk(41, never), runJump(42.4, TUNNEL + 1)) : jumpTo(TUNNEL + 1) }, until: cond.all(cond.standsAbove(top, 22), (w) => body(w, top).cx > TUNNEL), timeout: 4 },
    ];
  },

  /**
   * The staircase without the countdown, from the pit under the bridge (7 under the tunnel): the
   * tallest tower the team builds there (Ruben the base, 4 high from 4 players), walked to the pit's
   * far wall, its top jumping for the tunnel.
   */
  "a tower in the pit to the tunnel": (n) => {
    const l = line(n).reverse();
    const tower = l.slice(0, Math.min(n, 4));
    const top = tower[tower.length - 1]!;
    const spare = l.slice(tower.length);
    const inPit: Array<[Role, number]> = [...spare, ...tower].map((r, k): [Role, number] => [r, PIT_LEFT + 0.85 * k]);
    const climbs = tower.slice(1).map((r, k) => climb(r, tower[k]!, 1));
    return [
      ...sas(n),
      ...toQuestion(n),
      ...question(),
      { name: "everyone under S1 and down into the pit", do: goTo(inPit, { jump: "never", drop: true, tol: 0.1 }), until: allNear(inPit, 0.15), timeout: 15 },
      ...climbs,
      {
        name: `Ruben walks the ${tower.length}-tower right to the pit's far wall`,
        do: { R: walk(PIT_RIGHT, { ...never, tol: 0.1 }), ...goTo(spare.map((r): [Role, number] => [r, PIT_RIGHT - 1.0])) },
        until: cond.all(cond.near("R", PIT_RIGHT, 0.12), cond.on(top, tower[tower.length - 2]!)),
        timeout: 10,
      },
      { name: `ATTEMPT: ${top}, on top of a ${tower.length}-tower on Ruben, jumps for the tunnel`, do: { [top]: jumpTo(TUNNEL + 2) }, until: cond.all(cond.standsAbove(top, 22), (w) => body(w, top).cx > TUNNEL), timeout: 4 },
    ];
  },

  /** The trap question: a friend prompts « Garde la grille fermée »: it stays shut. */
  "a friend prompts the trap question": (n) => {
    const l = line(n);
    const presser = l[n - 2]!;
    const spots = queue(l, AT_GRILLE, 0.95).map(([r, x]): [Role, number] => [r, r === presser ? Math.min(x, ON_Q) : r === "R" ? Math.min(x, ON_Q - 0.95) : x]);
    const walker: Phase["do"] = presser === "F0" ? { F0: seq(use(), walk(29, never)) } : { [presser]: use(), F0: walk(29, never) };
    return [
      ...sas(n),
      { name: `the line at the trap question, ${presser} on q, Ruben behind him`, do: goTo(spots, {}), until: allNear(spots, 0.3), timeout: 12 },
      { name: `ATTEMPT: ${presser} prompts « Garde la grille fermée », F0 walks on through the grille`, do: walker, until: (w) => body(w, "F0").cx > 27, timeout: 3 },
    ];
  },

  /** Les pics: a friend prompts « Sors les pics »: Claude does it (they are out already), and F0 walks on over the first strip. */
  "a friend prompts « Sors les pics »": (n) => {
    const l = line(n);
    const presser = l[n - 2]!;
    const spots = queue(l, PICS_FRONT).map(([r, x]): [Role, number] => [r, r === presser ? Math.min(x, ON_R) : r === "R" ? Math.min(x, ON_R - 1.0) : x]);
    return [
      ...upToPics(n).slice(0, -1),
      { name: `the line at the spikes, ${presser} on r, Ruben behind him`, do: goTo(spots, {}), until: allNear(spots, 0.3), timeout: 12 },
      { name: `${presser} prompts « Sors les pics »`, do: { [presser]: use() }, until: timer(0.3), timeout: 2 },
      { name: "ATTEMPT: F0 walks over the first strip to the island", do: { F0: walk(ISLAND_FRONT, never) }, until: cond.near("F0", ISLAND_FRONT, 0.3), timeout: 4 },
    ];
  },

  /** Les pics: the best running jump over the first strip (6 wide, in a corridor 2 high). */
  "a jump over the first strip": (n) => [
    ...upToPics(n),
    { name: "ATTEMPT: F0 runs and jumps over the first strip", do: { F0: runJump(57.6, ISLAND_FRONT) }, until: cond.all(cond.near("F0", ISLAND_FRONT, 2), (w) => body(w, "F0").grounded), timeout: 3 },
  ],

  /** Les pics: Ruben prompts, and the team runs straight on over the second strip without waiting. */
  "over both strips without waiting": (n) => [
    ...upToPics(n),
    { name: "Ruben prompts « Sors les pics »", do: { R: use() }, until: linkOn("pics"), timeout: 2 },
    { name: "ATTEMPT: everyone runs on over the second strip", do: goTo(queue(line(n), 80.4)), until: allNear(queue(line(n), 80.4), 0.3), timeout: 6 },
  ],

  /** Le ressort: F0 alone on the minuterie (it needs 2), then onto the spring: the saw is still there. */
  "the spring with one friend on the minuterie": (n) => [
    ...upToRessort(n),
    { name: "F0 alone on the minuterie, the others behind it", do: { ...goTo(queue(line(n).slice(1), PLATE_BACK - 1.1)), F0: walk(PLATE_FRONT, never) }, until: allNear([["F0", PLATE_FRONT], ...queue(line(n).slice(1), PLATE_BACK - 1.1)], 0.25), timeout: 12 },
    { name: "ATTEMPT: F0 onto the spring and up into the upper corridor", do: { F0: seq(bounce(1, LANDING, UPPER), walk(LANDING, never)) }, until: cond.standsAbove("F0", UPPER), timeout: 4 },
  ],

  /** La montée: F0 alone jumps for floor 2 from the shaft's floor (3 up). */
  "a lone jump onto floor 2": (n) => [
    ...upToRessort(n),
    ...ressort(n),
    montee(n)[0]!,
    { name: "ATTEMPT: F0 jumps for floor 2 from the shaft's floor", do: { F0: seq(sawPasses("c", 83.1), jumpTo(79.3, { rise: 0.12 })) }, until: cond.standsAbove("F0", FLOOR2), timeout: 5 },
  ],

  /** Les néons: the best running jump over X (3 wide, 2 high over it). */
  "a jump over a neon gap": (n) => [
    ...upToNeons(n),
    neons(n)[0]!,
    { name: "ATTEMPT: F0 jumps over X", do: { F0: runJump(69.3, 63) }, until: cond.all((w) => body(w, "F0").cx < 65.6, (w) => body(w, "F0").grounded), timeout: 3 },
  ],

  /**
   * Les néons without B: A lit, everyone over X, then Ruben back on side 0 puts A out (Y appears)
   * with B dark: X goes with it, and Ruben walks for side 1.
   */
  "the neons without B": (n) => {
    const nb = friends(n)[n - 2]!;
    const back1 = splitAt(n, SIDE1_EDGE, RUBEN_ON_A);
    return [
      ...upToNeons(n),
      ...neons(n).slice(0, 3),
      { name: "Ruben back over X to A, the friends on side 1", do: goTo(back1), until: allNear(back1, 0.25), timeout: 10 },
      { name: "Ruben puts A out with B dark: X goes", do: { R: use() }, until: (w) => !w.props.linkOn("a"), timeout: 2 },
      { name: `ATTEMPT: Ruben walks to side 1 (${nb} waits there)`, do: { R: walk(63.6, never) }, until: cond.near("R", 63.6, 0.3), timeout: 4 },
    ];
  },

  /** Les néons: C lit but B still lit: the team walks on over Z's gap. */
  "over Z with B still lit": (n) => [
    ...upToNeons(n),
    ...neons(n).slice(0, 8),
    { name: "ATTEMPT: everyone walks on over Z into the booth", do: goTo(boothLine(n, PAST_HATCH)), until: allNear(boothLine(n, PAST_HATCH), 0.3), timeout: 6 },
  ],

  /** La démo: Ruben walks over the bugs without his prompt (the update not started). */
  "over the bugs without the update": (n) => [
    ...upToStage(n),
    demo(n)[0]!,
    { name: "ATTEMPT: Ruben walks over the bugs to the saw", do: { R: walk(RIGHT_OF_SAW, never) }, until: cond.near("R", RIGHT_OF_SAW, 0.3), timeout: 4 },
  ],

  /** La démo: Ruben walks on under the saw before the friends switched the Wi-Fi on. */
  "under the saw without the Wi-Fi": (n) => [
    ...upToStage(n),
    ...demo(n).slice(0, 4),
    { name: "ATTEMPT: Ruben walks on under the saw", do: { R: walk(BEFORE_SPIKES, never) }, until: cond.near("R", BEFORE_SPIKES, 0.3), timeout: 4 },
  ],

  /** La démo: Ruben prompts « Lance la démo » with the update still running (the friends never cancelled it). */
  "the demo during the update": (n) => {
    const d = demo(n);
    return [
      ...upToStage(n),
      ...d.slice(0, 3),
      ...d.slice(4, 7),
      { name: "F0 prompts « Allume le projo »", do: { F0: use() }, until: linkOn("projo"), timeout: 2 },
      { name: "ATTEMPT: Ruben prompts « Lance la démo »", do: { R: use() }, until: linkOn("demo"), timeout: 2 },
    ];
  },

  /** La démo: everything set but the projo: Ruben prompts. */
  "the demo without the projo": (n) => {
    const d = demo(n);
    return [...upToStage(n), ...d.slice(0, 7), { name: "ATTEMPT: Ruben prompts « Lance la démo »", do: { R: use() }, until: linkOn("demo"), timeout: 2 }];
  },

  /** The jury's desk: F0 jumps for the key from the floor under it (its box starts 0.35 above a jump's reach). */
  "a jump for the key on the desk": (n) => [
    ...upToStage(n),
    ...demo(n),
    { name: "F0 under the jury's desk", do: { F0: walk(UNDER_DESK, { ...never, tol: 0.05 }), R: walk(10.6, never), ...goTo(queue(friends(n).slice(1), 11.6, -0.9)) }, until: cond.near("F0", UNDER_DESK, 0.08), timeout: 8 },
    { name: "ATTEMPT: F0 jumps for the key from the floor", do: { F0: seq(hop(), hop(), runJump(9.2, UNDER_DESK)) }, until: cond.keyTaken, timeout: 3 },
  ],
};

/**
 * Shortcuts the bots can only set up from 3 players: one friend stays behind the saw's column in
 * the booth while the others stand on the wifi plate (it needs every friend).
 */
export const bigTeamShortcuts: Record<string, CoopSolution> = {
  "the Wi-Fi with a friend missing": (n) => {
    const fs = friends(n);
    const nb = fs[fs.length - 1]!;
    const onPlate = boothLine(n - 0, PLATE_RIGHT).filter(([r]) => r !== nb);
    return [
      ...upToStage(n),
      ...demo(n).slice(0, 2),
      { name: `ATTEMPT: every friend but ${nb} onto the wifi plate, ${nb} behind the saw`, do: { ...goTo(onPlate), [nb]: walk(29.6, never), R: walk(RIGHT_OF_SAW + 1.5, never) }, until: linkOn("wifi"), timeout: 6 },
    ];
  },
};

// --- Recoveries: mistakes the team comes back from --------------------------------------------

/**
 * After a failed countdown, back in B: everyone down to the approach (the ones on S1 walk off its
 * left end, the ones in the pit or on the floor walk back under it), then up onto S1 again.
 */
function rejoinS1(n: number): Phase[] {
  const approach = queue(line(n), 35.6);
  return [{ name: "3. everyone back to the approach", do: goTo(approach, { drop: true }), until: allNear(approach, 0.3), timeout: 12 }, ...toStaircase(n).slice(1)];
}

/** The level from the spikes on, as the solution plays it. */
const fromPics = (n: number): Phase[] => [...toPics(n), ...pics(n), ...ressort(n), ...montee(n), ...neons(n), ...laDemo(n)];
/** The friends just onto the bridge (x 43-50), within rope of Ruben on S2h (x 38.6). */
const onBridge = (n: number): Array<[Role, number]> => queue(friends(n), 43.4 + 0.95 * (n - 2), 0.95);

export const recoveries: Record<string, CoopSolution> = {
  /** A friend hits the airlock's switch while Ruben is still at its back: nothing shuts between them, everyone walks on. */
  "a friend hits the switch with Ruben at the back": (n) => {
    const nb = line(n)[n - 2]!;
    const front: Array<[Role, number]> = [...queue(friends(n), SAS_FRONT).slice(0, n - 2), [nb, UNDER_W]];
    return [
      { name: `the friends along the airlock, ${nb} under the switch, Ruben at the back`, do: { ...goTo(front), R: walk(6.1, never) }, until: allNear([...front, ["R", 6.1]], 0.25), timeout: 10 },
      { name: `${nb} jumps into the switch: A to B, a goes`, do: { [nb]: hop() }, until: cond.all((w) => w.props.active === "B", (w) => w.bodies.every((b) => b.grounded)), timeout: 3 },
      ...toQuestion(n),
      ...question(),
      ...escalier(n),
      ...fromPics(n),
    ];
  },

  /** A friend prompts the trap question again once Ruben opened it, the team on both sides of the grille: refused, it stays open. */
  "a friend prompts the trap question again": (n) => {
    const nb = line(n)[n - 2]!;
    const through = queue(friends(n).filter((r) => r !== nb), 27.65 + 0.95 * (n - 3), 0.95);
    const spots: Array<[Role, number]> = [...through, [nb, ON_Q], ["R", ON_Q - 1.0]];
    return [
      ...sas(n),
      ...toQuestion(n),
      ...question(),
      { name: `the friends through the grille, ${nb} back on q, Ruben behind him`, do: goTo(spots), until: allNear(spots, 0.3), timeout: 8 },
      { name: `${nb} prompts « Garde la grille fermée »: refused, the grille stays open`, do: { [nb]: use() }, until: cond.all(timer(0.5), cond.gateOpen("g")), timeout: 2 },
      ...escalier(n),
      ...fromPics(n),
    ];
  },

  /** The countdown with F0 late: he drops to the floor; Ruben on S2h jumps again (S2 goes), and the countdown starts over. */
  "a late jumper at the countdown": (n) => [
    ...sas(n),
    ...toQuestion(n),
    ...question(),
    ...toStaircase(n),
    { name: "3. the countdown, F0 0.6 s late", do: { "*": () => hop(), F0: seq(wait(0.6), hop()) }, until: cond.all((w) => w.props.active === "A", (w) => w.bodies.every((b) => b.grounded), timer(1.5)), timeout: 4 },
    {
      name: "3. Ruben jumps again on S2h, under the switch: S2 goes, the others drop back onto S1",
      do: { R: hop() },
      until: cond.all((w) => w.props.active === "B", (w) => w.bodies.every((b) => b.grounded), (w) => w.bodies.every((b) => b.y + b.height > 23.5)),
      timeout: 4,
    },
    ...rejoinS1(n),
    ...countdown(),
    ...fromPics(n),
  ],

  /** Ruben hops under the switch once the friends are on the bridge: the bridge goes, they drop into the pit; he hauls them out and the staircase starts over. */
  "Ruben hops under the switch with the friends on the bridge": (n) => [
    ...sas(n),
    ...toQuestion(n),
    ...question(),
    ...escalier(n),
    { name: "3. the friends along S2 onto the bridge, Ruben stays on S2h", do: goTo(onBridge(n), {}), until: allNear(onBridge(n), 0.3), timeout: 8 },
    { name: "3. Ruben hops on S2h right under the switch: B, the bridge goes, the friends drop into the pit", do: { R: seq(walk(37.6, { ...never, tol: 0.1 }), hop()) }, until: cond.all((w) => w.props.active === "B", (w) => w.bodies.every((b) => b.grounded), timer(1.0)), timeout: 4 },
    ...rejoinS1(n),
    ...countdown(),
    ...fromPics(n),
  ],

  /** Les pics: Ruben's prompt runs out with the team still in front of the first strip; he prompts again. */
  "Claude's answer runs out before the strip": (n) => [
    ...upToPics(n),
    { name: "Ruben prompts « Sors les pics »", do: { R: use() }, until: linkOn("pics"), timeout: 2 },
    { name: "nobody moves: Claude's answer runs out, the strip comes back", do: {}, until: (w) => !w.props.linkOn("pics"), timeout: 8 },
    ...pics(n),
    ...ressort(n),
    ...montee(n),
    ...neons(n),
    ...laDemo(n),
  ],

  /** Les néons: Ruben puts A out before B is lit (the friends already on side 1): X goes, Ruben is cut off; a friend lights B, X comes back. */
  "Ruben puts A out before B is lit": (n) => {
    const back1 = splitAt(n, SIDE1_EDGE, RUBEN_ON_A);
    const ne = neons(n);
    return [
      ...upToNeons(n),
      ...ne.slice(0, 2),
      { name: "the friends over X onto side 1, Ruben stays at A", do: goTo(back1), until: allNear(back1, 0.25), timeout: 10 },
      { name: "Ruben puts A out too early: X goes", do: { R: use() }, until: (w) => !w.props.linkOn("a|b"), timeout: 2 },
      { name: "F0 to B, Ruben's neighbour stays at the edge", do: { ...goTo(boothLine(n, SIDE1_EDGE).map(([r, x]): [Role, number] => [r, r === "F0" ? Math.min(x, ON_B) : x])) }, until: cond.near("F0", ON_B, 0.3), timeout: 8 },
      { name: "F0 lights B: X is back", do: { F0: use() }, until: linkOn("b"), timeout: 2 },
      ...ne.slice(6),
      ...laDemo(n),
    ];
  },

  /**
   * La démo: Ruben's neighbour walks back over the broken hatch and drops onto the stage beside
   * Ruben; he climbs onto Ruben's head under the hole and jumps back up into the booth.
   */
  "a friend drops through the hatch's hole": (n) => {
    const nb = friends(n)[n - 2]!;
    return [
      ...upToNeons(n),
      ...neons(n),
      ...toHatch(n),
      { name: `${nb} walks back over the hole and drops onto the stage, Ruben under the hole`, do: { [nb]: walk(42.5, { ...never, drop: true, tol: 0.2 }), R: walk(43.6, { ...never, tol: 0.15 }) }, until: (w) => feetOf(w, nb) > 18.9 && body(w, nb).grounded && cond.near("R", 43.6, 0.2)(w), timeout: 8 },
      { name: `${nb} climbs onto Ruben's head`, do: { [nb]: mount("R", { side: -1 }) }, until: after(0.15, cond.on(nb, "R")), timeout: 8 },
      { name: `${nb} jumps back up into the booth`, do: { [nb]: jumpTo(40.6, { rise: 0.1 }) }, until: cond.standsAbove(nb, 16), timeout: 5 },
      ...demo(n),
      ...desk(n),
      { name: "8. the key's carrier opens the door, everyone in", do: { "*": () => enter() }, until: cond.won, timeout: 20 },
    ];
  },

  /**
   * La démo: the saw is up, Ruben still waits right of it; his neighbour hops on the wifi plate
   * (every friend on it is its need, so the landing is a new arrival): the Wi-Fi goes off and the
   * saw comes back down in front of Ruben. He hops again: it goes back up.
   */
  "the Wi-Fi switched off again": (n) => {
    const d = demo(n);
    const nb = friends(n)[n - 2]!;
    return [
      ...upToStage(n),
      ...d.slice(0, 5),
      { name: `${nb} hops on the wifi plate: the Wi-Fi goes off, the saw comes back down in front of Ruben`, do: { [nb]: hop() }, until: cond.all((w) => !w.props.linkOn("wifi"), sawAt("W", 0), (w) => w.bodies.every((b) => b.grounded)), timeout: 6 },
      { name: `${nb} hops again: the Wi-Fi is on, the saw goes back up`, do: { [nb]: hop() }, until: cond.all(linkOn("wifi"), sawAt("W", 1), (w) => w.bodies.every((b) => b.grounded)), timeout: 6 },
      ...d.slice(5),
      ...desk(n),
      { name: "8. the key's carrier opens the door, everyone in", do: { "*": () => enter() }, until: cond.won, timeout: 20 },
    ];
  },

  /**
   * La démo: the friends switch the Wi-Fi on before cancelling the update: the risen saw shuts the
   * booth between them and v. Ruben's neighbour hops on the plate (the saw comes back down, Ruben
   * still waits right of it), they walk back to v, cancel, and all step back onto the plate.
   */
  "the Wi-Fi before the cancel": (n) => {
    const d = demo(n);
    const nb = friends(n)[n - 2]!;
    const plate = boothLine(n, PLATE_RIGHT);
    const atV = boothLine(n, ON_V);
    return [
      ...upToStage(n),
      ...d.slice(0, 3),
      { name: "every friend onto the wifi plate, the update still running: the saw goes up", do: goTo(plate), until: cond.all(allNear(plate, 0.3), linkOn("wifi"), sawAt("W", 1)), timeout: 10 },
      { name: `${nb} hops on the plate: the Wi-Fi goes off, the saw comes back down`, do: { [nb]: hop() }, until: cond.all((w) => !w.props.linkOn("wifi"), sawAt("W", 0), (w) => w.bodies.every((b) => b.grounded)), timeout: 6 },
      { name: "the friends back along the booth to v", do: goTo(atV), until: allNear(atV, 0.3), timeout: 8 },
      d[3]!,
      ...d.slice(4),
      ...desk(n),
      { name: "8. the key's carrier opens the door, everyone in", do: { "*": () => enter() }, until: cond.won, timeout: 20 },
    ];
  },

  /** La démo: the projo's session runs out before Ruben prompts; F0 prompts it again. */
  "the projo runs out": (n) => {
    const d = demo(n);
    const last = d[d.length - 1]!;
    const projo = d[d.length - 2]!;
    return [
      ...upToStage(n),
      ...d.slice(0, -1),
      { name: "nobody moves: the projo's session runs out", do: {}, until: (w) => !w.props.linkOn("projo"), timeout: 6 },
      { name: "Ruben prompts too late: no power", do: { R: use() }, until: cond.all(timer(0.5), (w) => !w.props.linkOn("demo")), timeout: 2 },
      projo,
      last,
      ...desk(n),
      { name: "8. the key's carrier opens the door, everyone in", do: { "*": () => enter() }, until: cond.won, timeout: 20 },
    ];
  },
};
