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
 *    pan r drops back 4 under him; with a friend on the project (3 against 2) the bridge holds him.
 *    Over pan r the room is 2 high only at x 13, then the crawl (x 14-18) is 1 high: nobody hops over
 *    the pan. Pan r is `hover` (a body in the air just over it still weighs on it, so hopping on it
 *    or hanging from the rope over it does not let the project raise it) and fast (`speed` 20: no
 *    moment to run across it while it sinks). F0, the far end of the chain, stands on the project;
 *    Ruben crosses first, the others follow in chain order, F0 last: the queue in the crawl is the
 *    chain, Ruben at the front.
 * 3. « Ça vole haut, votre projet ? » (x 19-22): Ruben walks out of the mouth (x 19, 1 high, the
 *    switch k over it) and drops onto pad A (x 20; the pillar x 21 over the seesaw's middle stops
 *    him there). His neighbour takes the mouth and jumps into k: the shelf h goes, the heavy
 *    question c (need 6) falls 6 onto pad B (x 22, in its own shaft) and throws Ruben up the shaft
 *    over A. The rope to the queue caps the flight (feet 8.3, the desk's top is 9); Ruben steers
 *    left onto the jury's desk, by the key. The question weighs 6 so that Ruben, falling back after
 *    a miss, lifts it under 2: no endless seesaw, and no second shot (restart). Then Ruben hauls
 *    his neighbour up the shaft, the two of them the next one, F0 last, and everyone goes through
 *    the door at the desk's far end.
 */
import type { CoopLevelDef } from "../levelFormat";

export const coop10b: CoopLevelDef = {
  id: "coop10b",
  name: "Soutenance 2/3 · Les questions du jury",
  quote: "Euh… c'est une bonne question.",
  rows: [
    "#########################", // 0
    "########...............##", // 1
    "########...............##", // 2
    "########...............##", // 3
    "########...............##", // 4
    "########...............##", // 5
    "########...............##", // 6
    "########.D.............##", // 7
    "########.D........K...c##", // 8
    "####################.#h##", // 9
    "#.......p....#######.#.##", // 10
    "#.......p....###...k.#.##", // 11
    "#.S.....p...|........#.##", // 12
    "###########l#...####www##", // 13
    "###########.#...#########", // 14
    "###########.#...#########", // 15
    "###########.#...#########", // 16
    "###########.#rrr#########", // 17
    "#############...#########", // 18
    "#############...#########", // 19
    "#############...#########", // 20
    "#############...#########", // 21
    "#########################", // 22
  ],
  legend: {
    // 1. The project: Ruben pushes it alone onto pan l (2 against nothing: pan r rises 4).
    p: { kind: "crate", need: 2, weight: 2, label: "Projet" },
    // 2. The jury's balance: the heavier side goes the whole way (4). Pan r counts a body in the air
    //    just over it and moves fast.
    l: { kind: "pan", balance: "jury", step: 4, travel: 4, hover: true },
    r: { kind: "pan", balance: "jury", step: 4, travel: 4, speed: 20, hover: true },
    // 3. The question on its shelf, released by the switch above the mouth; the seesaw under it.
    k: { kind: "switch" },
    h: { kind: "shelf", group: "A" },
    c: { kind: "crate", need: 6, weight: 10 },
    w: { kind: "seesaw", travel: 0.2, sink: 0.45 },
  },
  signs: [
    // 1. On the wall over the start room, and under its floor (clear of the name labels).
    { x: 4.6, y: 8.5, text: "Question 1 :" },
    { x: 4.6, y: 9.3, text: "il pèse combien, votre projet ?" },
    { x: 6.5, y: 14.5, text: "Ruben pousse comme deux" },
    // 2. Over the crawl, and under pan r's pit.
    { x: 12.5, y: 4.6, text: "Question 2 :" },
    { x: 12.5, y: 5.4, text: "et Ruben, il passe comment ?" },
    { x: 10.5, y: 19.5, text: "Ruben pèse autant que le projet" },
    // 3. Over the pit; by the mouth (under the crawl); under the seesaw.
    { x: 15.5, y: 1.6, text: "Question 3 : ça vole haut ?" },
    { x: 19.6, y: 6.6, text: "Une seule question !" },
    { x: 16.0, y: 14.5, text: "Au bout : saute dans le bloc" },
    { x: 19.0, y: 17.2, text: "Ruben : pas de saut, tire à gauche" },
  ],
};
