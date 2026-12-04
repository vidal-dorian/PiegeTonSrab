/**
 * Bot solution of Défi 12 « Le Grand Huit » (defi12.ts): its course's sections, in order.
 */
import type { CoopSolution } from "../bots";
import { dash, door, ferry, lift, lineUp, onFlag, swing } from "./defiCourse";

export const solution: CoopSolution = (n) => [
  ...ferry("1. the ferry", n, "a", 16),
  dash("2. to the lift", n, 65.5, 60.9, { stagger: 0.03 }),
  lineUp("3. Ruben in front", 65.5, { tol: 0.3 }),
  ...lift("4. the lift", n, "c", 49, 82.5, 74.5),
  ...swing("5. the swing", n, "d", 92),
  onFlag("6. the flag: everyone on it", 128.4, 1),
  dash("7. to the ferry", n, 150.4, 145.8, { stagger: 0.03 }),
  lineUp("8. Ruben in front", 150.4, { tol: 0.3 }),
  ...ferry("9. the ferry", n, "g", 152),
  ...swing("10. the swing", n, "h", 190),
  ...lift("11. the lift", n, "i", 39, 238.5, 230.5),
  onFlag("12. the flag: everyone on it", 250.4, 2),
  ...swing("13. the swing", n, "k", 260),
  dash("14. to the lift", n, 305.5, 300.9, { stagger: 0.03 }),
  lineUp("15. Ruben in front", 305.5, { tol: 0.3 }),
  ...lift("16. the lift", n, "m", 29, 322.5, 314.5),
  ...ferry("17. the ferry", n, "n", 332),
  onFlag("18. the flag: everyone on it", 372.4, 3),
  ...lift("19. the lift", n, "p", 19, 396.5, 388.5),
  dash("20. to the swing", n, 418.4, 413.8, { stagger: 0.03 }),
  lineUp("21. Ruben in front", 418.4, { tol: 0.3 }),
  ...swing("22. the swing", n, "r", 420),
  dash("23. to the flag", n, 464.4, 459.8),
  lineUp("24. Ruben in front", 464.4, { tol: 0.3 }),
  onFlag("25. the flag: everyone on it", 464.4, 4),
  ...ferry("26. the ferry", n, "t", 474),
  dash("27. to the lift", n, 523.5, 518.9, { stagger: 0.03 }),
  lineUp("28. Ruben in front", 523.5, { tol: 0.3 }),
  ...lift("29. the lift", n, "v", 9, 540.5, 532.5),
  ...swing("30. the swing", n, "w", 550),
  door(),
];
