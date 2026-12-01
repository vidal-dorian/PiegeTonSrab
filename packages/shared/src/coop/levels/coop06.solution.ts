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
/** Whether a plate of this link is active (the trolley's plates have variants by team size). */
const plateOn = (link: string) => (w: CoopWorld) => w.props.plates.some((p) => p.thing.def.kind === "plate" && p.thing.def.link === link && p.active);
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
/** Beat 3: the springs x 42-44 (the slicer over x 40-42, row 5), the shelf x 40 (top 9); the ledge (top 7) from x 45, behind its gate. */
const SPRING = 42.5;
/** The key on the shelf beside the springs (x 40, row 8): only a held throw steered left reaches it. */
const KEYX = 40.5;
const LEDGE = 7;
const LEDGE_FRONT = 51.6;
/** Beat 4: the micro-ondes' well at x 53 (plate at its bottom, top 10); the timed floor x 55-61; far floor x 62-66. */
const WELL = 53.5;
const FAR4 = 62;
/** Beat 5: the lamp pit x 67-83 (five lamps x 69-81 over the slicers), its lips x 66 and 84 (non-slip); the drop shaft x 89-90. */
const RIM0 = 66.55;
const RIM1 = 84.6;
const LAMPS = ["u", "v", "w", "s", "L"];
/** The far floor's place in the lamp schedule (the lip is 0, the lamps 1 to 4). */
const FAR = LAMPS.length + 1;
const SHAFT = 89.5;
/** Beat 6 (lower level, top 19, going left): the bell x 74-75 (a shelf, top 17), the tray in its notch at x 71 (top 20), the far rim x 56-60; the door at x 33. */
const LOW = 19;
const BELL = 74.45;
/** The bell's shelf top, and where the line before the tray starts (Ruben in front, the others to the right). */
const SHELF = 17;
const LINE6 = 77.6;
const TRAY = 71.42;
const DOOR = 33.5;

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
        // Off the side the goal heads for (else the side the body already leans to).
        const dir = g.step(c) & (BIT_LEFT | BIT_RIGHT);
        if (dir === BIT_LEFT || dir === BIT_RIGHT) return dir;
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
  // Only Ruben jumps (over whoever is in his way): two bodies jumping over each other at once swap back for ever.
  order.forEach((r, k) => (d[r] = offHeads(walk(x - gap * k, { tol: 0.15, jump: o.jump === false || r !== "R" ? "never" : "auto" }))));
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

// --- Beat 0: le distributeur de la cantine ----------------------------------------------------------

/** Beat 0: three springs x 14-16 (top 12) at the foot of a ledge 6 high (top 6, x 4-13), then a shaft x 2-3 down into the self. */
const LEDGE0 = 6;
const onLedge0 = (w: CoopWorld, i: number) => onGround(w, i) && w.bodies[i]!.y + w.bodies[i]!.height <= LEDGE0 + 0.01 && w.bodies[i]!.cx < 13.6;

/** Walk left in a queue (no jumping): to minX, or one place behind (right of) each body ahead. */
function queueLeft(minX: number): Goal {
  const at = (w: CoopWorld, i: number) => minX + 0.95 * w.bodies.filter((b, j) => j !== i && b.cx < w.bodies[i]!.cx - 0.01).length;
  return {
    label: `queue left to ${minX}`,
    step: (c) => walk(at(c.w, c.i), { ...never, tol: 0.15 }).step(c),
    done: (c) => onGround(c.w, c.i) && Math.abs(c.w.bodies[c.i]!.cx - at(c.w, c.i)) < 0.2,
  };
}

/**
 * Everyone runs left over the springs at once: thrown together (nobody's neighbour left on the floor
 * to hold him back) the team flies 7 and lands on the ledge 6 up; one by himself is held back by the
 * rope (about 5). Then down the shaft into the self, one after the other.
 */
function cantine(n: number): Phase[] {
  const run = (): Goal => {
    const q = queueLeft(4.6);
    const go = walk(5, { tol: 0.2 });
    return {
      label: "over the springs, then on in a queue",
      step: (c) => (onLedge0(c.w, c.i) ? q.step(c) : c.w.bodies[c.i]!.grounded ? go.step(c) : BIT_LEFT),
      done: (c) => onLedge0(c.w, c.i) && q.done!(c),
    };
  };
  const drop: Phase["do"] = {
    "*": (i) => {
      const down = walk(2.5, { drop: true, tol: 0.3 });
      const g: Goal = { label: "down the shaft", step: (c) => (c.w.bodies[c.i]!.y + c.w.bodies[c.i]!.height < 14 ? down.step(c) : 0), done: (c) => c.w.bodies[c.i]!.y + c.w.bodies[c.i]!.height > 14 && c.w.bodies[c.i]!.grounded };
      // All together, in their line (whoever stayed up would hold the others hanging in the shaft).
      void i;
      return g;
    },
  };
  void n;
  return [
    { name: "0. « tous ensemble ! »: everyone runs left over the springs at once, onto the ledge", do: { "*": () => run() }, until: (w) => w.bodies.every((_, i) => onLedge0(w, i) && Math.abs(w.bodies[i]!.vx) < 0.5), timeout: 15 },
    { name: "0. down the shaft into the self, all together", do: drop, until: (w) => w.bodies.every((b) => b.grounded && b.y + b.height > 14), timeout: 15 },
  ];
}

/** A goal built on its first step from the world then. */
function lazyBy(make: (w: CoopWorld) => Goal): Goal {
  let g: Goal | null = null;
  return { label: "later", step: (c) => (g ??= make(c.w)).step(c), done: (c) => (g ??= make(c.w)).done?.(c) === true };
}

// --- Beat 1: la file du self -----------------------------------------------------------------

/**
 * The badge plate needs the team but one (W-1): Ruben alone at 2 players (he holds it while his
 * friend gets past him onto the counter, then comes last); from 3 players Ruben with every friend but
 * F0 on his head. The counter lasts 3 s after the plate is free.
 */
