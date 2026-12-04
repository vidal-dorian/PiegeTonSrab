/**
 * The bots' pieces for « Les Défis »' long courses: each challenge is a run of sections (a ditch, a
 * timed plate, a block and its spikes, a wall, a column of grilles, a lift, a swing...) laid out
 * left to right, with Ruben in front (he spawns on the right). A challenge's solution is these
 * pieces with the section's numbers. Spots are by body: body i stands (n - 1 - i) behind the front.
 */
import { cond, enter, hold, idle, jumpTo, mount, seq, standsOn, use, wait, walk, type Goal, type GoalSpec, type Phase } from "../bots";
import { COOP_DT } from "../coopTuning";
import type { CoopWorld } from "../world";
import { after, allOn, byX, climbTo, decide, leap, moverOf, ride, run } from "./defiKit";

const allPast = (past: number) => (w: CoopWorld) => w.bodies.every((b, i) => w.inside[i] || (b.grounded && b.cx > past));
/** Spot on a platform of the team, rank r from its left end. */
const aboard = (n: number, r: number) => 0.55 + r * 1.15 - (n === 5 ? 0.1 * r : 0);
const flagsReached = (w: CoopWorld) => w.props.flagsReached.toString(2).split("1").length - 1;

/** A friend's rank among the friends, 0: the rightmost (Ruben's neighbour in the line). */
function friendRank(w: CoopWorld, i: number): number {
  const n = w.bodies.length;
  return byX(w, 1)
    .filter((j) => j !== n - 1)
    .indexOf(i);
}

/**
 * Ruben in front at x, the friends behind him `gap` apart in the order they are in (picked when the
 * phase starts): `go` makes each one's goal to its spot. Ruben passes a friend ahead of him by
 * hopping over him; the friends never have to pass each other.
 */
function rubenFirst(x: number, gap: number, go: (x: number) => Goal, reorder = true): Record<string, GoalSpec> {
  if (!reorder) return { R: go(x), "*": (i) => decide((w) => go(x - (friendRank(w, i) + 1) * gap)) };
  return { "*": (i) => inOrder(i, x, gap, go) };
}

/**
 * Body i to its seat in the line (rope order: body i is n - 1 - i places behind Ruben at x), putting
 * the order right on the way: a body with someone of a higher seat behind him walks back past them
 * (hopping over), the others stand still for him; anyone standing on someone steps back off.
 */
function inOrder(i: number, x: number, gap: number, go: (x: number) => Goal): Goal {
  let main: Goal | null = null;
  let back: Goal | null = null;
  let backX = 0;
  const behind = (w: CoopWorld) => w.bodies.filter((b, j) => j > i && !w.inside[j] && b.cx < w.bodies[i]!.cx - 0.4);
  const ahead = (w: CoopWorld) => w.bodies.some((b, j) => j < i && !w.inside[j] && b.cx > w.bodies[i]!.cx + 0.4);
  const under = (w: CoopWorld) => w.bodies.findIndex((_, j) => j !== i && !w.inside[j] && standsOn(w, i, j));
  const towards = (c: { w: CoopWorld; i: number; t: number }, tx: number, jump: "auto" | "never") => {
    if (!back || Math.abs(backX - tx) > 0.5) {
      backX = tx;
      back = walk(tx, { tol: 0.3, jump });
    }
    return back.step(c);
  };
  return {
    label: `seat ${i}`,
    step(c) {
      const w = c.w;
      const u = under(w);
      if (u >= 0) return towards(c, w.bodies[u]!.cx - 1.4, "never");
      if (ahead(w)) {
        back = null;
        return 0;
      }
      const b = behind(w);
      if (b.length > 0) return towards(c, Math.min(...b.map((o) => o.cx)) - 1.3, "auto");
      back = null;
      main ??= go(x - (w.bodies.length - 1 - i) * gap);
      return main.step(c);
    },
    done: (c) => under(c.w) < 0 && !ahead(c.w) && behind(c.w).length === 0 && !!main && (!main.done || main.done(c)),
  };
}

/** A goal towards a spot that follows the friend's rank as it changes (friends never pass each other). */
function byRank(i: number, spot: (w: CoopWorld) => number, go: (x: number) => Goal): Goal {
  let cur: Goal | null = null;
  let curX = 0;
  return {
    label: "by rank",
    step(c) {
      const x = spot(c.w);
      if (!cur || Math.abs(x - curX) > 0.5) {
        curX = x;
        cur = go(x);
        c.t = 0;
      }
      return cur.step(c);
    },
    done: (c) => !!cur && (!cur.done || cur.done(c)),
  };
}

