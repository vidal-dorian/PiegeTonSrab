/**
 * Bot solution of Défi 2 « La Cage d'escalier » (defi02.ts).
 */
import { cond, enter, seq, wait, walk, type CoopSolution, type Phase } from "../bots";
import { after, byX, climbTo, climbWall, decide, line, run } from "./defiKit";

/** Everyone jumps up through the first grille, right of the spikes. */
function grille(n: number): Phase {
  return {
    name: "la grille: everyone jumps up through it, right of the spikes",
    do: { "*": (i) => seq(walk(14.5 - (n - 1 - i) * 1.0, { tol: 0.2, jump: "never" }), climbTo(14.5 - (n - 1 - i) * 1.0, 41)) },
    until: after(0.3, cond.allAbove(41)),
  };
}

/**
 * From a wall's top, everyone runs left onto the crumbling floor, staggered, and jumps at once up
 * through the grille over it (feet `up`): the front one (leftmost) to `x0`, the next ones further right.
 */
function rotten(name: string, x0: number, up: number): Phase {
  return {
    name,
    do: {
      "*": () =>
        decide((w, i) => {
          const rank = byX(w, -1).indexOf(i);
          const x = x0 + rank * 1.0;
          return seq(wait(rank * 0.15), run(x, { tol: 0.35 }), climbTo(x, up));
        }),
    },
    until: after(0.3, cond.allAbove(up)),
    timeout: 20,
  };
}

export const solution: CoopSolution = (n) => [
  grille(n),
  ...climbWall("le premier mur", n, 14.45, 17, 38, 21),
  line("le plancher pourri: bunch up", 18.2, -1, { gap: 0.9 }),
  rotten("le plancher pourri: onto it and up through the grille", 8.0, 34),
  ...climbWall("le second mur", n, 12.45, 15, 31, 19),
  line("le second plancher: bunch up", 16.2, -1, { gap: 0.9 }),
  rotten("le second plancher: onto it and up through the last grille", 7.0, 27),
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];
