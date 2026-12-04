/**
 * Défi 7, « Les Caisses » (→): two crates only Ruben moves alone, a floor only he breaks, and a belt
 * that carries everyone back into a deadly gap. Notes: docs/coop-levels/defis.md. Bot solution:
 * defi07.solution.ts.
 *
 * - La première caisse (x 8): Ruben pushes it against the wall (top 10), everyone steps up on it.
 * - Le plancher fragile (x 22-24, over a deadly pit): it holds a friend but never Ruben: he jumps.
 * - Le tapis (x 34-51): it runs left, to the deadly gap at x 31-33. Nobody stops on it.
 * - La seconde caisse (x 54): Ruben pushes it against the tower (top 6, 4 high), climbs on it, and
 *   from there it is a 2-tower and a haul; the door is on the tower.
 */
import type { CoopLevelDef } from "../levelFormat";

export const defi07: CoopLevelDef = {
  id: "defi07",
  name: "Les Caisses",
  quote: "Ruben, tu es le seul à pouvoir pousser ça.",
  tags: "→ horizontal · caisses · tapis · sol fragile",
  rows: [
    "################################################################################", // 0
    "################################################################################", // 1
    "################################################################################", // 2
    "#..............................................................................#", // 3
    "#..........................................................................D...#", // 4
    "#..........................................................................D...#", // 5
    "#..........................................................#####################", // 6
    "#..........................................................#####################", // 7
    "#..........................................................#####################", // 8
    "#.....................................................E....#####################", // 9
    "#................#####fff######...<<<<<<<<<<<<<<<<<<############################", // 10
    "#................#####...######...##############################################", // 11
    "#.S.....C........#####~~~######~~~##############################################", // 12
    "################################################################################", // 13
    "################################################################################", // 14
    "################################################################################", // 15
  ],
  legend: {
    C: { kind: "crate", need: 2 },
    E: { kind: "crate", need: 2 },
    f: { kind: "fragile", heavy: true },
    "<": { kind: "belt", dir: -1 },
  },
  signs: [
    { x: 8, y: 8.5, text: "Ruben pousse la caisse" },
    { x: 23, y: 7.5, text: "Fragile ! Ruben, saute !" },
    { x: 42, y: 7.5, text: "Le tapis recule : on ne s'arrête pas !" },
    { x: 56, y: 5.5, text: "La caisse, puis la courte échelle" },
    { x: 75.5, y: 2.6, text: "Sortie", print: true },
  ],
};
