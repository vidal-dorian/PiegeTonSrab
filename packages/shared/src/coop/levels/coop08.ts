/**
 * Level 8, "Le Prompt": « Quand Ruben prompte, Claude fait l'inverse… et parfois c'est ce qu'il
 * faut. » Notes: docs/coop-levels/coop08.md.
 *
 * Terminals ("Claude"): ↓ in front of one does what its prompt says; when Ruben types it, Claude
 * does the opposite. Rows are y (top 0); "floor top 12" means feet at y 12.
 *
 * 1. La démo (x 1-17, the 4-high corridor, floor top 12): the grille g is shut; the terminal 1
 *    « Ouvre la grille » opens it, for a friend. The grille h is open; the terminal 2 says the same,
 *    and Ruben, first in line, gets it shut in front of him (« J'ai fermé la grille, comme
 *    demandé. Autre chose ? »): a friend's prompt opens it again. Each grille has a twin of its
 *    terminal on its far side (4 for g, 5 for h): a grille Ruben shuts behind the team is reopened by
 *    a friend from there. Nothing can hurt here.
 * 2. Le retournement (x 17-25): the platform P (x 18-20) is put away flush under the corridor's
 *    ceiling. The terminal 3 says « Monte la plateforme »: a friend's prompt changes nothing,
 *    Ruben's brings it down and out over the dip (x 23-25, top 9.5): « Ruben, vas-y, toi ! ». From
 *    the corridor's end (x 20) it is a hop; from its right third, in the 1-wide chimney (x 25), a
 *    jump onto the ledge (top 7). The corridor's ceiling (4 high) runs on over the dip's left part
 *    (x 21-24) and the dip is 2 deep and 5 wide: no tower, leaning however far, gets a head into the
 *    chimney high enough (the best top jumps to feet 7.4).
 * 3. Le double terminal (x 25-44, floor top 7): two terminals stacked over the right end of the
 *    heavy plate q (x 32-37, need W: the whole team on it), the same `together` group, both powered
 *    by q: the low one v « Verrouille la sortie », the high one u « Ouvre la cage ». Ruben on the
 *    plate types v (Claude opens the exit grille e), a friend on his head types u (the cage's grille
 *    c opens): « 3, 2, 1, Entrée ! », within a second. The key lies between the two grilles; the
 *    door is past them. Since a pair needs everyone on the plate, nobody is ever past a grille that
 *    a pair shuts (Ruben's own pair shuts the cage, a friend's the exit).
 *    Traps (2026-12-01): the cage's grille c stands right of the plate (x 38) and walls off a deadly
 *    pit (x 39-40) between it and the key: once open, the pit is jumped from the grille's cell, one at
 *    a time in rope order. Ceiling spikes over the stack and the pit (x 36-37, 39-40) are out of
 *    reach from the floor but spike a jump from Ruben's head: the friend on it steps down first.
 */
import type { CoopLevelDef } from "../levelFormat";

/** Claude's answer to Ruben at the demo's terminals. */
const SHUT = "J'ai fermé la grille, comme demandé. Autre chose ?";

export const coop08: CoopLevelDef = {
  id: "coop08",
  name: "Le Prompt",
  quote: "Claude, fais mon projet stp.",
  rows: [
    "################################################",
    "################################################",
    "#########################...........xxcyy.e..###",
    "#########################.............c...e..###",
    "#########################.............c...e..###",
    "#########################...........uuc...e.D###",
    "#########################...........vvc..Ke.D###",
    "#########################.######qqqqqq#..#######",
    "#........g.....h..PPP.....#############~~#######",
    "#........g.....h..........######################",
    "#........g.....h..........######################",
    "#S....11.g44.22h55.33.....######################",
    "#####################.....######################",
    "#####################.....######################",
    "################################################",
  ],
  legend: {
    // 1. La démo: the shut grille g and its terminal; the open grille h and its terminal.
    "1": { kind: "terminal", prompt: "Ouvre la grille", link: "demo", set: "on", reply: SHUT },
    g: { kind: "gate", link: "demo" },
    "2": { kind: "terminal", prompt: "Ouvre la grille", link: "essai", set: "off", reply: SHUT },
    h: { kind: "gate", link: "essai", inverted: true },
    // Their twins on the far side of each grille: whoever is on either side of a shut grille, a
    // friend is on one of them with a terminal (nobody is ever shut out on his own side).
    "4": { kind: "terminal", prompt: "Ouvre la grille", link: "demo", set: "on", reply: SHUT },
    "5": { kind: "terminal", prompt: "Ouvre la grille", link: "essai", set: "off", reply: SHUT },
    // 2. Le retournement: the platform, put away under the ceiling ("up"); on, it comes down and out.
    "3": { kind: "terminal", prompt: "Monte la plateforme", link: "plateforme", set: "off", reply: "J'ai descendu la plateforme. C'était bien ça, l'idée ?" },
    P: { kind: "mover", dx: 5, dy: 1.5, speed: 3, link: "plateforme" },
    // 3. Le double terminal: the heavy plate q powers both terminals; u over v, used together.
    // The whole team's weight: a pair can only be made with everyone on the plate, so nobody is
    // ever past a grille that a pair shuts.
    q: { kind: "plate", need: "W", link: "courant" },
    u: { kind: "terminal", prompt: "Ouvre la cage", link: "cage", set: "on", together: "entree", power: "courant", reply: "J'ai fermé la cage à double tour. Vous me remercierez plus tard." },
    v: { kind: "terminal", prompt: "Verrouille la sortie", link: "sortie", set: "off", together: "entree", power: "courant", reply: "J'ai ouvert la sortie. C'est ce que vous vouliez vraiment, non ?" },
    c: { kind: "gate", link: "cage" },
    e: { kind: "gate", link: "sortie" },
    // Traps (2026-12-01). The cage now stands right of the plate (x 38) and holds a deadly pit 2
    // wide (x 39-40, "~" one under the floor) between its grille and the key: shut, the grille walls
    // the pit off; open, the pit is jumped from the grille's cell. Ceiling spikes over the stack
    // (x 36-37) and over the pit (x 39-40): out of reach of any jump from the floor (the head peaks
    // at 3.1, the points end at 2.45), but a jump from Ruben's head (the head at 2.2) is spiked.
    x: { kind: "spikes", dir: "down" },
    y: { kind: "spikes", dir: "down" },
  },
  signs: [
    // 1. La démo.
    { x: 4, y: 8.55, text: "↓ : demande à Claude" },
    { x: 13.5, y: 8.55, text: "À toi, Ruben !" },
    // 2. Le retournement.
    { x: 18.5, y: 8.55, text: "Plateforme rangée" },
    { x: 18.5, y: 9.35, text: "Ruben, vas-y, toi !" },
    // 3. Le double terminal.
    { x: 29.5, y: 2.6, text: "Tout le monde sur la plaque," },
    { x: 29.5, y: 3.4, text: "un pote sur la tête de Ruben" },
    { x: 29.5, y: 4.4, text: "« 3, 2, 1, Entrée ! »" },
    // The traps: over the pit in the cage, between its grille and the key.
    { x: 40, y: 4.5, text: "Ça mord !" },
  ],
};
