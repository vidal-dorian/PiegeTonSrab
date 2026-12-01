/**
 * Level 7, "La BU" (the university library, after closing time): « Chut… on allume ? » Notes:
 * docs/coop-levels/coop07.md.
 *
 * Light switches (toggle plates: every new arrival flips them, they stay so; bodies following
 * closely enough to keep one pressed count as one arrival; ON means that light is on, and the
 * library starts in the dark) and link expressions (a & b, !a, a | b), the switch block's A/B
 * shelves, clock spikes. Rows are y (top 0); "top 17" means feet at y 17.
 * Eight beats, right along the corridor, up the staircase, then left along the upper floor:
 *
 * 1. L'accueil (x 1-16, floor top 24): a 7-high wall; the light switch i lights the hall and three
 *    shelves of the stacks appear (d, e, l: gates on "!accueil", there only in the light). A
 *    vitrine behind glass in the top-left corner shows its spikes coming out with the light. No death.
 * 2. Le portillon (the corridor, x 24-40): everyone steps on the counter u (x 24), and the counted
 *    bridge (x 33-40) over a 6-deep catch pit is on "!compte" for an even team, "compte" for an odd
 *    one: one click each always leaves it missing. Count, and click once more (or cross as one
 *    tight file: one click). A crawl over the pit stops towers built in it. No death.
 *    La borne lourde (x 44-50): a heavy light switch L (x 44-45, need 2: Ruben, or two friends at
 *    once) and a gate O (x 50) on "!lourd": Ruben, in front, clicks it shut; he steps back onto it,
 *    the friends cross alone without clicking. No death.
 * 3. Les rayonnages (x 86-98): L1 (A, top 15), L2 (in the light of the alcove's switch j, top 13),
 *    L3 (B, top 11); the alcove (x 89-93, floor top 14), j at its front (x 93), the switch block w
 *    (x 92). The reading room's mouth (x 92-93) is an A shelf o and a grille m on "!rayons|porte".
 *    Light on (L2), switch (B: L1 goes, L3 comes), light off (L2 goes, the mouth opens); the others
 *    climb in the light while the one in the mouth stands on the mat p. No death.
 * 4. Les archives (x 71-84): the door g on "a&b&!archives". Badge b (Ruben's weight) is in the
 *    pocket behind M, open only in the light; badge a (from 3 players, x 74-75) is two rope links
 *    away, held by the friend two links down the chain while Ruben's neighbour works the light N
 *    between them. Light to get Ruben in, dark to open the door (it shuts the pocket on him), light
 *    to let him out. At 2 players F0 climbs in (badge B, need 1) and Ruben works n and holds A from
 *    the tunnel. The key's alcove floor c is a badge b of its own. No death.
 * 5. Les néons (x 60-69): two counters crossed one after the other, r (x 69) then s (x 68), and the
 *    grille J (x 60) on "neon1&!neon2". Crossing both keeps them equal: an even team needs one more
 *    click on r (out over s and back), an odd team one more on s. No death.
 * 6. La réserve (x 35-59): three floors over a deadly pit, v (A, x 47-52), z (in the light of t,
 *    x 41-46), x (B, x 35-40); the light switch t at the bank's far end (x 59, by the grille: past it,
 *    nobody needs to cross it again). Light on, A (switch block k, x 56), all onto z, B (switch
 *    block f, x 43), across. Death: B with someone on v, or the light back off with someone on z.
 * 7. L'issue de secours (x 25-34): the strip E (x 25-26) is out unless the emergency light q
 *    (x 33) is on. One click: the others jump over q (or cross it in one tight file). The corridor
 *    is 2 high over the strip and the room before it (x 20-30), so the strip can't be jumped.
 *    Death: a second arrival puts it out on whoever is on it.
 * 8. Le portique (x 2-24): three clock strips P, Q, R out together half of every 3 s, two islands;
 *    the team crosses like a caterpillar. Death: the spikes, or a friend dragged onto them.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop07: CoopLevelDef = {
  id: "coop07",
  name: "La BU",
  quote: "Chut. On réfléchit.",
  rows: [
    "####################################################################################################",
    "####################################################################################################",
    "####################################################################################################",
    "####################################################################################################",
    "####################################################################################################",
    "####################################################################################################",
    "#######################################################################.........##############.....#",
    "#######################################################################.........M..g.#########.....#",
    "###############################.............................J...................M..gK#......##.....#",
    "##D........................................f............k...J...................#ZZ#c#.h....om.....#",
    "##D...RR....QQ....PP.....EE.................................J...............................om.....#",
    "#################################q#xxxxxxzzzzzzvvvvvv######t########sr####VVUU##YYXX########p#.33..#",
    "###################################..................####################################...w......#",
    "###################################~~~~~~~~~~~~~~~~~~####################################.....22...#",
    "#############################################################################################j.....#",
    "##############...................##########.......O............................................111.#",
    "##############....................................O................................................#",
    "#..%.............#######u########WWWWWWWW###LL#################################################....#",
    "#yy%............l################........###########################################################",
    "#%%%.............#################.......###########################################################",
    "#.............ee.#################.......###########################################################",
    "#................##################......###########################################################",
    "#...........dd...##################......###########################################################",
    "#S...............###################.....###########################################################",
    "#######ii###########################################################################################",
    "####################################################################################################",
  ],
  legend: {
    // 1. L'accueil: the light switch and the three shelves of the stacks that are there only in the light.
    i: { kind: "plate", need: 1, link: "accueil", toggle: true },
    // The vitrine in the hall's corner, behind glass: its spikes come out with the hall's light.
    y: { kind: "spikes", dir: "up", link: "!accueil" },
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
    //    two friends at once, click; the gate past it is open only while its light is off.
    L: { kind: "plate", need: 2, link: "lourd", toggle: true },
    O: { kind: "gate", link: "!lourd" },
    // 3. Les rayonnages: L1 (A), L2 (in the light), L3 (B); the alcove's light switch and switch block.
    "1": { kind: "shelf", group: "A" },
    "2": { kind: "gate", link: "!rayons" },
    "3": { kind: "shelf", group: "B" },
    j: { kind: "plate", need: 1, link: "rayons", toggle: true },
    w: { kind: "switch" },
    // The reading room's mouth: a grille open in the dark (or with a friend on the mat p), and an A shelf.
    m: { kind: "gate", link: "!rayons|porte" },
    o: { kind: "shelf", group: "A" },
    p: { kind: "plate", need: 1, link: "porte" },
    // The reading room's switch block: B again for a straggler left on the rim.
    h: { kind: "switch" },
    // 4. Les archives: badge a (two rope links from b; one at 2 players), badge b (Ruben's weight,
    //    in the pocket open only in the light), the archive door: both badges and the light off.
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
    // 6. La réserve: three floors over a deadly pit, B, in the light, A; two switch blocks and a light
    //    switch at the bank's far end.
    x: { kind: "shelf", group: "B" },
    z: { kind: "gate", link: "!reserve" },
    v: { kind: "shelf", group: "A" },
    k: { kind: "switch" },
    f: { kind: "switch" },
    t: { kind: "plate", need: 1, link: "reserve", toggle: true },
    // 7. L'issue de secours: a strip of spikes out unless its emergency light q is on (one click:
    //    every further arrival puts it out again, on whoever stands on it).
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
    { x: 8, y: 18.5, text: "L'accueil" },
    { x: 7.5, y: 20.6, text: "Chut… on allume ?" },
    // 2. Le portillon and la borne lourde (on the wall over the low corridor).
    { x: 22, y: 13.8, text: "Le portillon" },
    { x: 29.5, y: 13.8, text: "Combien de clics ?" },
    { x: 46.5, y: 14.25, text: "Borne lourde" },
    // 3. Les rayonnages.
    { x: 78, y: 13.8, text: "Les rayonnages" },
    { x: 96.5, y: 7.5, text: "A, B… la lampe ?" },
    { x: 89, y: 8.5, text: "Salle de lecture", print: true },
    // 4. Les archives.
    { x: 75, y: 6.6, text: "Les archives" },
    { x: 75, y: 7.6, text: "Deux badges, en même temps" },
    // 5. Les néons (on the wall over the corridor, and under its floor).
    { x: 64, y: 7.6, text: "Les néons" },
    { x: 64, y: 12.5, text: "Qui a cliqué quoi ?" },
    // 6. La réserve.
    { x: 43, y: 12.4, text: "La réserve" },
    { x: 50, y: 7.6, text: "Qui est sur quoi ?" },
    // 7. L'issue de secours (on the wall over the low corridor).
    { x: 25, y: 6.9, text: "Issue de secours" },
    { x: 25, y: 7.8, text: "Tout le monde dessus ?" },
    // 8. Le portique (on the wall over the low corridor).
    { x: 10.5, y: 7.8, text: "Portique antivol" },
  ],
  // The rooms with a light: drawn dark while it is off (visual only; the library starts in the dark).
  shades: [
    { x: 1, y: 17, w: 16, h: 7, dark: "!accueil" }, // l'accueil
    { x: 86, y: 11, w: 13, h: 7, dark: "!rayons" }, // les rayonnages
    { x: 71, y: 6, w: 15, h: 5, dark: "!archives" }, // les archives and the key's alcove
    { x: 35, y: 8, w: 25, h: 6, dark: "!reserve" }, // la réserve
    { x: 20, y: 8, w: 15, h: 3, dark: "!secours" }, // l'issue de secours
  ],

};
