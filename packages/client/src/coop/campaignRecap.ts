/**
 * The campaign's recap (« Semestre validé ! »), shown on the end card of its last level, the
 * finale's « Soutenance 3/3 · La démo »: every level this team cleared in this session, with its
 * attempts and its time, the totals, and the titles summed over the campaign (« Le Redoublant »
 * with the wall's catches, if it ever caught anyone).
 *
 * It is built from what the end-of-level cards already carry (the server's coopCleared: attempts,
 * seconds and titles of each cleared level, each title with the number that earned it): a screen
 * adds every card it shows to the recap of its session, one per room link online (a player who
 * joined late sees the levels he played), one per page for the local dev mode. The host starting
 * the story again starts a new recap. Pure bookkeeping, tested in campaignRecap.test.ts.
 */
import { COOP_TITLE_ORDER, type CoopLevelDef, type CoopTitleId } from "@game/shared/coop";
import { attemptsText, formatDuration, levelLabel } from "./ui/coopText";

/** The campaign's last level: winning it shows the recap. */
export const CAMPAIGN_FINALE = "coop10c";

export interface Person {
  name: string;
  /** 0xRRGGBB. */
  color: number;
}

export interface RecapTitle {
  id: CoopTitleId;
  name: string;
  value: string;
  /** The number behind the value (CoopTitle.count). */
  count: number;
  holders: Person[];
}

/** One cleared level, as its end card told it. */
export interface RecapClear {
  levelId: string;
  attempts: number;
  seconds: number;
  titles: RecapTitle[];
}

export class CampaignRecap {
  readonly clears: RecapClear[] = [];

  /**
   * Adds a cleared level. The same card twice in a row (the server sends the last card again to a
   * player who reconnects between levels) counts once. Returns whether it was added.
   */
  add(c: RecapClear): boolean {
    const last = this.clears[this.clears.length - 1];
    if (last && last.levelId === c.levelId && last.attempts === c.attempts && last.seconds === c.seconds && sameTitles(last.titles, c.titles)) return false;
    this.clears.push(c);
    return true;
  }

  reset(): void {
    this.clears.length = 0;
  }
}

function sameTitles(a: readonly RecapTitle[], b: readonly RecapTitle[]): boolean {
  return a.length === b.length && a.every((t, i) => t.id === b[i]!.id && t.value === b[i]!.value && t.holders.map((h) => h.name).join() === b[i]!.holders.map((h) => h.name).join());
}

const recaps = new WeakMap<object, CampaignRecap>();

/** The recap of a session: `key` is the room link online, any object that lives as long as the page locally. */
export function recapFor(key: object): CampaignRecap {
  let r = recaps.get(key);
  if (!r) {
    r = new CampaignRecap();
    recaps.set(key, r);
  }
  return r;
}

/** The local dev mode's session: one per page. */
export const LOCAL_SESSION: object = {};

export interface RecapLevelRow {
  label: string;
  attempts: number;
  seconds: number;
  /** How many times the team cleared it in the session (summed into attempts and seconds). */
  plays: number;
}

export interface RecapView {
  levels: RecapLevelRow[];
  total: { levels: number; attempts: number; seconds: number };
  /** The titles summed over the campaign, in the end card's order, « Le Redoublant » last. */
  titles: Array<{ id: CoopTitleId; name: string; value: string; holders: Person[] }>;
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n > 1 ? many : one}`;
}

/** The campaign's value of a title held `count` in all (`times` levels). */
export function campaignTitleValue(id: CoopTitleId, count: number, times: number): string {
  switch (id) {
    case "hero":
      return times > 1 ? `a ouvert ${times} portes` : "a ouvert la porte";
    case "first":
      return times > 1 ? `entré le premier ${times} fois` : "entré le premier";
    case "traitor":
      return plural(count, "mort causée", "morts causées");
    case "boulet":
      return plural(count, "mort de sa faute", "morts de sa faute");
    case "kamikaze":
      return count > 1 ? `mort ${count} fois avec la clé` : "mort avec la clé";
    case "anchor":
      return plural(count, "chute rattrapée", "chutes rattrapées");
    case "porter":
      return `${count} s avec quelqu'un sur la tête`;
    case "hanged":
      return `${count} s pendu`;
    case "squatter":
      return `${count} s sur les boutons`;
    case "redoublant":
      return count > 1 ? `rattrapé ${count} fois par la deadline` : "rattrapé par la deadline";
  }
}

