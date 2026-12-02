/**
 * Teams in the versus mode (shared teams.ts, rules.ts, objects.ts and the session): sides,
 * team scoring, kill credit, the eraser, the lobby's setTeam and start rule, the team snapshot
 * of a game, and rooms of 6. A free-for-all (nobody in a team) must behave exactly as before.
 */
import { describe, expect, it } from "vitest";
import {
  areTeammates,
  countSides,
  createRng,
  DEFAULT_GAME_CONFIG,
  erasableAt,
  findKiller,
  GameSession,
  gameWinner,
  hasErasable,
  hasTeams,
  isTeamChoice,
  killPoints,
  leadingSide,
  MAX_PLAYERS,
  ONE_SIDE_REASON,
  parseLevel,
  POINTS,
  scoreRound,
  sideKey,
  sideTotals,
  spawnCell,
  startBlocker,
  teammatesOf,
  teamOf,
  TEAMS,
  TIMING,
  winningSide,
  type Box,
  type CardKind,
  type LevelDefinition,
  type PlacedObject,
  type RaceResult,
  type ServerMessage,
  type SessionIO,
  type TeamMap,
} from "@game/shared";
import { PLAYER_COLORS } from "./render/playerColors";

const cfg = DEFAULT_GAME_CONFIG;

// --- Pure helpers -----------------------------------------------------------------------

