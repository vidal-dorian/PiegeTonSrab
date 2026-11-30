/**
 * Bot solution of "Le RU" (coop06.ts), the ways round the puzzle that must fail and the mistakes
 * that must not soft-lock it. Map, beats and numbers: docs/coop-levels/coop06.md.
 *
 * Roles: R is Ruben, F0..F3 the friends in seat order (the chain is F0-F1-...-R). Ruben spawns on
 * the right, so he leads at the start.
 */
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import { COOP_DT } from "../coopTuning";
import { cond, enter, friends, hold, idle, jumpTo, mount, roleIndex, roleOf, seq, walk, when, type CoopSolution, type Goal, type Phase, type Role } from "../bots";
import type { CoopWorld } from "../world";

const body = (w: CoopWorld, r: Role) => w.bodies[roleIndex(r, w.bodies.length)]!;
const never = { jump: "never" as const };
const moverOf = (w: CoopWorld, ch: string) => w.props.movers.find((m) => m.thing.char === ch)!;
const plateOn = (ch: string) => (w: CoopWorld) => w.props.plates.some((p) => p.thing.char === ch && p.active);
const feet = (w: CoopWorld, r: Role) => body(w, r).y + body(w, r).height;
/** Whether body i stands on the ground (terrain or a thing), not on someone's head. */
const onGround = (w: CoopWorld, i: number) => {
  const b = w.bodies[i]!;
  const s = b.support;
  return b.grounded && !(s && s.kind === "collider" && s.body >= 0);
};
/** The role stands on the ground (not on a head) within tol of x. */
const at = (r: Role, x: number, tol = 0.3) => (w: CoopWorld) => onGround(w, roleIndex(r, w.bodies.length)) && Math.abs(body(w, r).cx - x) <= tol;

// --- Places --------------------------------------------------------------------------------

/** Beat 1: the start floor (top 19) ends with the badge plate (x 7-8); the timed counter x 9-19; far lip x 20. */
const PLATE1 = 8.0;
/** Beat 2: the dumbwaiter's well and shaft at x 30 (the lift 3 under the corridor's floor), upper floor top 13. */
const LIFT = 30.5;
const UP = 13;
/** Where the haul line of beat 2 ends (Ruben, the front): just short of the dispenser (x 42). */
const HAUL = 40.3;
/** Beat 3: the dispenser (spring) at x 42 under the slicer (x 42, row 5), the key at (42, 7); the ledge (top 7) from x 44. */
const SPRING = 42.5;
const LEDGE = 7;
const LEDGE_FRONT = 51.6;
/** Beat 4: the micro-ondes' well at x 53 (plate at its bottom, top 10); the timed floor x 55-61; far floor x 62-66. */
const WELL = 53.5;
const FAR4 = 62;
/** Beat 5: the lamp pit x 67-77 (lamps u, v, w), its lips x 66 and 78 (non-slip); the drop shaft x 83-84. */
const RIM0 = 66.55;
const RIM1 = 78.6;
const LAMPS = ["u", "v", "w"];
const SHAFT = 83.5;
/** Beat 6 (lower level, top 19, going left): the bell x 72-73, the tray in its notch at x 71 (top 20), the far rim x 52-60, the door at 54. */
const LOW = 19;
const BELL = 72.6;
const TRAY = 71.5;
const DOOR = 54.5;

/** The chain front to back when Ruben leads. */
function front(n: number): Role[] {
  return ["R", ...friends(n).reverse()];
}

/** A goal, but first off anyone's head the body landed on (it steps off the far side of its base). */
function offHeads(g: Goal): Goal {
  return {
    label: g.label,
    step(c) {
      const s = c.w.bodies[c.i]!.support;
      if (c.w.bodies[c.i]!.grounded && s && s.kind === "collider" && s.body >= 0) {
        const base = c.w.bodies[s.body]!;
        return c.w.bodies[c.i]!.cx < base.cx ? BIT_LEFT : BIT_RIGHT;
      }
      return g.step(c);
    },
    done: (c) => onGround(c.w, c.i) && g.done!(c),
  };
}