function self(n: number): Phase[] {
  const phases: Phase[] = [];
  if (n === 2) {
    phases.push({ name: "1. Ruben steps onto the badge plate, the counter appears", do: { R: walk(PLATE1 - 0.1, { tol: 0.1 }), F0: walk(PLATE1 - 1.2, { tol: 0.15 }) }, until: cond.all(cond.near("R", PLATE1 - 0.1, 0.15), plateOn("self")), timeout: 10 });
    phases.push({ name: "1. F0 gets past Ruben onto the counter", do: { F0: walk(11.5, { tol: 0.2 }) }, until: cond.near("F0", 11.5, 0.3), timeout: 8 });
    phases.push({ name: "1. Ruben leaves the plate last: both cross before the counter goes", do: { F0: walk(25.5, never), R: walk(24.6, never) }, until: cond.all(cond.near("F0", 25.5, 0.3), cond.near("R", 24.6, 0.3)), timeout: 8 });
    return phases;
  }
  // From 3 players the badge needs the team but one (W-1): Ruben on it, every friend but F0 climbs onto
  // his head (a tower on the badge). The counter appears; Ruben walks the tower across (it stays 3 s
  // after he leaves the plate), F0 right behind it.
  const order = front(n);
  phases.push({ name: "1. Ruben steps onto the badge plate", do: { R: offHeads(walk(PLATE1 - 0.1, { tol: 0.1 })), "*": (i) => offHeads(walk(PLATE1 - 1.2 - 0.9 * (n - 2 - i), { ...never, tol: 0.15 })) }, until: cond.all(at("R", PLATE1 - 0.1, 0.15), ...order.slice(1).map((r, k) => at(r, PLATE1 - 1.2 - 0.9 * k))), timeout: 10 });
  for (let k = 1; k < n - 1; k++) phases.push({ name: `1. ${order[k]} climbs onto ${order[k - 1]}`, do: { [order[k]!]: mount(order[k - 1]!, { side: -1 }) }, timeout: 8 });
  phases.push({ name: "1. the tower on the badge: the counter appears", do: {}, until: plateOn("self"), timeout: 3 });
  phases.push({ name: "1. Ruben walks the tower across, F0 right behind it", do: { R: walk(23.2, never), F0: walk(22.3, never) }, until: cond.all(at("R", 23.2), at("F0", 22.3)), timeout: 10 });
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
  // The crawl (x 26-28) is 1 high: nobody gets past anybody in it. Ruben must go in first (the lift only
  // takes him), so he gets in front before it (at 2 players he came off the counter last).
  // Whoever is ahead of Ruben gets back past him, jumping him (only they jump: two jumping over each other swap back for ever).
  const inFront: Phase["do"] = {};
  order.forEach((r, k) => {
    const x = 25.3 - 0.9 * k;
    const jumper = walk(x, { tol: 0.15 });
    const walker = walk(x, { ...never, tol: 0.15 });
    inFront[r] = offHeads({ label: `to ${x}`, step: (c) => (r !== "R" && c.w.bodies[c.i]!.cx > body(c.w, "R").cx ? jumper : walker).step(c), done: (c) => walker.done!(c) });
  });
  phases.push({ name: "2. Ruben in front, before the crawl", do: inFront, until: cond.all(...order.map((r, k) => at(r, 25.3 - 0.9 * k))), timeout: 15 });
  phases.push(line(order, LIFT - 1, "2. through the crawl into the plonge, Ruben in front", { jump: false }));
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

// --- Beat 3: la trancheuse (the springs, the shelf and the gate) ------------------------------------

/**
 * Ruben onto the dispenser while his neighbour holds the rope right behind it: thrown up (the rope
 * holds him back below the slicer over x 40-42), he steers left over the shelf (x 40, top 9)
 * and lands on it: the key, and the latch that opens the ledge's gate. Then he steps off its right
 * side down to the floor (column 41, not a spring).
 */
function keyThrow(): Goal {
  const run = walk(47, { tol: 0.2 });
  const off = walk(41.55, { ...never, tol: 0.1 });
  let thrown = false;
  return {
    label: "onto the dispenser, steered left onto the shelf: the key and the gate",
    step(c) {
      const b = c.w.bodies[c.i]!;
      const ft = b.y + b.height;
      if (b.vy < -18) thrown = true; // the spring's throw (23.5 cells/s; a jump starts at 15.4)
      if (!thrown) return run.step(c);
      if (b.grounded && ft < 9.1) return off.step(c); // on the shelf: step off to the right
      if (ft > 12.5 && b.grounded) return 0; // back down on the floor
      // In the air: keep clear of the shelf's side until above it, then over it.
      const target = ft > 8.9 && b.vy < 0 ? 42.1 : ft > 9.05 && b.vy >= 0 && b.cx > 41.2 ? 41.55 : KEYX;
      return Math.abs(target - b.cx) > 0.05 ? (target > b.cx ? BIT_RIGHT : BIT_LEFT) : 0;
    },
    done: (c) => thrown && c.w.bodies[c.i]!.grounded && c.w.bodies[c.i]!.y + c.w.bodies[c.i]!.height > 12.5,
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
  const run = walk(47, { tol: 0.2 });
  return {
    label: "over the dispenser, then on in a queue",
    step: (c) => (onLedge(c.w, c.i) ? q.step(c) : c.w.bodies[c.i]!.grounded ? run.step(c) : BIT_RIGHT),
    done: (c) => onLedge(c.w, c.i) && q.done!(c),
  };
}

/**
 * A throw nobody holds, steered left for the shelf: straight away (into the slicer), or only once
 * past the top (the slicer is over the shelf and the left spring: too late to reach the shelf).
 */
function freeShelf(late: boolean): Goal {
  const run = walk(47, { tol: 0.2 });
  let thrown = false;
  return {
    label: late ? "over the dispenser, steered left on the way down" : "over the dispenser, steered left at once",
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.vy < -18) thrown = true;
      if (!thrown) return run.step(c);
      if (b.grounded) return 0;
      if (late && (b.vy < 0 || b.y < 5.97)) return b.cx < 43.4 ? BIT_RIGHT : 0; // clear of the slicer until below it
      return BIT_LEFT;
    },
    done: (c) => thrown && c.w.bodies[c.i]!.grounded,
  };
}