describe("teams: palette and side helpers", () => {
  it("has one team per possible player, each with its own name, symbol and colour", () => {
    expect(TEAMS).toHaveLength(MAX_PLAYERS);
    expect(new Set(TEAMS.map((t) => t.name)).size).toBe(TEAMS.length);
    expect(new Set(TEAMS.map((t) => t.short)).size).toBe(TEAMS.length);
    expect(new Set(TEAMS.map((t) => t.symbol)).size).toBe(TEAMS.length);
    expect(new Set(TEAMS.map((t) => t.color)).size).toBe(TEAMS.length);
    for (const t of TEAMS) {
      expect(t.name).toBe(`Équipe ${t.short}`);
      // Never a body colour, nor the interface orange or the danger red.
      expect(PLAYER_COLORS as readonly number[]).not.toContain(t.color);
      expect([0xf07a2e, 0xb3361a]).not.toContain(t.color);
    }
  });

  it("accepts null or a palette index as a team choice, nothing else", () => {
    expect(isTeamChoice(null)).toBe(true);
    for (let i = 0; i < TEAMS.length; i++) expect(isTeamChoice(i)).toBe(true);
    for (const bad of [-1, TEAMS.length, 1.5, NaN, Infinity, "0", undefined, {}, [0], true]) {
      expect(isTeamChoice(bad)).toBe(false);
    }
  });

  it("sides: a team, or a player alone; a player is never their own teammate", () => {
    const teams: TeamMap = { a: 0, b: 0, c: 1, d: null };
    expect(teamOf(teams, "a")).toBe(0);
    expect(teamOf(teams, "d")).toBeNull();
    expect(teamOf(teams, "unknown")).toBeNull();
    expect(sideKey(teams, "a")).toBe("t:0");
    expect(sideKey(teams, "b")).toBe("t:0");
    expect(sideKey(teams, "d")).toBe("p:d");
    expect(areTeammates(teams, "a", "b")).toBe(true);
    expect(areTeammates(teams, "a", "a")).toBe(false);
    expect(areTeammates(teams, "a", "c")).toBe(false);
    expect(areTeammates(teams, "d", "e")).toBe(false); // two players alone
    expect(areTeammates(teams, "a", null)).toBe(false);
    expect(teammatesOf(teams, "a")).toEqual(["b"]);
    expect(teammatesOf(teams, "d")).toEqual([]);
    expect(hasTeams(teams)).toBe(true);
    expect(hasTeams({ a: null, b: null })).toBe(false);
    expect(hasTeams({})).toBe(false);
  });

  it("start rule: two sides at least once two players are connected", () => {
    const p = (id: string, team: number | null, connected = true) => ({ id, team, connected });
    expect(countSides([p("a", 0), p("b", 0), p("c", null), p("d", null)])).toBe(3);
    expect(startBlocker([p("a", 0), p("b", 0)])).toBe(ONE_SIDE_REASON);
    expect(startBlocker([p("a", 0), p("b", 0), p("c", null, false)])).toBe(ONE_SIDE_REASON);
    expect(startBlocker([p("a", 0), p("b", 1)])).toBeNull();
    expect(startBlocker([p("a", 0), p("b", 0), p("c", null)])).toBeNull();
    expect(startBlocker([p("a", null), p("b", null)])).toBeNull();
    // One player alone (solo test) always starts, in a team or not.
    expect(startBlocker([p("a", 2)])).toBeNull();
    expect(startBlocker([p("a", 2), p("b", 2, false)])).toBeNull();
  });

  it("side totals: sums per team, best side first, best member first, ties in given order", () => {
    const teams: TeamMap = { a: 0, b: 0, c: null, d: 1, e: 1 };
    const sides = sideTotals(new Map([["a", 2], ["b", 5], ["c", 6], ["d", 3], ["e", 3]]), teams);
    expect(sides).toEqual([
      { key: "t:0", team: 0, members: ["b", "a"], total: 7 },
      // c is listed before d and e: the tie keeps that order.
      { key: "p:c", team: null, members: ["c"], total: 6 },
      { key: "t:1", team: 1, members: ["d", "e"], total: 6 },
    ]);
    // A plain record works too (the totals of a score message).
    expect(sideTotals({ a: 1, c: 2 }, teams).map((s) => [s.key, s.total])).toEqual([["p:c", 2], ["t:0", 1]]);
  });

  it("winner: a side at the target alone in first place; a tie plays on", () => {
    const teams: TeamMap = { a: 0, b: 0, c: null };
    expect(winningSide(new Map([["a", 6], ["b", 5], ["c", 10]]), teams, 10)).toMatchObject({ team: 0, members: ["a", "b"], total: 11 });
    expect(gameWinner(new Map([["a", 6], ["b", 5], ["c", 10]]), cfg, teams)).toBe("a");
    // The lone player beats the team.
    expect(winningSide(new Map([["a", 3], ["b", 5], ["c", 10]]), teams, 10)).toMatchObject({ key: "p:c", team: null, total: 10 });
    expect(gameWinner(new Map([["a", 3], ["b", 5], ["c", 10]]), cfg, teams)).toBe("c");
    // Tie at or above the target: one more round.
    expect(winningSide(new Map([["a", 5], ["b", 5], ["c", 10]]), teams, 10)).toBeNull();
    expect(gameWinner(new Map([["a", 5], ["b", 5], ["c", 10]]), cfg, teams)).toBeNull();
    // Nobody at the target yet.
    expect(gameWinner(new Map([["a", 4], ["b", 5], ["c", 2]]), cfg, teams)).toBeNull();
    // Half points add up.
    expect(gameWinner(new Map([["a", 4.5], ["b", 5.5], ["c", 9.5]]), cfg, teams)).toBe("b");
    // Two teams.
    const two: TeamMap = { a: 0, b: 0, c: 1, d: 1 };
    expect(winningSide(new Map([["a", 4], ["b", 4], ["c", 9], ["d", 0.5]]), two, 9)).toMatchObject({ team: 1, members: ["c", "d"] });
  });

  it("a member who left still counts for their team while their score is listed", () => {
    // The session keeps every player of the game in its scores, connected or not.
    const teams: TeamMap = { a: 0, gone: 0, c: null };
    expect(winningSide(new Map([["a", 4], ["gone", 6], ["c", 9]]), teams, 10)).toMatchObject({ team: 0, members: ["gone", "a"] });
  });

  it("free-for-all: the winner is exactly the old per-player rule", () => {
    const rng = createRng(11);
    for (let i = 0; i < 300; i++) {
      const n = 1 + Math.floor(rng() * 6);
      const scores = new Map(Array.from({ length: n }, (_, k) => [`p${k}`, Math.floor(rng() * 24) / 2] as const));
      let best = -Infinity;
      let leaders: string[] = [];
      for (const [id, s] of scores) {
        if (s > best) [best, leaders] = [s, [id]];
        else if (s === best) leaders.push(id);
      }
      const old = best >= cfg.targetScore && leaders.length === 1 ? leaders[0]! : null;
      expect(gameWinner(scores, cfg)).toBe(old);
      expect(gameWinner(scores, cfg, Object.fromEntries([...scores.keys()].map((id) => [id, null])))).toBe(old);
    }
  });

  it("crown: the side leading alone with points", () => {
    const teams: TeamMap = { a: 0, b: 0, c: null };
    expect(leadingSide({ a: 1, b: 1, c: 1.5 }, teams)).toMatchObject({ team: 0, members: ["a", "b"] });
    expect(leadingSide({ a: 1, b: 0, c: 1 }, teams)).toBeNull(); // tie
    expect(leadingSide({ a: 0, b: 0, c: 0 }, teams)).toBeNull(); // no points
    expect(leadingSide({ a: 0, b: 0, c: 0.5 }, teams)).toMatchObject({ key: "p:c", members: ["c"] });
  });
});