/** Everyone walks to a spot (front first at x, the others behind it, `gap` apart: going right, or left with a negative gap). */
function line(order: Role[], x: number, name: string, o: { gap?: number; jump?: boolean; timeout?: number } = {}): Phase {
  const gap = o.gap ?? 0.9;
  const d: Phase["do"] = {};
  order.forEach((r, k) => (d[r] = offHeads(walk(x - gap * k, { tol: 0.15, jump: o.jump === false ? "never" : "auto" }))));
  return { name, do: d, until: cond.all(...order.map((r, k) => at(r, x - gap * k))), timeout: o.timeout ?? 15 };
}

/** Build a goal on its first step (when it depends on where everybody is by then). */
function lazy(make: () => Goal, label = "later"): Goal {
  let g: Goal | null = null;
  return {
    label,
    step(c) {
      g ??= make();
      return g.step(c);
    },
    done: (c) => (g ??= make()).done?.(c) === true,
  };
}

// --- Beat 1: la file du self -----------------------------------------------------------------

/**
 * The badge plate needs 2: Ruben (at 2 players: he holds it while his friend gets past him onto the
 * counter, then comes last), or two friends (from 3 players: F0 and F1, at the back, hold it while
 * the front ones walk out onto the counter). The presser comes last; the counter lasts 2.5 s after.
 */
function self(n: number): Phase[] {
  const phases: Phase[] = [];
  if (n === 2) {
    phases.push({ name: "1. Ruben steps onto the badge plate, the counter appears", do: { R: walk(PLATE1 - 0.1, { tol: 0.1 }), F0: walk(PLATE1 - 1.2, { tol: 0.15 }) }, until: cond.all(cond.near("R", PLATE1 - 0.1, 0.15), plateOn("a")), timeout: 10 });
    phases.push({ name: "1. F0 gets past Ruben onto the counter", do: { F0: walk(11.5, { tol: 0.2 }) }, until: cond.near("F0", 11.5, 0.3), timeout: 8 });
    phases.push({ name: "1. Ruben leaves the plate last: both cross before the counter goes", do: { F0: walk(25.5, never), R: walk(24.6, never) }, until: cond.all(cond.near("F0", 25.5, 0.3), cond.near("R", 24.6, 0.3)), timeout: 8 });
    return phases;
  }
  const order = front(n);
  // Ruben leads onto the plate: the counter appears; the front ones walk out onto it, F1 and F0 take the plate.
  phases.push({ name: "1. Ruben steps onto the badge plate, the counter appears", do: { R: walk(PLATE1 - 0.1, { tol: 0.1 }), "*": (i) => walk(PLATE1 - 1.2 - 0.9 * (n - 2 - i), { tol: 0.15 }) }, until: cond.all(cond.near("R", PLATE1 - 0.1, 0.15), plateOn("a")), timeout: 10 });
  const spots: Partial<Record<Role, number>> = { F0: 7.45, F1: 8.45 };
  order.slice(0, n - 2).forEach((r, k) => (spots[r] = 9.8 + 3.3 * (n - 3 - k)));
  const d: Phase["do"] = {};
  for (const [r, x] of Object.entries(spots)) d[r as Role] = walk(x!, never);
  phases.push({ name: "1. the front ones walk out onto the counter, F1 and F0 take the plate", do: d, until: cond.all(...Object.entries(spots).map(([r, x]) => cond.near(r as Role, x!, 0.3))), timeout: 10 });
  const off: Phase["do"] = {};
  order.forEach((r, k) => (off[r] = walk(28.5 - 0.9 * k, never)));
  phases.push({ name: "1. F1 and F0 leave the plate last: everyone crosses before the counter goes", do: off, until: cond.all(...order.map((r, k) => cond.near(r, 28.5 - 0.9 * k, 0.3))), timeout: 10 });
  return phases;
}

