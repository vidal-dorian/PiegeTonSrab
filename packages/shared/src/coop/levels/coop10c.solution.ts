/**
 * Bot solution of "Soutenance 3/3 · La démo" (coop10c.ts), the ways round it that must fail, and the
 * mistakes the team comes back from. Roles: R is Ruben, F0..F3 the friends in seat order; F0 walks in
 * front and Ruben at the back (the level's `rubenSpawnsLeft`), right along floor 1, then left along
 * floor 2. Map, beats and windows: docs/coop-levels/coop10c.md.
 */
import { cond, enter, friends, jumpTo, mount, roleIndex, seq, use, wait, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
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

// --- Beat 1: la générale ----------------------------------------------------------------------
/**
 * The top floor, going right: the corridor (x 1-31, floor top 6, 2 high; the team spawns at its left
 * end) under the gallery (x 11-43, floor top 3, a grille: the rope passes). The hole up into the
 * gallery (x 9-10) is a train of towers: each friend on the head of the one behind him, the last on
 * Ruben, who stays below. Ruben's latched plate N (x 13-14) opens the gallery's gate O (x 16); the
 * friends' latched plate P (x 18-22, every friend) opens the corridor's gate Q (x 17); Ruben's plate R
 * (x 28-29) holds the cover V over the far hole (x 30-31); the whole team standing on E (x 33-38)
 * latches the drop's cover M (x 41-43) open.
 */
const UNDER_HOLE1 = 9.5;
const ON_N = 13.5;
const BEFORE_Q = 16.4;
const ON_R_PLATE = 28.9;
const UNDER_HOLE = 30.6;
const GALLERY = 3;

/** Friend k's place in a line whose back (Ruben's neighbour) is at `back` and whose front is to its right. */
const frontRight = (n: number, back: number): Array<[Role, number]> => friends(n).map((r, k): [Role, number] => [r, back + (n - 2 - k)]);

function generale(n: number): Phase[] {
  const l = line(n);
  const fs = friends(n);
  const phases: Phase[] = [];
  // The train of towers up the hole, front first.
  fs.forEach((r, k) => {
    const base = l[k + 1]!;
    const up: Array<[Role, number]> = fs.slice(0, k).map((q, j): [Role, number] => [q, 11.6 + (k - j)]);
    const below = queue(l.slice(k + 2), UNDER_HOLE1 - 1.1, 1.0);
    const spots: Array<[Role, number]> = [...up, ...below, [base, UNDER_HOLE1], [r, UNDER_HOLE1 + 1.1]];
    phases.push({ name: `1. ${base} under the hole, ${r} beside him`, do: goTo(spots), until: allNear(spots, 0.2), timeout: 10 });
    phases.push({
      name: `1. ${r} climbs onto ${base} and jumps up into the gallery`,
      do: { [r]: seq(mount(base, { side: 1 }), jumpTo(11.8, { rise: 0.15 }), walk(11.6, { ...never, tol: 0.15 })) },
      until: cond.all(cond.standsAbove(r, GALLERY), cond.near(r, 11.6, 0.25)),
      timeout: 8,
    });
  });
  const beforeO = frontRight(n, 11.6);
  const onP = frontRight(n, 18.6);
  const beforeV = frontRight(n, 29.4 - (n - 2));
  const pastV = frontRight(n, 32.4);
  const onE: Array<[Role, number]> = [["R", 33.5], ...frontRight(n, 34.5)];
  return [
    ...phases,
    { name: "1. Ruben onto his plate: the gallery's gate opens", do: { ...goTo(beforeO), R: walk(ON_N, { ...never, tol: 0.2 }) }, until: cond.all(cond.gateOpen("O"), cond.near("R", ON_N, 0.3)), timeout: 10 },
    { name: "1. every friend onto their plate: the corridor's gate opens; Ruben waits at it", do: { ...goTo(onP), R: walk(BEFORE_Q, { ...never, tol: 0.15 }) }, until: cond.all(cond.gateOpen("Q"), allNear(onP, 0.3)), timeout: 10 },
    { name: "1. along both floors: Ruben onto his plate under the cover, the friends short of the hole", do: { ...goTo(beforeV), R: walk(ON_R_PLATE, { ...never, tol: 0.15 }) }, until: cond.all(allNear([...beforeV, ["R", ON_R_PLATE]], 0.3), (w) => !cond.gateOpen("V")(w)), timeout: 12 },
    { name: "1. the friends over the covered hole", do: goTo(pastV), until: allNear(pastV, 0.3), timeout: 8 },
    {
      name: "1. Ruben steps off: the hole opens; « Tirez ! » the friends walk on, hauling him up through it",
      do: { ...Object.fromEntries(frontRight(n, 39.4).map(([r, x]) => [r, walk(x, { ...never, tol: 0.3 })])), R: trainTo(36.0, GALLERY, UNDER_HOLE) },
      until: after(0.3, cond.allAbove(GALLERY)),
      timeout: 20,
    },
    { name: "1. everyone onto the last plate: the drop opens", do: goTo(onE), until: cond.all(linkOn("w"), cond.gateOpen("M")), timeout: 10 },
  ];
}

// --- Beat 2: la répétition ---------------------------------------------------------------------
/**
 * The middle floor (floor top 12), going left: the projector y on its plate n (x 22, a crate stop on
 * its left: it only goes right), the plate t far right (x 41-42, where the drop lands; a stop past
 * it), the plate d (x 10-11, need 2) and the trap's terminal U (x 6-7) far left, the trap L (x 1-3)
 * over the shaft down to floor 1. U answers on "a2&b2&!c2": something on d, something on t, nothing
 * on n; t is too far from U for anyone: the projector holds it, Ruben holds d.
 */
const crateX = (w: CoopWorld) => w.props.crates[0]!.x;

/** Hold right (pushing) until the projector stands on t. */
function pushToT(): Goal {
  return { label: "push the projector onto t", step: (c) => (crateX(c.w) < 41.9 ? BIT_RIGHT : 0), done: (c) => crateX(c.w) >= 41.9 };
}

/** Walk to x, jumping over the projector on the way (a run and a jump once within 1.6 of it). */
function overCrate(x: number): Goal {
  const w0 = walk(x, { ...never, tol: 0.15 });
  let hold = 0;
  return {
    label: `over the projector to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      const cx = crateX(c.w) + 0.5;
      const bits = w0.step(c);
      if (hold > 0) {
        hold--;
        return bits | BIT_JUMP;
      }
      const ahead = x < b.cx ? b.cx - cx : cx - b.cx;
      if (b.grounded && ahead > 0.9 && ahead < 1.6 && Math.abs(b.cx - x) > 1.5) {
        hold = 40;
        return bits | BIT_JUMP | BIT_JUMP_PRESS;
      }
      return bits;
    },
    done: (c) => w0.done!(c),
  };
}

function repetition(n: number): Phase[] {
  const l = line(n);
  const landed = queue(l, 39.45, -1.0);
  const pushers = queue([...l].reverse(), 20.55, 1.0).reverse() as Array<[Role, number]>;
  const atTrap = queue(l, 6.6, -1.0).map(([r, x]): [Role, number] => [r, r === "R" ? Math.max(x, 10.6) : x]);
  return [
    {
      name: "2. down the drop onto the middle floor",
      do: Object.fromEntries(landed.map(([r, x]) => [r, seq(downTo(42, 10.9), walk(x, { ...never, tol: 0.15 }))])),
      until: cond.all(allNear(landed, 0.3), (w) => w.bodies.every((b) => b.y + b.height > 11.9)),
      timeout: 15,
    },
    { name: "2. over the projector, the line left of it, Ruben against it", do: Object.fromEntries(pushers.map(([r, x]) => [r, overCrate(x)])), until: allNear(pushers, 0.3), timeout: 12 },
    { name: "2. Ruben (with the others behind him) pushes the projector right onto t", do: { "*": () => pushToT() }, until: cond.all((w) => crateX(w) >= 41.9, cond.plateActive("t"), (w) => w.bodies.every((b) => Math.abs(b.vx) < 0.5)), timeout: 15 },
    { name: "2. back left to the trap: F0 at its terminal, Ruben on d", do: goTo(atTrap, {}), until: allNear(atTrap, 0.3), timeout: 15 },
    { name: "2. F0 prompts « Ouvre la trappe »: projector on t, Ruben on d, nothing on n: it opens", do: { F0: use() }, until: linkOn("trappe"), timeout: 2 },
  ];
}

/** Walk towards x (off ledges) until the feet are at least `feet` low; done there. */
function downTo(x: number, feet: number): Goal {
  const w0 = walk(x, { drop: true, tol: 0.3 });
  return { label: `down at ${x}`, step: (c) => w0.step(c), done: (c) => c.w.bodies[c.i]!.y + c.w.bodies[c.i]!.height >= feet && c.w.bodies[c.i]!.grounded };
}

// --- Beat 3: le compte à rebours --------------------------------------------------------------
/**
 * Floor 1: the corridor (floor top 26) from the shaft's foot to the approach (x 31-36), the minuterie
 * g (x 31-35, need 2, 4 s), the first step S1 (I, x 37-42, top 24: solid only while g runs), the
 * switch s over x 37, S2h (B, x 37-38, top 23), S2 (B, x 39-42, top 22), the bridge (B, x 43-50, top
 * 22) over the pit (floor top 29).
 */
const UNDER_S = 37.5;
const CLIMB_FROM = 36.4;
const ON_G = 34.6;
/** Seat order on S1, left to right: Ruben under the switch, then his neighbour... F0 at the right. */
const s1Spots = (n: number) => queue([...line(n)].reverse(), UNDER_S, -1.0).reverse() as Array<[Role, number]>;

/**
 * Down the shaft into the corridor, along it to the staircase; Ruben onto the minuterie (S1 appears),
 * the friends up onto S1 one by one; then Ruben off it (4 s) and up onto S1 under the switch.
 */
function toStaircase(n: number): Phase[] {
  const l = line(n);
  const fs = friends(n);
  const approach = queue(l, 35.6).map(([r, x]): [Role, number] => [r, r === "R" ? Math.min(x, ON_G) : x]);
  const spots = s1Spots(n);
  const phases: Phase[] = [
    {
      name: "3. down the shaft into floor 1's corridor, along it to the staircase",
      // Front first: each one steps into the shaft once the one before him hangs in it.
      do: Object.fromEntries(approach.map(([r, x], k) => [r, seq(when((w) => k === 0 || feetOf(w, approach[k - 1]![0]) > 13.5, downTo(2, 25.9)), walk(x, { ...never, tol: 0.15 }))])),
      until: allNear(approach, 0.3),
      timeout: 15,
    },
  ];
  fs.forEach((r, k) => {
    const up: Array<[Role, number]> = spots.slice(0, k + 1).map(([q, x]) => [q, x - 1.0 * (n - 2 - k)]);
    const behind = queue(fs.slice(k + 1), CLIMB_FROM - 0.9);
    phases.push({
      name: `3. ${r} up onto S1${k === 0 ? " (Ruben on the minuterie holds it)" : ""}`,
      do: { ...goTo(behind), ...goTo(up.slice(0, k)), R: walk(ON_G, { ...never, tol: 0.3 }), [r]: seq(when((w) => !w.props.gates.find((g) => g.thing.char === "I")!.open, walk(CLIMB_FROM, { ...never, tol: 0.15 })), jumpTo(up[k]![1], { rise: 0.15 }), walk(up[k]![1], { ...never, tol: 0.1 })) },
      until: cond.all(cond.standsAbove(r, 24), allNear(up, 0.15), cond.plateActive("g")),
      timeout: 8,
    });
  });
  phases.push({
    name: "3. Ruben off the minuterie (4 s) and up onto S1 under the switch",
    do: { ...goTo(spots.slice(0, n - 1)), R: seq(walk(CLIMB_FROM, { ...never, tol: 0.15 }), jumpTo(UNDER_S, { rise: 0.15 }), walk(UNDER_S, { ...never, tol: 0.1 })) },
    until: cond.all(cond.standsAbove("R", 24), allNear(spots, 0.15)),
    timeout: 6,
  });
  return phases;
}

/** « 3, 2, 1… »: everyone on S1 jumps at once; Ruben's head (under the switch) hits it, S2 appears under them. */
function countdown(): Phase[] {
  return [
    {
      name: "3. the countdown, before the minuterie runs out: everyone jumps, Ruben's head hits the switch, S2 appears under them",
      do: { "*": () => hop() },
      until: cond.all((w) => w.props.active === "B", cond.allAbove(23)),
      timeout: 4,
    },
  ];
}

function escalier(n: number): Phase[] {
  return [...toStaircase(n), ...countdown()];
}

/** The two new opening beats, up to the shaft down to floor 1. */
const preStaircase = (n: number): Phase[] => [...generale(n), ...repetition(n)];
/** The opening, up to the spikes. */
const opening = (n: number): Phase[] => [...generale(n), ...repetition(n), ...escalier(n)];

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
 * (x 91, floor top 22) in the bay beyond it, the 2x2 saw z at the upper corridor's mouth (x 90-91,
 * rows 17-18; it slides right across the bay into its far wall while m runs), the upper corridor
 * (x 84-90, floor top 19) going back left over the corridor.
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

// --- Beat 7: le tableau électrique -------------------------------------------------------------------------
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
    { name: "7. le tableau électrique: the line on side 0, F0 at the terminal A", do: goTo(s0), until: allNear(s0, 0.25), timeout: 10 },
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
 * (x 20-24), the friends' terminal v (x 29-30) and the projo o (x 14-15) in the booth; the jury's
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

export const solution: CoopSolution = (n) => [...opening(n), ...toPics(n), ...pics(n), ...ressort(n), ...montee(n), ...neons(n), ...laDemo(n)];

/** The solution's pieces, for probes and tests. */
export const parts = { generale, repetition, toStaircase, countdown, toPics, pics, ressort, montee, neons, toHatch, demo, desk };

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
const upToPics = (n: number): Phase[] => [...preStaircase(n), ...escalier(n), ...toPics(n)];
/** Everything up to the spring. */
const upToRessort = (n: number): Phase[] => [...upToPics(n), ...pics(n)];
/** Everything up to le tableau électrique. */
const upToNeons = (n: number): Phase[] => [...upToRessort(n), ...ressort(n), ...montee(n)];
/** Everything up to the stage, Ruben on it. */
const upToStage = (n: number): Phase[] => [...upToNeons(n), ...neons(n), ...toHatch(n)];

export const shortcuts: Record<string, CoopSolution> = {
  /** The staircase without the countdown: from S1 (B) the best running jump for the tunnel (2 higher, 8 cells on). */
  "a jump from S1 straight to the tunnel": (n) => [
    ...preStaircase(n),
    ...toStaircase(n),
    { name: "ATTEMPT: F0 runs along S1 and leaps for the tunnel", do: { F0: seq(walk(41, never), runJump(42.4, TUNNEL + 1)) }, until: cond.all(cond.standsAbove("F0", 22), (w) => body(w, "F0").cx > TUNNEL), timeout: 4 },
  ],

  /** The same from a friend's head on S1 (a 2-tower: the roof over S1 caps the top's jump). */
  "a 2-tower on S1 to the tunnel": (n) => {
    const top: Role = n === 2 ? "F0" : "F1";
    const tower: Phase[] = n === 2 ? [] : [{ name: "F0 to S1's right end", do: { F0: walk(42.5, never) }, until: cond.near("F0", 42.5, 0.15), timeout: 6 }, climb("F1", "F0")];
    return [
      ...preStaircase(n),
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
      ...preStaircase(n),
      toStaircase(n)[0]!,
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

  /** La générale: the friends up the hole walk on along the gallery while Ruben stays under it: the gallery's gate is shut. */
  "the gallery without Ruben's plate": (n) => [
    ...generale(n).slice(0, 2 * (n - 1)),
    { name: "ATTEMPT: the friends walk on along the gallery, Ruben stays at the hole", do: goTo(frontRight(n, 19.6)), until: (w) => body(w, "F0").cx > 17, timeout: 4 },
  ],

  /** La générale: Ruben walks on along the corridor before the friends stand on their plate: its gate is shut. */
  "the corridor without the friends' plate": (n) => [
    ...generale(n).slice(0, 2 * (n - 1) + 1),
    { name: "ATTEMPT: Ruben walks on along the corridor, the friends short of their plate", do: { R: walk(21, never) }, until: (w) => body(w, "R").cx > 18, timeout: 4 },
  ],

  /** La générale: F0 jumps over the far hole (2 wide, the gallery 2 high) without Ruben's cover. */
  "a jump over the far hole": (n) => {
    const g = generale(n);
    return [
      ...g.slice(0, 2 * (n - 1) + 2),
      { name: "the friends short of the far hole, Ruben short of his plate", do: { ...goTo(frontRight(n, 29.4 - (n - 2))), R: walk(26.5, never) }, until: allNear([...frontRight(n, 29.4 - (n - 2)), ["R", 26.5]], 0.3), timeout: 12 },
      { name: "ATTEMPT: F0 runs and jumps over the hole", do: { F0: runJump(29.2, 33) }, until: cond.all(cond.standsAbove("F0", 3), (w) => body(w, "F0").cx > 32), timeout: 3 },
    ];
  },

  /** La générale: the friends on the last plate, Ruben not (it latches only with the whole team standing on it): the drop stays shut. */
  "the drop without everyone on the last plate": (n) => {
    const g = generale(n);
    return [
      ...g.slice(0, 2 * (n - 1) + 4),
      { name: "Ruben steps off his plate, under the hole; the friends onto the last plate", do: { ...goTo(frontRight(n, 34.5)), R: walk(30.6, never) }, until: cond.all(after(0.5, allNear(frontRight(n, 34.5), 0.3)), (w) => feetOf(w, "R") > 5.9), timeout: 10 },
      { name: "ATTEMPT: F0 walks onto the drop's cover", do: { F0: walk(42, { drop: true }) }, until: (w) => feetOf(w, "F0") > 8, timeout: 4 },
    ];
  },

  /** La répétition: Ruben on d, a friend at the terminal, the projector still on its plate n (and t empty). */
  "the trap with the projector on its plate": (n) => {
    const r = repetition(n);
    return [...generale(n), r[0]!, r[3]!, { name: "ATTEMPT: F0 prompts « Ouvre la trappe »", do: { F0: use() }, until: linkOn("trappe"), timeout: 2 }];
  },

  /** La répétition: the projector on t, but nobody on d (Ruben left with the others at the terminal). */
  "the trap without Ruben on d": (n) => {
    const r = repetition(n);
    const atTerminal: Array<[Role, number]> = [...friends(n).map((q, k): [Role, number] => [q, 6.6 + 0.9 * k]), ["R", n === 2 ? 9.4 : 12.6]];
    return [...generale(n), ...r.slice(0, 3), { name: "back left: the friends between the terminal and d, Ruben past d", do: goTo(atTerminal, {}), until: allNear(atTerminal, 0.3), timeout: 15 }, { name: "ATTEMPT: F0 prompts « Ouvre la trappe »", do: { F0: use() }, until: linkOn("trappe"), timeout: 2 }];
  },

  /** Le compte à rebours: the minuterie left to run out with everyone on S1: S1 goes from under them, and nobody reaches the switch from the floor. */
  "the countdown after the minuterie ran out": (n) => [
    ...preStaircase(n),
    ...toStaircase(n),
    { name: "everyone waits on S1 until the minuterie runs out", do: {}, until: (w) => w.props.gates.find((g) => g.thing.char === "I")!.open && w.bodies.every((b) => b.grounded && b.y + b.height > 25.9), timeout: 8 },
    { name: "ATTEMPT: the countdown from the floor", do: { "*": () => hop() }, until: (w) => w.props.active === "B", timeout: 3 },
  ],

  /**
   * Le compte à rebours without the minuterie: a tower on the floor under the switch (Ruben's
   * neighbour on Ruben, the others ahead, nobody on the minuterie), its top hits the switch and jumps
   * onto S2h, then hauls the others.
   */
  "a tower under the switch instead of the minuterie": (n) => {
    const fs = friends(n);
    const top = fs[fs.length - 1]!;
    const ahead = queue(fs.slice(0, -1), 39.6 + (n - 3), 1.0);
    return [
      ...preStaircase(n),
      toStaircase(n)[0]!,
      { name: `Ruben under the switch, ${top} beside him, the others ahead (nobody on the minuterie)`, do: { ...goTo(ahead), R: walk(37.5, { ...never, tol: 0.1 }), [top]: walk(38.55, { ...never, tol: 0.15 }) }, until: allNear([...ahead, ["R", 37.5], [top, 38.55]], 0.2), timeout: 10 },
      climb(top, "R", 1),
      { name: `ATTEMPT: ${top} hits the switch from Ruben's head and climbs onto S2h, then everyone hauled up`, do: { [top]: seq(hop(), jumpTo(38.2, { rise: 0.2 }), walk(40.5, never)), ...Object.fromEntries(line(n).filter((r) => r !== top).map((r) => [r, trainTo(44, 23, 37.5)])) }, until: cond.allAbove(23), timeout: 10 },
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

  /** Le tableau électrique: the best running jump over X (3 wide, 2 high over it). */
  "a jump over a neon gap": (n) => [
    ...upToNeons(n),
    neons(n)[0]!,
    { name: "ATTEMPT: F0 jumps over X", do: { F0: runJump(69.3, 63) }, until: cond.all((w) => body(w, "F0").cx < 65.6, (w) => body(w, "F0").grounded), timeout: 3 },
  ],

  /**
   * Le tableau électrique without B: A lit, everyone over X, then Ruben back on side 0 puts A out (Y appears)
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

  /** Le tableau électrique: C lit but B still lit: the team walks on over Z's gap. */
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
  /** Le compte à rebours without the minuterie, from 4 players: a 3-tower on Ruben under the switch, its top hits it and climbs onto S2h, then hauls the others. */
  "a 3-tower under the switch instead of the minuterie": (n) => {
    const fs = friends(n);
    const mid = fs[fs.length - 1]!;
    const top = fs[fs.length - 2]!;
    const ahead = queue(fs.slice(0, -2), 40.6 + (n - 4), 1.0);
    return [
      ...preStaircase(n),
      toStaircase(n)[0]!,
      { name: "Ruben under the switch, the two next beside him, the others ahead", do: { ...goTo(ahead), R: walk(37.5, { ...never, tol: 0.1 }), [mid]: walk(38.55, { ...never, tol: 0.15 }), [top]: walk(39.6, { ...never, tol: 0.15 }) }, until: allNear([...ahead, ["R", 37.5], [mid, 38.55], [top, 39.6]], 0.2), timeout: 10 },
      climb(mid, "R", 1),
      climb(top, mid, 1),
      { name: `ATTEMPT: ${top} hits the switch from the 3-tower and climbs onto S2h, then everyone hauled up`, do: { [top]: seq(hop(), jumpTo(38.2, { rise: 0.2 }), walk(40.5, never)), ...Object.fromEntries(line(n).filter((r) => r !== top).map((r) => [r, trainTo(44, 23, 37.5)])) }, until: cond.allAbove(23), timeout: 12 },
    ];
  },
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
 * After a failed countdown, back in A: everyone down to the approach (the ones on S1 walk off its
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
  /** The countdown with F0 late: he drops to the floor; Ruben on S2h jumps again (S2 goes), and the countdown starts over. */
  "a late jumper at the countdown": (n) => [
    ...preStaircase(n),
    ...toStaircase(n),
    { name: "3. the countdown, F0 0.6 s late", do: { "*": () => hop(), F0: seq(wait(0.6), hop()) }, until: cond.all((w) => w.props.active === "B", (w) => w.bodies.every((b) => b.grounded), timer(1.5)), timeout: 4 },
    {
      name: "3. Ruben jumps again on S2h, under the switch: S2 goes, the others drop back onto S1",
      do: { R: hop() },
      until: cond.all((w) => w.props.active === "A", (w) => w.bodies.every((b) => b.grounded), (w) => w.bodies.every((b) => b.y + b.height > 23.5)),
      timeout: 4,
    },
    ...rejoinS1(n),
    ...countdown(),
    ...fromPics(n),
  ],

  /** Ruben hops under the switch once the friends are on the bridge: the bridge goes, they drop into the pit; he hauls them out and the staircase starts over. */
  "Ruben hops under the switch with the friends on the bridge": (n) => [
    ...preStaircase(n),
    ...escalier(n),
    { name: "3. the friends along S2 onto the bridge, Ruben stays on S2h", do: goTo(onBridge(n), {}), until: allNear(onBridge(n), 0.3), timeout: 8 },
    { name: "3. Ruben hops on S2h right under the switch: A, the bridge goes, the friends drop into the pit", do: { R: seq(walk(37.6, { ...never, tol: 0.1 }), hop()) }, until: cond.all((w) => w.props.active === "A", (w) => w.bodies.every((b) => b.grounded), timer(1.0)), timeout: 4 },
    ...rejoinS1(n),
    ...countdown(),
    ...fromPics(n),
  ],

  /**
   * La générale: Ruben steps off his plate while a friend is still on the cover: the friend drops into
   * the corridor beside him, climbs onto his head under the hole and jumps back up.
   */
  "a friend drops through the far hole": (n) => {
    const g = generale(n);
    const nb = friends(n)[n - 2]!;
    const others = frontRight(n, 32.4).filter(([r]) => r !== nb);
    return [
      ...g.slice(0, 2 * (n - 1) + 3),
      { name: `the others over the cover, ${nb} stays on it; Ruben steps off: ${nb} drops into the corridor`, do: { ...goTo(others), [nb]: walk(30.5, never), R: when((w) => others.every(([r, x]) => cond.near(r, x, 0.4)(w)) && cond.near(nb, 30.5, 0.3)(w), walk(27.0, never)) }, until: (w) => feetOf(w, nb) > 5.9 && body(w, nb).grounded, timeout: 12 },
      { name: `Ruben under the hole, ${nb} beside him by the wall`, do: { R: walk(30.5, { ...never, tol: 0.1 }), [nb]: walk(31.55, { ...never, tol: 0.1 }) }, until: allNear([["R", 30.5], [nb, 31.55]], 0.15), timeout: 8 },
      { name: `${nb} climbs onto Ruben and jumps back up into the gallery`, do: { [nb]: seq(mount("R", { side: 1 }), jumpTo(32.8, { rise: 0.3 })) }, until: cond.standsAbove(nb, 3), timeout: 8 },
      ...g.slice(2 * (n - 1) + 4),
      ...repetition(n),
      ...escalier(n),
      ...fromPics(n),
    ];
  },

  /** La générale: a friend walks back left along the gallery and drops through the first hole; the train starts again for him on Ruben's head. */
  "a friend drops back through the first hole": (n) => {
    const g = generale(n);
    const nb = friends(n)[n - 2]!;
    return [
      ...g.slice(0, 2 * (n - 1)),
      { name: `${nb} walks back into the first hole, down beside Ruben`, do: { [nb]: walk(9.6, { drop: true, tol: 0.4 }), R: walk(8.0, never) }, until: (w) => feetOf(w, nb) > 5.9 && body(w, nb).grounded, timeout: 8 },
      { name: `Ruben under the hole, ${nb} beside him`, do: { R: walk(UNDER_HOLE1, { ...never, tol: 0.15 }), [nb]: walk(UNDER_HOLE1 + 1.1, { ...never, tol: 0.15 }) }, until: allNear([["R", UNDER_HOLE1], [nb, UNDER_HOLE1 + 1.1]], 0.2), timeout: 8 },
      { name: `${nb} climbs onto Ruben and jumps back up`, do: { [nb]: seq(mount("R", { side: 1 }), jumpTo(11.8, { rise: 0.15 }), walk(11.6, { ...never, tol: 0.15 })) }, until: cond.all(cond.standsAbove(nb, 3), cond.near(nb, 11.6, 0.3)), timeout: 8 },
      ...g.slice(2 * (n - 1)),
      ...repetition(n),
      ...escalier(n),
      ...fromPics(n),
    ];
  },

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

  /** Le tableau électrique: Ruben puts A out before B is lit (the friends already on side 1): X goes, Ruben is cut off; a friend lights B, X comes back. */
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