function distributeur(n: number): Phase[] {
  const order = front(n);
  const nb = order[1]!;
  const phases: Phase[] = [];
  phases.push({ name: `3. Ruben by the dispenser, ${nb} holds the rope behind him`, do: { R: walk(40.6, { ...never, tol: 0.1 }), [nb]: walk(39.7, { ...never, tol: 0.1 }) }, until: cond.all(at("R", 40.6, 0.15), at(nb, 39.7, 0.15)), timeout: 6 });
  phases.push({ name: "3. Ruben onto the dispenser, held by the rope, steered left onto the shelf: the key, and the ledge's gate opens", do: { R: keyThrow() }, until: (w) => cond.keyTaken(w) && cond.gateOpen("G")(w) && feet(w, "R") > 12.5 && body(w, "R").grounded, timeout: 8 });
  phases.push(line(order, HAUL, "3. back in a line before the dispenser"));
  phases.push({ name: "3. « tous ensemble ! »: everyone runs over the dispenser at once, onto the ledge", do: { "*": () => flyer() }, until: (w) => w.bodies.every((_, i) => onLedge(w, i) && Math.abs(w.bodies[i]!.vx) < 0.5), timeout: 15 });
  phases.push(line(order, LEDGE_FRONT, "3. on the ledge, Ruben in front", { gap: 1.0 }));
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
 * floor over the slicers appears. Its timer only starts once his weight leaves the plate, so from 3
 * players the others first go out onto the floor ahead of him (his rope neighbours close to the
 * well, the next ones further on). Then « tirez ! »: they walk on and haul him out, and everyone is
 * across before the floor goes. At 2 players Ruben hops over the well and hauls him out.
 */
function microOndes(n: number, who?: Role, name = "drops into the micro-ondes", spread = n >= 3): Phase[] {
  const order = front(n);
  const presser = who ?? order[1]!;
  const others = order.filter((r) => r !== presser);
  const phases: Phase[] = [];
  // The others close up to the well's lip once he is in (the rope lets him down onto the plate).
  const inWell = (w: CoopWorld) => body(w, presser).cx > 53 && feet(w, presser) > LEDGE + 0.5;
  const drop: Phase["do"] = { [presser]: walk(WELL, { drop: true, tol: 0.15 }) };
  others.forEach((r, k) => (drop[r] = when(inWell, walk(52.55 - 0.85 * k, { ...never, tol: 0.1 }))));
  phases.push({ name: `4. ${presser} ${name}`, do: drop, until: (w) => plateOn("micro")(w) && cond.near(presser, WELL, 0.3)(w), timeout: 10 });
  const across = (w: CoopWorld) => w.bodies.every((b) => b.grounded && b.cx > FAR4 + 0.3 && b.y + b.height <= LEDGE + 0.01);
  const tirez = `4. « tirez ! »: ${presser} hauled out, everyone across before the floor goes`;
  if (spread && presser === "R") {
    // (A shortcut.) Ruben's neighbour close to the well, the others as far on as the rope lets them.
    const spots = [56.4, 55.5, 59.5, 62.8];
    const out: Phase["do"] = {};
    others.forEach((r, k) => (out[r] = overWell(walk(spots[k]!, { tol: 0.15 }))));
    phases.push({ name: "4. Ruben on the plate (no countdown yet): the others out onto the floor", do: out, until: (w) => others.every((r, k) => at(r, spots[k]!, 0.25)(w)) && plateOn("micro")(w), timeout: 12 });
    const go: Phase["do"] = { R: hauledOut(queue(RIM0)) };
    others.forEach((r) => (go[r] = queue(RIM0)));
    phases.push({ name: tirez, do: go, until: across, timeout: 10 });
    return phases;
  }
  if (spread) {
    // Ruben on the pillar beside the well, the next two on the floor (the presser's other neighbour
    // furthest), the last one stays on the lip. Then Ruben and the presser get back in front, jumping
    // over the others (the rope order the lamps need), and the last one hops over behind them.
    const spots: Record<string, number> = { R: 54.5 };
    if (order[2]) spots[order[2]] = 56.4;
    if (order[3]) spots[order[3]] = 55.5;
    if (order[4]) spots[order[4]] = 52.3;
    const out: Phase["do"] = {};
    others.forEach((r) => (out[r] = r === "R" ? seq(walk(55.4, { tol: 0.2 }), walk(spots.R!, { ...never, tol: 0.1 })) : spots[r]! > 54 ? overWell(walk(spots[r]!, { tol: 0.15 })) : walk(spots[r]!, { ...never, tol: 0.15 })));
    phases.push({ name: `4. ${presser} on the plate (no countdown yet): the others out onto the floor`, do: out, until: (w) => others.every((r) => at(r, spots[r]!, 0.2)(w)) && plateOn("micro")(w), timeout: 12 });
    const go: Phase["do"] = { R: walk(RIM0, { tol: 0.15 }), [presser]: hauledOut(walk(RIM0 - 0.9, { tol: 0.15 })) };
    order.slice(2).forEach((r, k) => (go[r] = spots[r]! > 54 ? walk(RIM0 - 0.9 * (k + 2), { ...never, tol: 0.15 }) : when((w) => body(w, presser).cx > 56.2 && feet(w, presser) <= LEDGE + 0.01, overWell(walk(RIM0 - 0.9 * (k + 2), { ...never, tol: 0.15 })))));
    phases.push({ name: tirez, do: go, until: across, timeout: 10 });
    return phases;
  }
  const go: Phase["do"] = { [presser]: hauledOut(queue(RIM0)) };
  const ahead = [presser, ...others.slice(1)];
  others.forEach((r, k) => (go[r] = k === 0 ? overWell(queue(RIM0)) : when((w) => body(w, ahead[k - 1]!).cx > 56.2 && feet(w, ahead[k - 1]!) <= LEDGE + 0.01, overWell(queue(RIM0)))));
  phases.push({ name: tirez, do: go, until: across, timeout: 10 });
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
  const cap = (p: number) => (p === 0 || p === FAR ? 99 : 2);
  const rounds: Array<Array<{ who: number; to: number }>> = [];
  while (pos.some((p) => p < FAR)) {
    const start = pos.slice();
    const round: Array<{ who: number; to: number }> = [];
    for (let j = 0; j < n; j++) {
      const to = start[j]! + 1;
      if (to > FAR || round.some((m) => m.to === to)) continue;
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
    for (let p = 1; p < FAR; p++) {
      const here = before.map((q, k) => (q === p ? k : -1)).filter((k) => k >= 0);
      if (here.length === 1 && !movers.has(here[0]!)) slot[here[0]!] = 0.45;
    }
    const doIt: Phase["do"] = {};
    const spots: Array<[Role, Spot]> = [];
    for (const { who, to } of round) {
      pos[who] = to;
      slot[who] = before.some((q) => q === to) ? -0.45 : 0.45;
      const spot: Spot = to === FAR ? { x: RIM1 + 0.2 } : { lamp: LAMPS[to - 1]!, off: slot[who]! };
      spots.push([order[who]!, spot]);
      doIt[order[who]!] = hop(spot);
    }
    for (let k = 0; k < n; k++) if (!movers.has(k) && pos[k]! >= 1 && pos[k]! < FAR) doIt[order[k]!] = hop({ lamp: LAMPS[pos[k]! - 1]!, off: slot[k]! });
    const back = order.map((_, k) => k).filter((k) => pos[k] === 0);
    back.forEach((q, k) => (doIt[order[q]!] = walk(RIM0 - 0.9 * k, { tol: 0.15 })));
    const across = order.map((_, k) => k).filter((k) => before[k] === FAR);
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
    const out = offHeads(walk(LINE6 + 0.95 * k, { tol: 0.15 }));
    const g: Goal = { label: `down the shaft, then to ${LINE6 + 0.95 * k}`, step: (c) => (c.w.bodies[c.i]!.y + c.w.bodies[c.i]!.height < LOW - 0.5 ? down.step(c) : out.step(c)), done: (c) => out.done!(c) };
    d[r] = k === 0 ? g : when((w) => feet(w, order[k - 1]!) > LEDGE + 1, g);
  });
  return [{ name: "6. down the shaft, Ruben first, then in a line before the tray (going left)", do: d, until: cond.all(...order.map((r, k) => at(r, LINE6 + 0.95 * k))), timeout: 15 }];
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
  /** Ruben, the base, keeps to the middle of the tray while it waits in its notch (the rope pulls him towards the floor's corner, where a friend jumping onto him would land on the corner instead). */
  const base: Goal = {
    label: "keep to the middle of the tray",
    step: (c) => {
      const dx = TRAY - c.w.bodies[c.i]!.cx;
      return tray(c.w).p === 0 && c.w.bodies[c.i]!.grounded && Math.abs(dx) > 0.05 ? (dx > 0 ? BIT_RIGHT : BIT_LEFT) : 0;
    },
    done: () => true,
  };
  const kth = (k: number, make: (o: Role[]) => Goal): Phase["do"] => ({
    "*": (i) => lazy(() => (roleOf(i, n) === st.order[k] ? make(st.order) : roleOf(i, n) === "R" && k > 0 ? base : idle())),
  });
  const phases: Phase[] = [
    { name: "6. Ruben steps down onto the tray", do: { R: walk(TRAY, { drop: true, jump: "never", tol: 0.06 }) }, until: (w) => (read(w), cond.near("R", TRAY, 0.2)(w) && feet(w, "R") > LOW + 0.9), timeout: 6 },
  ];
  for (let k = 1; k < n - 1; k++) phases.push({ name: `6. the ${k + 1}th of the line climbs onto the stack`, do: kth(k, (o) => mount(o[k - 1]!)), timeout: 8 });
  phases.push({ name: "6. the last one jumps up onto the shelf and rings the bell (the shutter opens)", do: kth(n - 1, () => seq(walk(TRAY + 1.9, { ...never, tol: 0.1 }), jumpTo(BELL, { rise: 0.22 }))), until: (w) => plateOn("rideau")(w) && feet(w, st.order[n - 1]!) <= SHELF + 0.01 && body(w, st.order[n - 1]!).grounded, timeout: 6 });
  phases.push({ name: "6. the last one climbs on top: the tray leaves", do: kth(n - 1, (o) => mount(o[n - 2]!)), timeout: 8 });
  phases.push({ name: "6. through the shutter, over the fryer", do: {}, until: (w) => tray(w).p >= 1, timeout: 8 });
  // Off at the far side, top first, each one a place further from the tray than the next; Ruben (with the key) last.
  for (let k = n - 1; k >= 0; k--) {
    const x = 61.0 - 0.95 * k;
    phases.push({ name: `6. the ${k + 1}th of the stack gets off`, do: kth(k, () => walk(x, { tol: 0.2 })), until: (w) => cond.near(st.order[k]!, x, 0.3)(w), timeout: 6 });
  }
  return phases;
}

// --- Beat 7: la caisse (the lower level, going left) ------------------------------------------------

/** The trolley (a crate) at x 56; its floor over fryer A x 46-54 (timer plates at 55 and on the shelf at (44, 17)); the till x 42-43; its floor over fryer B x 35-41. */
const crateOf = (w: CoopWorld) => w.props.crates[0]!;
const TILL = 42.05;

/** Press left in the row behind the trolley until it is on the till (then stand still). */
function pushRow(to = TILL): Goal {
  return {
    label: "push the trolley in the row",
    step: (c) => (crateOf(c.w).x > to ? BIT_LEFT : 0),
    done: (c) => crateOf(c.w).x <= to + 0.01,
  };
}

/** Over the trolley (on the till) and on along the till's floor to x (read each step), jumping it. */
function overTrolleyTo(x: (w: CoopWorld) => number): Goal {
  let hold = 0;
  const b = (w: CoopWorld) => walk(x(w), { ...never, tol: 0.2 });
  return {
    label: "over the trolley, then on",
    step(c) {
      const me = c.w.bodies[c.i]!;
      const cr = crateOf(c.w);
      if (me.cx < 41.9) return offHeads(b(c.w)).step(c);
      if (hold > 0) {
        hold--;
        return BIT_LEFT | BIT_JUMP;
      }
      if (me.grounded && me.x - (cr.x + cr.w) < 0.35) {
        hold = 40;
        return BIT_LEFT | BIT_JUMP | BIT_JUMP_PRESS;
      }
      return BIT_LEFT;
    },
    done: (c) => c.w.bodies[c.i]!.cx < 41.9 && onGround(c.w, c.i) && b(c.w).done!(c),
  };
}

/** Over the trolley (on the till) and on along the till's floor to x, jumping it. */
function overTrolley(x: number, jumps = false): Goal {
  const b = walk(x, { tol: 0.2, jump: jumps ? "auto" : "never" });
  let hold = 0;
  return {
    label: `over the trolley, then to ${x}`,
    step(c) {
      const me = c.w.bodies[c.i]!;
      const cr = crateOf(c.w);
      if (me.cx < 41.9) return offHeads(b).step(c);
      // Jump it (pressing into it would push it off the till: the row is strong enough).
      if (hold > 0) {
        hold--;
        return BIT_LEFT | BIT_JUMP;
      }
      if (me.grounded && me.x - (cr.x + cr.w) < 0.35) {
        hold = 40;
        return BIT_LEFT | BIT_JUMP | BIT_JUMP_PRESS;
      }
      return me.grounded ? BIT_LEFT : BIT_LEFT;
    },
    done: (c) => c.w.bodies[c.i]!.cx < 41.9 && onGround(c.w, c.i) && b.done!(c),
  };
}

/**
 * The whole team pushes the trolley in one row (a friend pushes 1, Ruben 2, it needs 2) over its
 * plate (which brings the floor over fryer A for 5.5 / 5.5 / 8 / 11 s after it is free, by team
 * size) across the floor onto the till:
 * its weight (2) holds the till's floor over fryer B for good. Everyone gets over the trolley onto
 * that floor, Ruben (with the key) to the door, and in.
 */
function caisse(n: number, to = TILL): Phase[] {
  // The two in front push (two friends, or a friend and Ruben: strength 2 at least); the others follow
  // a place apart, without pressing (a row pressing hard enough shoves a friend up onto the next one's head).
  const d: Phase["do"] = {
    "*": (i) => {
      let k = -1;
      return {
        label: "push or follow the trolley",
        step(c) {
          if (k < 0) k = c.w.bodies.filter((b) => b.cx < c.w.bodies[c.i]!.cx).length;
          if (k < 2) return pushRow(to).step(c);
          const cr = crateOf(c.w);
          return walk(cr.x + cr.w + 0.45 + 0.95 * k, { ...never, tol: 0.1 }).step(c);
        },
        done: (c) => crateOf(c.w).x <= to + 0.01,
      };
    },
  };
  void d["*"];
  const order = (w: CoopWorld) => w.bodies.map((_, i) => roleOf(i, n)).sort((a, b) => body(w, a).cx - body(w, b).cx);
  const st: { order: Role[] } = { order: [] };
  const behind = (w: CoopWorld, k: number) => crateOf(w).x + 1 + 0.42 + 0.95 * k;
  const lineUp: Phase["do"] = {
    "*": (i) => {
      let k = -1;
      const at = (c: { w: CoopWorld; i: number }) => (k < 0 ? (k = c.w.bodies.filter((b) => b.cx < c.w.bodies[c.i]!.cx).length) : k);
      return {
        label: "in a line behind the trolley",
        step: (c) => offHeads(walk(behind(c.w, at(c)), { ...never, tol: 0.1 })).step(c),
        done: (c) => onGround(c.w, c.i) && Math.abs(c.w.bodies[c.i]!.cx - behind(c.w, at(c))) < 0.2,
      };
    },
  };
  return [
    { name: "7. in a line behind the trolley (off anyone's head)", do: lineUp, timeout: 10 },
    { name: "7. everyone pushes the trolley in a row, over its floor onto the till", do: d, until: (w) => crateOf(w).x <= to + 0.01, timeout: 15 },
    {
      name: "7. over the trolley onto the till's floor, in a tight line (whoever is in front goes furthest)",
      // In rope order, one after the other (each one once the one before is over): F0 to 36.2, F1 next
      // to him... so that whoever is still behind the trolley is never more than a rope from the last one over.
      do: {
        "*": (i) => {
          // Just past the trolley, one place further on for each one over after him (rope order).
          const over = overTrolleyTo((w) => 40.4 - 0.95 * w.bodies.filter((b, j) => j > i && b.cx < 41.9).length);
          return i === 0 ? over : when((w) => w.bodies[i - 1]!.cx < 41.9 && onGround(w, i - 1), over);
        },
      },
      until: (w) => w.bodies.every((b, i) => onGround(w, i) && b.cx < 41.9),
      timeout: 15,
    },
    { name: "7. Ruben opens the door with the key", do: { R: offHeads(walk(DOOR, { tol: 0.3 })) }, until: cond.doorOpen, timeout: 10 },
    { name: "7. everyone through the door", do: { "*": () => enter() }, until: cond.won, timeout: 25 },
  ];
}

/** The beats in order (the sixth is the drop and the tray). */
const BEATS: Array<(n: number) => Phase[]> = [cantine, self, plonge, distributeur, (n) => microOndes(n), (n) => lampes(n), (n) => [...descente(n), ...plateau(n)], caisse];
/** Every beat before beat k (beats are numbered 0 to 7, as in the phase names). */
const upTo = (n: number, k: number): Phase[] => BEATS.slice(0, k).flatMap((b) => b(n));
/** Every beat from beat k on. */
const from = (n: number, k: number): Phase[] => BEATS.slice(k).flatMap((b) => b(n));

export const solution: CoopSolution = (n) => from(n, 0);

// --- Shortcuts that must fail --------------------------------------------------------------

// Each one plays the solution up to the beat it tries to skip, then the attempt (the phase named
// "ATTEMPT", which must fail: time out, or kill), then what would finish the level had it worked.

/** Pump a swing: push the way the body already moves. */
function pump(): Goal {
  return {
    label: "pump the swing",
    step(c) {
      const b = c.w.bodies[c.i]!;
      if (b.grounded) return BIT_RIGHT;
      return b.vx >= 0 ? BIT_RIGHT : BIT_LEFT;
    },
  };
}

/** Stay at x and jump (a full jump) every 0.6 s: stamping on the lift, or jumping for the shaft's top. */
function stamp(x: number): Goal {
  return {
    label: `stamp at ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      const t = c.t % 72;
      let bits = Math.abs(x - b.cx) > 0.1 ? (x > b.cx ? BIT_RIGHT : BIT_LEFT) : 0;
      if (t === 0 && b.grounded) bits |= BIT_JUMP | BIT_JUMP_PRESS;
      else if (t < 30) bits |= BIT_JUMP;
      return bits;
    },
  };
}

/** Everyone walks back (front first at x, the others behind it; `gap` between the first two). */
function backOff(n: number, x: number, name: string, gap = 0.9): Phase {
  const order = front(n);
  const spots = order.map((_, k) => (k === 0 ? x : x - gap - 0.9 * (k - 1)));
  const d: Phase["do"] = {};
  order.forEach((r, k) => (d[r] = walk(spots[k]!, { ...never, tol: 0.15 })));
  return { name, do: d, until: cond.all(...order.map((r, k) => cond.near(r, spots[k]!, 0.3))), timeout: 10 };
}

/** The tallest tower: each one in turn climbs onto the one before (Ruben at the base). */
function tower(order: Role[], side?: -1 | 1): Phase[] {
  return order.slice(1).map((r, k) => ({ name: `${r} climbs onto ${order[k]}`, do: { [r]: mount(order[k]!, side ? { side } : {}) }, until: cond.on(r, order[k]!), timeout: 8 }));
}

const liftOf = (w: CoopWorld) => moverOf(w, "h");

/**
 * Ruben's neighbour gets in front of him before the crawl (Ruben stays back, the others behind him),
 * then goes through the crawl and drops into the dumbwaiter's well, the others after him in the crawl.
 */
function friendFirst(n: number): Phase[] {
  const order = front(n);
  const nb = order[1]!;
  const rest = order.filter((r) => r !== nb);
  const back: Phase["do"] = { [nb]: offHeads(walk(25.4, { tol: 0.15 })) };
  rest.forEach((r, k) => (back[r] = offHeads(walk(24.0 - 0.9 * k, { ...never, tol: 0.15 }))));
  const into: Phase["do"] = { [nb]: walk(LIFT, { drop: true, jump: "never", tol: 0.1 }) };
  rest.forEach((r, k) => (into[r] = when((w) => body(w, nb).cx > 29.6, walk(29.3 - 0.85 * k, { ...never, tol: 0.1 }))));
  return [
    { name: `${nb} gets in front of Ruben before the crawl`, do: back, until: cond.all(at(nb, 25.4), ...rest.map((r, k) => at(r, 24.0 - 0.9 * k))), timeout: 12 },
    { name: `${nb} through the crawl, down the well onto the lift, the others after him`, do: into, until: (w) => feet(w, nb) > 21.5 && body(w, nb).grounded, timeout: 10 },
  ];
}
const trayOf = (w: CoopWorld) => moverOf(w, "p");

export const shortcuts: Record<string, CoopSolution> = {
  /** Beat 1 with one friend on the badge plate (weight 1): he walks on over the pit, no counter comes. */
  "a friend alone on the badge plate": (n) => {
    const nb = front(n)[1]!;
    return [
      ...upTo(n, 1),
      {
        name: `${nb} gets onto the badge plate alone, the others close behind him`,
        do: { "*": (i) => (roleOf(i, n) === nb ? offHeads(walk(PLATE1, { tol: 0.1 })) : offHeads(walk(6.3 - 0.9 * front(n).filter((r) => r !== nb).indexOf(roleOf(i, n)), { tol: 0.15, jump: roleOf(i, n) === "R" ? "auto" : "never" }))) },
        until: (w) => at(nb, PLATE1, 0.15)(w) && front(n).filter((r) => r !== nb).every((r, k) => at(r, 6.3 - 0.9 * k)(w)),
        timeout: 12,
      },
      { name: `ATTEMPT: ${nb} walks on over the pit to the far lip`, do: { [nb]: walk(21.5, { drop: true, jump: "never" }) }, until: (w) => cond.standsAbove(nb, 19)(w) && body(w, nb).cx > 20, timeout: 6 },
      ...from(n, 2),
    ];
  },

  /** Beat 1 without the counter: the others hold the rope at the lip, the front one swings across the pit. */
  "a rope swing over the counter's pit": (n) => {
    const order = front(n);
    const lineUp: Phase["do"] = {};
    order.forEach((r, k) => (lineUp[r] = walk(5.6 - 0.9 * k, { tol: 0.15 })));
    return [
      ...upTo(n, 1),
      { name: "the team lines up behind the badge plate", do: lineUp, until: cond.all(...order.map((r, k) => cond.near(r, 5.6 - 0.9 * k, 0.3))), timeout: 15 },
      { name: "Ruben jumps over the plate and walks off the lip", do: { R: walk(10.5, { drop: true }) }, until: (w) => feet(w, "R") > 19.5, timeout: 4 },
      { name: "ATTEMPT: Ruben pumps the swing up onto the far lip", do: { R: pump() }, until: (w) => cond.standsAbove("R", 19)(w) && body(w, "R").cx > 20, timeout: 15 },
      ...from(n, 2),
    ];
  },

  /**
   * Beat 1 without the counter: the whole team down the stairs, the highest tower on the pit floor
   * (Ruben at the base; at 5 players the top mounted from the lowest step), carried to the far wall,
   * and the top jumps for the far lip 7 above.
   */
  "a tower in the counter's pit": (n) => {
    const order = front(n);
    const waits = [15.5, 14.5, 13.6, 12.5, 11.6];
    const down: Phase["do"] = {};
    order.forEach((r, k) => (down[r] = walk(waits[k]!, { drop: true, tol: 0.15 })));
    const top = order[n - 1]!;
    return [
      ...upTo(n, 1),
      { name: "the team walks out into the pit (at 2 players the counter Ruben brings up goes after 3 s)", do: down, until: cond.all(...order.map((r, k) => (w: CoopWorld) => cond.near(r, waits[k]!, 0.3)(w) && feet(w, r) > 20)), timeout: 15 },
      ...tower(order, -1),
      { name: "Ruben carries the tower to the far wall", do: { R: walk(19.4, { ...never, tol: 0.1 }) }, until: cond.near("R", 19.4, 0.15), timeout: 8 },
      { name: `ATTEMPT: ${top} jumps from the top of the tower for the far lip`, do: { [top]: jumpTo(21.5) }, until: (w) => cond.standsAbove(top, 19)(w) && body(w, top).cx > 20, timeout: 6 },
      ...from(n, 2),
    ];
  },

  /** Beat 2 without Ruben: his neighbour gets in front of him before the crawl and goes down the dumbwaiter's well himself. */
  "a friend first down the dumbwaiter's well": (n) => {
    const nb = front(n)[1]!;
    return [...upTo(n, 2), ...friendFirst(n), { name: `ATTEMPT: ${nb} on the lift, stamping and jumping for the shaft's top`, do: { [nb]: stamp(LIFT), R: walk(29.4, { ...never, tol: 0.15 }) }, until: (w) => liftOf(w).p > 0.05 || cond.standsAbove(nb, UP)(w), timeout: 8 }, ...from(n, 3)];
  },

  /** Beat 2 without the haul: Ruben up and waiting on the grille, his neighbour stamping on the lift, the next one pushing in after him. */
  "two friends in the dumbwaiter's well": (n) => {
    const order = front(n);
    const nb = order[1]!;
    const d: Phase["do"] = { R: walk(LIFT, { ...never, tol: 0.1 }), [nb]: stamp(LIFT) };
    if (n > 2) d[order[2]!] = hold(1);
    const up = (w: CoopWorld) => cond.standsAbove(nb, UP)(w) || (n > 2 && cond.standsAbove(order[2]!, UP)(w));
    return [
      ...upTo(n, 2),
      ...plonge(n).slice(0, 3),
      { name: "the lift goes back down", do: { R: walk(LIFT, { ...never, tol: 0.1 }) }, until: (w) => liftOf(w).p === 0, timeout: 4 },
      { name: `ATTEMPT: ${nb} on the lift${n > 2 ? `, ${order[2]} pushing in behind him` : " stamping"}: it carries them up`, do: d, until: (w) => liftOf(w).p > 0.05 || up(w), timeout: 6 },
      ...plonge(n).slice(3),
      ...from(n, 3),
    ];
  },

  /** Beat 3 without the shelf: « tous ensemble » straight away. The key stays on the shelf and the ledge's gate shut. */
  "the group throw without the shelf": (n) => {
    const [, , back, together, ...rest] = distributeur(n);
    return [...upTo(n, 3), back!, { ...together!, name: `ATTEMPT: ${together!.name}` }, ...rest, ...from(n, 4)];
  },

  /** Beat 3 with nobody holding Ruben: the team runs over the dispenser together, Ruben steers left at once for the shelf. */
  "a free throw steered onto the shelf": (n) => {
    const [, , back, together, ...rest] = distributeur(n);
    return [...upTo(n, 3), back!, { name: "ATTEMPT: everyone over the dispenser, Ruben steered left at once for the shelf", do: { "*": () => flyer(), R: freeShelf(false) }, until: cond.plateActive("Q"), timeout: 8 }, together!, ...rest, ...from(n, 4)];
  },

  /** The same, Ruben steering left only once below the slicer, on the way down. */
  "a free throw steered onto the shelf on the way down": (n) => {
    const [, , back, together, ...rest] = distributeur(n);
    return [...upTo(n, 3), back!, { name: "ATTEMPT: everyone over the dispenser, Ruben steered left on the way down for the shelf", do: { "*": () => flyer(), R: freeShelf(true) }, until: cond.plateActive("Q"), timeout: 8 }, together!, ...rest, ...from(n, 4)];
  },

  /** Beat 4 with Ruben in the micro-ondes: he is too heavy to haul out before the floor goes. */
  "Ruben in the micro-ondes": (n) => {
    const phases = microOndes(n, "R", "drops into the micro-ondes", false);
    const last = phases.at(-1)!;
    return [...upTo(n, 4), ...phases.slice(0, -1), { ...last, name: `ATTEMPT: ${last.name}` }, ...from(n, 5)];
  },

  /** The same with the others out on the timed floor first (no countdown while he is on the plate): still too slow. */
  "Ruben in the micro-ondes, the others out on the floor first": (n) => {
    const phases = microOndes(n, "R", "drops into the micro-ondes", true);
    const last = phases.at(-1)!;
    return [...upTo(n, 4), ...phases.slice(0, -1), { ...last, name: `ATTEMPT: ${last.name}` }, ...from(n, 5)];
  },

  /** Beat 4 without the floor: a running jump from the lip over the well and the slicers. */
  "a jump over the micro-ondes": (n) => [
    ...upTo(n, 4),
    backOff(n, 50.5, "the team backs off for Ruben's run-up"),
    { name: "ATTEMPT: Ruben runs and jumps over the well and the slicers", do: { R: walk(64) }, until: (w) => cond.standsAbove("R", LEDGE)(w) && body(w, "R").cx > FAR4, timeout: 6 },
    ...from(n, 5),
  ],

  /** Beat 5 without the lamps: a running jump over the lamp pit. */
  "a jump over the lamp pit": (n) => [
    ...upTo(n, 5),
    line(front(n), 66.0, "the team lines up at the lip (the last one off the micro-ondes floor)", { jump: false }),
    { name: "ATTEMPT: Ruben runs and jumps over the lamp pit", do: { R: walk(86.5) }, until: (w) => cond.standsAbove("R", LEDGE)(w) && body(w, "R").cx > 84, timeout: 6 },
    ...from(n, 6),
  ],

  /** Beat 6 one short: everyone on the tray but the last one, who rings the bell and stays on it (the tray needs the whole team). */
  "the tray one short": (n) => {
    const p = plateau(n);
    // Up to the bell rung by the last one (he stays on it).
    const k = p.findIndex((q) => q.name.startsWith("6. the last one climbs on top"));
    return [...upTo(n, 6), ...descente(n), ...p.slice(0, k), { name: "ATTEMPT: the tray leaves with the last one still on the bell", do: {}, until: (w) => trayOf(w).p > 0.2, timeout: 6 }, ...p.slice(k)];
  },

  /**
   * Beat 7 with the trolley left short of the till (on the far floor): nothing heavy on the till, no
   * floor over fryer B; the one in front jumps the trolley and goes for the door: 7 wide, he falls in.
   */
  "the trolley short of the till: a jump over its fryer": (n) => [
    ...upTo(n, 7),
    ...caisse(n, 44.05).slice(0, 2),
    {
      name: "ATTEMPT: the one in front jumps the trolley and runs and jumps for the door",
      do: { "*": (i) => lazyBy((w) => (w.bodies.every((b) => b.cx >= w.bodies[i]!.cx) ? overTrolleyTo(() => DOOR) : idle())) },
      until: (w) => w.bodies.some((b, i) => onGround(w, i) && b.cx < 34.6),
      timeout: 8,
    },
    ...caisse(n).slice(1),
  ],

  /** Beat 6 without the tray: a running jump over the fryer from the bell's floor. */
  "a jump over the fryer": (n) => [
    ...upTo(n, 6),
    ...descente(n),
    { name: "ATTEMPT: Ruben runs and jumps over the fryer", do: { R: walk(57) }, until: (w) => cond.standsAbove("R", LOW)(w) && body(w, "R").cx < 61, timeout: 6 },
    ...plateau(n),
  ],
};

// --- Recoveries: a mistake, and the way back (they must finish) ----------------------------

/** Everyone walks back towards the wall until all stand on the start floor (the first ones up haul the others up the stairs). */
function backToStart(n: number, name: string): Phase {
  const d: Phase["do"] = {};
  front(n).forEach((r, k) => (d[r] = walk(1.5 + 0.9 * (n - 1 - k), { tol: 0.15 })));
  return { name, do: d, until: (w) => w.bodies.every((b) => b.grounded && b.y + b.height <= 19.01 && b.cx < 8.9), timeout: 25 };
}

export const recoveries: Record<string, CoopSolution> = {
  /**
   * Beat 7: the team stops pushing half-way and steps back off the trolley's floor: it goes from
   * under the trolley, which falls into fryer A and comes back home; they push it again.
   */
  "the trolley falls into the fryer, back home, pushed again": (n) => [
    ...upTo(n, 7),
    ...caisse(n, 50.0).slice(0, 2),
    {
      name: "everyone steps back off the trolley's floor; it goes, the trolley falls in and comes home",
      do: { "*": (i) => lazyBy((w) => walk(57.6 + 0.95 * w.bodies.filter((b) => b.cx < w.bodies[i]!.cx).length, { ...never, tol: 0.15 })) },
      until: (w) => crateOf(w).x > 55.5 && crateOf(w).y < 18.5 && w.bodies.every((_, i) => onGround(w, i)),
      timeout: 20,
    },
    ...caisse(n),
  ],

  /**
   * Beat 1: the counter goes under someone. At 2 players Ruben steps off the badge backwards while
   * his friend is out on the counter; from 3 players Ruben walks the tower out and stops in the middle.
   * It goes 3 s after the badge is free and they drop into the catch pit (no death); everyone back up
   * the stairs, and the beat again.
   */
  "a friend walks out before the counter, back up the stairs": (n) => {
    // Ruben's neighbour walks out over the pit while nobody (or not enough) is on the badge: he drops
    // into the catch pit (no death) and climbs back up the stairs, the others waiting on the start floor.
    const nb = front(n)[1]!;
    return [
      ...upTo(n, 1),
      {
        name: `${nb} walks out over the pit (no counter: he drops onto its first step), the others close up behind the badge`,
        do: { "*": (i) => (roleOf(i, n) === nb ? offHeads(walk(10.0, { drop: true, jump: "never", tol: 0.3 })) : offHeads(walk(6.0 - 0.9 * front(n).filter((r) => r !== nb).indexOf(roleOf(i, n)), { tol: 0.15, jump: roleOf(i, n) === "R" ? "auto" : "never" }))) },
        until: (w) => feet(w, nb) > 19.5 && body(w, nb).grounded,
        timeout: 10,
      },
      { name: `${nb} climbs back up`, do: { [nb]: walk(6.6, { tol: 0.2 }) }, until: (w) => feet(w, nb) <= 19.01 && body(w, nb).grounded && body(w, nb).cx < 8.9, timeout: 12 },
      ...from(n, 1),
    ];
  },

  /** Beat 2: a friend goes down the dumbwaiter's well first (it does not move); the others haul him back out, then Ruben goes. */
  "a friend first down the dumbwaiter's well, hauled back out": (n) => {
    const nb = front(n)[1]!;
    const rest = front(n).filter((r) => r !== nb);
    // The others walk back out of the crawl into the self's room: he is hauled out of the well and
    // dragged through the crawl after them; then the beat again (Ruben gets in front first).
    const back: Phase["do"] = { [nb]: when((w) => feet(w, nb) <= 19.01 && body(w, nb).grounded, walk(25.2, { ...never, tol: 0.2 })) };
    rest.forEach((r, k) => (back[r] = walk(23.5 - 0.9 * k, { ...never, tol: 0.2 })));
    return [
      ...upTo(n, 2),
      ...friendFirst(n),
      { name: "the lift does not move: the others walk back out of the crawl and haul him out", do: back, until: (w) => body(w, nb).cx < 26 && onGround(w, roleIndex(nb, n)), timeout: 15 },
      ...from(n, 2),
    ];
  },

};

void SPRING;