/** Everyone at their spot behind Ruben at x (within tol), standing. */
function linedUp(x: number, gap: number, tol: number): (w: CoopWorld) => boolean {
  return (w) => {
    const n = w.bodies.length;
    const spots = w.bodies.map((_, i) => x - (n - 1 - i) * gap);
    return w.bodies.every((b, i) => w.inside[i] || (b.grounded && Math.abs(b.cx - spots[i]!) <= tol));
  };
}

/** The friend right behind Ruben (the rightmost friend). */
const neighbour = (w: CoopWorld) => byX(w, 1).find((j) => j !== w.bodies.length - 1)!;

/** Ruben in front at x, everyone lined up behind him, until settled there. */
export function lineUp(name: string, x: number, o: { gap?: number; tol?: number; jump?: "auto" | "never"; timeout?: number } = {}): Phase {
  const gap = o.gap ?? 1.0;
  return {
    name,
    do: rubenFirst(x, gap, (sx) => walk(sx, { tol: o.tol ?? 0.2, jump: o.jump ?? "auto" })),
    until: after(0.3, linedUp(x, gap, (o.tol ?? 0.2) + 0.15)),
    timeout: o.timeout ?? 20,
  };
}

/** Everyone runs (jumping ditches, gaps, onto steps) to a line with Ruben at x, until all are past `past`. */
export function dash(name: string, n: number, x: number, past: number, o: { stagger?: number; timeout?: number } = {}): Phase {
  const stagger = o.stagger ?? 0.12;
  const rank = (w: CoopWorld, i: number) => byX(w, 1).indexOf(i); // 0: the rightmost, whoever it is
  return {
    name,
    do: { "*": (i) => decide((w) => seq(wait(rank(w, i) * stagger), byRank(i, (v) => x - rank(v, i) * 1.0, (sx) => run(sx, { tol: 0.3 })))) },
    until: after(0.2, allPast(past)),
    timeout: o.timeout ?? 30,
  };
}

/** Everyone walks without ever jumping (a tunnel under spikes, a belt) to a line with Ruben at x. */
export function file(name: string, n: number, x: number, past: number, o: { timeout?: number } = {}): Phase {
  return {
    name,
    do: rubenFirst(x, 0.95, (sx) => walk(sx, { tol: 0.3, jump: "never" }), false),
    until: after(0.2, allPast(past)),
    timeout: o.timeout ?? 30,
  };
}

/** The team lined up with Ruben at x (on a plate), until the plate is on. */
export function onPlate(name: string, x: number, plate: string, o: { gap?: number; jump?: "auto" | "never" } = {}): Phase {
  return { ...lineUp(name, x, { gap: o.gap, jump: o.jump ?? "auto" }), until: after(0.2, cond.plateActive(plate)) };
}

/** Ruben's neighbour under the block at hitX (Ruben just ahead of him), then the hit that makes `to` the active group. */
export function block(name: string, n: number, hitX: number, to: "A" | "B"): Phase[] {
  void n;
  return [
    { ...lineUp(`${name}: the hitter under the block, Ruben just ahead`, hitX + 0.95, { gap: 0.95, tol: 0.15 }), timeout: 15 },
    { name: `${name}: « 3, 2, 1, frappe ! »`, do: { "*": (i) => decide((w) => (i === neighbour(w) ? jumpTo(w.bodies[i]!.cx) : idle())) }, until: (w) => w.props.active === to, timeout: 4 },
  ];
}

