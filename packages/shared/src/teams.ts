/**
 * Teams in the versus (race) mode: the team palette and the "side" rules.
 *
 * Each player picks a team in the lobby, or none (plays alone). A side is either a team or a
 * player alone: sides compete, a lone player being a side of one. Nobody in a team is the
 * free-for-all, which behaves exactly as the game always did (every player is their own side).
 *
 * Every rule that depends on teams lives here as a pure function, so the session (server and
 * offline solo), the in-race kill notices, the score screen and the crown all apply the same
 * one: never re-implement "are they teammates" or "who leads" elsewhere.
 *
 * Team membership for scoring is a snapshot taken when a game starts (GameSession.startGame),
 * keyed by player id: a TeamMap. It is sent in `gameStart.teams` (again on a resync), and
 * renamed like everything else keyed by player id when a player comes back under a new id.
 * The lobby's `LobbyPlayer.team` is each player's current pick, which can change in the lobby
 * and on the end screen (for the next game) without touching the running game's snapshot.
 */

/** The ink symbol a team is drawn with, always next to its colour (never colour alone). */
export type TeamSymbol = "star" | "circle" | "triangle" | "square" | "diamond" | "cross";

export interface TeamDef {
  /** Full French name, as shown in the lobby and on the score screen ("Équipe Étoile"). */
  name: string;
  /** The name without "Équipe", for sentences: `L'équipe ${short} gagne !`. */
  short: string;
  symbol: TeamSymbol;
  /** Fill colour of the symbol, 0xRRGGBB like PLAYER_COLORS (cssColor-style helpers apply). */
  color: number;
}

/**
 * The team palette: one entry per possible team, so at most MAX_PLAYERS (6) teams. A team id
 * (LobbyPlayer.team, TeamMap values, `setTeam`) is an index in this list.
 *
 * Art rules (HANDOFF "Art direction"): no red (it means "kills"), no orange (help and the
 * interface), and never colour alone, so a team is always shown with its symbol and name.
 * The colours stay away from the body colours (black, white, blue, green, purple, pink).
 */
export const TEAMS: readonly TeamDef[] = [
  { name: "Équipe Étoile", short: "Étoile", symbol: "star", color: 0xe8b923 }, // yellow
  { name: "Équipe Cercle", short: "Cercle", symbol: "circle", color: 0x1fa59a }, // turquoise
  { name: "Équipe Triangle", short: "Triangle", symbol: "triangle", color: 0x93c02b }, // lime
  { name: "Équipe Carré", short: "Carré", symbol: "square", color: 0x7b4b2a }, // brown
  { name: "Équipe Losange", short: "Losange", symbol: "diamond", color: 0x7cc6ec }, // sky blue
  { name: "Équipe Croix", short: "Croix", symbol: "cross", color: 0x8c8c8c }, // grey
];

/** Player id -> team index, or null (alone). A missing id counts as alone. */
export type TeamMap = Readonly<Record<string, number | null | undefined>>;

/** French reason the host can't start yet (LobbyScene shows it under the disabled button). */
export const ONE_SIDE_REASON = "Il faut au moins deux camps.";

/** Whether `v` is a valid team choice for `setTeam`: null (alone) or an index in TEAMS. */
export function isTeamChoice(v: unknown): v is number | null {
  return v === null || (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < TEAMS.length);
}

/** The team of `id` in `teams`, or null (alone, or not in the map). */
export function teamOf(teams: TeamMap, id: string): number | null {
  const t = teams[id];
  return t === undefined || t === null ? null : t;
}

/** Whether any player of the map is in a team (free-for-all otherwise: the UI shows no team). */
export function hasTeams(teams: TeamMap): boolean {
  return Object.values(teams).some((t) => t !== null && t !== undefined);
}

/** Key of a player's side: `t:<team>` for a team, `p:<id>` for a player alone. */
export function sideKey(teams: TeamMap, id: string): string {
  const t = teamOf(teams, id);
  return t === null ? `p:${id}` : `t:${t}`;
}