// --- Scoring ----------------------------------------------------------------------------

const r = (playerId: string, finishTime: number | null, killedBy: string | null = null, pushedBy: string | null = null): RaceResult => ({
  playerId,
  finishTime,
  killedBy,
  pushedBy,
});

describe("teams: scoring", () => {
  it("a teammate killed by your trap scores nothing and is counted apart", () => {
    const teams: TeamMap = { a: 0, b: 0, c: null, d: null };
    const res = [r("a", 10), r("b", null, "a"), r("c", null, "a"), r("d", 12)];
    const a = scoreRound(res, cfg, false, teams).lines.find((l) => l.playerId === "a")!;
    expect(a).toMatchObject({ finish: 2, first: 1, onlyOne: 0, kills: POINTS.kill, victims: 1, teamKills: 1, total: 4 });
    // Without teams, the same round gives both kills.
    const ffa = scoreRound(res, cfg).lines.find((l) => l.playerId === "a")!;
    expect(ffa).toMatchObject({ kills: 2 * POINTS.kill, victims: 2, teamKills: 0, total: 5 });
  });

  it("teammate victims take no killCap slot", () => {
    const teams: TeamMap = { a: 0, t1: 0, t2: 0 };
    // Two teammates and three opponents in a's traps: the cap applies to the opponents only.
    const res = [r("a", 10), r("t1", null, "a"), r("t2", null, "a"), r("x", null, "a"), r("y", null, "a"), r("z", null, "a")];
    const a = scoreRound(res, cfg, false, teams).lines.find((l) => l.playerId === "a")!;
    expect(a.kills).toBe(cfg.killCap * POINTS.kill + POINTS.minKill);
    expect(a.victims).toBe(3);
    expect(a.teamKills).toBe(2);
    // A teammate push-killed by the owner still scores nothing.
    const pushed = scoreRound([r("a", 10), r("t1", null, "a", "a"), r("x", 11)], cfg, false, teams);
    expect(pushed.lines.find((l) => l.playerId === "a")).toMatchObject({ kills: 0, pushKills: 0, teamKills: 1, total: 3 });
  });

  it("in a round nobody finished, a teammate kill is still worth nothing", () => {
    const teams: TeamMap = { a: 0, b: 0 };
    const s = scoreRound([r("a", null), r("b", null, "a"), r("c", null, "a")], cfg, false, teams);
    expect(s.verdict).toBe("nobody-finished");
    expect(s.lines.find((l) => l.playerId === "a")).toMatchObject({ kills: POINTS.minKill, victims: 1, teamKills: 1 });
  });

  it("pushing an opponent into a teammate's trap gives that teammate the kill point", () => {
    const teams: TeamMap = { a: 0, b: 0 };
    const lines = scoreRound([r("a", 10), r("b", null), r("c", null, "b", "a")], cfg, false, teams).lines;
    expect(lines.find((l) => l.playerId === "b")).toMatchObject({ kills: POINTS.kill, pushKills: 0, total: POINTS.kill });
    expect(lines.find((l) => l.playerId === "a")!.kills).toBe(0);
  });

  it("first, only one finisher and everyone finished stay per player", () => {
    const teams: TeamMap = { a: 0, b: 0, c: 1 };
    // Only a finished: +1 for the only finisher even though b, a teammate, did not.
    expect(scoreRound([r("a", 10), r("b", null), r("c", null)], cfg, false, teams).lines[0]).toMatchObject({ onlyOne: POINTS.onlyOne });
    // Everyone of a team finishing is not "everyone finished".
    expect(scoreRound([r("a", 10), r("b", 11), r("c", null)], cfg, false, teams).verdict).toBe("scored");
    expect(scoreRound([r("a", 10), r("b", 11), r("c", 12)], cfg, false, teams).verdict).toBe("everyone-finished");
  });

  it("killPoints leaves out the owner and teammates, as scoreRound does (random rounds)", () => {
    const rng = createRng(5);
    for (let i = 0; i < 500; i++) {
      const n = 2 + Math.floor(rng() * 5);
      const ids = Array.from({ length: n }, (_, k) => `p${k}`);
      const teams: TeamMap = Object.fromEntries(ids.map((id) => [id, rng() < 0.3 ? null : Math.floor(rng() * 3)]));
      const results = ids.map((id) => {
        if (rng() < 0.4) return r(id, 5 + rng() * 20);
        const killedBy = rng() < 0.7 ? ids[Math.floor(rng() * n)]! : null;
        const pushedBy = killedBy && rng() < 0.4 ? ids[Math.floor(rng() * n)]! : null;
        return r(id, null, killedBy, pushedBy);
      });
      const s = scoreRound(results, cfg, false, teams);
      // No teams given and all players alone are the same as before.
      expect(scoreRound(results, cfg, false, {})).toEqual(scoreRound(results, cfg));
      if (s.verdict === "everyone-finished") continue;
      const nobody = s.verdict === "nobody-finished";
      for (const line of s.lines) {
        const killed = results.filter((v) => v.killedBy === line.playerId && v.playerId !== line.playerId);
        const mates = killed.filter((v) => areTeammates(teams, v.playerId, line.playerId));
        expect(line.teamKills).toBe(mates.length);
        expect(line.victims).toBe(killed.length - mates.length);
        // Passing every victim (owner and teammates included) to killPoints gives the same.
        const all = results.filter((v) => v.killedBy === line.playerId);
        expect(killPoints(all, line.playerId, cfg, nobody, teams).points).toBe(line.kills);
        // Teammates add nothing: the same points as with only the opponents.
        const foes = killed.filter((v) => !mates.includes(v));
        expect(killPoints(foes, line.playerId, cfg, nobody).points).toBe(line.kills);
      }
    }
  });
});

