/**
 * Level 10c, "Soutenance 3/3 · La démo" (the end of the campaign): « Et maintenant… la démo. »
 * Ruben's revenge. Everything the semester taught, combined, then the jury's terminal, where Ruben
 * prompts and, for the first time, it works. Winning it shows the campaign's end card (client,
 * `CAMPAIGN_FINALE`). Notes: docs/coop-levels/coop10c.md.
 *
 * Ruben spawns at the back of the line (`rubenSpawnsLeft`) and stays there. The team walks right
 * along the top floor, drops to the middle floor and walks left, drops down a shaft to floor 1 and
 * walks right (floor top 26, then 22), bounces up at the far right, walks back left along an upper
 * corridor (top 19), climbs onto floor 2 (top 16) and walks left to the jury. Every turn is a drop
 * or a climb whose front goes first, so the rope order never folds. Rows are y (top 0); "floor top
 * 26" means feet at y 26.
 *
 * 1. La générale (top floor, x 1-43, no death): the climax's split, rehearsed safely. The corridor
 *    (floor top 6, where the team spawns) runs under the gallery (floor top 3, a grille: the rope
 *    passes). The friends go up the hole (x 9-10) in a train of towers, each on the head of the one
 *    behind him, the last on Ruben, who stays below. Each floor opens the other's way: Ruben's
 *    latched plate N (need 2) opens the gallery's gate O; every friend on the latched plate P opens
 *    the corridor's gate Q; Ruben on his plate R holds the cover V over the far hole while the friends
 *    cross it, then steps off and is hauled up through it. The whole team standing on E latches the
 *    drop's cover M open.
 * 2. La répétition (middle floor, x 1-44, no death): the jury's own condition, rehearsed. The trap L
 *    over the shaft opens from its terminal U (`keepOn`) only on "a2&b2&!c2": something on d (need
 *    2, beside U), something on t (far right, out of anyone's reach from U), nothing on n (where the
 *    projector y starts). The aha: the projector (a crate, need 2) goes onto t, pushed right (it
 *    cannot go left), and Ruben's weight holds d. A friend's prompt opens it; Ruben's, inverted,
 *    keeps it shut.
 * 3. Le compte à rebours (floor 1, x 1-50, no death): down the shaft into the corridor. The first
 *    step S1 (gate I) is solid only while the minuterie g runs (Ruben alone, or two friends, and 4 s
 *    after it is left). The friends climb onto S1 while Ruben holds g; then he leaves it, climbs
 *    under the switch s and jumps: his head hits s, S2 and the bridge (B) appear under them. The pit
 *    under the bridge is floored, 7 under the tunnel.
 * 4. Les pics (x 52-75, deadly): Ruben's « Sors les pics » (terminal r, timer 6 s) puts the first
 *    strip k away; the second strip l is out exactly while k is away. Over k onto the island, and
 *    wait there for Claude's answer to run out: then l goes (and k comes back behind).
 * 5. Le ressort (x 89-95, deadly): the minuterie m needs 2 (Ruben, or two friends) and holds the saw
 *    z away from the spring's throw 1.5 s after it is left. In rope order, the one in front steps
 *    from m onto the spring and steers left into the upper corridor while the next two hold m;
 *    Ruben, last, holds it alone.
 * 6. La montée (x 81-83, deadly): the train up the shaft onto floor 2 (3 up: F0 on the one behind
 *    him), F0's jump timed against the clock saw c sweeping over the lip.
 * 7. Le tableau électrique (x 45-80, deadly): three deadly gaps bridged by grilles on logic expressions of three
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
    "#########..GGGGGGGPPPPPHHHHHHHVV#EEEEEE#JMMM########################################################", // 3
    "#................Q..............#########...########################################################", // 4
    "#S...............Q..............#########...########################################################", // 5
    "#############NN#############RR###########...########################################################", // 6
    "#########################################...########################################################", // 7
    "#............................................#######################################################", // 8
    "#............................................#######################################################", // 9
    "#.....UU.....................................#######################################################", // 10
    "#...|.UU.............|y....................|.####################################...################", // 11
    "#LLLJ#####dd##########n##################tt######################################...################", // 12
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
    "#....................................IIIIII........#################################################", // 24
    "#..................................................#################################################", // 25
    "###############################ggggg#######........#################################################", // 26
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
    // Non-slip floor ends over the drop and over the shaft: an idle anchor never slides in after a
    // friend hanging there (both falling with the rope still wrapped round the lip held them in the
    // air for good).
    J: { kind: "grip" },
    // 2. La répétition: the jury's own condition, rehearsed: the trap opens on "a2&b2&!c2", from a
    // friend's prompt only (Ruben's, inverted, keeps it shut), and never shuts again.
    y: { kind: "crate", need: 2, weight: 2, label: "Projo" },
    n: { kind: "plate", need: 1, link: "c2" },
    d: { kind: "plate", need: 2, link: "a2" },
    t: { kind: "plate", need: 1, link: "b2" },
    U: { kind: "terminal", prompt: "Ouvre la trappe", link: "trappe", set: "on", power: "a2&b2&!c2", keepOn: true, reply: "J'ai bien verrouillé la trappe. Vous êtes en sécurité." },
    L: { kind: "gate", link: "trappe" },
    // 3. Le compte à rebours: the first step I holds only while the minuterie g runs (Ruben, or two
    // friends, and 4 s after); the switch s, hit from I by Ruben's head on a countdown, brings the
    // second step and the bridge (group B). The level's only switch.
    s: { kind: "switch" },
    g: { kind: "plate", need: 2, timer: 4, link: "rebours" },
    I: { kind: "gate", link: "rebours", inverted: true },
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
    // 5. Le ressort: the saw over the upper corridor's mouth slides right across the bay into its far
    // wall while the minuterie runs (Ruben alone, or two friends), out of a thrown body's drift.
    m: { kind: "plate", need: 2, link: "ressort", timer: 1.5 },
    z: { kind: "saw", dx: 6, link: "ressort" },
    // 6. La montée: a saw sweeps over the lip on the clock.
    c: { kind: "saw", dx: 3, period: 3 },
    // 7. Le tableau électrique: three grilles over deadly gaps, each on a logic expression of three neons. A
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
    // Off plates' rows, the players' name labels and the top HUD (the first two rows).
    { x: 4.5, y: 2.6, text: "Soutenance : la démo de Ruben" },
    // 1. La générale.
    { x: 4.5, y: 7.2, text: "La générale : en haut, en bas" },
    { x: 15, y: 7.2, text: "Ruben pèse lourd…" },
    { x: 36, y: 4.8, text: "Toute l'équipe ?" },
    // 2. La répétition.
    { x: 28, y: 7.2, text: "La répétition" },
    { x: 8.5, y: 13.5, text: "Deux oui, un non" },
    // 3. Le compte à rebours.
    { x: 33.5, y: 27.0, text: "Le compte à rebours" },
    { x: 33.5, y: 27.85, text: "Qui tient la minuterie ?" },
    // 4. Les pics.
    { x: 56, y: 23.4, text: "Les pics" },
    { x: 66.5, y: 23.4, text: "Et quand Claude a fini ?" },
    // 5. Le ressort.
    { x: 85, y: 23.4, text: "Le ressort" },
    { x: 91.5, y: 23.4, text: "Ruben pèse lourd…" },
    // 6. La montée.
    { x: 86.5, y: 13.5, text: "La montée" },
    // 7. Le tableau électrique: what lights each grille.
    { x: 62, y: 11.6, text: "Le tableau électrique" },
    { x: 67, y: 12.45, text: "A ou B" },
    { x: 57, y: 12.45, text: "pas A" },
    { x: 48, y: 12.45, text: "C et pas B" },
    // 8. La démo.
    { x: 31, y: 12.6, text: "La régie" },
    { x: 31, y: 19.6, text: "L'estrade" },
    { x: 9.3, y: 15.0, text: "Le bureau du jury" },
    { x: 9.3, y: 15.8, text: "Projo, Wi-Fi," },
    { x: 9.3, y: 16.6, text: "pas de mise à jour" },
  ],
};