/**
 * Whether `a` and `b` are teammates: two different players in the same team. A player is
 * never their own teammate (a death in your own trap is handled as such), and two players
 * alone are never teammates.
 */
export function areTeammates(teams: TeamMap, a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b || a === b) return false;
  const ta = teamOf(teams, a);
  return ta !== null && ta === teamOf(teams, b);
}

/** The teammates of `id` among the map's players (not `id` itself); empty when alone. */
export function teammatesOf(teams: TeamMap, id: string): string[] {
  return Object.keys(teams).filter((other) => areTeammates(teams, id, other));
}

/** How many sides the players form (each team counts once, each player alone once). */
export function countSides(players: readonly { id: string; team: number | null }[]): number {
  return new Set(players.map((p) => (p.team === null ? `p:${p.id}` : `t:${p.team}`))).size;
}

/**
 * Why the host can't start a game with these lobby players, or null if they can: with 2 or
 * more connected players there must be at least 2 sides (a game against nobody can't be
 * scored). One player alone (solo test, offline solo) can always start. The session refuses
 * `start` with the same rule, and the lobby disables "Lancer la partie" with the reason.
 */
export function startBlocker(players: readonly { id: string; team: number | null; connected: boolean }[]): string | null {
  const playing = players.filter((p) => p.connected);
  return playing.length >= 2 && countSides(playing) < 2 ? ONE_SIDE_REASON : null;
}

/** One side's score: a team (members in it) or a player alone (one member). */
export interface SideTotal {
  /** See sideKey. */
  key: string;
  /** The team, or null for a player alone. */
  team: number | null;
  /** Player ids, best score first (ties keep the order of the scores given). */
  members: string[];
  /** Sum of the members' points. */
  total: number;
}

type Scores = ReadonlyMap<string, number> | Readonly<Record<string, number>>;

function entries(scores: Scores): Array<[string, number]> {
  return scores instanceof Map ? [...scores] : Object.entries(scores as Record<string, number>);
}

/**
 * Each side's total from per-player totals (every player listed in `scores` belongs to
 * exactly one side), best side first; ties keep the order of the scores given. A player who
 * left the game still counts for their team while their score is listed.
 */
export function sideTotals(scores: Scores, teams: TeamMap): SideTotal[] {
  const sides = new Map<string, SideTotal>();
  const list = entries(scores);
  for (const [id, points] of list) {
    const key = sideKey(teams, id);
    let side = sides.get(key);
    if (!side) {
      side = { key, team: teamOf(teams, id), members: [], total: 0 };
      sides.set(key, side);
    }
    side.members.push(id);
    side.total += points;
  }
  const score = new Map(list);
  for (const side of sides.values()) {
    side.members = side.members
      .map((id, i) => ({ id, i }))
      .sort((a, b) => score.get(b.id)! - score.get(a.id)! || a.i - b.i)
      .map((m) => m.id);
  }
  return [...sides.values()].map((s, i) => ({ s, i })).sort((a, b) => b.s.total - a.s.total || a.i - b.i).map((x) => x.s);
}

/** The side alone in first place, if one is, with its total; null on a tie or with no player. */
function soleLeader(sides: readonly SideTotal[]): SideTotal | null {
  const [first, second] = sides;
  if (!first) return null;
  return second && second.total === first.total ? null : first;
}

/**
 * The side that wins the game once a round is over, or null if the game goes on: a side wins
 * when its total has reached `targetScore` and it is alone in first place (a tie means one
 * more round). In a free-for-all this is exactly the old per-player rule.
 */
export function winningSide(scores: Scores, teams: TeamMap, targetScore: number): SideTotal | null {
  const leader = soleLeader(sideTotals(scores, teams));
  return leader && leader.total >= targetScore ? leader : null;
}

/**
 * The side that leads alone with points (more than 0), or null: every member of it wears the
 * crown (a lone leader too).
 */
export function leadingSide(scores: Scores, teams: TeamMap): SideTotal | null {
  const leader = soleLeader(sideTotals(scores, teams));
  return leader && leader.total > 0 ? leader : null;
}
