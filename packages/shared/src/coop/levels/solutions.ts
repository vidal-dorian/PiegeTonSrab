/**
 * The bot solution of every campaign level (check-coop-level.ts and coopLevels.test.ts), kept out
 * of the game's bundle: the game only imports the levels (levelList.ts).
 *
 * `shortcuts` are attempts that must fail: a towers-and-hauling route that skips the level's idea,
 * a jump that must be too long... Each one documents a way round the puzzle that the level closes.
 * The phase that tries the forbidden move is named "ATTEMPT: ...": the shortcut must fail there,
 * not in a later phase (a later failure would hide an attempt that worked).
 *
 * `recoveries` are the other way round: a mistake a team will make (a crate left one cell short,
 * someone in a hole) and the way back, played to the end. They must finish: no mistake soft-locks
 * the level.
 */
import type { CoopSolution } from "../bots";
import { shortcuts as coop01Shortcuts, solution as coop01Solution } from "./coop01.solution";
import { shortcuts as coop02Shortcuts, solution as coop02Solution } from "./coop02.solution";
import { shortcuts as coop03Shortcuts, solution as coop03Solution } from "./coop03.solution";
import { recoveries as coop04Recoveries, shortcuts as coop04Shortcuts, solution as coop04Solution } from "./coop04.solution";
import { shortcuts as coop05Shortcuts, solution as coop05Solution } from "./coop05.solution";
import { recoveries as coop06Recoveries, shortcuts as coop06Shortcuts, solution as coop06Solution } from "./coop06.solution";
import { recoveries as coop07Recoveries, shortcuts as coop07Shortcuts, solution as coop07Solution } from "./coop07.solution";
import { recoveries as coop08Recoveries, shortcuts as coop08Shortcuts, solution as coop08Solution } from "./coop08.solution";
import { recoveries as coop09Recoveries, shortcuts as coop09Shortcuts, solution as coop09Solution } from "./coop09.solution";
import { recoveries as coop10aRecoveries, shortcuts as coop10aShortcuts, solution as coop10aSolution } from "./coop10a.solution";
import { recoveries as coop10bRecoveries, shortcuts as coop10bShortcuts, solution as coop10bSolution } from "./coop10b.solution";
import { recoveries as coop10cRecoveries, shortcuts as coop10cShortcuts, solution as coop10cSolution } from "./coop10c.solution";
import { solution as defi01Solution } from "./defi01.solution";
import { shortcuts as defi02Shortcuts, solution as defi02Solution } from "./defi02.solution";
import { solution as defi03Solution } from "./defi03.solution";
import { shortcuts as defi04Shortcuts, solution as defi04Solution } from "./defi04.solution";
import { solution as defi05Solution } from "./defi05.solution";
import { shortcuts as defi06Shortcuts, solution as defi06Solution } from "./defi06.solution";
import { shortcuts as defi07Shortcuts, solution as defi07Solution } from "./defi07.solution";
import { solution as defi08Solution } from "./defi08.solution";
import { shortcuts as defi09Shortcuts, solution as defi09Solution } from "./defi09.solution";
import { shortcuts as defi10Shortcuts, solution as defi10Solution } from "./defi10.solution";
import { shortcuts as defi11Shortcuts, solution as defi11Solution } from "./defi11.solution";
import { solution as defi12Solution } from "./defi12.solution";
import { shortcuts as defi13Shortcuts, solution as defi13Solution } from "./defi13.solution";
import { shortcuts as defi14Shortcuts, solution as defi14Solution } from "./defi14.solution";
import { shortcuts as defi15Shortcuts, solution as defi15Solution } from "./defi15.solution";
import { solution as defi16Solution } from "./defi16.solution";
import { shortcuts as defi17Shortcuts, solution as defi17Solution } from "./defi17.solution";
import { shortcuts as defi18Shortcuts, solution as defi18Solution } from "./defi18.solution";
import { shortcuts as defi19Shortcuts, solution as defi19Solution } from "./defi19.solution";
import { shortcuts as defi20Shortcuts, solution as defi20Solution } from "./defi20.solution";

export interface LevelSolutions {
  solution: CoopSolution;
  shortcuts?: Record<string, CoopSolution>;
  recoveries?: Record<string, CoopSolution>;
}

export const COOP_SOLUTIONS: Record<string, LevelSolutions> = {
  coop01: { solution: coop01Solution, shortcuts: coop01Shortcuts },
  coop02: { solution: coop02Solution, shortcuts: coop02Shortcuts },
  coop03: { solution: coop03Solution, shortcuts: coop03Shortcuts },
  coop04: { solution: coop04Solution, shortcuts: coop04Shortcuts, recoveries: coop04Recoveries },
  coop05: { solution: coop05Solution, shortcuts: coop05Shortcuts },
  coop06: { solution: coop06Solution, shortcuts: coop06Shortcuts, recoveries: coop06Recoveries },
  coop07: { solution: coop07Solution, shortcuts: coop07Shortcuts, recoveries: coop07Recoveries },
  coop08: { solution: coop08Solution, shortcuts: coop08Shortcuts, recoveries: coop08Recoveries },
  coop09: { solution: coop09Solution, shortcuts: coop09Shortcuts, recoveries: coop09Recoveries },
  coop10a: { solution: coop10aSolution, shortcuts: coop10aShortcuts, recoveries: coop10aRecoveries },
  coop10b: { solution: coop10bSolution, shortcuts: coop10bShortcuts, recoveries: coop10bRecoveries },
  coop10c: { solution: coop10cSolution, shortcuts: coop10cShortcuts, recoveries: coop10cRecoveries },
  defi01: { solution: defi01Solution },
  defi02: { solution: defi02Solution, shortcuts: defi02Shortcuts },
  defi03: { solution: defi03Solution },
  defi04: { solution: defi04Solution, shortcuts: defi04Shortcuts },
  defi05: { solution: defi05Solution },
  defi06: { solution: defi06Solution, shortcuts: defi06Shortcuts },
  defi07: { solution: defi07Solution, shortcuts: defi07Shortcuts },
  defi08: { solution: defi08Solution },
  defi09: { solution: defi09Solution, shortcuts: defi09Shortcuts },
  defi10: { solution: defi10Solution, shortcuts: defi10Shortcuts },
  defi11: { solution: defi11Solution, shortcuts: defi11Shortcuts },
  defi12: { solution: defi12Solution },
  defi13: { solution: defi13Solution, shortcuts: defi13Shortcuts },
  defi14: { solution: defi14Solution, shortcuts: defi14Shortcuts },
  defi15: { solution: defi15Solution, shortcuts: defi15Shortcuts },
  defi16: { solution: defi16Solution },
  defi17: { solution: defi17Solution, shortcuts: defi17Shortcuts },
  defi18: { solution: defi18Solution, shortcuts: defi18Shortcuts },
  defi19: { solution: defi19Solution, shortcuts: defi19Shortcuts },
  defi20: { solution: defi20Solution, shortcuts: defi20Shortcuts },
};
