/**
 * Défi 18, « Le Tunnel à pics » (→, wall, dark): three tunnels two cells high under a ceiling of
 * spikes, so nobody jumps in them; belts pulling back, floors that crumble under the team, a wall
 * chasing it. Notes: docs/coop-levels/defis.md. Bot solution: defi18.solution.ts.
 *
 * - Tunnel 1 (x 15-26): a belt pulling back (x 16-25). Walk against it, don't jump.
 * - La plaque (x 37-38, 3: Ruben and a friend, 3 s) opens the gate into tunnel 2 (x 41).
 * - Tunnel 2 (x 41-54): a floor that crumbles 1.8 s after the first step (x 45-50), over acid:
 *   the whole team across bunched up, at once. Then the flag (x 56-61).
 * - Tunnel 3 (x 63-84), in the dark: the belt again, then another crumbling floor (x 76-81).
 */
import type { CoopLevelDef } from "../levelFormat";

const crumble = { kind: "crumble", delay: 1.8, back: 2.5 } as const;

export const defi18: CoopLevelDef = {
  id: "defi18",
  name: "Le Tunnel à pics",
  quote: "Baissez la tête. Ne sautez pas.",
  tags: "→ horizontal · pics au plafond · tapis · effondrement · noir · mur",
  rows: [
    "################################################################################################", // 0
    "################################################################################################", // 1
    "################################################################################################", // 2
    "################################################################################################", // 3
    "#..............############..............##############........######################..........#", // 4
    "#..............############..............##############........######################..........#", // 5
    "#..............############..............##############........######################..........#", // 6
    "#..............############..............##############........######################..........#", // 7
    "#..............############..............##############........######################..........#", // 8
    "#..............xxxxxxxxxxxx..............yyyyyyyyyyyyyy........zzzzzzzzzzzzzzzzzzzzzz..........#", // 9
    "#........................................g..............FFFFFF..............................D..#", // 10
    "#.S......................................g..............FFFFFF..............................D..#", // 11
    "################<<<<<<<<<<###########pp######cccccc#############(((((((((###dddddd##############", // 12
    "#############################################~~~~~~#########################~~~~~~##############", // 13
    "################################################################################################", // 14
  ],
  legend: {
    x: { kind: "spikes", dir: "down" },
    y: { kind: "spikes", dir: "down" },
    z: { kind: "spikes", dir: "down" },
    "<": { kind: "belt", dir: -1 },
    "(": { kind: "belt", dir: -1 },
    p: { kind: "plate", need: 3, timer: 3, link: "porte" },
    g: { kind: "gate", link: "porte" },
    c: crumble,
    d: crumble,
    F: { kind: "flag", wall: 40 },
  },
  deadline: { x0: -3, delay: 5, speed: { "2": 1.8, "3+": 1.8 } },
  dark: [{ x: 63, y: 4, w: 32, h: 9 }],
  lamps: [{ x: 92.5, y: 9, r: 2 }],
  signs: [
    { x: 8, y: 8, text: "Dans le tunnel, on ne saute pas !" },
    { x: 34, y: 8, text: "Ruben + un ami sur la plaque" },
    { x: 37.5, y: 6.5, text: "3, 2, 1… on y va !" },
    { x: 58.5, y: 7, text: "Le sol tombe : passez groupés" },
    { x: 92.5, y: 8.3, text: "Sortie", print: true },
  ],
};
