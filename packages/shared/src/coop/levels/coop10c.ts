/**
 * Level 10c, "Soutenance 3/3 · La démo" (the end of the campaign): « Et maintenant… la démo. »
 * Ruben's revenge. Everything the semester taught, then the jury's terminal, where Ruben prompts
 * and, for the first time, it works. Winning it shows the campaign's end card (client,
 * `CAMPAIGN_FINALE`). Notes: docs/coop-levels/coop10c.md.
 *
 * Ruben spawns at the back of the line (`rubenSpawnsLeft`) and stays there: the team walks right
 * along floor 1, climbs at the far right, and walks back left along floor 2 to the jury. Rows are y
 * (top 0); "floor top 26" means feet at y 26.
 *
 * BEATS (filled in below once tuned).
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop10c: CoopLevelDef = {
  id: "coop10c",
  name: "Soutenance 3/3 · La démo",
  quote: "Et maintenant… la démo.",
  rubenSpawnsLeft: true,
  rows: [
    "####################################################################################################", // 0
    "####################################################################################################", // 1
    "####################################################################################################", // 2
    "####################################################################################################", // 3
    "####################################################################################################", // 4
    "####################################################################################################", // 5
    "####################################################################################################", // 6
    "####################################################################################################", // 7
    "####################################################################################################", // 8
    "####################################################################################################", // 9
    "####################################################################################################", // 10
    "#################################################################################...################", // 11
    "#################################################################################...################", // 12
    "#############################################..###......###.......###...............################", // 13
    "######..K....#oo.............vv...................CC.......BB........AA.........c...################", // 14
    "######.......#oo.............vv...................CC.......BB........AA.............################", // 15
    "######.......#ffffffpppppFFFFFFFFFFFFFFFFFhhh##ZZZ######YYY#######XXX############...################", // 16
    "######D......ejj......................uu.....##...######...#######...############.........z.....####", // 17
    "######D......ejj.....iiii.W....xxxxxx.uu.....##~~~######~~~#######~~~############...............####", // 18
    "###########################################################################################.....####", // 19
    "###############################......s..............rr..........................................####", // 20
    "###############################.....................rr....kkkkkk......llllll....................####", // 21
    "###############################........4567bbbbbbbb######################################mmT########", // 22
    "###############################......23............#################################################", // 23
    "#.........w....a.....qq...g..........111111........#################################################", // 24
    "#.S............a.....qq...g........................#################################################", // 25
    "###########################################........#################################################", // 26
    "###########################################........#################################################", // 27
    "###########################################........#################################################", // 28
    "####################################################################################################", // 29
  ],
  legend: {
    // 1. Le sas: the A wall ahead, the switch over the airlock's back.
    w: { kind: "switch" },
    a: { kind: "shelf", group: "A" },
    // 2. La question piège: Ruben's prompt, inverted, opens the grille for good.
    q: { kind: "terminal", prompt: "Garde la grille fermée", link: "question", set: "off", reply: "J'ai ouvert la grille en grand. C'était bien la question ?", keepOn: true },
    g: { kind: "gate", link: "question" },
    // 3. L'escalier (Les Partiels' staircase, the countdown).
    s: { kind: "switch" },
    "1": { kind: "shelf", group: "B" },
    "2": { kind: "shelf", group: "A", spareHeads: true },
    "3": { kind: "shelf", group: "A", spareHeads: true },
    "4": { kind: "shelf", group: "A", spareHeads: true },
    "5": { kind: "shelf", group: "A", spareHeads: true },
    "6": { kind: "shelf", group: "A", spareHeads: true },
    "7": { kind: "shelf", group: "A", spareHeads: true },
    b: { kind: "shelf", group: "A", spareHeads: true },
    // 4. Les pics: « Sors les pics », by Ruben, puts the first strip away for a while; the second
    // strip is out exactly while the first is away.
    r: { kind: "terminal", prompt: "Sors les pics", link: "pics", set: "off", timer: 5, reply: "J'ai rangé les pics. Enfin, la moitié." },
    k: { kind: "spikes", dir: "up", link: "pics" },
    l: { kind: "spikes", dir: "up", link: "pics", inverted: true },
    // 5. Le ressort: the saw over the spring goes into the wall while the minuterie runs.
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
    // 8. La démo: the hatch only Ruben breaks; the booth (la régie) over the stage (l'estrade).
    h: { kind: "fragile", heavy: true },
    f: { kind: "gate", link: "demo" },
    F: { kind: "gate", link: "demo" },
    p: { kind: "plate", need: "W-2", toggle: true, link: "wifi" },
    W: { kind: "saw", dy: -3, link: "wifi" },
    u: { kind: "terminal", prompt: "Annule la mise à jour", link: "maj", set: "off", reply: "Mise à jour lancée ! Plus que 47 minutes." },
    v: { kind: "terminal", prompt: "Annule la mise à jour", link: "maj", set: "off" },
    x: { kind: "spikes", dir: "up", link: "maj" },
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
    { x: 6, y: 22.6, text: "Soutenance : la démo de Ruben" },
  ],
};
