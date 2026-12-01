/**
 * Level 10b, "Soutenance 2/3 · Les questions du jury": the weights in the spotlight, the patterns of
 * levels 3-5 chained (the project crate, the balance, the catapult). Each beat is one of the jury's
 * questions. Notes: docs/coop-levels/coop10b.md. Rows are y (top 0); "floor top 13" means feet at 13.
 *
 * 1. « Il pèse combien, votre projet ? » (x 1-12, the 3-high start room, floor top 13): the project
 *    p (a 1x3 crate, need 2, weight 2) fills the room's height, so nobody gets past it; Ruben pushes
 *    it (he pushes like two) onto pan l (x 11), against the crate stop at x 12. Pan l sinks 4 (the
 *    project's top is then a notch 1 under the floor) and pan r (x 13-15) rises from the bottom of
 *    its pit flush with the floor: a bridge.
 * 2. « Et Ruben, il passe comment ? »: Ruben weighs the project's 2. Alone on pan r he ties it and
 *    pan r drops back 3.5 under him (onto its `stop`: 0.5 over the pit's bottom, so a friend who
 *    falls in with him climbs out by his head, Ruben alone cannot); with a friend on the project (3
 *    against 2) the bridge holds him, and it counts at most 2 (`cap`): friends stepping onto it
 *    behind him do not tie it. The project's column (x 11-12) is 4 high, the step on the desk over
 *    it: from the floor between the pans one jumps back onto the risen project (pan l 3 again).
 *    Over pan r the crawl is 1 high (nobody hops over the pan, nor out of its pit). Both pans are
 *    `hover` (a body in the air just over a pan still weighs on it, so hopping on pan r or in the
 *    notch does not let the balance move; and something straddling a pan's edge and the floor holds
 *    the balance instead of dithering) and pan r is fast (`speed` 20: no moment to run across it
 *    while it sinks). F0, the far end of the chain, stands on the project; Ruben crosses first, the
 *    others follow in chain order, F0 last: the queue in the crawl is the chain, Ruben at the front.
 *    The crawl is 2 high over x 16-20, where a friend who crossed first hops back over Ruben; it is
 *    long enough that a friend hauling Ruben forward out of pan r's pit has him out before he
 *    reaches pad A (no hauler pinned against the pillar, no Ruben hanging under the far lip).
 * 3. « Ça vole haut, votre projet ? » (x 21-24): Ruben walks out of the mouth (x 21, 1 high, the
 *    switch k over it) and steps down 0.45 onto pad A (x 22; the seesaw `sink`s 0.45 under its row,
 *    travel 0.2; the pillar x 23 over its middle stops him there). He cannot walk back up into the
 *    1-high mouth, and on pad A his head is over the mouth's floor: his neighbour, in the mouth, is
 *    blocked beside him and never overhangs his shaft. « Vas-y ! »: the neighbour jumps into k, the
 *    shelf h goes, the heavy question c (need 6, weight 10) falls onto pad B (x 24, in its own shaft)
 *    and throws Ruben up the shaft over A. The rope to the neighbour caps the flight (feet 7.9-8.4,
 *    the desk's top is 9); Ruben, holding left, lands on the jury's desk by the key. The question
 *    weighs 10 so that Ruben, falling back after a miss, bounces it 1.5 at most: no endless seesaw.
 *    It is a guided bar (`rack`): 1.5 s after it dropped it is back on its shelf (a closed niche at
 *    the desk room's end) and the switch is re-armed: a miss, an early press or a hop into the switch
 *    costs a retry, not a restart. Raised, pad A is 0.25 under the mouth's floor:
 *    Ruben hauls his neighbour out of the mouth and up the shaft, the two of them the next one, F0
 *    last, and everyone goes through the door at the desk's far end.
 *
 * Traps (2026-12-01), both in the desk room, the level's last part (beats 1-2 kill nothing):
 * spikes on the pillar's top (x 23, row 7, the 1-wide ledge right of Ruben's shaft), where a Ruben
 * who steers → instead of ← at the top of his flight lands (his feet clear it by 0.1); and the
 * jury's lamp, a block hung from the ceiling over the step on the way to the door (x 8-14, rows
 * 1-4) with spikes under it over x 10-14 (strip 5-5.45): the step is climbed with a hop, a full
 * jump meets them.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop10b: CoopLevelDef = {
  id: "coop10b",
  name: "Soutenance 2/3 · Les questions du jury",
  quote: "Euh… c'est une bonne question.",
  rows: [
    "###########################", // 0
    "###############.........###", // 1
    "###############.........###", // 2
    "###############.........###", // 3
    "###############.........###", // 4
    "########..vvvvv.........###", // 5
    "########................###", // 6
    "########.D.............^###", // 7
    "########.D.##.......K..#c##", // 8
    "###########..#########.#h##", // 9
    "#.......p....#########.#.##", // 10
    "#.......p....###.....k.#.##", // 11
    "#.S.....p...|..........#.##", // 12
    "###########l#...######www##", // 13
    "###########.#...###########", // 14
    "###########.#...###########", // 15
    "###########.#...###########", // 16
    "###########.#rrr###########", // 17
    "###########################", // 18
    "###########################", // 19
    "###########################", // 20
    "###########################", // 21
    "###########################", // 22
  ],
  legend: {
    // 1. The project: Ruben pushes it alone onto pan l (2 against nothing: pan r rises 4).
    p: { kind: "crate", need: 2, weight: 2, label: "Projet" },
    // 2. The jury's balance: the heavier side goes the whole way (4). Both pans count a body in the
    //    air just over them and hold at a straddled edge; pan r moves fast.
    //    No beam or ropes drawn: the pans are set in floors (pan l's rope would run up its column).
    l: { kind: "pan", balance: "jury", step: 4, travel: 4, hover: true, beam: false },
    //    Pan r: dropped, it rests 0.5 over its pit's bottom (`stop`), and it counts at most Ruben's 2
    //    (`cap`, its counter then reads « 2 max »).
    r: { kind: "pan", balance: "jury", step: 4, travel: 4, speed: 20, hover: true, stop: 0.5, cap: 2 },
    // 3. The question on its shelf, released by the switch above the mouth; the seesaw under it, its
    //    plank 0.45 under its row (pad A level 13.45, Ruben on it 13.65, raised 13.25).
    //    `perJump`: a friend left hanging under it on the rope (a haul stopped halfway out of the
    //    mouth) hits it once, not every cooldown: the question does not drop and come back for ever.
    k: { kind: "switch", perJump: true },
    h: { kind: "shelf", group: "A" },
    //    The question is a guided bar (`rack`): 1.5 s after it dropped it is back on its shelf and the
    //    switch re-armed, so a miss is a retry. Its home is a closed niche (nobody falls into its shaft).
    c: { kind: "crate", need: 6, weight: 10, rack: { link: "question", after: 1.5, say: "Le jury repose sa question : on réessaie !" } },
    w: { kind: "seesaw", travel: 0.2, sink: 0.45 },
    // Traps (2026-12-01). The jury's lamp: a block hung from the desk room's ceiling (x 8-14, rows
    // 1-4) with spikes under it over x 10-14 (strip 5-5.45), above the step on the way to the door.
    // A full jump from the desk (head 5.1) or any jump over 1.75 from the step meets them; the hop
    // that climbs the 1-high step (1.1-2.75 from the desk) and walking under them are safe.
    v: { kind: "spikes", dir: "down" },
  },
  signs: [
    // 1. On the wall over the start room, and under its floor (clear of the name labels).
    { x: 4.6, y: 8.5, text: "Question 1 :" },
    { x: 4.6, y: 9.3, text: "il pèse combien, votre projet ?" },
    { x: 6.5, y: 14.5, text: "Ruben pousse comme deux" },
    // 2. Under the start room's floor, beside pan r's pit.
    { x: 6.5, y: 16.6, text: "Question 2 :" },
    { x: 6.5, y: 17.4, text: "et Ruben, il passe comment ?" },
    { x: 6.5, y: 18.6, text: "Ruben pèse autant que le projet" },
    { x: 6.5, y: 19.6, text: "Dans le tunnel : Ruben devant" },
    // Under pan r's pit: the way out when it dropped with more than Ruben in it.
    { x: 14.5, y: 18.6, text: "Tombés avec Ruben ?\nGrimpez sur sa tête !" },
    // 3. In the jury's room; by the mouth (under the crawl); under the seesaw.
    { x: 18.5, y: 3.6, text: "Question 3 : ça vole haut ?" },
    { x: 16.5, y: 6.6, text: "Raté ? Le jury repose la question." },
    // Traps (2026-12-01): on the jury's lamp (the block over the step), and over the pillar's top.
    { x: 11.5, y: 2.6, text: "Lampe du jury :" },
    { x: 11.5, y: 3.45, text: "pas de grand saut !" },
    { x: 21.5, y: 5.6, text: "À droite ? Ça pique !" },
    { x: 22.3, y: 14.9, text: "Au bout : saute dans le bloc\nquand Ruben dit « Vas-y ! »\npuis ne bouge plus" },
    { x: 22.3, y: 17.2, text: "Ruben : pas de saut, tiens ←" },
  ],
};