// --- Beat 2: le monte-plats --------------------------------------------------------------------

/**
 * Hauled up the shaft: stand still in the corridor (the rope drags the body over the well and up
 * the shaft, through the grille), steer towards x in the air, and walk there once up.
 */
function hauled(x: number, top: number): Goal {
  const w0 = walk(x, { ...never, tol: 0.15 });
  return {
    label: `hauled up, then to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.grounded && b.y + b.height > top + 0.5) return 0;
      if (!b.grounded) return Math.abs(x - b.cx) > 0.2 ? (x > b.cx ? BIT_RIGHT : BIT_LEFT) : 0;
      return w0.step(c);
    },
    done: (c) => w0.done!(c),
  };
}

/** Hold a goal until the lift leaves the bottom of its well, then stand still (the rope takes the body). */
function untilLift(g: Goal): Goal {
  return {
    label: `${g.label} until the lift leaves`,
    step: (c) => (moverOf(c.w, "h").p > 0 ? 0 : g.step(c)),
    done: g.done,
  };
}

/** Ruben down the well onto the lift, up the shaft with it, then on towards the dispenser. */
function rubenUp(): Goal {
  const top = (w: CoopWorld) => moverOf(w, "h").p >= 1;
  return seq(walk(LIFT, { ...never, tol: 0.1 }), when(top, walk(HAUL, { ...never, tol: 0.15 })));
}

function plonge(n: number): Phase[] {
  const order = front(n);
  const phases: Phase[] = [];
  // At 2 players Ruben came last off the counter: he gets past F0 in the corridor (3 high).
  phases.push(line(order, LIFT - 1, `2. into the plonge, Ruben in front`));
  for (let k = 0; k < n; k++) {
    const r = order[k]!;
    const doIt: Phase["do"] = { [r]: k === 0 ? rubenUp() : hauled(HAUL - 0.9 * k, UP) };
    for (let q = 0; q < k; q++) doIt[order[q]!] = walk(HAUL - 0.9 * q, { ...never, tol: 0.15 });
    for (let q = k + 1; q < n; q++) {
      const g = walk(LIFT - 1 - 0.9 * (q - k - 1), { ...never, tol: 0.15 });
      doIt[order[q]!] = k === 0 && q === 1 ? untilLift(g) : g;
    }
    const what = k === 0 ? `${r} down the well onto the lift, up the shaft to the upper floor` : `${r} hauled up the shaft`;
    phases.push({ name: `2. ${what}`, do: doIt, until: cond.standsAbove(r, UP), timeout: 12 });
  }
  phases.push(line(order, HAUL, "2. everyone up, in a line before the dispenser", { jump: false }));
  return phases;
}

// --- Beat 3: le distributeur de plateaux --------------------------------------------------------

/**
 * Ruben onto the dispenser while his neighbour holds the rope right behind it: thrown up, held by
 * the rope under the slicer, he takes the key on the way; on the way down he steers off onto the
 * floor (else it throws him again).
 */
function keyThrow(): Goal {
  let thrown = false;
  return {
    label: "onto the dispenser, held by the rope: the key",
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (!b.grounded) thrown = true;
      if (!thrown) return BIT_RIGHT;
      if (b.vy < 0) return Math.abs(SPRING - b.cx) > 0.05 ? (SPRING > b.cx ? BIT_RIGHT : BIT_LEFT) : 0; // rising: straight up the chimney, under the key
      return Math.abs(41.4 - b.cx) > 0.1 ? (41.4 > b.cx ? BIT_RIGHT : BIT_LEFT) : 0;
    },
    done: (c) => thrown && c.w.bodies[c.i]!.grounded && c.w.bodies[c.i]!.cx < 42,
  };
}

/** Whether body i stands on the ledge. */
const onLedge = (w: CoopWorld, i: number) => {
  const b = w.bodies[i]!;
  return onGround(w, i) && b.y + b.height <= LEDGE + 0.01 && b.cx > 45;
};

/** Run right over the dispenser with the others and keep steering right: onto the ledge, then on in a queue (hauling whoever hangs). */
function flyer(): Goal {
  const q = queue(52.3);
  return {
    label: "over the dispenser, then on in a queue",
    step: (c) => (onLedge(c.w, c.i) ? q.step(c) : BIT_RIGHT),
    done: (c) => onLedge(c.w, c.i) && q.done!(c),
  };
}

function distributeur(n: number): Phase[] {
  const order = front(n);
  const nb = order[1]!;
  const phases: Phase[] = [];
  phases.push({ name: `3. Ruben by the dispenser, ${nb} holds the rope behind him`, do: { R: walk(41.4, { ...never, tol: 0.1 }), [nb]: walk(40.4, { ...never, tol: 0.1 }) }, until: cond.all(at("R", 41.4, 0.15), at(nb, 40.4, 0.15)), timeout: 6 });
  phases.push({ name: "3. Ruben onto the dispenser, held by the rope: the key, under the slicer", do: { R: keyThrow() }, until: (w) => cond.keyTaken(w) && at("R", 41.4, 0.3)(w), timeout: 8 });
  phases.push(line(order, HAUL, "3. back in a line before the dispenser", { jump: false }));
  phases.push({ name: "3. « tous ensemble ! »: everyone runs over the dispenser at once, onto the ledge", do: { "*": () => flyer() }, until: (w) => w.bodies.every((_, i) => onLedge(w, i) && Math.abs(w.bodies[i]!.vx) < 0.5), timeout: 15 });
  phases.push(line(order, LEDGE_FRONT, "3. on the ledge, Ruben in front"));
  return phases;
}

// --- Beat 4: le micro-ondes ----------------------------------------------------------------------

/** Hauled out of the micro-ondes' well: stand still until out (steering right), then the goal. */
function hauledOut(then: Goal): Goal {
  return {
    label: `hauled out of the well, then ${then.label}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.y + b.height > LEDGE + 0.3) return b.grounded ? 0 : BIT_RIGHT;
      return then.step(c);
    },
    done: (c) => then.done!(c),
  };
}