// --- Kill credit and the eraser ---------------------------------------------------------

describe("teams: kill credit", () => {
  const sp = (id: number, x: number, ownerId?: string): PlacedObject => ({ id, kind: "spikes", x, y: 7, ...(ownerId ? { ownerId } : {}) });
  // Feet at 6.9: in the deadly strip on top of spikes on row 7 (as in objects.test.ts).
  const body = (x: number): Box => ({ x: x + 0.1, y: 6.2, w: 0.6, h: 0.7 });
  const killer = (objs: PlacedObject[], x: number, prefs?: Parameters<typeof findKiller>[4]) => findKiller(objs, body(x), 1, 0, prefs)?.id;

  it("an opponent's trap beats a teammate's, even a closer one or a pushing teammate's", () => {
    // Body over the teammate's spikes (x 8), closer to them than to the opponent's (x 9).
    expect(killer([sp(2, 8, "M"), sp(7, 9, "E")], 8.4, { victimId: "V" })).toBe(2);
    expect(killer([sp(2, 8, "M"), sp(7, 9, "E")], 8.4, { victimId: "V", teammateIds: ["M"] })).toBe(7);
    expect(killer([sp(2, 8, "M"), sp(7, 9, "E")], 8.4, { victimId: "V", teammateIds: ["M"], pusherIds: ["M"] })).toBe(7);
    // A pushing opponent's trap still comes first among opponents.
    expect(killer([sp(2, 8, "E1"), sp(7, 9, "E2")], 8.4, { victimId: "V", teammateIds: ["M"], pusherIds: ["E2"] })).toBe(7);
  });

  it("a teammate's trap alone still kills, and beats map objects and the victim's own", () => {
    expect(killer([sp(2, 8, "M")], 8.4, { victimId: "V", teammateIds: ["M"] })).toBe(2);
    expect(killer([sp(-1, 8), sp(7, 9, "M")], 8.4, { victimId: "V", teammateIds: ["M"] })).toBe(7);
    expect(killer([sp(1, 8, "V"), sp(7, 9, "M")], 8.4, { victimId: "V", teammateIds: ["M"] })).toBe(7);
  });

  it("the eraser refuses a teammate's object, like your own", () => {
    const objects: PlacedObject[] = [
      { id: 1, kind: "saw", x: 3, y: 3, ownerId: "a" },
      { id: 2, kind: "saw", x: 5, y: 3, ownerId: "mate" },
      { id: 3, kind: "saw", x: 7, y: 3, ownerId: "foe" },
    ];
    expect(erasableAt(objects, 5, 3, "a", ["mate"])).toEqual({ target: null, reason: "C'est l'objet d'un coéquipier" });
    expect(erasableAt(objects, 3, 3, "a", ["mate"]).reason).toBe("C'est ton objet");
    expect(erasableAt(objects, 7, 3, "a", ["mate"]).target).toBe(objects[2]);
    // Without teams, as before.
    expect(erasableAt(objects, 5, 3, "a").target).toBe(objects[1]);
    expect(hasErasable(objects.slice(0, 2), "a", ["mate"])).toBe(false);
    expect(hasErasable(objects.slice(0, 2), "a")).toBe(true);
    expect(hasErasable(objects, "a", ["mate"])).toBe(true);
  });
});

