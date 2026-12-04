/**
 * Bot solution of Défi 17 « Les Grilles » (defi17.ts), and the shortcuts it closes.
 */
import { cond, enter, seq, wait, walk, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { after, line, run } from "./defiKit";

/** Everyone runs to a line ending at x (Ruben in front), staggered, until all are past `past`. */
function dash(name: string, n: number, x: number, past: number, stagger = 0.1): Phase {
  return {
    name,
    do: { "*": (i) => seq(wait((n - 1 - i) * stagger), run(x - (n - 1 - i) * 1.0, { tol: 0.3 })) },
    until: after(0.2, (w) => w.bodies.every((b) => b.grounded && b.cx > past)),
    timeout: 12,
  };
}

/** The team lined up with Ruben's centre at x, until the plate is on. */
function onPlate(name: string, x: number, plate: string, gap = 1.0, jump: "auto" | "never" = "never"): Phase {
  return { ...line(name, x, 1, { gap, jump, tol: 0.2 }), until: after(0.2, cond.plateActive(plate)) };
}

const flagged = (w: CoopWorld) => w.props.checkpoint >= 0;

export const solution: CoopSolution = (n) => [
  onPlate("plaque 1: Ruben on it", 9.0, "p"),
  dash("plaque 1: over the saws, through the gate", n, 24.0, 18.4),
  onPlate("plaque 2: Ruben and his neighbour on it", 26.5, "q"),
  dash("plaque 2: over the saws, up the belt, through the gate", n, 46.8, 40.4),
  { ...line("le drapeau: everyone on it", 47.4, 1, { gap: 0.9 }), until: flagged },
  onPlate("plaque 3: Ruben on it", 51.2, "r"),
  dash("plaque 3: two ditches, the far gate", n, 72.8, 67.4),
  onPlate("plaque 4: everyone up on it", 79.4, "u", 0.95, "auto"),
  dash("plaque 4: « 3, 2, 1, go ! »", n, 95.0, 89.4, 0),
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

export const shortcuts: Record<string, CoopSolution> = {
  /** Plate 2 by friends only (two at most fit beside Ruben): too light, the gate stays shut. */
  "plate 2 without Ruben": (n) => [
    onPlate("plaque 1: Ruben on it", 9.0, "p"),
    dash("plaque 1: through the gate", n, 24.0, 18.4),
    { name: "ATTEMPT: Ruben past plate 2, only friends on it", do: { "*": (i) => walk(i === n - 1 ? 27.5 : 26.0 - (n - 2 - i) * 1.0, { tol: 0.12, jump: "never" }) }, until: after(4.0, cond.plateActive("q")), timeout: 9 },
  ],
  /** Plate 4 without the whole team: the gate stays shut. */
  "plate 4 without the last one": (n) => [
    onPlate("plaque 1", 9.0, "p"),
    dash("plaque 1: through", n, 24.0, 18.4),
    onPlate("plaque 2", 26.5, "q"),
    dash("plaque 2: through", n, 46.8, 40.4),
    { ...line("le drapeau", 47.4, 1, { gap: 0.9 }), until: flagged },
    onPlate("plaque 3", 51.2, "r"),
    dash("plaque 3: through", n, 72.8, 67.4),
    { name: "ATTEMPT: everyone on plate 4 but F0, left behind", do: { "*": (i) => walk(i === 0 ? 74.45 : 79.4 - (n - 1 - i) * 0.95, { tol: i === 0 ? 0.1 : 0.2 }) }, until: after(1.5, cond.plateActive("u")), timeout: 8 },
  ],
};
