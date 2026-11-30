/**
 * Bot solution of "La BU" (coop07.ts). WIP.
 */
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import { cond, enter, friends, jumpTo, roleIndex, seq, takeKeyFrom, wait, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT } from "../coopTuning";
import type { CoopWorld } from "../world";

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const feetOf = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;
const never = { jump: "never" as const };
const lit = (char: string) => (w: CoopWorld) => w.props.plates.some((p) => p.thing.char === char && p.active);
const notLit = (char: string) => (w: CoopWorld) => !lit(char)(w);
const active = (g: "A" | "B") => (w: CoopWorld) => w.props.active === g;

function chain(n: number): Role[] {
  return [...friends(n), "R"];
}

/** Jump straight up now; done once landed again. */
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

/** Stand still until grounded for a few steps. */
function settle(): Goal {
  let ok = 0;
  return {
    label: "settle",
    step(c) {
      ok = c.w.bodies[c.i]!.grounded ? ok + 1 : 0;
      return 0;
    },
    done: () => ok >= 3,
  };
}

/**
 * Jump towards x once standing (grounded a few steps: a press in the air is lost), steering to x
 * after rising `rise` s; retried if the body did not leave the ground; done once landed again.
 */
function leap(x: number, o: { rise?: number; holdFor?: number } = {}): Goal {
  const holdSteps = o.holdFor === undefined ? 50 : Math.round(o.holdFor / COOP_DT);
  const riseSteps = Math.round((o.rise ?? 0) / COOP_DT);
  let ground = 0;
  let pressed = -1;
  let air = 0;
  return {
    label: `leap to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (pressed < 0) {
        ground = b.grounded ? ground + 1 : 0;
        if (ground < 3) return 0;
        pressed = c.t;
        air = 0;
        return BIT_JUMP | BIT_JUMP_PRESS;
      }
      const t = c.t - pressed;
      if (!b.grounded) air++;
      else if (air === 0 && t > 6) {
        // The jump did not take: try again.
        pressed = -1;
        ground = 0;
        return 0;
      }
      let bits = t < holdSteps ? BIT_JUMP : 0;
      if (t >= riseSteps) {
        const dx = x - b.cx;
        if (Math.abs(dx) > 0.12) bits |= dx > 0 ? BIT_RIGHT : BIT_LEFT;
      }
      return bits;
    },
    done: (c) => pressed >= 0 && air > 3 && c.w.bodies[c.i]!.grounded,
  };
}

/** Walk off a plate to `off`, then back onto it at `on` (a new arrival: a toggle flips). */
function stepOnAgain(off: number, on: number): Goal {
  return seq(walk(off, { ...never, tol: 0.1 }), wait(0.25), walk(on, { ...never, tol: 0.15 }));
}

// --- A queue that climbs ---------------------------------------------------------------------

/** A spot of a climbing queue: where the body's centre stands, its feet, and how it gets there from the spot before. */
interface Spot {
  x: number;
  feet: number;
  /** From the spot before: walk (default), or jump (steering to x after rising `rise` s). */
  jump?: boolean;
  rise?: number;
}

/**
 * The bodies of `order` (front first) climb a ladder of spots one step at a time: a body moves to
 * the next spot once it is free (the one ahead is two spots further on) and once the one behind
 * him stays within `reach` of it (the rope). Body k stops at spot `last - k`.
 */
function queueClimb(order: Role[], spots: Spot[], reach = 4.3): Phase["do"] {
  const last = spots.length - 1;
  const at = (w: CoopWorld, r: Role): number => {
    const b = body(w, r);
    if (!b.grounded) return -1;
    let best = -1;
    let bd = 0.45;
    spots.forEach((s, k) => {
      const d = Math.abs(b.cx - s.x) + Math.abs(b.y + b.height - s.feet);
      if (d < bd) {
        bd = d;
        best = k;
      }
    });
    return best;
  };
  const out: Phase["do"] = {};
  const targets = new Map<Role, number>();
  order.forEach((r, k) => {
    const ahead = order[k - 1];
    const behind = order[k + 1];
    let target = -1;
    let move: Goal | null = null;
    let steps = 0;
    out[r] = {
      label: `queue to spot ${last - k}`,
      step(c) {
        const w = c.w;
        if (target < 0) target = Math.max(0, at(w, r));
        targets.set(r, target);
        const here = at(w, r);
        if (move && !(move.done?.({ w, i: c.i, t: steps }) ?? false) && steps < 300) {
          return move.step({ w, i: c.i, t: steps++ });
        }
        move = null;
        if (here === target && target < last - k) {
          const next = target + 1;
          const ba = ahead ? body(w, ahead) : null;
          const free = !ahead || ((targets.get(ahead) ?? 0) >= next + 1 && at(w, ahead) !== next && Math.hypot(ba!.cx - spots[next]!.x, ba!.cy - (spots[next]!.feet - 0.45)) > 0.75);
          const b2 = behind ? body(w, behind) : null;
          const near = !b2 || Math.hypot(b2.cx - spots[next]!.x, b2.cy - (spots[next]!.feet - 0.45)) <= reach;
          if (free && near) {
            target = next;
            targets.set(r, target);
          }
        }
        const s = spots[target]!;
        if (here === target) return walk(s.x, { ...never, tol: 0.08 }).step({ w, i: c.i, t: 0 });
        move = s.jump ? jumpTo(s.x, { rise: s.rise ?? 0 }) : walk(s.x, { ...never, tol: 0.1 });
        steps = 0;
        return move.step({ w, i: c.i, t: steps++ });
      },
      done: (c) => at(c.w, r) === last - k,
    };
  });
  return out;
}

// --- Beat 1: L'accueil ------------------------------------------------------------------------

const D1_X = 13.6;
const D2_LEFT = 15.4;
const D2_X = 16.45;
const CORR_IN = 17.8;
const WAIT_X = 12.4;

function accueil(n: number): Phase[] {
  const c = chain(n);
  // Everyone walks to the steps, Ruben in front (he spawns on the right).
  const spots: Array<[Role, number]> = [...c].reverse().map((r, k) => [r, WAIT_X - 0.95 * k]);
  const go: Phase["do"] = {};
  for (const [r, x] of spots) go[r] = walk(x, never);
  const last = spots[spots.length - 1]![0];
  const phases: Phase[] = [
    { name: "1. everyone walks to the stacks (over the light switch)", do: go, until: cond.all(...spots.map(([r, x]) => cond.near(r, x, 0.3))), timeout: 10 },
    {
      name: `1. lights still on? ${last} steps back onto the switch`,
      do: { [last]: when(notLit("i"), stepOnAgain(5.6, 7.8)) },
      until: cond.all(lit("i"), (w) => w.props.gates.filter((g) => g.thing.char === "d" || g.thing.char === "e").every((g) => !g.open)),
      timeout: 6,
    },
  ];
  // A queue, Ruben first, one shelf at a time: the shelves are 2 wide, and nobody moves on while
  // the one behind him would be out of the rope's reach.
  const up = [...c].reverse();
  const ladder: Spot[] = [
    ...Array.from({ length: n - 1 }, (_, k) => ({ x: WAIT_X - 0.95 * (n - 1 - k), feet: 23 })),
    { x: WAIT_X, feet: 23 },
    { x: 13.4, feet: 21, jump: true },
    { x: 14.4, feet: 21 },
    { x: 15.4, feet: 19, jump: true },
    { x: 16.45, feet: 19 },
    { x: CORR_IN, feet: 17, jump: true, rise: 0.2 },
    ...Array.from({ length: n - 1 }, (_, k) => ({ x: CORR_IN + 0.95 * (k + 1), feet: 17 })),
  ];
  phases.push({ name: "1. the queue: two dark shelves and up into the corridor, Ruben first", do: queueClimb(up, ladder), until: cond.all(...up.map((r) => cond.all(cond.standsAbove(r, 17), (w: CoopWorld) => body(w, r).cx > 17.4))), timeout: 25 });
  return phases;
}

// --- Beat 2: Les rayonnages --------------------------------------------------------------------

/** The rim's end (x 45, top 17), L1 (A, x 46-48, top 15), L2 (dark, x 45-46, top 13), L3 (B, x 46-47, top 11). */
const RIM_END = 71.4;
const L1_UNDER_L2 = 72.4;
const L1_CLEAR = 73.55;
const L2_X = 71.4;
const L3_X = 72.5;
/** The alcove (x 40-44, floor top 14): its front on the light switch j (x 44), under the switch block w (x 43). */
const ALCOVE_FRONT = 70.5;
const UNDER_W = 69;
/** Who hits the switch block (under it), who presses the light switch (Ruben walking onto it at 2, the front one hopping from 3). */
const hitter = (n: number): Role => (n <= 3 ? "R" : "F2");
const lampPresser = (n: number): Role => (n === 2 ? "R" : "F1");
/** In the room's mouth, on the mat p (x 43, top 11); further in. */
const PORTE_X = 69.45;
const ROOM_X = 67.6;

/** The alcove's places, deepest first: front to back F1, F2, ..., R (Ruben alone under the switch block at 2). */
function alcoveSpots(n: number): Array<[Role, number]> {
  if (n === 2) return [["R", UNDER_W]];
  const c = chain(n);
  const inside = [...c].reverse().slice(0, n - 1); // R, F(n-2), ..., F1
  return inside.map((r, m) => [r, ALCOVE_FRONT - (inside.length - 1 - m)]);
}

/** Whether body i stands on the plate `char`. */
const onPlate = (w: CoopWorld, char: string, i: number) => w.props.plates.some((p) => p.thing.char === char && p.on.includes(i));

/** A new arrival on a plate: onto it at `on` (walking off to `off` first if already on it). */
function pressPlate(char: string, on: number, off: number): Goal {
  let inner: Goal | null = null;
  return {
    label: `press ${char}`,
    step(c) {
      const p = c.w.props.plates.find((q) => q.thing.char === char)!;
      // A plate just left still counts as pressed for a moment: wait for it to let go.
      if (!inner && !onPlate(c.w, char, c.i) && p.hold > 0) return 0;
      inner ??= onPlate(c.w, char, c.i) ? stepOnAgain(off, on) : walk(on, { ...never, tol: 0.12 });
      return inner.step(c);
    },
    done: (c) => inner?.done?.(c) === true,
  };
}

/** The alcove's light switch pressed: Ruben walks onto it from under the switch block (2 players), the front one standing on it hops. */
function lampPress(n: number): Goal {
  if (n === 2) return pressPlate("j", ALCOVE_FRONT, UNDER_W);
  return hop();
}

function setLamp(n: number, want: boolean, label: string): Phase {
  return {
    name: `2. ${lampPresser(n)} ${want ? "switches the alcove's light off" : "switches the alcove's light back on"} (${label})`,
    do: { [lampPresser(n)]: when((w) => lit("j")(w) !== want, lampPress(n)) },
    until: (w) => lit("j")(w) === want && body(w, lampPresser(n)).grounded,
    timeout: 6,
  };
}

/** Beat 2, first part: the alcove fills (Ruben at the back, F1 at the front; Ruben alone at 2 players). */
function fillAlcove(n: number): Phase[] {
  const c = chain(n);
  const phases: Phase[] = [];
  const inAlcove = [...c].reverse().slice(0, n - 1);
  const finals = alcoveSpots(n);
  const waitSpot = (m: number, j: number) => 69.2 - (j - 1 - m);
  for (let j = 0; j < inAlcove.length; j++) {
    const r = inAlcove[j]!;
    const inside: Phase["do"] = {};
    for (let m = 0; m < j; m++) inside[inAlcove[m]!] = walk(waitSpot(m, j), { ...never, tol: 0.15 });
    const waiting = c.filter((q) => !inAlcove.slice(0, j + 1).includes(q));
    const behind: Phase["do"] = {};
    waiting.forEach((q, k) => (behind[q] = walk(RIM_END - 1 - 0.9 * (waiting.length - 1 - k), never)));
    const settled = cond.all(...[...Array(j).keys()].map((m) => cond.near(inAlcove[m]!, waitSpot(m, j), 0.25)));
    phases.push(
      { name: `2. ${r} to the rim's end`, do: { ...behind, ...inside, [r]: walk(RIM_END, never) }, until: cond.all(cond.near(r, RIM_END, 0.3), settled), timeout: 25 },
      { name: `2. ${r} jumps onto L1`, do: { [r]: leap(L1_CLEAR) }, until: cond.all(cond.standsAbove(r, 15), cond.near(r, L1_CLEAR, 0.6)), timeout: 4 },
      { name: `2. ${r} jumps into the alcove`, do: { [r]: seq(leap(70.35), walk(70.35, never)) }, until: cond.all(cond.standsAbove(r, 14), (w) => body(w, r).cx < 70.7), timeout: 6 },
      // Landing on the light switch flipped it: back on, so that L2 is gone for the next one's jump.
      { name: `2. ${r} switches the light back on if it went off`, do: { [r]: when(lit("j"), seq(walk(70.5, { ...never, tol: 0.05 }), wait(0.2), hop())) }, until: cond.all(notLit("j"), (w) => body(w, r).grounded), timeout: 4 },
    );
  }
  const take: Phase["do"] = {};
  for (const [r, x] of finals) take[r] = walk(x, { ...never, tol: 0.12 });
  phases.push({ name: "2. the alcove takes its places", do: take, until: cond.all(...finals.map(([r, x]) => cond.near(r, x, 0.2))), timeout: 8 });
  return phases;
}

