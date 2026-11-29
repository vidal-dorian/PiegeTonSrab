/**
 * Level 10b, "Soutenance 2/3 · Les questions du jury": the weights in the spotlight, the patterns of
 * levels 3-5 chained (the project crate, the balance, the catapult). Each beat is one of the jury's
 * questions. Notes: docs/coop-levels/coop10b.md. Rows are y (top 0); "floor top 13" means feet at 13.
 *
 * 1. « Il pèse combien, votre projet ? » (x 1-12, the 3-high start room, floor top 13): the project
 *    p (a 1x3 crate, need 2, weight 2) fills the room's height, so nobody gets past it; Ruben pushes
 *    it (he pushes like two) onto pan l (x 11), against the crate stop. Pan l sinks 4 (the project's
 *    top is then a notch 1 under the floor) and pan r (x 13-14) rises flush with the crawl: a bridge.
 * 2. « Et Ruben, il passe comment ? »: Ruben weighs the project's 2. Alone on pan r he ties it and
 *    sinks 4 into its pit; with a friend on the project (3 against 2) the bridge holds him. The
 *    crawl after pan r is 1 high (nobody hops over the pan) and 2 long (nobody hauls Ruben out of the
 *    pit: the rope does not reach that far), and pan r `waits` while a body is in the air above it
 *    (a Ruben hopping on the spot no longer lets the project raise it under him). F0, the far end
 *    of the chain, stands on the project; Ruben crosses first, the others follow in chain order,
 *    F0 last: the queue in the crawl is the chain, Ruben at the front.
 * 3. « Ça vole haut, votre projet ? » (x 17-20): Ruben walks out of the mouth (x 17, 1 high) and
 *    drops onto pad A (x 18; the pillar over the seesaw's cap stops him there). His neighbour takes
 *    the mouth and jumps into the switch k above it: the shelf h goes, the heavy question c (need 6)
 *    falls 5 onto pad B (x 20, in its own shaft) and throws Ruben 8. The rope to the anchor caps the
 *    flight (feet 8.3, the desk's top is 9); Ruben steers left onto the jury's desk, onto the key.
 *    The question weighs 6 so that Ruben, falling back after a miss, lifts it under 1.5: no endless
 *    seesaw. Then Ruben hauls his neighbour up the face beside the mouth, the two of them the next
 *    one, F0 last, and everyone goes through the door at the desk's far end.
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
    "#.......p....######k.#.##", // 11
    "#.S.....p...|........#.##", // 12
    "###########l#...####.#.##", // 13
    "###########.#...####.#.##", // 14
    "###########.#...####www##", // 15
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
    // 2. The jury's balance: the heavier side goes the whole way (4). Pan r holds still while
    //    someone is in the air above it.
    l: { kind: "pan", balance: "jury", step: 4, travel: 4 },
    r: { kind: "pan", balance: "jury", step: 4, travel: 4, speed: 20, hover: true },
    // 3. The question on its shelf, released by the switch above the mouth; the seesaw under it.
    k: { kind: "switch" },
    h: { kind: "shelf", group: "A" },
    c: { kind: "crate", need: 6 },
    w: { kind: "seesaw" },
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