/** A wall 3 high (its foot at x = foot + 0.55, its top row `top`): Ruben at the foot, his neighbour on his head and onto the top, a haul to `end`. */
export function wall(name: string, n: number, foot: number, land: number, top: number, end: number): Phase[] {
  void n;
  const someoneOnRuben = (w: CoopWorld) => w.bodies.some((_, i) => i !== w.bodies.length - 1 && standsOn(w, i, w.bodies.length - 1));
  const someoneUp = (w: CoopWorld) => w.bodies.some((b, i) => i !== w.bodies.length - 1 && b.grounded && b.y + b.height <= top + 1e-3);
  return [
    { ...lineUp(`${name}: line up, Ruben at the foot`, foot, { gap: 1.0, tol: 0.2 }), timeout: 20 },
    { name: `${name}: his neighbour gets on Ruben`, do: { "*": (i) => decide((w) => (i === neighbour(w) ? mount("R") : idle())) }, until: someoneOnRuben, timeout: 10 },
    { name: `${name}: « 3, 2, 1, saute ! » onto the top`, do: { "*": (i) => decide((w) => (standsOn(w, i, w.bodies.length - 1) ? leap(land, { rise: 0.15 }) : idle())) }, until: someoneUp, timeout: 6 },
    { name: `${name}: haul everyone up`, do: { "*": () => walk(end, { jump: "never", tol: 0.3 }) }, until: after(0.4, cond.allAbove(top)), timeout: 30 },
  ];
}

/**
 * A column of grilles up to `top`, one column each (`cols`, left to right), the rightmost first:
 * then everyone walks right onto the floor at the top, to a line with Ruben at exitX.
 */
export function column(name: string, n: number, cols: readonly number[], top: number, exitX: number): Phase {
  return {
    name,
    do: {
      "*": (i) =>
        decide((w) => {
          const k = i === w.bodies.length - 1 ? 0 : friendRank(w, i) + 1; // 0: Ruben, the rightmost
          const c = cols[cols.length - 1 - k]!;
          return seq(walk(c, { tol: 0.2 }), wait(k * 0.4), climbTo(c, top, { near: 99 }), walk(exitX - k * 0.95, { tol: 0.25, jump: "never" }));
        }),
    },
    until: after(0.3, (w) => w.bodies.every((b, i) => w.inside[i] || (b.grounded && b.y + b.height <= top + 0.05 && b.cx > cols[cols.length - 1]! + 1))),
    timeout: 40,
  };
}

/** The whole team onto the lift `char`, up to `y` (its top), then off to the right. */
export function lift(name: string, n: number, char: string, y: number, offX: number, offPast: number): Phase[] {
  const onIt = (i: number) => decide((w) => ride(char, aboard(n, byX(w, -1).indexOf(i))));
  return [
    { name: `${name}: everyone on`, do: { "*": onIt }, until: after(0.3, allOn(char)), timeout: 12 },
    { name: `${name}: « 3, 2, 1 », up`, do: { "*": onIt }, until: (w) => Math.abs(moverOf(w, char).y - y) < 0.1, timeout: 15 },
    dash(`${name}: off`, n, offX, offPast),
  ];
}

/** Everyone on the flag (Ruben at x), until `count` flags are reached. */
export function onFlag(name: string, x: number, count: number): Phase {
  return { ...lineUp(name, x, { gap: 0.9 }), until: (w) => flagsReached(w) >= count };
}

/** Seconds into a platform's clock of `period` seconds. */
const clock = (w: CoopWorld, period: number) => (w.levelTick * COOP_DT) % period;

/**
 * A swing (an `arc` mover, period 9, at its left end when the clock is at 0) over a pit from x0
 * (the left ledge's end) to x0 + 19 (the right ledge): board it at its left end, off at its right.
 */
export function swing(name: string, n: number, char: string, x0: number): Phase[] {
  const P = 9;
  const on = (i: number) => decide((w) => ride(char, aboard(n, byX(w, -1).indexOf(i))));
  return [
    lineUp(`${name}: everyone at the edge`, x0 - 0.6, { gap: 0.95, tol: 0.25 }),
    { name: `${name}: wait for it`, do: { "*": () => idle() }, until: (w) => clock(w, P) > P - 0.3, timeout: 12 },
    { name: `${name}: « tous à bord ! »`, do: { "*": on }, until: allOn(char), timeout: 3 },
    { name: `${name}: across, standing still`, do: { "*": on }, until: (w) => Math.abs(clock(w, P) - (P / 2 - 0.2)) < 0.1, timeout: 8 },
    {
      name: `${name}: off onto the far ledge`,
      do: { R: run(x0 + 26.3, { tol: 0.25 }), "*": (i) => decide((w) => run(x0 + 26.3 - (friendRank(w, i) + 1) * 1.0 - 0.8, { tol: 0.25 })) },
      until: after(0.2, allPast(x0 + 19.3)),
      timeout: 8,
    },
  ];
}

