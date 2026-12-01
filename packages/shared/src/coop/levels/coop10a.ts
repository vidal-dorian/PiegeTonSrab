/**
 * Level 10a, "Soutenance 1/3 · La montée": the first part of the finale, the rope in the spotlight.
 * « Quatre étages, l'ascenseur en panne, et la clé USB au fond de la cage d'escalier. »
 * Notes: docs/coop-levels/coop10a.md.
 *
 * The stairwell up to the jury's room, climbed lip by lip around its well (x 23-29, open from row 2
 * to the map's bottom: a catch pit, the rope catches whoever falls in; the kill line is 24 under
 * its lowest rim). Rows are y (top 0); "top 23" means feet at y 23. Nothing new: springs, timer
 * bridges, clock saws and spikes, the heavy hatch and the freight lift, all from earlier levels.
 * Ruben spawns at the back of the line (rubenSpawnsLeft): F0 in front, Ruben last.
 *
 * 1. Le hall (x 39-46, floor top 27, 3 high): spring well 1 (x 45-46). A spring throws 7, but the
 *    rope holds a thrown friend to his neighbour: the one at the shaft's mouth holds him to floor 1
 *    (4 up, its opening beside the shaft). The last one has nobody below: his throw is free, and
 *    the shaft's ceiling stops it. No hazard.
 * 2. Le pont minuté (floor 1, top 23): the bridge b over the well is an inverted gate on the timer
 *    plate t, at the bottom of a fosse 3 deep (x 36-37). The presser cannot climb out alone: the
 *    others wait within a rope's reach, haul him out as they walk on, and everyone is over within
 *    4 s of his leaving the plate. Whoever is still on the bridge when it opens falls into the well.
 * 3. La cage (floor 1 left → floor 2, top 19): spring well 2 (x 2-3) as in the hall, but a clock
 *    saw s sweeps across its top, right where a thrown body steers into floor 2 (2-high opening),
 *    out of its recess (x 0-1) every 4 s: every throw goes when it has gone back.
 * 4. Le mur à pics (floor 2 → the block, top 16): a 3-high face (x 12) with clock spikes (out
 *    2.4 s of every 6). Floor 2 is 2 high; the notch (x 9-11) over its end gives room for a
 *    2-tower; the top jumps onto the block while the spikes are in, then each one up hauls the next
 *    as they go back in. A friend crosses the spikes in about 1.1 s, Ruben (hauled at 1.2 cells/s)
 *    in about 2.4 s of the 3.6 s window.
 * 5. Le trou de mémoire (the block's rim, x 22, a grip): the USB key has fallen into the well, at
 *    (23, 18), 2 under the rim, and a clock saw w sweeps across the well at its height (7 s). F0
 *    steps in once it has gone back; his anchor one step back holds him at the key's depth; the
 *    team hauls him up before it returns.
 * 6. Le dernier pont (the block → floor 4, top 16): bridge c (x 24-29) on the timer plate a (x
 *    14-15), which needs 2: Ruben, or two friends. A gap of one cell at the rim (x 23) leaves the
 *    key's column free of the bridge.
 * 7. Le monte-charge (floor 4, 3 high): the hatch h (x 34-35) only breaks under Ruben's own
 *    weight; under it, 2 down, the freight lift P (need W). Ruben breaks it and lands on the lift,
 *    the friends drop onto his head; the lift goes up 10 when the last one is on, through a clock
 *    saw v (2 x 2) that sweeps across its shaft at rows 9-10 every 6 s: the last one drops in when
 *    it has gone back. At the top, off the column into the jury's room (floor top 5, 3 above the
 *    lift), Ruben hauled last; F0, on top with the key, opens the door.
 */

import type { CoopLevelDef } from "../levelFormat";