// --- Session ----------------------------------------------------------------------------

/** Fake clock and network: timers run when the test advances time (as in session.test.ts). */
class FakeIO implements SessionIO {
  t = 1_000_000;
  sent: Array<{ to: string; msg: ServerMessage }> = [];
  private timers: Array<{ at: number; fn: () => void; every?: number; id: number }> = [];
  private nextId = 1;
  now() { return this.t; }
  send(to: string, msg: ServerMessage) { this.sent.push({ to, msg }); }
  broadcast(msg: ServerMessage) { this.sent.push({ to: "*", msg }); }
  random() { return 0.42; }
  setTimeout(fn: () => void, ms: number) {
    const id = this.nextId++;
    this.timers.push({ at: this.t + ms, fn, id });
    return () => { this.timers = this.timers.filter((x) => x.id !== id); };
  }
  setInterval(fn: () => void, ms: number) {
    const id = this.nextId++;
    this.timers.push({ at: this.t + ms, fn, every: ms, id });
    return () => { this.timers = this.timers.filter((x) => x.id !== id); };
  }
  advance(ms: number) {
    const end = this.t + ms;
    for (;;) {
      const next = this.timers.filter((x) => x.at <= end).sort((a, b) => a.at - b.at)[0];
      if (!next) break;
      this.t = next.at;
      if (next.every) next.at += next.every;
      else this.timers = this.timers.filter((x) => x !== next);
      next.fn();
    }
    this.t = end;
  }
  last<T extends ServerMessage["type"]>(type: T, to?: string): Extract<ServerMessage, { type: T }> | undefined {
    for (let i = this.sent.length - 1; i >= 0; i--) {
      const s = this.sent[i]!;
      if (s.msg.type === type && (to === undefined || s.to === to || s.to === "*")) return s.msg as Extract<ServerMessage, { type: T }>;
    }
    return undefined;
  }
}

const openField: LevelDefinition = {
  name: "open",
  rows: ["....................", "....................", "S..................F", "####################"],
};

type Internals = { scores: Map<string, number>; afterScore(): void; players: Map<string, { offer: CardKind[] }>; cfg: { eraserChance: number } };
const internals = (s: GameSession) => s as unknown as Internals;

/** A lobby with these players (id = lower-case name) and teams; returns the session. */
function lobby(teams: Record<string, number | null>, keys: Record<string, string> = {}) {
  const io = new FakeIO();
  const s = new GameSession(io, "ABCD", [openField]);
  for (const [id, team] of Object.entries(teams)) {
    expect(s.addPlayer(id, id.toUpperCase(), keys[id] ?? "")).toBeNull();
    if (team !== null) s.handle(id, { type: "setTeam", team });
  }
  return { io, s };
}

function start(io: FakeIO, s: GameSession, host: string) {
  s.handle(host, { type: "start" });
  expect(io.last("gameStart")).toBeDefined();
  io.advance(TIMING.carouselSpin + TIMING.carouselHold);
}

const lobbyTeams = (io: FakeIO) => Object.fromEntries(io.last("lobby")!.lobby.players.map((p) => [p.id, p.team]));