/**
 * A ferry (a mover 6 wide, dx 14, period 10, at home when its clock is at 0) over a pit from x0
 * (its home's left end) to x0 + 19: board it at home, off at the far end.
 */
export function ferry(name: string, n: number, char: string, x0: number): Phase[] {
  const P = 10;
  const on = (i: number) => decide((w) => ride(char, aboard(n, byX(w, -1).indexOf(i))));
  return [
    lineUp(`${name}: everyone at the edge`, x0 - 0.6, { gap: 0.95, tol: 0.25 }),
    { name: `${name}: wait for it`, do: { "*": () => idle() }, until: (w) => clock(w, P) > P - 0.25 || clock(w, P) < 0.05, timeout: 14 },
    { name: `${name}: « montez ! »`, do: { "*": on }, until: allOn(char), timeout: 8 },
    { name: `${name}: across, standing still`, do: { "*": on }, until: (w) => Math.abs(moverOf(w, char).x - (x0 + 14)) < 0.15, timeout: 12 },
    dash(`${name}: off onto the far ledge`, n, x0 + 29.4, x0 + 19.6, { stagger: 0.1 }),
  ];
}

/** Ruben at the terminal at x (« Ferme la grille »: his prompt does the opposite), the gate opens. */
export function rubenTerminal(name: string, n: number, x: number, gate: string): Phase[] {
  void n;
  return [
    { ...lineUp(`${name}: Ruben at the terminal`, x + 0.5, { tol: 0.15 }), timeout: 20 },
    { name: `${name}: Ruben asks`, do: { R: seq(use(), walk(x + 0.5, { tol: 0.15, jump: "never" })), "*": () => idle() }, until: cond.gateOpen(gate), timeout: 6 },
  ];
}

/** Ruben's neighbour at the terminal at x (« Ouvre la grille »), Ruben just ahead, the gate opens. */
export function friendTerminal(name: string, n: number, x: number, gate: string): Phase[] {
  void n;
  return [
    { ...lineUp(`${name}: Ruben's neighbour at the terminal`, x + 1.5, { tol: 0.15 }), timeout: 20 },
    { name: `${name}: his neighbour asks`, do: { "*": (i) => decide((w) => (i === neighbour(w) ? seq(use(), idle()) : idle())) }, until: cond.gateOpen(gate), timeout: 6 },
  ];
}

/** Two terminals used together: Ruben at x + 1 (« Ferme »), his neighbour at x (« Ouvre »). */
export function duo(name: string, n: number, x: number, gates: readonly string[]): Phase[] {
  void n;
  return [
    { ...lineUp(`${name}: Ruben and his neighbour at the terminals`, x + 1.5, { tol: 0.15 }), timeout: 20 },
    { name: `${name}: « 3, 2, 1, on tape ! »`, do: { R: use(), "*": (i) => decide((w) => (i === neighbour(w) ? use() : idle())) }, until: cond.all(...gates.map((g) => cond.gateOpen(g))), timeout: 2 },
  ];
}

/** Ruben jumps the fragile floor whose left edge is at x (3 wide), the friends walk over it behind him. */
export function fragile(name: string, n: number, x: number): Phase[] {
  void n;
  const to = x + 5.5;
  return [
    { ...lineUp(`${name}: Ruben at its edge`, x - 0.6, { jump: "auto" }), timeout: 15 },
    {
      name: `${name}: « 3, 2, 1, saute ! » Ruben over it`,
      do: { ...rubenFirst(to, 1.0, (sx) => walk(sx, { tol: 0.3, jump: "never" }), false), R: seq(jumpTo(to, { rise: 0.05 }), walk(to, { tol: 0.3, jump: "never" })) },
      until: after(0.2, linedUp(to, 1.0, 0.5)),
      timeout: 10,
    },
  ];
}

/** A powered terminal at x (« Ouvre la grille »), its power plate at x + 1..x + 2: Ruben on the plate, his neighbour types. */
export function powered(name: string, n: number, x: number, plate: string, gate: string): Phase[] {
  void n;
  return [
    { ...lineUp(`${name}: Ruben on the plate, his neighbour at the terminal`, x + 1.9, { gap: 1.25, tol: 0.15 }), until: after(0.3, cond.plateActive(plate)), timeout: 20 },
    { name: `${name}: « Ouvre la grille »`, do: { "*": (i) => decide((w) => (i === neighbour(w) ? seq(use(), idle()) : idle())) }, until: cond.gateOpen(gate), timeout: 4 },
  ];
}

