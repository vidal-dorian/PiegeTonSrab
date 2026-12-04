/**
 * Building blocks of the challenges' bot solutions (« Les Défis », defiNN.solution.ts): the beats
 * that come back from level to level (a team walking in line, a wall climbed with a tower and a
 * haul, a plate held, a switch hit), each a list of phases for 2 to 5 players.
 */
import { cond, friends, idle, jumpTo, mount, roleOf, walk, type Goal, type Phase, type Role } from "../bots";
import { COOP_DT } from "../coopTuning";
import { BIT_JUMP, BIT_JUMP_PRESS, BIT_LEFT, BIT_RIGHT } from "../inputBits";
import type { CoopWorld } from "../world";

/** Holds once `c` has held for `seconds` in a row. */
export function after(seconds: number, c: (w: CoopWorld) => boolean): (w: CoopWorld) => boolean {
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

/** Bodies sorted by x, front first in the given direction. */
export function byX(w: CoopWorld, dir: 1 | -1): number[] {
  return w.bodies.map((_, i) => i).sort((a, b) => dir * (w.bodies[b]!.cx - w.bodies[a]!.cx) || a - b);
}

/** A goal decided on its first step from the world. */
export function decide(make: (w: CoopWorld, i: number) => Goal): Goal {
  let g: Goal | null = null;
  return {
    label: "decide",
    step(c) {
      g ??= make(c.w, c.i);
      return g.step(c);
    },
    done(c) {
      return g?.done?.(c) ?? false;
    },
  };
}

/** Ruben's neighbour in the chain (the friend right behind him). */
export function climberOf(n: number): Role {
  return friends(n)[n - 2]!;
}

/** Everyone settled: standing, slow. */
export const settled = (w: CoopWorld) => w.bodies.every((b, i) => w.inside[i] || (b.grounded && Math.abs(b.vx) < 0.4));

/**
 * The team walks to x in its chain order, the front one (the first in the direction of travel) at
 * x and each other one `gap` further back, picked by position when the phase starts.
 */
export function line(name: string, x: number, dir: 1 | -1, o: { gap?: number; timeout?: number; tol?: number; jump?: "auto" | "never"; drop?: boolean } = {}): Phase {
  const gap = o.gap ?? 1.0;
  return {
    name,
    do: {
      "*": () =>
        decide((w, i) => {
          const rank = byX(w, dir).indexOf(i);
          return walk(x - dir * rank * gap, { tol: o.tol ?? 0.3, jump: o.jump, drop: o.drop });
        }),
    },
    until: after(0.3, (w) => settled(w) && w.bodies.every((b, i) => w.inside[i] || Math.abs(b.cx - (x - dir * byX(w, dir).indexOf(i) * gap)) <= (o.tol ?? 0.3) + 0.15)),
    timeout: o.timeout ?? 25,
  };
}

/** Everyone walks towards x (bunching up, hauling whoever is below) until `until`. */
export function go(name: string, x: number, until: (w: CoopWorld) => boolean, o: { timeout?: number; jump?: "auto" | "never"; drop?: boolean; tol?: number } = {}): Phase {
  return { name, do: { "*": () => walk(x, { jump: o.jump, drop: o.drop, tol: o.tol ?? 0.4 }) }, until, timeout: o.timeout ?? 25 };
}

/**
 * A 3-high wall climbed the coop01 way: Ruben against its foot (his centre at `foot`), his
 * neighbour climbs on his head and jumps onto the top (`land`), then everyone walks to `end`
 * hauling the others up. `top`: the wall's top row (feet there).
 */
export function climbWall(label: string, n: number, foot: number, land: number, top: number, end: number, dir: 1 | -1 = 1): Phase[] {
  const climber = climberOf(n);
  return [
    {
      name: `${label}: line up, Ruben at the foot`,
      do: { R: walk(foot, { tol: 0.15 }), "*": (i) => walk(foot - dir * (n - 1 - i) * 1.0, { jump: "never", tol: 0.25 }) },
      until: after(0.2, cond.all(cond.near("R", foot, 0.25), cond.near(climber, foot - dir, 0.35))),
    },
    { name: `${label}: the climber gets on Ruben`, do: { [climber]: mount("R") }, until: cond.on(climber, "R") },
    { name: `${label}: « 3, 2, 1, saute ! » onto the top`, do: { [climber]: jumpTo(land, { rise: 0.15 }) }, until: cond.standsAbove(climber, top) },
    { name: `${label}: haul everyone up`, do: { "*": () => walk(end, { jump: "never", tol: 0.3 }) }, until: after(0.4, cond.allAbove(top)), timeout: 30 },
  ];
}

/** Jump again and again towards dir (a lone body trying what needs a team). */
export function hopTowards(dir: 1 | -1): Goal {
  const period = Math.round(0.9 / COOP_DT);
  return {
    label: `hop ${dir > 0 ? "right" : "left"}`,
    step(c) {
      const k = c.t % period;
      return (k === 0 ? BIT_JUMP | BIT_JUMP_PRESS : k < 50 ? BIT_JUMP : 0) | (dir > 0 ? BIT_RIGHT : BIT_LEFT);
    },
  };
}

/**
 * Climb up through one-way platforms or up a staircase of ledges: while below `feetY`, jump (full)
 * steering towards `x` whenever standing; done once standing at or above feetY near x.
 */
export function climbTo(x: number, feetY: number): Goal {
  const toX = walk(x, { tol: 0.3 });
  let hold = 0;
  return {
    label: `climb to ${x}, ${feetY}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      const dx = x - b.cx;
      const steer = Math.abs(dx) > 0.15 ? (dx > 0 ? BIT_RIGHT : BIT_LEFT) : 0;
      if (b.y + b.height <= feetY + 1e-3) return toX.step(c);
      if (hold > 0) {
        hold--;
        return BIT_JUMP | steer;
      }
      if (b.grounded) {
        hold = 50;
        return BIT_JUMP | BIT_JUMP_PRESS | steer;
      }
      return steer;
    },
    done(c) {
      const b = c.w.bodies[c.i]!;
      return b.grounded && b.y + b.height <= feetY + 1e-3 && Math.abs(b.cx - x) < 0.5;
    },
  };
}

export { idle, roleOf };

/**
 * jumpTo that tries again: whenever the body stands (on the ground or a head) a while after its
 * last jump, it jumps again, steering towards x after `rise` seconds. The phase's `until` ends it.
 */
export function leap(x: number, o: { rise?: number; holdFor?: number } = {}): Goal {
  const rise = Math.round((o.rise ?? 0) / COOP_DT);
  const holdSteps = Math.round((o.holdFor ?? 0.42) / COOP_DT);
  let since = 1000;
  let standing = 0;
  return {
    label: `leap to ${x}`,
    step(c) {
      const b = c.w.bodies[c.i]!;
      standing = b.grounded ? standing + 1 : 0;
      let bits = 0;
      if (standing >= 6 && since > holdSteps + 10) {
        since = 0;
        bits |= BIT_JUMP | BIT_JUMP_PRESS;
      } else if (since < holdSteps) bits |= BIT_JUMP;
      if (since >= rise && !b.grounded) {
        const dx = x - b.cx;
        if (Math.abs(dx) > 0.1) bits |= dx > 0 ? BIT_RIGHT : BIT_LEFT;
      }
      since++;
      return bits;
    },
  };
}