describe("teams: session", () => {
  it("setTeam: each player picks their own team in the lobby, shown to everyone", () => {
    const { io, s } = lobby({ a: null, b: null });
    expect(lobbyTeams(io)).toEqual({ a: null, b: null });
    s.handle("b", { type: "setTeam", team: 3 });
    expect(lobbyTeams(io)).toEqual({ a: null, b: 3 });
    s.handle("b", { type: "setTeam", team: null });
    expect(lobbyTeams(io)).toEqual({ a: null, b: null });
    s.handle("a", { type: "setTeam", team: TEAMS.length - 1 });
    expect(lobbyTeams(io)).toEqual({ a: TEAMS.length - 1, b: null });
  });

  it("setTeam: invalid values are ignored silently (no error, no lobby change)", () => {
    const { io, s } = lobby({ a: 1, b: null });
    io.sent = [];
    for (const bad of [-1, TEAMS.length, 1.5, NaN, "0", undefined, {}, [2], true]) {
      s.handle("a", { type: "setTeam", team: bad } as never);
    }
    s.handle("a", { type: "setTeam" } as never);
    s.handle("a", { type: "setTeam", team: 1 }); // unchanged: nothing to tell
    expect(io.sent).toEqual([]);
    s.handle("b", { type: "setTeam", team: 2 });
    expect(lobbyTeams(io)).toEqual({ a: 1, b: 2 });
  });

  it("setTeam: refused during a game, accepted on the end screen for the next game", () => {
    const { io, s } = lobby({ a: 0, b: null });
    start(io, s, "a");
    io.sent = [];
    s.handle("b", { type: "setTeam", team: 0 });
    expect(io.sent).toEqual([]);
    internals(s).scores.set("b", 10);
    internals(s).afterScore();
    const over = io.last("over")!;
    expect(over).toMatchObject({ winner: "b", winnerTeam: null });
    s.handle("b", { type: "setTeam", team: 1 });
    expect(lobbyTeams(io)).toEqual({ a: 0, b: 1 });
    // The finished game's result is unchanged; the rematch uses the new teams.
    expect(io.last("over")).toEqual(over);
    s.handle("a", { type: "start" });
    expect(io.last("gameStart")!.teams).toEqual({ a: 0, b: 1 });
  });

  it("teams persist across a rematch and going back to the lobby", () => {
    const { io, s } = lobby({ a: 2, b: null, c: 2 });
    start(io, s, "a");
    internals(s).scores.set("b", 10);
    internals(s).afterScore();
    s.handle("a", { type: "backToLobby" });
    expect(io.last("lobby")!.lobby.inGame).toBe(false);
    expect(lobbyTeams(io)).toEqual({ a: 2, b: null, c: 2 });
  });

  it("start: refused with a single side, allowed with two sides or one player", () => {
    const { io, s } = lobby({ a: 0, b: 0 });
    s.handle("a", { type: "start" });
    expect(io.last("gameStart")).toBeUndefined();
    expect(io.sent.some((m) => m.msg.type === "error")).toBe(false);
    // A third player alone makes two sides.
    s.addPlayer("c", "C");
    s.handle("a", { type: "start" });
    expect(io.last("gameStart")!.teams).toEqual({ a: 0, b: 0, c: null });

    const two = lobby({ a: 0, b: 1 });
    two.s.handle("a", { type: "start" });
    expect(two.io.last("gameStart")).toBeDefined();

    const ffa = lobby({ a: null, b: null });
    ffa.s.handle("a", { type: "start" });
    expect(ffa.io.last("gameStart")!.teams).toEqual({ a: null, b: null });

    const solo = lobby({ a: 4 });
    solo.s.handle("a", { type: "start" });
    expect(solo.io.last("gameStart")!.teams).toEqual({ a: 4 });
  });

  it("start: a disconnected player is no side, and a rematch from the end screen checks again", () => {
    const { io, s } = lobby({ a: 0, b: 0, c: null });
    s.setConnected("c", false);
    s.handle("a", { type: "start" });
    expect(io.last("gameStart")).toBeUndefined();
    s.setConnected("c", true);
    start(io, s, "a");
    internals(s).scores.set("c", 10);
    internals(s).afterScore();
    s.handle("c", { type: "setTeam", team: 0 });
    io.sent = [];
    s.handle("a", { type: "start" });
    expect(io.last("gameStart")).toBeUndefined();
  });

  it("a teammate killed by your trap scores nothing in the round", () => {
    const { io, s } = lobby({ a: 0, b: 0, c: null });
    start(io, s, "a");
    const offer: CardKind[] = ["saw", "platform", "spring"];
    internals(s).players.get("a")!.offer = offer;
    s.handle("a", { type: "placement", objects: offer.map((kind, i) => ({ kind, x: 4 + i, y: 0 })), done: true });
    s.handle("b", { type: "placement", objects: [], done: true });
    s.handle("c", { type: "placement", objects: [], done: true });
    const saw = io.last("countdown", "a")!.objects.find((o) => o.ownerId === "a" && o.kind === "saw")!;
    io.advance(TIMING.countdown);
    s.handle("b", { type: "died", killerId: saw.id, x: 4, y: 0, fell: false });
    expect(io.last("playerDied")).toMatchObject({ id: "b", killerOwner: "a" });
    s.handle("c", { type: "died", killerId: saw.id, x: 4, y: 0, fell: false });
    s.handle("a", { type: "finished", time: 12 });
    io.advance(TIMING.raceEndPause);
    const score = io.last("score")!;
    expect(score.lines.find((l) => l.playerId === "a")).toMatchObject({ finish: 2, first: 1, onlyOne: 1, kills: 1, victims: 1, teamKills: 1, total: 5 });
    expect(score.totals).toEqual({ a: 5, b: 0, c: 0 });
  });

  it("game over: the winning side, its best member as winner, and every side's total", () => {
    const { io, s } = lobby({ a: 0, b: 0, c: null });
    start(io, s, "a");
    internals(s).scores.set("a", 6).set("b", 5).set("c", 10);
    // A member who left still counts for the team.
    s.removePlayer("b");
    internals(s).afterScore();
    expect(io.last("over")).toEqual({
      type: "over",
      winner: "a",
      winnerTeam: 0,
      totals: { a: 6, b: 5, c: 10 },
      sides: [
        { key: "t:0", team: 0, members: ["a", "b"], total: 11 },
        { key: "p:c", team: null, members: ["c"], total: 10 },
      ],
      rounds: 1,
    });
  });

  it("game over: a tie between sides plays one more round", () => {
    const { io, s } = lobby({ a: 0, b: 0, c: null });
    start(io, s, "a");
    internals(s).scores.set("a", 5).set("b", 5).set("c", 10);
    internals(s).afterScore();
    expect(io.last("over")).toBeUndefined();
    expect(io.last("placement", "a")!.round).toBe(2);
  });

  it("free-for-all: the end of the game is as before, with no team", () => {
    const { io, s } = lobby({ a: null, b: null });
    start(io, s, "a");
    internals(s).scores.set("a", 10);
    internals(s).afterScore();
    expect(io.last("over")).toMatchObject({
      winner: "a",
      winnerTeam: null,
      sides: [
        { key: "p:a", team: null, members: ["a"], total: 10 },
        { key: "p:b", team: null, members: ["b"], total: 0 },
      ],
    });
  });

  it("a page reloaded in the lobby takes its entry back: same team, colour and host role, one seat", () => {
    const KEY = "bbbbbbbb-key";
    const { io, s } = lobby({ a: 2, b: 4, c: null, d: null, e: null, f: null }, { a: KEY });
    // Alice's old connection waits out its reconnection window; the room is full meanwhile.
    s.setConnected("a", false);
    io.sent = [];
    expect(s.addPlayer("a2", "A", KEY)).toBeNull();
    const info = io.last("lobby")!.lobby;
    expect(info.players.map((p) => p.id)).toEqual(["a2", "b", "c", "d", "e", "f"]);
    expect(info.players[0]).toMatchObject({ team: 2, color: 0, connected: true });
    expect(info.hostId).toBe("a2");
    expect(io.last("renamed")).toEqual({ type: "renamed", from: "a", to: "a2" });
    // The old connection's window running out later names nobody.
    s.removePlayer("a");
    expect(lobbyTeams(io)).toEqual({ a2: 2, b: 4, c: null, d: null, e: null, f: null });
    // The new connection is the host and starts the game with the team kept.
    s.handle("a2", { type: "start" });
    expect(io.last("gameStart")!.teams).toMatchObject({ a2: 2, b: 4 });
  });

  it("in the lobby, a second tab of a connected player or a key-less newcomer gets its own seat", () => {
    const KEY = "dddddddd-key";
    const { io, s } = lobby({ a: 1, b: null }, { a: KEY });
    expect(s.addPlayer("a-tab2", "A", KEY)).toBeNull();
    s.setConnected("b", false);
    expect(s.addPlayer("x", "B", "")).toBeNull();
    expect(lobbyTeams(io)).toEqual({ a: 1, b: null, "a-tab2": null, x: null });
  });

  it("the team snapshot is sent again on a resync and renamed when a player comes back", () => {
    const KEY = "aaaaaaaa-key";
    const { io, s } = lobby({ a: 1, b: 1, c: null }, { a: KEY });
    start(io, s, "a");
    s.setConnected("c", false);
    io.sent = [];
    s.setConnected("c", true);
    expect(io.last("gameStart", "c")!.teams).toEqual({ a: 1, b: 1, c: null });
    // Alice's page reloads: she comes back under a new id, still in her team.
    s.removePlayer("a");
    io.sent = [];
    expect(s.addPlayer("a2", "A", KEY)).toBeNull();
    expect(io.last("gameStart", "a2")!.teams).toEqual({ a2: 1, b: 1, c: null });
    expect(lobbyTeams(io)).toEqual({ a2: 1, b: 1, c: null });
    // Scoring and the end use the renamed snapshot.
    internals(s).scores.set("a2", 4).set("b", 6);
    internals(s).afterScore();
    expect(io.last("over")).toMatchObject({ winner: "b", winnerTeam: 1, sides: [{ key: "t:1", members: ["b", "a2"], total: 10 }, { key: "p:c" }] });
  });

  it("a reload on the end screen renames the sides of the over message", () => {
    const KEY = "cccccccc-key";
    const { io, s } = lobby({ a: 1, b: 1, c: null }, { c: KEY });
    start(io, s, "a");
    internals(s).scores.set("c", 10).set("a", 2);
    internals(s).afterScore();
    s.removePlayer("c");
    io.sent = [];
    expect(s.addPlayer("c2", "C", KEY)).toBeNull();
    const over = io.last("over", "c2")!;
    expect(over).toMatchObject({ winner: "c2", winnerTeam: null });
    expect(over.sides).toEqual([
      { key: "p:c2", team: null, members: ["c2"], total: 10 },
      { key: "t:1", team: 1, members: ["a", "b"], total: 2 },
    ]);
  });

  it("the eraser is not dealt for a teammate's objects and cannot remove them", () => {
    const { io, s } = lobby({ a: 0, b: 0, c: null });
    internals(s).cfg.eraserChance = 1;
    start(io, s, "a");
    // Round 1: only b places objects (in the air, harmless).
    const offer: CardKind[] = ["saw", "platform", "spring"];
    internals(s).players.get("b")!.offer = offer;
    s.handle("b", { type: "placement", objects: offer.map((kind, i) => ({ kind, x: 6 + i, y: 0 })), done: true });
    s.handle("a", { type: "placement", objects: [], done: true });
    s.handle("c", { type: "placement", objects: [], done: true });
    const bobs = io.last("countdown", "a")!.objects.filter((o) => o.ownerId === "b");
    expect(bobs).toHaveLength(3);
    io.advance(TIMING.countdown);
    for (const id of ["a", "b", "c"]) s.handle(id, { type: "died", killerId: null, x: 1, y: 1, fell: true });
    io.advance(TIMING.raceEndPause + cfg.scoreTime * 1000);
    // Round 2: c (an opponent) gets an eraser, a (b's teammate) does not.
    expect(io.last("placement", "c")!.offer).toContain("eraser");
    expect(io.last("placement", "a")!.offer).not.toContain("eraser");
    // Even holding one, a can't erase b's object.
    internals(s).players.get("a")!.offer = ["eraser"];
    s.handle("a", { type: "placement", objects: [{ kind: "eraser", x: bobs[0]!.x, y: bobs[0]!.y }], done: true });
    s.handle("b", { type: "placement", objects: [], done: true });
    s.handle("c", { type: "placement", objects: [], done: true });
    expect(io.last("countdown", "a")!.refusedObjects).toEqual([{ kind: "eraser", reason: "gone" }]);
    expect(io.last("countdown", "a")!.objects.filter((o) => o.ownerId === "b")).toHaveLength(3);
  });

  it("rooms of 6: the 6th player gets the 6th colour and seat 5 (on S), and can be in a team", () => {
    const io = new FakeIO();
    const s = new GameSession(io, "ABCD", [openField]);
    for (const id of ["a", "b", "c", "d", "e", "f"]) expect(s.addPlayer(id, id)).toBeNull();
    expect(s.addPlayer("g", "g")).toMatch(/plein \(6 joueurs\)/);
    const f = io.last("lobby")!.lobby.players.find((p) => p.id === "f")!;
    expect(f.color).toBe(5);
    expect(PLAYER_COLORS[f.color]).toBeDefined();
    expect(new Set(io.last("lobby")!.lobby.players.map((p) => p.color)).size).toBe(6);
    const level = parseLevel(openField);
    expect(spawnCell(level, f.color)).toEqual(level.start);
    // A colour freed by a player who left goes to the next one.
    s.removePlayer("c");
    s.addPlayer("h", "h");
    expect(io.last("lobby")!.lobby.players.find((p) => p.id === "h")!.color).toBe(2);
    // Three teams of two.
    ["a", "b"].forEach((id) => s.handle(id, { type: "setTeam", team: 0 }));
    ["d", "e"].forEach((id) => s.handle(id, { type: "setTeam", team: 1 }));
    ["f", "h"].forEach((id) => s.handle(id, { type: "setTeam", team: 2 }));
    start(io, s, "a");
    expect(io.last("gameStart")!.teams).toEqual({ a: 0, b: 0, d: 1, e: 1, f: 2, h: 2 });
    // 6 players place 2 objects each from round 1, like 5.
    expect(io.last("placement", "a")!.needed).toBe(cfg.objectsLate);
  });
});