/**
 * A crate (only Ruben pushes it alone) between x0 and the foot of a wall at wallX, 3 high (top
 * `top`): Ruben pushes it against the wall, everyone steps up on it and onto the wall, to endX.
 */
export function crate(name: string, n: number, x0: number, wallX: number, top: number, endX: number): Phase[] {
  void n;
  const it = (w: CoopWorld) => w.props.crates.find((c) => c.x >= x0 - 0.5 && c.x <= wallX)!;
  return [
    { ...lineUp(`${name}: Ruben at the crate, the others behind him`, x0 + 0.9, { tol: 0.25 }), timeout: 20 },
    {
      name: `${name}: Ruben pushes it against the wall`,
      do: { R: hold(1), "*": (i) => decide((w) => walk(wallX - 2.6 - friendRank(w, i) * 1.0, { jump: "never", tol: 0.3 })) },
      until: (w) => it(w).x >= wallX - 1.05,
      timeout: 25,
    },
    {
      name: `${name}: everyone up on it and onto the wall`,
      do: { "*": (i) => decide((w) => walk(endX - (w.bodies.length - 1 - i) * 1.0, { tol: 0.3 })) },
      until: after(0.3, (w) => w.bodies.filter((b) => b.grounded && b.y + b.height <= top + 0.05).length >= w.bodies.length - 1),
      timeout: 25,
    },
    { name: `${name}: haul the last one up`, do: { "*": () => walk(endX + 3, { jump: "never", tol: 0.3 }) }, until: after(0.3, cond.allAbove(top)), timeout: 15 },
  ];
}

/** The balance: everyone (Ruben too) on the pan at x (6 wide), down to `bottom` (its feet row). */
export function balance(name: string, x: number, bottom: number): Phase {
  return { ...lineUp(name, x + 4.6, { gap: 0.95 }), until: after(0.3, (w) => w.bodies.every((b) => b.grounded && b.y + b.height >= bottom - 0.1)), timeout: 20 };
}

/** ATTEMPT: everyone stops on something (a crumbling floor, a bridge) around x for `seconds`. */
export function stopOn(name: string, x: number, seconds: number): Phase {
  return { ...lineUp(name, x, { gap: 0.95, jump: "never" }), until: after(seconds, () => true), timeout: seconds + 10 };
}

/** ATTEMPT: everyone jumps towards x (in a tunnel under spikes). */
export function jumpAll(name: string, x: number): Phase {
  return { name, do: rubenFirst(x, 1.0, (sx) => seq(walk(sx, { tol: 0.4, jump: "never" }), jumpTo(sx + 1)), false), until: after(2, () => true), timeout: 15 };
}

/** ATTEMPT: Ruben walks over the fragile floor at x (3 wide), the others behind him. */
export function rubenWalksOver(name: string, x: number): Phase {
  return { name, do: rubenFirst(x + 5.5, 1.0, (sx) => walk(sx, { tol: 0.3, jump: "never" })), until: after(0.2, allPast(x + 4)), timeout: 10 };
}

/** ATTEMPT: everyone stops for a break of `seconds` (the wall or the acid comes). */
export function pause(name: string, seconds: number): Phase {
  return { name, do: { "*": () => idle() }, until: after(seconds, () => true), timeout: seconds + 5 };
}

/** ATTEMPT: the friends without Ruben (he stays where he is) on something at x, until `done`. */
export function withoutRuben(name: string, x: number, done: (w: CoopWorld) => boolean, timeout = 10): Phase {
  return { name, do: { R: idle(), "*": (i) => decide((w) => walk(x + friendRank(w, i) * 0.95, { tol: 0.25 })) }, until: done, timeout };
}

/** The balance's pan is down (every foot at `bottom`), for withoutRuben. */
export const panDown = (bottom: number) => (w: CoopWorld) => w.bodies.some((b) => b.grounded && b.y + b.height >= bottom - 0.1);
/** The lift `char` is up at `y`, for withoutRuben. */
export const liftUp = (char: string, y: number) => (w: CoopWorld) => Math.abs(moverOf(w, char).y - y) < 0.5;

/** Everyone through the door. */
export const door = (): Phase => ({ name: "everyone through the door", do: { "*": () => enter() }, until: cond.won, timeout: 15 });
