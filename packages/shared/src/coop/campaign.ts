/**
 * The campaign's log, for its recap (« Semestre validé ! », shown after the campaign's last level):
 * every level a team cleared since the story started, with its attempts and its time, and each
 * player's raw numbers summed over those levels (deaths caused, catches, seconds on plates...), not
 * only what each level's end card showed (at most four titles, each with its best holder only).
 *
 * Online the session (session.ts) keeps one per room, started again with the story (or with a game
 * started from the lobby at a level that does not continue it), and sends it
 * with every end card: the recap is the same for every player, including one who reloaded the page
 * or joined late. The local dev mode keeps one per page. Players are told apart by their name (a
 * player who reloads comes back with a new id but the same name). Pure bookkeeping: the titles are
 * awarded from the totals by campaignTitles.
 */
import { COOP_TITLE_NAMES, COOP_TITLE_ORDER, deadlineMarginText, type CoopTitle, type CoopTitleId } from "./titles";
import type { CoopStats } from "./world";

/** One player's numbers summed over the cleared levels. */
export interface CoopCampaignPerson {
  name: string;
  /** As the caller gives it: a seat (PLAYER_COLORS index) online, 0xRRGGBB locally. */
  color: number;
  /** Deaths of others caused, own fault, with the key. */
  caused: number;
  own: number;
  kamikaze: number;
  /** Friends caught on the rope. */
  catches: number;
  /** Seconds with someone on the head, hanging from the rope, on plates. */
  carried: number;
  hung: number;
  plates: number;
  /** Doors opened, first ones in (one per cleared level at most). */
  opened: number;
  first: number;
  /** Times the deadline wall caught him. */
  deadline: number;
}

export interface CoopCampaignLevel {
  levelId: string;
  /** Summed over every time it was cleared. */
  attempts: number;
  seconds: number;
  /** How many times it was cleared. */
  plays: number;
}

export interface CoopCampaign {
  /** In the order they were first cleared. */
  levels: CoopCampaignLevel[];
  people: CoopCampaignPerson[];
  /** The last level with a deadline whose wall caught nobody: who went through the door last, and how long the wall still had to go. */
  lastTimed: { name: string; color: number; margin: number } | null;
}

export function emptyCampaign(): CoopCampaign {
  return { levels: [], people: [], lastTimed: null };
}

/** A copy (the session sends one with each card while it keeps adding to its own). */
export function copyCampaign(c: CoopCampaign): CoopCampaign {
  return { levels: c.levels.map((l) => ({ ...l })), people: c.people.map((p) => ({ ...p })), lastTimed: c.lastTimed ? { ...c.lastTimed } : null };
}

function personOf(c: CoopCampaign, seat: { name: string; color: number }): CoopCampaignPerson {
  let p = c.people.find((q) => q.name === seat.name);
  if (!p) {
    p = { name: seat.name, color: seat.color, caused: 0, own: 0, kamikaze: 0, catches: 0, carried: 0, hung: 0, plates: 0, opened: 0, first: 0, deadline: 0 };
    c.people.push(p);
  }
  p.color = seat.color;
  return p;
}

/** Adds a cleared level: `stats` is its world's (every attempt), `seats` its players in body order. */
export function addClear(c: CoopCampaign, levelId: string, attempts: number, seconds: number, stats: CoopStats, seats: ReadonlyArray<{ name: string; color: number }>): void {
  const level = c.levels.find((l) => l.levelId === levelId);
  if (level) {
    level.attempts += attempts;
    level.seconds += seconds;
    level.plays += 1;
  } else {
    c.levels.push({ levelId, attempts, seconds, plays: 1 });
  }
  const at = (v: readonly number[] | undefined, i: number) => v?.[i] ?? 0;
  seats.forEach((seat, i) => {
    const p = personOf(c, seat);
    p.caused += at(stats.caused, i);
    p.own += at(stats.own, i);
    p.kamikaze += at(stats.kamikaze, i);
    p.catches += at(stats.catches, i);
    p.carried += at(stats.carried, i);
    p.hung += at(stats.hung, i);
    p.plates += at(stats.plates, i);
    p.deadline += at(stats.deadline, i);
    if (stats.opener === i) p.opened += 1;
    if (stats.firstIn === i) p.first += 1;
  });
  const caught = (stats.deadline ?? []).some((n) => n > 0);
  const last = stats.lastIn ?? -1;
  if (!caught && last >= 0 && seats[last]) c.lastTimed = { name: seats[last]!.name, color: seats[last]!.color, margin: stats.lastInMargin };
}

/** A campaign title's value, French, from its total (whole seconds for the timed ones). */
export function campaignTitleValue(id: CoopTitleId, n: number): string {
  const plural = (one: string, many: string) => `${n} ${n > 1 ? many : one}`;
  switch (id) {
    case "hero":
      return n > 1 ? `a ouvert ${n} portes` : "a ouvert la porte";
    case "first":
      return n > 1 ? `entré le premier ${n} fois` : "entré le premier";
    case "traitor":
      return plural("mort causée", "morts causées");
    case "boulet":
      return plural("mort de sa faute", "morts de sa faute");
    case "kamikaze":
      return n > 1 ? `mort ${n} fois avec la clé` : "mort avec la clé";
    case "anchor":
      return plural("chute rattrapée", "chutes rattrapées");
    case "porter":
      return `${n} s avec quelqu'un sur la tête`;
    case "hanged":
      return `${n} s pendu`;
    case "squatter":
      return `${n} s sur les boutons`;
    case "redoublant":
      return n > 1 ? `rattrapé ${n} fois par la deadline` : "rattrapé par la deadline";
  }
}

/** A player's campaign total for a title (whole seconds for the timed ones). */
export function campaignCount(p: CoopCampaignPerson, id: CoopTitleId): number {
  switch (id) {
    case "hero":
      return p.opened;
    case "first":
      return p.first;
    case "traitor":
      return p.caused;
    case "boulet":
      return p.own;
    case "kamikaze":
      return p.kamikaze;
    case "anchor":
      return p.catches;
    case "porter":
      return Math.floor(p.carried + 1e-6);
    case "hanged":
      return Math.floor(p.hung + 1e-6);
    case "squatter":
      return Math.floor(p.plates + 1e-6);
    case "redoublant":
      return p.deadline;
  }
}

/**
 * The campaign's titles, from the totals: each goes to the largest total (ties share), none for
 * zero, every title in the end card's order; « Le Redoublant » last: the wall's catches, else the
 * last one it timed. Holders are indices into `c.people`.
 */
export function campaignTitles(c: CoopCampaign): CoopTitle[] {
  const out: CoopTitle[] = [];
  const award = (id: CoopTitleId) => {
    const counts = c.people.map((p) => campaignCount(p, id));
    const max = Math.max(0, ...counts);
    if (max <= 0) return;
    const holders = counts.flatMap((n, i) => (n === max ? [i] : []));
    out.push({ id, name: COOP_TITLE_NAMES[id], holders, value: campaignTitleValue(id, max) });
  };
  for (const id of COOP_TITLE_ORDER) award(id);
  const before = out.length;
  award("redoublant");
  if (out.length === before && c.lastTimed) {
    const i = c.people.findIndex((p) => p.name === c.lastTimed!.name);
    if (i >= 0) out.push({ id: "redoublant", name: COOP_TITLE_NAMES.redoublant, holders: [i], value: deadlineMarginText(c.lastTimed.margin) });
  }
  return out;
}
