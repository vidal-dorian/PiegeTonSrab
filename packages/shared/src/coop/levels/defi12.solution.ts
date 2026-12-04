/**
 * Bot solution of Défi 12 « Le Grand Huit » (defi12.ts).
 */
import { cond, enter, idle, seq, wait, type CoopSolution, type Phase } from "../bots";
import type { CoopWorld } from "../world";
import { COOP_DT } from "../coopTuning";
import { after, allOn, line, moverOf, ride, run } from "./defiKit";

/** The platform `char` within 0.15 of x (its left end). */
const at = (char: string, x: number) => (w: CoopWorld) => Math.abs(moverOf(w, char).x - x) < 0.15;
const atY = (char: string, y: number) => (w: CoopWorld) => Math.abs(moverOf(w, char).y - y) < 0.1;

/** A platform on the clock (`period` seconds a trip) back home within `early` seconds. */
const due = (period: number, early: number) => (w: CoopWorld) => {
  const t = (w.levelTick * COOP_DT) % period;
  return t > period - early || t < 0.05;
};

/** Board the platform `char` (everyone at its spot on it, Ruben in front), until all stand on it. */
function board(name: string, n: number, char: string): Phase {
  return { name, do: { "*": (i) => ride(char, 0.55 + i * 1.15 - (n === 5 ? 0.1 * i : 0)) }, until: allOn(char), timeout: 8 };
}

/** Everyone runs off to a line ending at x, staggered, until all stand past `past`. */
function off(name: string, n: number, x: number, past: number): Phase {
  return {
    name,
    do: { "*": (i) => seq(wait((n - 1 - i) * 0.1), run(x - (n - 1 - i) * 1.0, { tol: 0.3 })) },
    until: after(0.2, (w) => w.bodies.every((b) => b.grounded && b.cx > past)),
    timeout: 15,
  };
}

export const solution: CoopSolution = (n) => [
  line("la nacelle: everyone at the edge", 10.4, 1, { gap: 0.95 }),
  { name: "la nacelle: wait for it", do: { "*": () => idle() }, until: due(10, 0.25), timeout: 12 },
  board("la nacelle: « montez, montez ! »", n, "f"),
  { name: "la nacelle: across, standing still", do: { "*": (i) => ride("f", 0.55 + i * 1.15 - (n === 5 ? 0.1 * i : 0)) }, until: at("f", 25), timeout: 12 },
  off("la nacelle: off onto the far ledge", n, 40.4, 30.6),
  board("le monte-charge: everyone on", n, "l"),
  { name: "le monte-charge: up", do: { "*": (i) => ride("l", 0.55 + i * 1.15 - (n === 5 ? 0.1 * i : 0)) }, until: atY("l", 12), timeout: 12 },
  { ...line("le drapeau: everyone on it", 53.4, 1, { gap: 0.95 }), until: (w) => w.props.checkpoint >= 0 },
  off("les sols: across without stopping", n, 80.3, 75.9),
  { name: "everyone through the door", do: { "*": () => enter() }, until: cond.won },
];