/** Hop over the micro-ondes' well (walk to its far side, jumping the gap), then the goal. */
function overWell(then: Goal): Goal {
  const a = walk(56, { tol: 0.2 });
  return {
    label: `over the well, then ${then.label}`,
    step: (c) => (c.w.bodies[c.i]!.cx < 54.8 ? a.step(c) : then.step(c)),
    done: (c) => c.w.bodies[c.i]!.cx >= 54.8 && then.done!(c),
  };
}

/** Where body i goes in a queue walking right to maxX: one cell behind each body ahead of it. */
function queueX(w: CoopWorld, i: number, maxX: number): number {
  const me = w.bodies[i]!;
  return maxX - 0.95 * w.bodies.filter((b, j) => j !== i && !w.inside[j] && b.cx > me.cx + 0.01).length;
}

/** Walk right in a queue (no jumping): to maxX, or one place behind each body ahead. */
function queue(maxX: number): Goal {
  return {
    label: `queue to ${maxX}`,
    step: (c) => walk(queueX(c.w, c.i, maxX), { ...never, tol: 0.15 }).step(c),
    done: (c) => onGround(c.w, c.i) && Math.abs(c.w.bodies[c.i]!.cx - queueX(c.w, c.i, maxX)) < 0.2 && Math.abs(c.w.bodies[c.i]!.vx) < 1,
  };
}

/**
 * A friend (Ruben's neighbour, light to haul) gets past Ruben and drops into the micro-ondes; the
 * floor over the slicers appears. Ruben hops over the well and walks on: he hauls the friend out
 * (the timer starts as his weight leaves the plate); the others hop over once he is out, one after
 * the other, and everyone is across before the floor goes.
 */
