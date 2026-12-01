/**
 * Level 10c, "Soutenance 3/3 · La démo" (the end of the campaign): « Et maintenant… la démo. »
 * Ruben's revenge. Everything the semester taught, combined, then the jury's terminal, where Ruben
 * prompts and, for the first time, it works. Winning it shows the campaign's end card (client,
 * `CAMPAIGN_FINALE`). Notes: docs/coop-levels/coop10c.md.
 *
 * Ruben spawns at the back of the line (`rubenSpawnsLeft`) and stays there: the team walks right
 * along floor 1 (floor top 26, then 22), bounces up at the far right, walks back left along an upper
 * corridor (top 19), climbs onto floor 2 (top 16) and walks left to the jury. Rows are y (top 0);
 * "floor top 26" means feet at y 26.
 *
 * 1. Le sas (x 1-15, no death): the team spawns in the airlock; Ruben, at the back, jumps into the
 *    switch w: A to B, the wall a goes (and the staircase ahead flips in plain view).
 * 2. La question piège (x 21-26, no death): « Garde la grille fermée » keeps the grille g shut for a
 *    friend; Ruben's prompt, inverted as all semester, opens it for good (`keepOn`).
 * 3. L'escalier (x 31-50, no death; Les Partiels' staircase): everyone up onto S1 (B), Ruben under
 *    the switch s; on a countdown everyone jumps, Ruben's head hits s, S2 appears under them. The pit
 *    under the bridge is floored, 7 under the tunnel.
 * 4. Les pics (x 52-75, deadly): Ruben's « Sors les pics » (terminal r, timer 5 s) puts the first
 *    strip k away; the second strip l is out exactly while k is away. Over k onto the island, and
 *    wait there for Claude's answer to run out: then l goes (and k comes back behind).
 * 5. Le ressort (x 89-95, deadly): the minuterie m needs 2 (Ruben, or two friends) and holds the saw
 *    z away from the spring's throw 1.5 s after it is left. In rope order, the one in front steps
 *    from m onto the spring and steers left into the upper corridor while the next two hold m;
 *    Ruben, last, holds it alone.
 * 6. La montée (x 81-83, deadly): the train up the shaft onto floor 2 (3 up: F0 on the one behind
 *    him), F0's jump timed against the clock saw c sweeping over the lip.
 * 7. Les néons (x 45-80, deadly): three deadly gaps bridged by grilles on logic expressions of three
 *    neons: X "a|b", Y "!a", Z "c&!b". A friend's prompt lights a neon; Ruben's, inverted, puts it
 *    out: Ruben is the NOT. A, cross X, B, Ruben back to put A out (Y appears, X holds on B), cross,
 *    C, Ruben back to put B out (Z appears), cross.
 * 8. La démo (x 6-46, deadly; the climax): the hatch h only Ruben breaks (`heavy`): the friends walk
 *    on in the booth (la régie, a grille floor over the stage), Ruben drops onto the stage
 *    (l'estrade), the rope through the grille. The jury's terminal j answers Ruben only
 *    (`rubenOnly`) and only while "projo&wifi&!maj": Ruben's « Annule la mise à jour » (u) starts
 *    the update, which puts the bugs x away; he crosses; a friend's « Annule la mise à jour » (v,
 *    over the gap between the bugs and the saw) stops it again; every friend on the wifi toggle p
 *    (need W-2) lifts the saw W from the stage into the booth, behind them; Ruben runs the clock
 *    spikes i; a friend's « Allume le projo » (o, timer 4 s) over j; and Ruben's « Lance la démo »,
 *    for once not inverted: « Bravo Ruben, ça, c'est un bon prompt. » The booth's floor and the exit
 *    grille e open; the key on the jury's desk (a 2-tower on Ruben), the door.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop10c: CoopLevelDef = {
  id: "coop10c",
  name: "Soutenance 3/3 · La démo",
  quote: "Et maintenant… la démo.",
  rubenSpawnsLeft: true,
  rows: [
    "####################################################################################################", // 0
    "#########.......O...........................########################################################", // 1
    "#########.......O...........................########################################################", // 2
    "#########..GGGGGGGPPPPPHHHHHHHVV#EEEEEE##MMM########################################################", // 3
    "#................Q..............#########...########################################################", // 4
    "#S...............Q..............#########...########################################################", // 5
    "#############NN#############RR###########...########################################################", // 6
    "#########################################...########################################################", // 7
    "#............................................#######################################################", // 8
    "#............................................#######################################################", // 9
    "#.....UU.....................................#######################################################", // 10
    "#...|.UU.............|y....................|.####################################...################", // 11
    "#LLL######dd##########n##################tt######################################...################", // 12
    "#...#########################################..###......###.......###...............################", // 13
    "#...##..K....#oo.............vv...................CC.......BB........AA.........c...################", // 14
    "#...##.......#oo.............vv...................CC.......BB........AA.............################", // 15
    "#...##.......#ffffffpppppFFFFFFFFFFFFFFFFFhhh##ZZZ######YYY#######XXX############...################", // 16
    "#...##D......ejj......................uu.....##...######...#######...############.........zz....####", // 17
    "#...##D......ejj.....iiii.W....xxxxxx.uu.....##~~~######~~~#######~~~############.........zz....####", // 18
    "#...#######################################################################################.....####", // 19
    "#...###########################......s..............rr..........................................####", // 20
    "#...###########################.....................rr....kkkkkk......llllll....................####", // 21
    "#...###########################........4567bbbbbbbb######################################mmT########", // 22
    "#...###########################......23............#################################################", // 23
    "#....................................111111........#################################################", // 24
    "#..................................................#################################################", // 25
    "###########################################........#################################################", // 26
    "###########################################........#################################################", // 27
    "###########################################........#################################################", // 28
    "####################################################################################################", // 29
  ],
  legend: {
    // 1. La générale: the climax's split rehearsed, safely. Ruben in the corridor, the friends in the
    // gallery over it (a grille floor: the rope passes). Each floor opens the other's way.
    G: { kind: "gate", link: "w" },
    H: { kind: "gate", link: "w" },
    N: { kind: "plate", need: 2, latch: true, link: "ra" },
    O: { kind: "gate", link: "ra" },
    P: { kind: "plate", need: "W-2", latch: true, link: "fb" },
    Q: { kind: "gate", link: "fb" },
    R: { kind: "plate", need: 2, link: "rc" },
    V: { kind: "gate", link: "rc", inverted: true },
    E: { kind: "plate", need: "W", standing: true, latch: true, link: "w" },
    M: { kind: "gate", link: "w" },
    // 2. La répétition: the jury's own condition, rehearsed: the trap opens on "a&b&!c", from a
    // friend's prompt only (Ruben's, inverted, keeps it shut), and never shuts again.
    y: { kind: "crate", need: 2, weight: 2, label: "Projo" },
    n: { kind: "plate", need: 1, link: "c2" },
    d: { kind: "plate", need: 2, link: "a2" },
    t: { kind: "plate", need: 1, link: "b2" },
    U: { kind: "terminal", prompt: "Ouvre la trappe", link: "trappe", set: "on", power: "a2&b2&!c2", keepOn: true, reply: "J'ai bien verrouillé la trappe. Vous êtes en sécurité." },
    L: { kind: "gate", link: "trappe" },
    // 3. L'escalier (Les Partiels' staircase, the countdown): the only switch of the level.
    s: { kind: "switch" },
    "1": { kind: "shelf", group: "A" },
    "2": { kind: "shelf", group: "B", spareHeads: true },
    "3": { kind: "shelf", group: "B", spareHeads: true },
    "4": { kind: "shelf", group: "B", spareHeads: true },
    "5": { kind: "shelf", group: "B", spareHeads: true },
    "6": { kind: "shelf", group: "B", spareHeads: true },
    "7": { kind: "shelf", group: "B", spareHeads: true },
    b: { kind: "shelf", group: "B", spareHeads: true },
    // 4. Les pics: « Sors les pics », by Ruben, puts the first strip away for a while; the second
    // strip is out exactly while the first is away.
    r: { kind: "terminal", prompt: "Sors les pics", link: "pics", set: "off", timer: 6, reply: "J'ai rangé les pics. Enfin, la moitié." },
    k: { kind: "spikes", dir: "up", link: "pics" },
    l: { kind: "spikes", dir: "up", link: "pics", inverted: true },
    // 5. Le ressort: the saw over the upper corridor's mouth slides right into the bay while the
    // minuterie runs (Ruben alone, or two friends).
    m: { kind: "plate", need: 2, link: "ressort", timer: 1.5 },
    z: { kind: "saw", dx: 3, link: "ressort" },
    // 6. La montée: a saw sweeps over the lip on the clock.
    c: { kind: "saw", dx: 3, period: 3 },
    // 7. Les néons: three grilles over deadly gaps, each on a logic expression of three neons. A
    // friend's prompt lights a neon; Ruben's, inverted as always, puts it out.
    A: { kind: "terminal", prompt: "Allume le néon A", link: "a", set: "on", reply: "J'ai éteint le néon A. Ambiance tamisée." },
    B: { kind: "terminal", prompt: "Allume le néon B", link: "b", set: "on", reply: "J'ai éteint le néon B. C'est plus reposant, non ?" },
    C: { kind: "terminal", prompt: "Allume le néon C", link: "c", set: "on", reply: "J'ai éteint le néon C. Économies d'énergie !" },
    X: { kind: "gate", link: "a|b", inverted: true },
    Y: { kind: "gate", link: "!a", inverted: true },
    Z: { kind: "gate", link: "c&!b", inverted: true },
    // 8. La démo: the hatch only Ruben breaks; the booth (la régie) over the stage (l'estrade), its
    // floor a grille (the rope passes) that opens with the demo, and never shuts again.
    h: { kind: "fragile", heavy: true },
    f: { kind: "gate", link: "demo" },
    F: { kind: "gate", link: "demo" },
    // Every friend on it flips it (W-2: Ruben is on the stage below), so it never flips under a
    // queue walking over it; the saw goes from the stage up into the booth, behind them.
    p: { kind: "plate", need: "W-2", toggle: true, link: "wifi" },
    W: { kind: "saw", dy: -3, link: "wifi" },
    // The same prompt twice: Ruben's (on the stage) starts the update, a friend's (in the booth) stops it.
    u: { kind: "terminal", prompt: "Annule la mise à jour", link: "maj", set: "off", reply: "Mise à jour lancée ! Plus que 47 minutes." },
    v: { kind: "terminal", prompt: "Annule la mise à jour", link: "maj", set: "off" },
    x: { kind: "spikes", dir: "up", link: "maj" },
    // Under the wifi plate, so no friend ever drops onto them when the booth's floor opens.
    i: { kind: "spikes", dir: "up", period: 2.4, duty: 0.35 },
    o: { kind: "terminal", prompt: "Allume le projo", link: "projo", set: "on", timer: 4 },
    j: {
      kind: "terminal",
      prompt: "Lance la démo",
      link: "demo",
      set: "on",
      power: "projo&wifi&!maj",
      rubenOnly: true,
      reply: "Bravo Ruben, ça, c'est un bon prompt.",
    },
    e: { kind: "gate", link: "demo" },
  },
  signs: [
    { x: 7, y: 22.6, text: "Soutenance : la démo de Ruben" },
    // 1-2. Le sas, la question piège.
    { x: 8, y: 23.45, text: "Le sas" },
    { x: 23.5, y: 23.45, text: "Question piège du jury" },
    // 3. L'escalier.
    { x: 34, y: 21.2, text: "L'escalier" },
    { x: 34, y: 22.05, text: "Ensemble ?" },
    // 4. Les pics.
    { x: 56, y: 19.45, text: "Les pics" },
    { x: 66.5, y: 19.45, text: "Et quand Claude a fini ?" },
    // 5. Le ressort.
    { x: 87, y: 19.5, text: "Le ressort" },
    { x: 89.5, y: 22.6, text: "Ruben pèse 2" },
    // 6. La montée.
    { x: 82, y: 10.45, text: "La montée" },
    // 7. Les néons: what lights each grille.
    { x: 62, y: 11.6, text: "Les néons" },
    { x: 67, y: 12.45, text: "A ou B" },
    { x: 57, y: 12.45, text: "pas A" },
    { x: 48, y: 12.45, text: "C et pas B" },
    // 8. La démo.
    { x: 43, y: 12.6, text: "Ruben pèse lourd…" },
    { x: 31, y: 12.6, text: "La régie" },
    { x: 31, y: 19.6, text: "L'estrade" },
    { x: 20, y: 12.6, text: "La démo : projo, Wi-Fi, pas de mise à jour" },
    { x: 9, y: 13.0, text: "Le bureau du jury" },
  ],
};
