/**
 * Bot solution of Défi 19 « L'Ascension » (defi19.ts): its course's sections, in order.
 */
import type { CoopSolution } from "../bots";
import { column, dash, door, lift, liftUp, lineUp, onFlag, wall, withoutRuben } from "./defiCourse";

export const solution: CoopSolution = (n) => [
  ...lift("1. the lift", n, "a", 188, 30.5, 22.5),
  column("2. the column of grilles, one column each", n, [40.9, 42.15, 43.4, 44.65, 45.9], 178, 54.5),
  ...lift("3. the lift", n, "g", 168, 78.5, 70.5),
  dash("4. to the column", n, 101, 96.4, { stagger: 0.03 }),
  lineUp("5. Ruben in front", 101, { tol: 0.3 }),
  column("6. the column of grilles, one column each", n, [102.9, 104.15, 105.4, 106.65, 107.9], 158, 116.5),
  ...wall("7. the wall: « 3, 2, 1, saute ! »", n, 125.45, 128, 155, 132.5),
  onFlag("8. the flag: everyone on it", 144.4, 1),
  ...lift("9. the lift", n, "o", 145, 168.5, 160.5),
  column("10. the column of grilles, one column each", n, [178.9, 180.15, 181.4, 182.65, 183.9], 135, 192.5),
  dash("11. to the lift", n, 213.5, 208.9, { stagger: 0.03 }),
  lineUp("12. Ruben in front", 213.5, { tol: 0.3 }),
  ...lift("13. the lift", n, "v", 125, 230.5, 222.5),
  column("14. the column of grilles, one column each", n, [240.9, 242.15, 243.4, 244.65, 245.9], 115, 254.5),
  onFlag("15. the flag: everyone on it", 266.4, 2),
  column("16. the column of grilles, one column each", n, [276.9, 278.15, 279.4, 280.65, 281.9], 105, 290.5),
  ...wall("17. the wall: « 3, 2, 1, saute ! »", n, 299.45, 302, 102, 306.5),
  ...lift("18. the lift", n, "I", 92, 330.5, 322.5),
  dash("19. to the column", n, 353, 348.4, { stagger: 0.03 }),
  lineUp("20. Ruben in front", 353, { tol: 0.3 }),
  column("21. the column of grilles, one column each", n, [354.9, 356.15, 357.4, 358.65, 359.9], 82, 368.5),
  onFlag("22. the flag: everyone on it", 380.4, 3),
  column("23. the column of grilles, one column each", n, [390.9, 392.15, 393.4, 394.65, 395.9], 72, 404.5),
  ...lift("24. the lift", n, "Y", 62, 428.5, 420.5),
  dash("25. to the column", n, 451, 446.4, { stagger: 0.03 }),
  lineUp("26. Ruben in front", 451, { tol: 0.3 }),
  column("27. the column of grilles, one column each", n, [452.9, 454.15, 455.4, 456.65, 457.9], 52, 466.5),
  ...wall("28. the wall: « 3, 2, 1, saute ! »", n, 475.45, 478, 49, 482.5),
  onFlag("29. the flag: everyone on it", 494.4, 4),
  ...lift("30. the lift", n, "6", 39, 518.5, 510.5),
  column("31. the column of grilles, one column each", n, [528.9, 530.15, 531.4, 532.65, 533.9], 29, 542.5),
  dash("32. to the lift", n, 563.5, 558.9, { stagger: 0.03 }),
  lineUp("33. Ruben in front", 563.5, { tol: 0.3 }),
  ...lift("34. the lift", n, "δ", 19, 580.5, 572.5),
  column("35. the column of grilles, one column each", n, [590.9, 592.15, 593.4, 594.65, 595.9], 9, 604.5),
  door(),
];

export const shortcuts: Record<string, CoopSolution> = {
  "the lift without Ruben": (n) => [
      withoutRuben("ATTEMPT: the friends on the lift, not Ruben", 15.6, liftUp("a", 188)),
  ],
};
