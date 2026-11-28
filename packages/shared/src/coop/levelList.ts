/**
 * The co-op campaign, in order: Ruben's semester at the IUT de Rodez. Levels join as they are
 * designed and checked by the bots at 2 to 5 players (docs/coop-levels.md).
 */
import type { CoopLevelDef } from "./levelFormat";
import { coop01 } from "./levels/coop01";
import { coop02 } from "./levels/coop02";
import { coop03 } from "./levels/coop03";
import { coop04 } from "./levels/coop04";
import { coop05 } from "./levels/coop05";
import { coop06 } from "./levels/coop06";
import { coop07 } from "./levels/coop07";
import { coop08 } from "./levels/coop08";
import { coop09 } from "./levels/coop09";
import { coop10a } from "./levels/coop10a";
import { coop10b } from "./levels/coop10b";
import { coop10c } from "./levels/coop10c";

export const COOP_LEVELS: readonly CoopLevelDef[] = [
  coop01,
  coop02,
  coop03,
  coop04,
  coop05,
  coop06,
  coop07,
  coop08,
  coop09,
  coop10a,
  coop10b,
  coop10c,
];
