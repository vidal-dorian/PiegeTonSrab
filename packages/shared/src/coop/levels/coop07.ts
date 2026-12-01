/**
 * Level 7, "La BU" (the university library): « Silence, on éteint. » Notes: docs/coop-levels/coop07.md.
 *
 * Light switches (toggle plates: every new arrival flips them, they stay so; bodies following
 * closely enough to keep one pressed count as one arrival) and link expressions (a & b, !a, a | b),
 * the switch block's A/B shelves, clock spikes. Rows are y (top 0); "top 17" means feet at y 17.
 * Eight beats, right along the corridor, up the staircase, then left along the upper floor:
 *
 * 1. L'accueil (x 1-16, floor top 24): a 7-high wall; the light switch i lights out the hall and
 *    three shelves of the stacks appear (d, e, l: gates on "!accueil", only in the dark). No death.
 * 2. Le portillon (the corridor, x 24-39): everyone steps on the counter u (x 24), and the counted
 *    bridge (x 31-38) over a 6-deep catch pit is on "!compte" for an even team, "compte" for an odd
 *    one: one click each always leaves it missing. Count, and click once more (or cross as one
 *    tight file: one click). A crawl over the pit stops towers built in it. No death.
 *    La borne lourde (x 42-48): a heavy light switch L (need 2: Ruben, or two friends at once)
 *    and a gate on "!lourd": Ruben, in front, clicks it shut; he steps back onto it, the friends
 *    cross alone without clicking. No death.
 * 3. Les rayonnages (x 87-96): L1 (A, top 15), L2 (in the dark of the alcove's light switch j,
 *    top 13), L3 (B, top 11); the alcove (x 87-91, floor top 14), j at its front, the switch block
 *    w (x 90). The reading room's mouth (x 90-91) is an A shelf o and a grille m on "!rayons|porte".
 *    Light off (L2), switch (B: L1 goes, L3 comes), light on (L2 goes, the mouth opens); the others
 *    climb in the dark while the one in the mouth stands on the mat p. No death.
 * 4. Les archives (x 69-83): the door g on "a&b&!archives". Badge b (Ruben's weight) is in the
 *    pocket behind M, open only in the dark; badge a (from 3 players, x 72-73) is two rope links
 *    away, held by the friend two links down the chain while Ruben's neighbour works the light N
 *    between them. Dark to get Ruben in, light to open the door (it shuts the pocket on him), dark
 *    to let him out. At 2 players F0 climbs in (badge B, need 1) and Ruben works n and holds A from
 *    the tunnel. The key's alcove floor c is a badge b of its own. No death.
 * 5. Les néons (x 58-68): two counters crossed one after the other, r (x 67) then s (x 66), and the
 *    grille J (x 58) on "neon1&!neon2". Crossing both keeps them equal: an even team needs one more
 *    click on r (out over s and back), an odd team one more on s. No death.
 * 6. La réserve (x 27-57): three floors over a deadly pit, v (A, x 45-50), z (in the dark of t,
 *    x 39-44), x (B, x 33-38). Light off, A (switch block k), all onto z, B (switch block f),
 *    across. Death: B with someone on v, or the light back on with someone on z.
 * 7. L'issue de secours (x 25-32): the strip E (x 25-26) is out unless the light switch q (x 31)
 *    is on. One click: the others jump over q (or cross it in one tight file). Death: a second
 *    arrival puts it out on whoever is on it.
 * 8. Le portique (x 2-24): three clock strips P, Q, R out together half of every 3 s, two islands;
 *    the team crosses like a caterpillar. Death: the spikes, or a friend dragged onto them.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop07: CoopLevelDef = {
  id: "coop07",
  name: "La BU",
  quote: "Chut. On réfléchit.",
  rows: [
    "##################################################################################################",
    "##################################################################################################",
    "##################################################################################################",
    "##################################################################################################",
    "##################################################################################################",
    "##################################################################################################",
    "#####################################################################.........##############.....#",
    "#####################################################################.........M..g.#########.....#",
    "####################......................................J...................M..gK#......##.....#",
    "##D......................................f..........k.....J...................#ZZ#c#.h....om.....#",
    "##D...RR....QQ....PP.....EE...............................J...............................om.....#",
    "###############################q#xxxxxxzzzzzzvvvvvv##t############sr####VVUU##YYXX########p#.33..#",
    "#################################..................####################################...w......#",
    "#################################~~~~~~~~~~~~~~~~~~####################################.....22...#",
    "###########################################################################################j.....#",
    "##############.................##########.......O............................................111.#",
    "##############..................................O................................................#",
    "#................#######u######WWWWWWWW###LL#################################################....#",
    "#...............l##############........###########################################################",
    "#................###############.......###########################################################",
    "#.............ee.###############.......###########################################################",
    "#................################......###########################################################",
    "#...........dd...################......###########################################################",
    "#S...............#################.....###########################################################",
    "#######ii#########################################################################################",
    "##################################################################################################",
  ],
  legend: {
    // 1. L'accueil: the light switch and the two shelves of the stacks that are there only in the dark.
    i: { kind: "plate", need: 1, link: "accueil", toggle: true },
    d: { kind: "gate", link: "!accueil" },
    e: { kind: "gate", link: "!accueil" },
    l: { kind: "gate", link: "!accueil" },
    // 2. Le portillon (in the corridor): the counter, a light switch everyone steps on, and the
    //    counted bridge over a 6-deep catch pit: on "!compte" for an even team (2, 4), on "compte"
    //    for an odd one (3, 5), so the team's own number of clicks always leaves it missing.
    u: { kind: "plate", need: 1, link: "compte", toggle: true },
    G: { kind: "gate", link: "!compte" },
    H: { kind: "gate", link: "compte" },
    // La borne lourde (the corridor, after the portillon): a heavy light switch that only Ruben, or
    //    two friends at once, click; the gate past it is open only while it is off.
    L: { kind: "plate", need: 2, link: "lourd", toggle: true },
    O: { kind: "gate", link: "!lourd" },
    // 3. Les rayonnages: L1 (A), L2 (in the dark), L3 (B); the alcove's light switch and switch block.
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
    // 4. Les archives: badge a (two rope links from b; one at 2 players), badge b (Ruben's weight,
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
    // 5. Les néons: two counters crossed one after the other, r then s, and a grille open only with
    //    r on and s off: the team's crossings always leave them equal, so one of them needs one
    //    more click, which one depends on the team being even or odd.
    r: { kind: "plate", need: 1, link: "neon1", toggle: true },
    s: { kind: "plate", need: 1, link: "neon2", toggle: true },
    J: { kind: "gate", link: "neon1&!neon2" },
    // 6. La réserve: three floors over a deadly pit, B, in the dark, A; two switch blocks and a light switch.
    x: { kind: "shelf", group: "B" },
    z: { kind: "gate", link: "!reserve" },
    v: { kind: "shelf", group: "A" },
    k: { kind: "switch" },
    f: { kind: "switch" },
    t: { kind: "plate", need: 1, link: "reserve", toggle: true },
    // 7. L'issue de secours: a strip of spikes out unless its light switch q is on (one click: every
    //    further arrival puts it out again, on whoever stands on it).
    E: { kind: "spikes", dir: "up", link: "secours" },
    q: { kind: "plate", need: 1, link: "secours", toggle: true },
    // 8. Le portique: the anti-theft gate's three strips, out together half of every 3 s.
    P: { kind: "spikes", dir: "up", period: 3, duty: 0.5, phase: 0 },
    Q: { kind: "spikes", dir: "up", period: 3, duty: 0.5, phase: 0 },
    R: { kind: "spikes", dir: "up", period: 3, duty: 0.5, phase: 0 },
  },
  cells: {
    // The counted bridge: which light it needs depends on the team's parity.
    W: { "2": "G", "3": "H", "4": "G", "5": "H" },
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
    // 2. Le portillon and la borne lourde (the corridor).
    { x: 22, y: 15.5, text: "Le portillon" },
    { x: 27.5, y: 15.5, text: "Combien de clics ?" },
    { x: 44.5, y: 15.5, text: "Borne lourde" },
    // 3. Les rayonnages.
    { x: 76, y: 15.5, text: "Les rayonnages" },
    { x: 94.5, y: 7.5, text: "A, B… ou le noir ?" },
    { x: 87, y: 8.5, text: "Salle de lecture", print: true },
    // 4. Les archives.
    { x: 73, y: 6.6, text: "Les archives" },
    { x: 73, y: 7.6, text: "Deux badges, en même temps" },
    // 5. Les néons.
    { x: 62, y: 8.6, text: "Les néons" },
    { x: 62, y: 9.6, text: "Qui a cliqué quoi ?" },
    // 6. La réserve.
    { x: 41, y: 12.4, text: "La réserve" },
    { x: 48, y: 8.4, text: "Qui est sur quoi ?" },
    // 7. L'issue de secours.
    { x: 29, y: 8.6, text: "Issue de secours" },
    { x: 29, y: 9.6, text: "Un clic, pas deux" },
    // 8. Le portique.
    { x: 10.5, y: 8.6, text: "Portique antivol" },
  ],

};
