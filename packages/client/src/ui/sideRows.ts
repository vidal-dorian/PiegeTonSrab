/**
 * What the score screens and the top bar show for sides (versus with teams), built from the
 * shared side rules (teams.ts) so they never disagree with the session. Pure: no DOM here,
 * the overlay draws the rows. In a free-for-all (nobody in a team) every function gives
 * exactly what the screens showed before teams existed.
 */
import { hasTeams, sideTotals, TEAMS, type ScoreLine, type SideTotal, type TeamMap } from "@game/shared";
import type { ScoreRow, TopBarSide } from "./overlay";
import { formatPoints, trapCell } from "./points";

type NameOf = (id: string) => string;

/** Every player of the game with their total (0 before the first score), for side sums. */
function scoresOf(totals: Readonly<Record<string, number>>, teams: TeamMap): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const id of Object.keys(teams)) scores[id] = totals[id] ?? 0;
  for (const [id, v] of Object.entries(totals)) scores[id] = v;
  return scores;
}

/**
 * The top bar's sides, best first, or undefined in a free-for-all (the top bar then shows the
 * player's own points alone, as before).
 */
export function topBarSides(totals: Readonly<Record<string, number>>, teams: TeamMap, myId: string, nameOf: NameOf): TopBarSide[] | undefined {
  if (!hasTeams(teams)) return undefined;
  return sideTotals(scoresOf(totals, teams), teams).map((s) => ({
    team: s.team,
    name: nameOf(s.members[0]!),
    total: s.total,
    mine: s.members.includes(myId),
  }));
}

/** A team's subtotal row: badge and full name, then the given cells. */
function sideRow(side: SideTotal, cells: string[]): ScoreRow {
  return { kind: "side", team: side.team, name: TEAMS[side.team!]?.name ?? "Équipe", cells };
}

/** The six cells of a player's line on the round score screen. */
function lineCells(l: ScoreLine, total: number): string[] {
  return [formatPoints(l.finish), formatPoints(l.first), formatPoints(l.onlyOne), trapCell(l), formatPoints(l.total), formatPoints(total)];
}

/**
 * Rows of the round score screen (columns Arrivée, 1er, Seul arrivé, Pièges, Round, Total). With
 * teams, players are grouped by side, best side first: each team gets a subtotal row (its
 * round points and its total) with its members under it, a player alone keeps one row. A
 * member who left the game still counts for the team, shown with dashes for the round.
 */
export function roundScoreRows(
  lines: readonly ScoreLine[],
  totals: Readonly<Record<string, number>>,
  teams: TeamMap,
  nameOf: NameOf,
): ScoreRow[] {
  if (!hasTeams(teams)) return lines.map((l) => ({ name: nameOf(l.playerId), cells: lineCells(l, totals[l.playerId] ?? 0) }));
  const byId = new Map(lines.map((l) => [l.playerId, l]));
  const scores = scoresOf(totals, teams);
  for (const l of lines) scores[l.playerId] ??= 0;
  const rows: ScoreRow[] = [];
  for (const side of sideTotals(scores, teams)) {
    const member = (id: string): ScoreRow | null => {
      const l = byId.get(id);
      if (!l && side.team === null) return null;
      const cells = l ? lineCells(l, scores[id] ?? 0) : ["–", "–", "–", "–", "–", formatPoints(scores[id] ?? 0)];
      return { name: nameOf(id), cells, kind: side.team === null ? undefined : "member" };
    };
    if (side.team !== null) {
      const round = side.members.reduce((sum, id) => sum + (byId.get(id)?.total ?? 0), 0);
      rows.push(sideRow(side, ["", "", "", "", formatPoints(round), formatPoints(side.total)]));
    }
    for (const id of side.members) {
      const row = member(id);
      if (row) rows.push(row);
    }
  }
  return rows;
}

/**
 * Rows of the end screen (one column, Points). With teams (any side of `sides` is a team),
 * the sides in order, each team's total row followed by its members; otherwise the players
 * by total, as before teams.
 */
export function gameOverRows(totals: Readonly<Record<string, number>>, sides: readonly SideTotal[] | undefined, nameOf: NameOf): ScoreRow[] {
  if (!sides?.some((s) => s.team !== null)) {
    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .map(([id, s]) => ({ name: nameOf(id), cells: [formatPoints(s)] }));
  }
  const rows: ScoreRow[] = [];
  for (const side of sides) {
    if (side.team !== null) rows.push(sideRow(side, [formatPoints(side.total)]));
    for (const id of side.members) {
      rows.push({ name: nameOf(id), cells: [formatPoints(totals[id] ?? 0)], kind: side.team === null ? undefined : "member" });
    }
  }
  return rows;
}

/** "Alice, Bob et Chloé": a French list of names. */
export function frenchList(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
}

/**
 * Title of the end screen: "L'équipe Étoile gagne !" for a team, "<name> gagne !" for a
 * player alone, "Partie terminée" for a game played alone.
 */
export function gameOverTitle(winner: string, winnerTeam: number | null, solo: boolean, nameOf: NameOf): string {
  if (solo) return "Partie terminée";
  const team = winnerTeam === null ? undefined : TEAMS[winnerTeam];
  return team ? `L'équipe ${team.short} gagne !` : `${nameOf(winner)} gagne !`;
}