function microOndes(n: number): Phase[] {
  const order = front(n);
  const presser = order[1]!;
  const others = order.filter((r) => r !== presser);
  const phases: Phase[] = [];
  // The others close up to the well's lip once he is in (the rope lets him down onto the plate).
  const inWell = (w: CoopWorld) => body(w, presser).cx > 53 && feet(w, presser) > LEDGE + 0.5;
  const drop: Phase["do"] = { [presser]: walk(WELL, { drop: true, tol: 0.15 }) };
  others.forEach((r, k) => (drop[r] = when(inWell, walk(52.55 - 0.85 * k, { ...never, tol: 0.1 }))));
  phases.push({ name: `4. ${presser} gets past Ruben and drops into the micro-ondes`, do: drop, until: (w) => plateOn("m")(w) && cond.near(presser, WELL, 0.3)(w), timeout: 10 });
  const go: Phase["do"] = { [presser]: hauledOut(queue(RIM0)) };
  const ahead = [presser, ...others.slice(1)];
  others.forEach((r, k) => (go[r] = k === 0 ? overWell(queue(RIM0)) : when((w) => body(w, ahead[k - 1]!).cx > 56.2 && feet(w, ahead[k - 1]!) <= LEDGE + 0.01, overWell(queue(RIM0)))));
  const across = (w: CoopWorld) => w.bodies.every((b) => b.grounded && b.cx > FAR4 + 0.3 && b.y + b.height <= LEDGE + 0.01);
  phases.push({ name: `4. « tirez ! »: ${presser} hauled out, everyone across before the floor goes`, do: go, until: across, timeout: 10 });
  return phases;
}

// --- Beat 5: les lampes chauffantes ----------------------------------------------------------------

/** Where a hop lands: a lamp (its char, the offset of the slot from its centre) or a floor (x). */
type Spot = { lamp: string; off: number } | { x: number };

function spotX(w: CoopWorld, s: Spot, ahead = 0): number {
  if ("x" in s) return s.x;
  const c = moverOf(w, s.lamp).collider;
  return c.x + c.w / 2 + s.off + (c.dx / COOP_DT) * ahead;
}

function onSpot(w: CoopWorld, i: number, s: Spot): boolean {
  const b = w.bodies[i]!;
  if (!b.grounded) return false;
  const sup = b.support;
  if ("x" in s) return sup?.kind === "terrain";
  return sup?.kind === "collider" && sup.id === moverOf(w, s.lamp).collider.id;
}

/**
 * Hop onto a spot: wait (carried by whatever the body stands on) until the spot is within a low
 * hop, then jump and steer onto it. Done once standing on it near the slot.
 */
