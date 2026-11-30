/**
 * The campaign's recap (« Semestre validé ! »), shown on the end card of its last level, the
 * finale's « Soutenance 3/3 · La démo »: every level this team cleared since the story started, with
 * its attempts and its time, the totals, and the titles awarded from each player's numbers summed
 * over the campaign (« Le Redoublant » with the wall's catches, if it ever caught anyone).
 *
 * The log is the shared CoopCampaign (campaign.ts). Online it is the server's, sent with every end
 * card (the same for every player, whoever reloaded or joined late); the local dev mode keeps its
 * own, one per page (LOCAL_CAMPAIGN). This module only lays it out for the card; tested in
 * campaignRecap.test.ts.
 */
import { campaignTitles, emptyCampaign, type CoopCampaign, type CoopLevelDef, type CoopTitleId } from "@game/shared/coop";
import { attemptsText, formatDuration, levelLabel } from "./ui/coopText";

/** The campaign's last level: winning it shows the recap. */
export const CAMPAIGN_FINALE = "coop10c";

/** The local dev mode's campaign: one per page (its colours are 0xRRGGBB). */
export const LOCAL_CAMPAIGN: CoopCampaign = emptyCampaign();

export interface Person {
  name: string;
  /** 0xRRGGBB. */
  color: number;
}

export interface RecapLevelRow {
  label: string;
  attempts: number;
  seconds: number;
  /** How many times the team cleared it (summed into attempts and seconds). */
  plays: number;
}

export interface RecapView {
  levels: RecapLevelRow[];
  total: { levels: number; attempts: number; seconds: number };
  /** The titles of the campaign, in the end card's order, « Le Redoublant » last. */
  titles: Array<{ id: CoopTitleId; name: string; value: string; holders: Person[] }>;
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n > 1 ? many : one}`;
}

/**
 * The recap as the card shows it: the levels in campaign order (`levels`; a level outside it after
 * them, in the order they were cleared), the totals, and the campaign's titles. `color` turns a
 * person's colour as the log holds it into 0xRRGGBB (online: a seat index).
 */
export function recapView(c: CoopCampaign, levels: readonly CoopLevelDef[], color: (c: number) => number = (x) => x): RecapView {
  const order = (id: string, k: number) => {
    const i = levels.findIndex((l) => l.id === id);
    return i >= 0 ? i : levels.length + k;
  };
  const levelRows = c.levels
    .map((l, k) => ({ l, o: order(l.levelId, k) }))
    .sort((a, b) => a.o - b.o)
    .map(({ l }) => {
      const def = levels.find((d) => d.id === l.levelId);
      return { label: def ? levelLabel(levels, def) : l.levelId, attempts: l.attempts, seconds: l.seconds, plays: l.plays };
    });
  const total = {
    levels: levelRows.length,
    attempts: levelRows.reduce((n, r) => n + r.attempts, 0),
    seconds: levelRows.reduce((n, r) => n + r.seconds, 0),
  };
  const people: Person[] = c.people.map((p) => ({ name: p.name, color: color(p.color) }));
  const titles = campaignTitles(c).map((t) => ({ id: t.id, name: t.name, value: t.value, holders: t.holders.flatMap((i) => (people[i] ? [people[i]!] : [])) }));
  return { levels: levelRows, total, titles };
}

/** The recap's totals: "12 niveaux · 37 essais · 18 min 05". */
export function recapTotalText(total: RecapView["total"]): string {
  return `${plural(total.levels, "niveau", "niveaux")} · ${plural(total.attempts, "essai", "essais")} · ${formatDuration(total.seconds)}`;
}

/** One level's line: "du premier coup · 42 s", "en 3 essais · 1 min 05 (2 fois)". */
export function recapLevelText(row: RecapLevelRow): string {
  const plays = row.plays > 1 ? ` (${row.plays} fois)` : "";
  return `${row.plays > 1 ? plural(row.attempts, "essai", "essais") : attemptsText(row.attempts)} · ${formatDuration(row.seconds)}${plays}`;
}