/** Each holder's sum of a title's counts and how many levels gave it to him. */
function sums(clears: readonly RecapClear[], id: CoopTitleId): Map<string, { person: Person; count: number; times: number }> {
  const out = new Map<string, { person: Person; count: number; times: number }>();
  for (const c of clears) {
    for (const t of c.titles) {
      if (t.id !== id) continue;
      for (const h of t.holders) {
        const s = out.get(h.name) ?? { person: h, count: 0, times: 0 };
        s.count += t.count;
        s.times += 1;
        out.set(h.name, s);
      }
    }
  }
  return out;
}

/** The holders with the largest key (ties share), or none when it is zero. */
function top<T>(items: readonly T[], key: (t: T) => number): T[] {
  let max = 0;
  for (const t of items) max = Math.max(max, key(t));
  return max > 0 ? items.filter((t) => key(t) === max) : [];
}

/**
 * The recap as the card shows it: the levels in campaign order (`levels`; a level outside it after
 * them, by its id), the totals, and the titles summed over the campaign. A title goes to whoever
 * holds the most of it over the whole campaign (the most levels for « Le Héros » and « Le Premier
 * de la classe », the largest sum for the others; ties share). « Le Redoublant » counts the wall's
 * catches; when it never caught anyone, it is the last card's last one in (« rendu 2,4 s avant la
 * deadline »).
 */
export function recapView(recap: CampaignRecap, levels: readonly CoopLevelDef[]): RecapView {
  const rows = new Map<string, RecapLevelRow & { order: number }>();
  for (const c of recap.clears) {
    const i = levels.findIndex((l) => l.id === c.levelId);
    const def = levels[i];
    const row = rows.get(c.levelId) ?? { label: def ? levelLabel(levels, def) : c.levelId, attempts: 0, seconds: 0, plays: 0, order: i >= 0 ? i : levels.length + rows.size };
    row.attempts += c.attempts;
    row.seconds += c.seconds;
    row.plays += 1;
    rows.set(c.levelId, row);
  }
  const levelRows = [...rows.values()].sort((a, b) => a.order - b.order).map(({ order: _order, ...r }) => r);
  const total = {
    levels: levelRows.length,
    attempts: levelRows.reduce((n, r) => n + r.attempts, 0),
    seconds: levelRows.reduce((n, r) => n + r.seconds, 0),
  };
  const titles: RecapView["titles"] = [];
  const names = new Map<CoopTitleId, string>();
  for (const c of recap.clears) for (const t of c.titles) names.set(t.id, t.name);
  for (const id of COOP_TITLE_ORDER) {
    const all = [...sums(recap.clears, id).values()];
    const byTimes = id === "hero" || id === "first";
    const best = top(all, (s) => (byTimes ? s.times : s.count));
    if (best.length === 0) continue;
    const b = best[0]!;
    titles.push({ id, name: names.get(id) ?? id, value: campaignTitleValue(id, b.count, b.times), holders: best.map((s) => s.person) });
  }
  // Le Redoublant: the wall's catches over the campaign, else the last time it timed someone.
  const caught = top([...sums(recap.clears, "redoublant").values()], (s) => s.count);
  if (caught.length > 0) {
    titles.push({ id: "redoublant", name: names.get("redoublant")!, value: campaignTitleValue("redoublant", caught[0]!.count, caught[0]!.times), holders: caught.map((s) => s.person) });
  } else {
    for (let k = recap.clears.length - 1; k >= 0; k--) {
      const t = recap.clears[k]!.titles.find((x) => x.id === "redoublant");
      if (t) {
        titles.push({ id: "redoublant", name: t.name, value: t.value, holders: t.holders });
        break;
      }
    }
  }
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
