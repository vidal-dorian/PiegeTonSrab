/**
 * Level 7, "La BU" (the university library): « Silence, on éteint. » Notes: docs/coop-levels/coop07.md.
 *
 * Light switches (toggle plates: every arrival flips them, they stay so) and link expressions
 * (a & b, !a, a | b), the switch block's A/B shelves, clock spikes. Rows are y (top 0); "top 17"
 * means feet at y 17. Five beats, right then up then left:
 *
 * 1. L'accueil (x 1-16, floor top 24): a 7-high wall; the light switch i (x 7-8) lights out the
 *    hall and three shelves of the stacks appear (d, e, l: gates on "!accueil", only in the dark).
 *    Every body walking over i flips it: the team arrives lit or dark depending on who stepped on
 *    it. No death. The tallest tower (four: a fifth can't jump onto a 3.6-high head) tops out 0.4
 *    under the corridor.
 * 2. Les rayonnages (x 66-75): the old BU staircase, now a state puzzle. L1 (A, top 15), L2 (in
 *    the dark of the alcove's light switch j, top 13), L3 (B, top 11); the alcove (x 66-70, floor
 *    top 14) has j at its front (x 70) and the switch block w (x 69). The reading room's mouth
 *    (x 69-70) is an A shelf o and a grille m open with the light on ("!rayons|porte"). F0 on L1:
 *    light off (L2), switch (B: L1 goes, L3 comes), light on (L2 goes, the mouth opens). The
 *    switch first drops F0; the light last, the only way in, drops nobody because F0 is on L3. The
 *    others then climb from the alcove in the dark while the one in the mouth stands on the mat p
 *    (the grille's "| porte"). No death.
 * 3. Les archives (x 48-62): two badges read at both ends, the door g on "a&b&!archives". Badge b
 *    (Ruben's weight) is in the pocket behind M, open only in the dark; badge a (from 3 players,
 *    x 51-52) is two rope links away from b, so the friend two links down the chain holds it while
 *    Ruben's neighbour works the archive's light switch N between them. Dark to get Ruben in, light
 *    to open the door (it shuts the pocket on him), dark again to let him out. At 2 players F0
 *    climbs in (badge B, need 1) and Ruben, under the pocket, works n and holds A. The key's
 *    alcove floor c is a badge b of its own (walking in never shuts anyone in).
 * 4. La réserve (x 20-47): three floors over a deadly pit: v (A, x 38-43), z (in the dark of t,
 *    x 32-37), x (B, x 26-31). Arriving in B: light off, A (switch block k over the bank), all onto
 *    the middle floor, B (switch block f over it), across. Death: B with someone still on v, or the
 *    light back on with someone on z.
 * 5. Le portique (x 2-25): the anti-theft gate's three strips P, Q, R (x 18-19, 12-13, 6-7), out
 *    together for the first half of every 2.4 s, two islands between them. Too long to jump in the
 *    2-high corridor, and two strips plus an island are longer than a rope link: the team crosses
 *    like a caterpillar, a stage per window. Death: the spikes, or a friend dragged onto them.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop07: CoopLevelDef = {
  id: "coop07",
  name: "La BU",
  quote: "Chut. On réfléchit.",
  rows: [
    "#############################################################################",
    "#############################################################################",
    "#############################################################################",
    "#############################################################################",
    "#############################################################################",
    "#############################################################################",
    "################################################.........##############.....#",
    "################################################.........M..g.#########.....#",
    "####################.....................................M..gK#......##.....#",
    "##D...............................f..........k...........#ZZ#c#.h....om.....#",
    "##D...RR....QQ....PP.................................................om.....#",
    "##########################xxxxxxzzzzzzvvvvvv##t####VVUU##YYXX########p#.33..#",
    "##########################..................######################...w......#",
    "##########################~~~~~~~~~~~~~~~~~~######################.....22...#",
    "######################################################################j.....#",
    "##############..........................................................111.#",
    "##############..............................................................#",
    "#................#######################################################....#",
    "#...............l############################################################",
    "#................############################################################",
    "#.............ee.############################################################",
    "#................############################################################",
    "#...........dd...############################################################",
    "#S...............############################################################",
    "#######ii####################################################################",
    "#############################################################################",
  ],
  legend: {
    // 1. L'accueil: the light switch and the two shelves of the stacks that are there only in the dark.
    i: { kind: "plate", need: 1, link: "accueil", toggle: true },
    d: { kind: "gate", link: "!accueil" },
    e: { kind: "gate", link: "!accueil" },
    l: { kind: "gate", link: "!accueil" },
    // 2. Les rayonnages: L1 (A), L2 (in the dark), L3 (B); the alcove's light switch and switch block.
    "1": { kind: "shelf", group: "A" },
    "2": { kind: "gate", link: "!rayons" },
    "3": { kind: "shelf", group: "B" },
    j: { kind: "plate", need: 1, link: "rayons", toggle: true },
    w: { kind: "switch" },
    // The reading room's mouth: a grille open with the light on (or a friend on the mat p), and an A shelf.
    m: { kind: "gate", link: "!rayons|porte" },
    o: { kind: "shelf", group: "A" },
    p: { kind: "plate", need: 1, link: "porte" },
    // The reading room's switch block: B again for a straggler left on the rim.
    h: { kind: "switch" },
    // 3. Les archives: badge a (two rope links from b; one at 2 players), badge b (Ruben's weight,
    //    in the pocket open only in the dark), the archive door: both badges and the light on.
    a: { kind: "plate", need: 1, link: "a" },
    A: { kind: "plate", need: 1, link: "a" },
    b: { kind: "plate", need: 2, link: "b" },
    // The key alcove's floor counts as badge b: whoever walks right in opens the door again from inside.
    c: { kind: "plate", need: 1, link: "b" },
    B: { kind: "plate", need: 1, link: "b" },
    M: { kind: "gate", link: "archives" },
    g: { kind: "gate", link: "a&b&!archives" },
    N: { kind: "plate", need: 1, link: "archives", toggle: true },
    n: { kind: "plate", need: 1, link: "archives", toggle: true },
    // 4. La réserve: three floors over a deadly pit, B, in the dark, A; two switch blocks and a light switch.
    x: { kind: "shelf", group: "B" },
    z: { kind: "gate", link: "!reserve" },
    v: { kind: "shelf", group: "A" },
    k: { kind: "switch" },
    f: { kind: "switch" },
    t: { kind: "plate", need: 1, link: "reserve", toggle: true },
    // 5. Le portique: the anti-theft gate's three strips, out together.
    P: { kind: "spikes", dir: "up", period: 2.4, duty: 0.5, phase: 0 },
    Q: { kind: "spikes", dir: "up", period: 2.4, duty: 0.5, phase: 0 },
    R: { kind: "spikes", dir: "up", period: 2.4, duty: 0.5, phase: 0 },
  },
  cells: {
    // Badge b: Ruben's weight from 3 players; at 2, F0 climbs and Ruben works the lights below.
    Z: { "2": "B", "3+": "b" },
    // Badge a and the archive's light switch: far from the pocket from 3 players, under it at 2.
    V: { "2": "#", "3+": "a" },
    U: { "2": "#", "3+": "N" },
    Y: { "2": "A", "3+": "#" },
    X: { "2": "n", "3+": "#" },
  },
  signs: [
    // 1. L'accueil.
    { x: 4.5, y: 18.5, text: "L'accueil" },
    { x: 7.5, y: 22.5, text: "Silence, on éteint." },
    // 2. Les rayonnages.
    { x: 55, y: 15.5, text: "Les rayonnages" },
    { x: 73.5, y: 7.5, text: "A, B… ou le noir ?" },
    { x: 66, y: 8.5, text: "Salle de lecture", print: true },
    // 3. Les archives.
    { x: 52, y: 6.6, text: "Les archives" },
    { x: 52, y: 7.6, text: "Deux badges, en même temps" },
    // 4. La réserve.
    { x: 34, y: 12.4, text: "La réserve" },
    { x: 41, y: 8.4, text: "Qui est sur quoi ?" },
    // 5. Le portique.
    { x: 10.5, y: 8.6, text: "Portique antivol" },
  ],
};