function hop(s: Spot, reach = 2.6): Goal {
  let air = -1;
  return {
    label: `hop to ${"x" in s ? s.x : s.lamp}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (onSpot(c.w, c.i, s)) {
        air = -1;
        const dx = spotX(c.w, s) - b.cx;
        return Math.abs(dx) > 0.12 ? (dx > 0 ? BIT_RIGHT : BIT_LEFT) : 0;
      }
      if (air < 0) {
        if (!b.grounded) return 0;
        const tx = spotX(c.w, s, 0.35);
        if (Math.abs(tx - b.cx) > reach) return 0;
        air = 0;
        return BIT_JUMP | BIT_JUMP_PRESS | (tx > b.cx ? BIT_RIGHT : BIT_LEFT);
      }
      air++;
      const tx = spotX(c.w, s, Math.max(0, 0.3 - air * COOP_DT));
      const dx = tx - b.cx;
      let bits = air < 14 ? BIT_JUMP : 0;
      if (Math.abs(dx) > 0.08) bits |= dx > 0 ? BIT_RIGHT : BIT_LEFT;
      if (b.grounded && air > 4) air = -1;
      return bits;
    },
    done: (c) => onSpot(c.w, c.i, s) && Math.abs(spotX(c.w, s) - c.w.bodies[c.i]!.cx) < 0.35,
  };
}

/**
 * The hops across the lamps, in rounds of hops made together: the chain keeps neighbours at most
 * one place apart (lip, lamp u, v, w, far floor) before, during and after each round, two on a lamp
 * at most (counting who leaves it in the same round), one arrival per place and round; the front
 * goes first.
 */
function lampRounds(order: Role[]): Array<Array<{ who: number; to: number }>> {
  const n = order.length;
  const link = (r: Role) => (r === "R" ? n - 1 : Number(r.slice(1)));
  const near = order.map((r) => order.map((q, k) => (Math.abs(link(q) - link(r)) === 1 ? k : -1)).filter((k) => k >= 0));
  const pos = Array<number>(n).fill(0);
  const cap = (p: number) => (p === 0 || p === 4 ? 99 : 2);
  const rounds: Array<Array<{ who: number; to: number }>> = [];
  while (pos.some((p) => p < 4)) {
    const start = pos.slice();
    const round: Array<{ who: number; to: number }> = [];
    for (let j = 0; j < n; j++) {
      const to = start[j]! + 1;
      if (to > 4 || round.some((m) => m.to === to)) continue;
      if (pos.filter((p, k) => p === to || start[k] === to).length >= cap(to)) continue;
      const ok = near[j]!.every((k) => [start[k]!, pos[k]!].every((q) => Math.abs(to - q) <= 1 && Math.abs(start[j]! - q) <= 1));
      if (!ok) continue;
      pos[j] = to;
      round.push({ who: j, to });
    }
    if (round.length === 0) throw new Error("lamp schedule stuck");
    rounds.push(round);
  }
  return rounds;
}

function lampes(n: number, order: Role[] = front(n)): Phase[] {
  const phases: Phase[] = [line(order, RIM0, "5. the team lines up at the lamps' lip, Ruben first", { jump: false })];
  const pos = Array<number>(n).fill(0);
  const slot = Array<number>(n).fill(0);
  for (const round of lampRounds(order)) {
    const movers = new Set(round.map((m) => m.who));
    const before = pos.slice();
    for (let p = 1; p <= 3; p++) {
      const here = before.map((q, k) => (q === p ? k : -1)).filter((k) => k >= 0);
      if (here.length === 1 && !movers.has(here[0]!)) slot[here[0]!] = 0.45;
    }
    const doIt: Phase["do"] = {};
    const spots: Array<[Role, Spot]> = [];
    for (const { who, to } of round) {
      pos[who] = to;
      slot[who] = before.some((q) => q === to) ? -0.45 : 0.45;
      const spot: Spot = to === 4 ? { x: RIM1 + 0.2 } : { lamp: LAMPS[to - 1]!, off: slot[who]! };
      spots.push([order[who]!, spot]);
      doIt[order[who]!] = hop(spot);
    }
    for (let k = 0; k < n; k++) if (!movers.has(k) && pos[k]! >= 1 && pos[k]! <= 3) doIt[order[k]!] = hop({ lamp: LAMPS[pos[k]! - 1]!, off: slot[k]! });
    const back = order.map((_, k) => k).filter((k) => pos[k] === 0);
    back.forEach((q, k) => (doIt[order[q]!] = walk(RIM0 - 0.9 * k, { tol: 0.15 })));
    const across = order.map((_, k) => k).filter((k) => before[k] === 4);
    across.forEach((q, k) => (doIt[order[q]!] = walk(RIM1 + 0.2 + 0.9 * (across.length - k), never)));
    const what = spots.map(([r, sp]) => `${r} to ${"x" in sp ? "the far floor" : `lamp ${sp.lamp}`}`).join(", ");
    phases.push({ name: `5. hop together: ${what}`, do: doIt, until: (w) => spots.every(([r, sp]) => onSpot(w, roleIndex(r, n), sp)), timeout: 8 });
  }
  return phases;
}

// --- Beat 6: le plateau (the lower level) ----------------------------------------------------------

/** Down the drop shaft (Ruben first, the others after him), then in a line going left, Ruben in front. */
function descente(n: number): Phase[] {
  const order = front(n);
  const d: Phase["do"] = {};
  order.forEach((r, k) => {
    const down = walk(SHAFT, { drop: true, tol: 0.3 });
    const out = offHeads(walk(BELL + 2 + 0.95 * k, { tol: 0.15 }));
    const g: Goal = { label: `down the shaft, then to ${BELL + 2 + 0.95 * k}`, step: (c) => (c.w.bodies[c.i]!.y + c.w.bodies[c.i]!.height < LOW - 0.5 ? down.step(c) : out.step(c)), done: (c) => out.done!(c) };
    d[r] = k === 0 ? g : when((w) => feet(w, order[k - 1]!) > LEDGE + 1, g);
  });
  return [{ name: "6. down the shaft, Ruben first, then in a line before the tray (going left)", do: d, until: cond.all(...order.map((r, k) => at(r, BELL + 2 + 0.95 * k))), timeout: 15 }];
}

/**
 * The stack on the tray in the order the team stands in (front first: Ruben, then whoever is
 * behind him...), read when the beat starts; the last one rings the bell and climbs on top.
 */
function plateau(n: number): Phase[] {
  const st: { order: Role[] } = { order: [] };
  const read = (w: CoopWorld) => {
    if (st.order.length === 0) st.order = w.bodies.map((_, i) => roleOf(i, n)).sort((a, b) => body(w, a).cx - body(w, b).cx);
    return st.order;
  };
  const tray = (w: CoopWorld) => moverOf(w, "p");
  /** A goal for the k-th of the stack (from the front), nothing for the others. */
  const kth = (k: number, make: (o: Role[]) => Goal): Phase["do"] => ({
    "*": (i) => lazy(() => (roleOf(i, n) === st.order[k] ? make(st.order) : idle())),
  });
  const phases: Phase[] = [
    { name: "6. Ruben steps down onto the tray", do: { R: walk(TRAY, { drop: true, jump: "never", tol: 0.1 }) }, until: (w) => (read(w), cond.near("R", TRAY, 0.2)(w) && feet(w, "R") > LOW + 0.9), timeout: 6 },
  ];
  for (let k = 1; k < n - 1; k++) phases.push({ name: `6. the ${k + 1}th of the line climbs onto the stack`, do: kth(k, (o) => mount(o[k - 1]!)), timeout: 8 });
  phases.push({ name: "6. the last one rings the bell (the shutter opens)", do: kth(n - 1, () => walk(BELL, { tol: 0.1, ...never })), until: (w) => plateOn("b")(w) && cond.near(st.order[n - 1]!, BELL, 0.15)(w), timeout: 6 });
  phases.push({ name: "6. the last one climbs on top: the tray leaves", do: kth(n - 1, (o) => mount(o[n - 2]!)), timeout: 8 });
  phases.push({ name: "6. through the shutter, over the fryer", do: {}, until: (w) => tray(w).p >= 1, timeout: 8 });
  // Off at the far side, top first, each one a place further from the tray than the next; Ruben (with the key) last.
  for (let k = n - 1; k >= 0; k--) {
    const x = 60.4 - 0.95 * k;
    phases.push({ name: `6. the ${k + 1}th of the stack gets off`, do: kth(k, () => walk(x, { tol: 0.2 })), until: (w) => cond.near(st.order[k]!, x, 0.3)(w), timeout: 6 });
  }
  phases.push({ name: "6. everyone through the door", do: { "*": () => enter() }, until: cond.won, timeout: 25 });
  return phases;
}

export const solution: CoopSolution = (n) => [...self(n), ...plonge(n), ...distributeur(n), ...microOndes(n), ...lampes(n), ...descente(n), ...plateau(n)];

export const shortcuts: Record<string, CoopSolution> = {};

export const recoveries: Record<string, CoopSolution> = {};

void hold;
void jumpTo;