export const coop10a: CoopLevelDef = {
  id: "coop10a",
  name: "Soutenance 1/3 · La montée",
  quote: "Quatre étages à pied… et ma clé USB, elle est où ?",
  rows: [
    "######################################################",
    "##################################............########",
    "#######################.......####............########",
    "#######################.......####..........D.########",
    "#######################.......####..........D.########",
    "#######################.......####..g#################",
    "#######################.......####..##################",
    "#######################.......####..##################",
    "#######################.......####..##################",
    "#######################.......#vv...##################",
    "#######################.......#vv...##################",
    "#########.....................####..##################",
    "#########.....................####..##################",
    "#########................................#############",
    "#########................................#############",
    "#########................................#############",
    "#########..p#####aa#..gccccccc#ee#hh##################",
    "s..........p########..#.......####..##################",
    "##.........p########.K#.......####PP##################",
    "##..###################.......########################",
    "##...................................................#",
    "##...................................................#",
    "##................................Y..................#",
    "##TT###################bbbbbbb######rrrrrrr########..#",
    "#######################.......######.......#.........#",
    "#######################.......######.......#.........#",
    "#######################.......######.......#S.....X..#",
    "#######################.......#####################TT#",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
    "#######################.......########################",
  ],
  legend: {
    // 1. The hall's terminal and its answer: the temporary floor r over pit P1, upstairs (floor 1),
    // for 6 s after a friend's prompt. Ruben's prompts do the opposite: his « ouvre » does nothing
    // while it is shut, and shuts it while it is there.
    X: {
      kind: "terminal",
      prompt: "Ouvre la passerelle",
      link: "rep",
      set: "on",
      timer: 6,
      reply: "Passerelle fermée. C'est plus sûr pour tout le monde.",
    },
    r: { kind: "gate", link: "rep", inverted: true },
    // 2. The bridge over the well and its terminal: « Ferme le pont » closes a bridge that is not
    // there (a friend's prompt does nothing); Ruben's, as always, does the opposite: the bridge for 5 s.
    Y: {
      kind: "terminal",
      prompt: "Ferme le pont",
      link: "pontb",
      set: "off",
      timer: 5,
      reply: "Fermer le pont ? J'ai compris « ouvrir ». Il tiendra cinq secondes.",
    },
    b: { kind: "gate", link: "pontb", inverted: true },
    // 3. The saw over spring well 2: out of its recess (x 0-1) and across the shaft's top, every 4 s.
    s: { kind: "saw", dx: 3, period: 4 },
    // 4. The spikes on the face under the block: out for the first 2.4 s of every 6.
    p: { kind: "spikes", dir: "left", period: 6, duty: 0.4 },
    // 5.-7. The pillar between the key's pit and the well, and the jury room's lip over the lift
    // shaft: non-slip floor's ends (an idle anchor never slides off them).
    g: { kind: "grip" },
    // 6. The last bridge: on the timer plate a by the notch (needs 2: Ruben, or two friends), or on
    // plate e on floor 4's side, the way back over it (for the key forgotten in its pit).
    a: { kind: "plate", need: 2, link: "pont2", timer: 5 },
    e: { kind: "plate", need: 1, link: "pont3", timer: 4 },
    c: { kind: "gate", link: "pont2|pont3", inverted: true },
    // 7. The freight lift's hatch (only Ruben's own weight breaks it), the lift (the whole team's
    // weight; waits at the top while anyone is on it), and the 2 x 2 saw across its shaft (6 s).
    h: { kind: "fragile", heavy: true },
    P: { kind: "mover", need: "W", dy: -10, speed: 3, waits: true },
    v: { kind: "saw", dx: 3, period: 6 },
  },

  signs: [
    { x: 42.5, y: 24.3, text: "Ascenseur en panne" },
    { x: 41.5, y: 20.3, text: "La corde te retient…" },
    { x: 36.5, y: 19.4, text: "Minuterie" },
    { x: 33, y: 20.4, text: "Et lui, qui le sort ?" },
    { x: 26.5, y: 20.3, text: "Pont minuté" },
    { x: 8, y: 20.3, text: "Attention, scie !" },
    { x: 7.5, y: 17.3, text: "Ruben pèse lourd…" },
    { x: 15.5, y: 11.6, text: "Ça pique !" },
    { x: 26, y: 9.5, text: "Trou de mémoire", print: true },
    { x: 19.5, y: 13, text: "Rattrape-moi !" },
    { x: 14.5, y: 14.3, text: "Minuterie : poids lourd" },
    { x: 34.5, y: 12.6, text: "Monte-charge : poids lourds uniquement" },
    { x: 41, y: 1.6, text: "Salle du jury", print: true },
  ],
};