/** Beat 2: the first climb. F0 on L1; dark: L2; B: L3 (L1 gone); light: the mouth opens, F0 is in. */
function firstClimb(n: number): Phase[] {
  const hit = hitter(n);
  return [
    setLamp(n, false, "it starts lit"),
    { name: "2. F0 to the rim's end", do: { F0: walk(RIM_END, never) }, until: cond.near("F0", RIM_END, 0.3), timeout: 10 },
    { name: "2. F0 jumps onto L1 (A)", do: { F0: seq(leap(L1_UNDER_L2), walk(L1_UNDER_L2, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove("F0", 15), cond.near("F0", L1_UNDER_L2, 0.15)), timeout: 4 },
    setLamp(n, true, "L2 appears over F0"),
    { name: "2. F0 steps right and jumps onto L2 (dark)", do: { F0: seq(walk(L1_CLEAR, { ...never, tol: 0.1 }), leap(L2_X), walk(L2_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove("F0", 13), cond.near("F0", L2_X, 0.15)), timeout: 5 },
    { name: `2. ${hit} hits the switch block: B, L1 goes, L3 appears`, do: { [hit]: seq(walk(UNDER_W, { ...never, tol: 0.35 }), hop()) }, until: cond.all(active("B"), (w) => body(w, hit).grounded), timeout: 3 },
    { name: "2. F0 jumps onto L3 (B)", do: { F0: seq(leap(L3_X), walk(L3_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove("F0", 11), cond.near("F0", L3_X, 0.2)), timeout: 4 },
    setLamp(n, false, "L2 goes, the mouth opens"),
    { name: "2. F0 hops into the reading room's mouth, onto the mat", do: { F0: seq(leap(PORTE_X), walk(PORTE_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove("F0", 11), cond.near("F0", PORTE_X, 0.15)), timeout: 5 },
  ];
}

/**
 * Beat 2, the others, front first and Ruben last, while the one on the mat holds the mouth open:
 * each one walks to the alcove's front (onto the light switch: every arrival flips it), switches
 * the light off if it is on (a hop), climbs L2 and L3 and hops into the mouth; the holder steps
 * back into the room and the newcomer takes the mat.
 */
function followers(n: number): Phase[] {
  const c = chain(n);
  const phases: Phase[] = [];
  for (let j = 1; j < c.length; j++) {
    const r = c[j]!;
    const holder = c[j - 1]!;
    // The ones already in the room (but the holder) wait further in, in chain order.
    const room: Phase["do"] = {};
    for (let k = 0; k < j - 1; k++) room[c[k]!] = walk(ROOM_X - 0.95 * (j - 1 - k), { ...never, tol: 0.2 });
    // The alcove closes up behind him.
    const alc: Phase["do"] = {};
    c.slice(j + 1).forEach((q, k) => (alc[q] = walk(ALCOVE_FRONT - (k + 1), { ...never, tol: 0.2 })));
    phases.push(
      { name: `2. ${r} to the alcove's front`, do: { ...room, ...alc, [holder]: walk(PORTE_X, { ...never, tol: 0.1 }), [r]: walk(ALCOVE_FRONT, { ...never, tol: 0.1 }) }, until: cond.all(cond.near(r, ALCOVE_FRONT, 0.2), cond.near(holder, PORTE_X, 0.2)), timeout: 8 },
      { name: `2. ${r} switches the light off if it is on`, do: { [r]: when(notLit("j"), seq(wait(0.2), hop())) }, until: cond.all(lit("j"), (w) => body(w, r).grounded), timeout: 4 },
      { name: `2. ${r} onto L2`, do: { [r]: seq(leap(L2_X), walk(L2_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove(r, 13), cond.near(r, L2_X, 0.15)), timeout: 4 },
      { name: `2. ${r} onto L3`, do: { [r]: seq(leap(L3_X), walk(L3_X, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove(r, 11), cond.near(r, L3_X, 0.2)), timeout: 4 },
      { name: `2. ${r} hops into the mouth, ${holder} steps back`, do: { [r]: seq(leap(70.4), walk(PORTE_X, { ...never, tol: 0.1 })), [holder]: when((w) => body(w, r).cx < 71.2 && feetOf(w, r) <= 11.05, walk(ROOM_X, { ...never, tol: 0.15 })) }, until: cond.all(cond.near(r, PORTE_X, 0.15), cond.standsAbove(r, 11)), timeout: 6 },
    );
  }
  return phases;
}

function rayonnages(n: number): Phase[] {
  return [...fillAlcove(n), ...firstClimb(n), ...followers(n)];
}

// --- Beat 3: Les archives ----------------------------------------------------------------------

/**
 * The pocket (x 32-35, floor top 9) behind its mouth M (x 31, open in the dark): badge b (x 32-33),
 * the archive door g (x 34, a & b & light on), the key (x 35). From 3 players Ruben climbs in, the
 * friend two links down the chain holds badge a (x 24-25) and works the light switch N (x 26-27)
 * beside it, Ruben's neighbour holds the rope in between. At 2 players F0 climbs in (b needs 1)
 * and Ruben, under the pocket, works the light switch n (x 33-34) and holds badge A (x 31-32).
 */
const JUMP_IN = 55.6;
const IN_POCKET = 58.5;
const A_X = 51;
const N_X = 52.65;
const MIDDLE_X = 55.6;
const A2_X = 57.5;
const N2_X = 60;
const climber = (n: number): Role => (n === 2 ? "F0" : "R");
/** At 2 players Ruben works the lights and the badge; from 3 the a-holder (two links from Ruben) does. */
const aHolder = (n: number): Role => (n === 2 ? "R" : (`F${n - 3}` as Role));

function setArchive(n: number, want: boolean, label: string): Phase {
  const r = aHolder(n);
  const [on, back] = n === 2 ? [N2_X, A2_X] : [N_X, A_X];
  const char = n === 2 ? "n" : "N";
  return {
    name: `3. ${r} ${want ? "switches the archive's light off" : "switches the archive's light back on"} (${label}), then back on the badge`,
    do: { [r]: seq(when((w) => lit(char)(w) !== want, pressPlate(char, on, back)), walk(back, { ...never, tol: 0.12 })) },
    until: (w) => lit(char)(w) === want && cond.near(r, back, 0.15)(w),
    timeout: 6,
  };
}

function archives(n: number): Phase[] {
  const c = chain(n);
  const up = climber(n);
  const holder = aHolder(n);
  const spots: Array<[Role, number]> = [];
  if (n === 2) spots.push(["F0", JUMP_IN], ["R", A2_X]);
  else {
    // Left to right: the free ones, the a-holder, Ruben's neighbour, Ruben.
    c.slice(0, n - 3).forEach((r, k) => spots.push([r, A_X - 1.0 * (n - 3 - k)]));
    spots.push([holder, A_X], [c[n - 2]!, 53.9], ["R", JUMP_IN]);
  }
  const go: Phase["do"] = {};
  for (const [r, x] of spots) go[r] = walk(x, { ...never, tol: 0.15 });
  const phases: Phase[] = [
    { name: "3. along the tunnel under the pocket into the archives", do: go, until: cond.all(...spots.map(([r, x]) => cond.near(r, x, 0.25))), timeout: 15 },
    setArchive(n, true, "the pocket's mouth opens"),
    { name: `3. ${up} jumps into the pocket, onto badge b`, do: { [up]: seq(leap(IN_POCKET, { rise: 0.15 }), walk(IN_POCKET, { ...never, tol: 0.1 })) }, until: cond.all(cond.standsAbove(up, 9), cond.near(up, IN_POCKET, 0.15)), timeout: 5 },
  ];
  if (n > 2) phases.push({ name: `3. ${c[n - 2]} steps under the mouth (the rope)`, do: { [c[n - 2]!]: walk(MIDDLE_X, { ...never, tol: 0.15 }) }, until: cond.near(c[n - 2]!, MIDDLE_X, 0.25), timeout: 4 });
  phases.push(
    setArchive(n, false, `the mouth shuts on ${up}, the door opens`),
    { name: `3. ${up} steps into the door for the key, and back`, do: { [up]: seq(walk(60.8, { ...never, tol: 0.08 }), walk(IN_POCKET, { ...never, tol: 0.15 })) }, until: cond.all(cond.keyTaken, cond.near(up, IN_POCKET, 0.25)), timeout: 6 },
    setArchive(n, true, `the mouth opens for ${up}`),
    { name: `3. ${up} drops out of the pocket`, do: { [up]: walk(n === 2 ? 54.6 : 56.4, { tol: 0.2, drop: true }) }, until: (w) => body(w, up).grounded && feetOf(w, up) > 10.9, timeout: 5 },
  );
  return phases;
}

// --- Beat 4: La réserve ----------------------------------------------------------------------

/**
 * Three floors over a deadly pit, right to left: seg2 (A, x 38-43), seg3 (in the dark, x 32-37),
 * seg4 (B, x 26-31); the right bank (x 44-47) has the light switch t (x 46-47) under the switch
 * block k (x 45); the switch block f hangs over seg3 (x 34). The team arrives in B: lights off,
 * A (seg2 and seg3 both there), everyone onto seg3, B from seg3 (seg2 goes from under nobody,
 * seg4 comes), and on to the left bank.
 */
const BANK_X = 44.5;
const T_X = 46.6;
const SEG3_X = 32.7;
const F_HITTER_X = 34.6;

function passKey(n: number): Phase[] {
  const c = chain(n);
  const out: Phase[] = [];
  for (let k = n - 1; k > 0; k--) {
    const from = c[k]!;
    const to = c[k - 1]!;
    out.push({ name: `3. ${to} takes the key from ${from}`, do: { [to]: takeKeyFrom(from), [from]: walk(body2x(k), { ...never, tol: 0.2 }) }, until: (w) => w.props.keyCarrier === roleIndex(to, n), timeout: 6 });
  }
  return out;
}

function reserve(n: number): Phase[] {
  const c = chain(n);
  // On the right bank (x 44-47) and the archive's floor behind it, front first: the second one
  // under the switch block k, the third one on the light switch t (at 2 players Ruben does both).
  const bankX = (k: number) => BANK_X + 1.05 * k;
  const go: Phase["do"] = {};
  c.forEach((r, k) => (go[r] = walk(bankX(k), { ...never, tol: 0.15 })));
  const presser: Role = n === 2 ? "R" : c[2]!;
  const kHitter = c[1]!;
  const press: Goal = n === 2 ? seq(pressPlate("t", T_X, bankX(1)), walk(bankX(1), { ...never, tol: 0.12 })) : seq(wait(0.15), hop());
  const onSeg3: Phase["do"] = {};
  c.forEach((r, k) => (onSeg3[r] = walk(SEG3_X + 1.05 * k, { ...never, tol: 0.12 })));
  const fHitter = c.reduce((best, _r, k) => (Math.abs(SEG3_X + 1.05 * k - F_HITTER_X) < Math.abs(SEG3_X + 1.05 * best - F_HITTER_X) ? k : best), 0);
  const toBank: Phase["do"] = {};
  c.forEach((r, k) => (toBank[r] = walk(S0_X + k, { ...never, tol: 0.1 })));
  return [
    { name: "4. everyone onto the réserve's bank", do: go, until: cond.all(...c.map((r, k) => cond.near(r, bankX(k), 0.25))), timeout: 12 },
    {
      name: `4. ${presser} switches the réserve's light off (the middle floor appears)`,
      do: { [presser]: when(notLit("t"), press) },
      until: cond.all(lit("t"), (w) => body(w, presser).grounded, cond.near(presser, n === 2 ? bankX(1) : bankX(2), 0.3)),
      timeout: 6,
    },
    { name: `4. ${kHitter} hits the switch block over the bank: A, the first floor appears`, do: { [kHitter]: when(active("B"), hop()) }, until: cond.all(active("A"), (w) => w.bodies.every((b) => b.grounded)), timeout: 4 },
    { name: "4. everyone onto the middle floor (in the dark)", do: onSeg3, until: cond.all(...c.map((r, k) => cond.near(r, SEG3_X + 1.05 * k, 0.2))), timeout: 10 },
    { name: `4. ${c[fHitter]} hits the switch block over it: B, the first floor goes, the last one comes`, do: { [c[fHitter]!]: hop() }, until: cond.all(active("B"), (w) => body(w, c[fHitter]!).grounded), timeout: 3 },
    { name: "4. everyone across to the portique", do: toBank, until: cond.all(...c.map((r, k) => cond.near(r, S0_X + k, 0.2))), timeout: 12 },
  ];
}

// --- Beat 5: Le portique ---------------------------------------------------------------------

/**
 * The anti-theft gate: three strips that come out together for the first half of each 2.4 s, P (x
 * 18-19), Q (x 12-13) and R (x 6-7), with two islands between them (x 14-17 and x 8-11, three fit
 * on each) and the door past R (x 2).
 */
const PERIOD = 2.4;
const S0_X = 20.6;
const ISLES = [14.6, 8.6];
const ISLE_STEP = 1.3;
const PAST_X = 5.4;

/** Where in the clock's period we are, 0..1 (the strips are out in [0, 0.5)). */
const clock = (w: CoopWorld) => {
  const f = (w.levelTick * COOP_DT) / PERIOD;
  return f - Math.floor(f);
};

/**
 * The team crosses like a caterpillar: in each open window everyone moves on one stage at most
 * (before P, island 1, island 2, past R), two neighbours on the rope are never more than one stage
 * apart (two strips and an island are too long for a link), and an island holds three. At each
 * window's start the plan picks, among all the moves the rope allows, the one that moves the most
 * bodies on. The front one carries the key and opens the door; each one goes in once the one
 * behind him is past R.
 */
function portique(n: number): Phase[] {
  const c = chain(n);
  const stage = c.map(() => 0);
  let planned = -1;
  const plan = (w: CoopWorld) => {
    const win = Math.floor((w.levelTick * COOP_DT) / PERIOD);
    const f = clock(w);
    if (win === planned || f < 0.5 || f > 0.56) return;
    planned = win;
    let best: number[] = [...stage];
    let bestScore = -1;
    for (let mask = 0; mask < 1 << n; mask++) {
      const next = stage.map((st, k) => (mask & (1 << k) && st < 3 ? st + 1 : st));
      if (next.some((st, k) => k > 0 && Math.abs(st - next[k - 1]!) > 1)) continue;
      if ([1, 2].some((isle) => next.filter((st) => st === isle).length > 3)) continue;
      const score = next.reduce((a, st) => a + st, 0) * 10 + next.reduce((a, st, k) => a + (st > stage[k]! ? n - k : 0), 0);
      if (score > bestScore) {
        bestScore = score;
        best = next;
      }
    }
    for (let k = 0; k < n; k++) stage[k] = best[k]!;
  };
  const goals: Phase["do"] = {};
  c.forEach((r, k) => {
    let inner: Goal | null = null;
    goals[r] = {
      label: "portique",
      step(cx) {
        const w = cx.w;
        plan(w);
        const now = stage[k]!;
        const behindIn = k === n - 1 || stage[k + 1] === 3 || w.inside[roleIndex(c[k + 1]!, n)];
        if (now === 3 && w.props.doorOpen && behindIn) {
          inner ??= enter();
          return inner.step(cx);
        }
        let x: number;
        if (now === 0) x = S0_X + stage.filter((st, j) => j < k && st === 0).length;
        else if (now < 3) x = ISLES[now - 1]! + ISLE_STEP * stage.filter((st, j) => j < k && st === now).length;
        else x = k === 0 ? 2.5 : Math.max(3.5, PAST_X - stage.filter((st, j) => j > k && st === 3).length);
        return walk(x, { ...never, tol: 0.08 }).step({ ...cx, t: 0 });
      },
      done: (cx) => cx.w.inside[cx.i] === true,
    };
  });
  return [{ name: "5. the portique, in rhythm, and through the door", do: goals, until: cond.won, timeout: 40 }];
}

/** Where body k of the chain waits for the key to come down the line (in the archives, left of the pocket). */
function body2x(k: number): number {
  return 48.5 + k;
}

export const solution: CoopSolution = (n) => [...accueil(n), ...rayonnages(n), ...archives(n), ...passKey(n), ...reserve(n), ...portique(n)];

export const shortcuts: Record<string, CoopSolution> = {};
export const recoveries: Record<string, CoopSolution> = {};

void feetOf;
void active;
