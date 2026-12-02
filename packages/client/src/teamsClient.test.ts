/**
 * Teams in the versus mode, client side: the in-race kill notices (RoundKills) agree with the
 * shared scoring, and the score screens / top bar group players by side through the shared
 * side rules, while a free-for-all shows exactly what it showed before teams.
 */
import { describe, expect, it } from "vitest";
import {
  areTeammates,
  createRng,
  DEFAULT_GAME_CONFIG,
  POINTS,
  scoreRound,
  sideTotals,
  TEAMS,
  type RaceResult,
  type ScoreLine,
  type TeamMap,
} from "@game/shared";
import { teamSymbolPoints } from "./render/teamSymbols";
import { RoundKills } from "./sim/raceResume";
import { killNoticeText } from "./ui/killNotice";
import { formatPoints, trapCell } from "./ui/points";
import { frenchList, gameOverRows, gameOverTitle, roundScoreRows, topBarSides } from "./ui/sideRows";

const cfg = DEFAULT_GAME_CONFIG;
const names: Record<string, string> = { a: "Alice", b: "Bob", c: "Chloé", d: "Dan", e: "Eve", f: "Fred" };
const nameOf = (id: string) => names[id] ?? "?";

function line(playerId: string, over: Partial<ScoreLine> = {}): ScoreLine {
  return { playerId, finish: 0, first: 0, onlyOne: 0, kills: 0, pushKills: 0, victims: 0, teamKills: 0, total: 0, ...over };
}

describe("RoundKills with teams", () => {
  it("a teammate kill gains nothing and takes no killCap slot", () => {
    const teams: TeamMap = { a: 0, b: 0, c: null, d: 1, e: 1 };
    const kills = new RoundKills();
    expect(kills.add({ id: "b", killerOwner: "a", pushedBy: null }, teams)).toBeNull();
    // Even when the owner pushed the teammate in.
    expect(kills.add({ id: "b", killerOwner: "a", pushedBy: "a" }, teams)).toBeNull();
    // a's killCap full-value victims are still free: c and d are worth POINTS.kill each.
    expect(kills.add({ id: "c", killerOwner: "a", pushedBy: null }, teams)).toBe(POINTS.kill);
    expect(kills.add({ id: "d", killerOwner: "a", pushedBy: null }, teams)).toBe(POINTS.kill);
    expect(kills.add({ id: "e", killerOwner: "a", pushedBy: null }, teams)).toBe(POINTS.minKill);
    // Free-for-all: the same death counts as before.
    expect(new RoundKills().add({ id: "b", killerOwner: "a", pushedBy: null })).toBe(POINTS.kill);
  });

  it("seeding from the countdown leaves teammate deaths out as well", () => {
    const teams: TeamMap = { a: 0, b: 0, c: null, d: null };
    const kills = new RoundKills();
    kills.reset(
      [
        { id: "b", killerOwner: "a", pushedBy: null },
        { id: "c", killerOwner: "a", pushedBy: null },
      ],
      teams,
    );
    // b did not take a slot: d is the second full-value victim.
    expect(kills.add({ id: "d", killerOwner: "a", pushedBy: null }, teams)).toBe(POINTS.kill);
  });

  it("the gains of the notices add up to scoreRound's kill points (random rounds)", () => {
    const rng = createRng(17);
    let teamKillsSeen = 0;
    for (let i = 0; i < 400; i++) {
      const n = 2 + Math.floor(rng() * 5);
      const ids = Array.from({ length: n }, (_, k) => `p${k}`);
      const teams: TeamMap = Object.fromEntries(ids.map((id) => [id, rng() < 0.3 ? null : Math.floor(rng() * 3)]));
      // At least one finisher, so the round is scored as the notices assume.
      const results: RaceResult[] = ids.map((id, k) => {
        if (k === 0 || rng() < 0.25) return { playerId: id, finishTime: 5 + rng() * 20, killedBy: null, pushedBy: null };
        const killedBy = rng() < 0.85 ? ids[Math.floor(rng() * n)]! : null;
        const pushedBy = killedBy && rng() < 0.4 ? ids[Math.floor(rng() * n)]! : null;
        return { playerId: id, finishTime: null, killedBy, pushedBy };
      });
      const score = scoreRound(results, cfg, false, teams);
      if (score.verdict !== "scored") continue;
      // The deaths in a random order, as playerDied messages would come.
      const deaths = results.filter((r) => r.killedBy !== null).sort(() => rng() - 0.5);
      const kills = new RoundKills();
      const gains = new Map<string, number>();
      for (const d of deaths) {
        const gain = kills.add({ id: d.playerId, killerOwner: d.killedBy!, pushedBy: d.pushedBy ?? null }, teams);
        const mate = areTeammates(teams, d.playerId, d.killedBy);
        if (mate) teamKillsSeen++;
        // Own trap and teammates: no notice gain at all.
        if (d.killedBy === d.playerId || mate) expect(gain).toBeNull();
        else gains.set(d.killedBy!, (gains.get(d.killedBy!) ?? 0) + gain!);
      }
      for (const l of score.lines) expect(gains.get(l.playerId) ?? 0).toBeCloseTo(l.kills, 9);
    }
    expect(teamKillsSeen).toBeGreaterThan(50);
  });
});

describe("score screens with teams", () => {
  it("the Pièges cell lists teammates killed apart, for no points", () => {
    expect(trapCell({ kills: 0, pushKills: 0, victims: 0, teamKills: 1 })).toBe("0 (1 coéquipier tué)");
    expect(trapCell({ kills: 1, pushKills: 0, victims: 1, teamKills: 2 })).toBe("1 (2 coéquipiers tués)");
    expect(trapCell({ kills: 2, pushKills: 1, victims: 1, teamKills: 1 })).toBe("2 (1 victime, 1 poussé, 1 coéquipier tué)");
    expect(trapCell({ kills: 1, pushKills: 0, victims: 1, teamKills: 0 })).toBe("1");
  });

  it("a free-for-all keeps one row per line, in the session's order", () => {
    const lines = [line("b", { finish: 2, first: 1, total: 3 }), line("a", { kills: 1, victims: 1, total: 1 })];
    const totals = { a: 4, b: 3 };
    const teams: TeamMap = { a: null, b: null };
    const rows = roundScoreRows(lines, totals, teams, nameOf);
    expect(rows).toEqual([
      { name: "Bob", cells: ["2", "1", "0", "0", "3", "3"] },
      { name: "Alice", cells: ["0", "0", "0", "1", "1", "4"] },
    ]);
    expect(roundScoreRows(lines, totals, {}, nameOf)).toEqual(rows);
    expect(topBarSides(totals, teams, "a", nameOf)).toBeUndefined();
    expect(gameOverRows(totals, sideTotals(totals, teams), nameOf)).toEqual([
      { name: "Alice", cells: ["4"] },
      { name: "Bob", cells: ["3"] },
    ]);
    expect(gameOverTitle("a", null, false, nameOf)).toBe("Alice gagne !");
    expect(gameOverTitle("a", null, true, nameOf)).toBe("Partie terminée");
  });

  it("groups the round's lines by side, best side first, with a subtotal per team", () => {
    const teams: TeamMap = { a: 0, b: 0, c: null, d: 1, e: 1 };
    const lines = [
      line("a", { finish: 2, first: 1, total: 3 }),
      line("b", { teamKills: 1 }),
      line("c", { finish: 2, kills: 1, victims: 1, total: 3 }),
      line("d", { total: 0 }),
      line("e", { finish: 2, total: 2 }),
    ];
    const totals = { a: 5, b: 1.5, c: 7, d: 2, e: 2 };
    const rows = roundScoreRows(lines, totals, teams, nameOf);
    expect(rows.map((r) => [r.kind ?? "", r.team ?? null, r.name, r.cells[4], r.cells[5]])).toEqual([
      ["", null, "Chloé", "3", "7"],
      ["side", 0, TEAMS[0]!.name, "3", "6,5"],
      ["member", null, "Alice", "3", "5"],
      ["member", null, "Bob", "0", "1,5"],
      ["side", 1, TEAMS[1]!.name, "2", "4"],
      ["member", null, "Dan", "0", "2"],
      ["member", null, "Eve", "2", "2"],
    ]);
    // Bob's teammate kill is shown, worth nothing.
    expect(rows[3]!.cells[3]).toBe("0 (1 coéquipier tué)");
  });

  it("a member who left still counts for the team, with dashes for the round", () => {
    const teams: TeamMap = { a: 0, b: 0, c: null };
    const rows = roundScoreRows([line("a", { total: 2, finish: 2 }), line("c")], { a: 4, b: 3, c: 5 }, teams, nameOf);
    expect(rows[0]).toMatchObject({ kind: "side", cells: ["", "", "", "", "2", "7"] });
    expect(rows.find((r) => r.name === "Bob")).toEqual({ name: "Bob", kind: "member", cells: ["–", "–", "–", "–", "–", "3"] });
  });

  it("the end screen names the winning team and lists the sides", () => {
    const teams: TeamMap = { a: 2, b: 2, c: null };
    const totals = { a: 6, b: 5, c: 9 };
    const sides = sideTotals(totals, teams);
    expect(gameOverTitle("a", 2, false, nameOf)).toBe(`L'équipe ${TEAMS[2]!.short} gagne !`);
    expect(gameOverRows(totals, sides, nameOf)).toEqual([
      { name: TEAMS[2]!.name, team: 2, kind: "side", cells: ["11"] },
      { name: "Alice", kind: "member", cells: ["6"] },
      { name: "Bob", kind: "member", cells: ["5"] },
      { name: "Chloé", kind: undefined, cells: ["9"] },
    ]);
    expect(frenchList(["Alice", "Bob", "Chloé"])).toBe("Alice, Bob et Chloé");
    expect(frenchList(["Alice"])).toBe("Alice");
  });

  it("the top bar gives every side's total and marks the player's own", () => {
    const teams: TeamMap = { a: 0, b: 0, c: null, d: 1 };
    // Before the first score every side is at 0, and the player's side is still there.
    expect(topBarSides({}, teams, "c", nameOf)?.find((s) => s.mine)).toEqual({ team: null, name: "Chloé", total: 0, mine: true });
    const sides = topBarSides({ a: 2, b: 2.5, c: 3, d: 1 }, teams, "b", nameOf)!;
    expect(sides.map((s) => [s.team, s.total, s.mine])).toEqual([
      [0, 4.5, true],
      [null, 3, false],
      [1, 1, false],
    ]);
    expect(formatPoints(sides[0]!.total)).toBe("4,5");
  });
});

describe("team symbols", () => {
  it("every team has a drawable symbol inside the unit box", () => {
    const symbols = new Set(TEAMS.map((t) => t.symbol));
    expect(symbols.size).toBe(TEAMS.length);
    for (const t of TEAMS) {
      const pts = teamSymbolPoints(t.symbol);
      if (t.symbol === "circle") expect(pts).toBeNull();
      else {
        expect(pts!.length).toBeGreaterThanOrEqual(3);
        for (const [x, y] of pts!) expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1.1);
      }
    }
  });
});

describe("kill notices", () => {
  const teams: TeamMap = { v: 0, m: 0, e: 1, x: null };
  const kn: Record<string, string> = { v: "Val", m: "Max", e: "Eve", x: "Xia" };
  const notice = (owner: string, victim: string, pusher: string | null, me: string, plus = "+1") =>
    killNoticeText({ owner, victim, pusher, me, teammates: areTeammates(teams, victim, owner), plus, nameOf: (id) => kn[id]! });

  it("an opponent pushing a player into a teammate's trap is named, for nothing", () => {
    // Eve pushes Val into the trap of Val's teammate Max.
    expect(notice("m", "v", "e", "v")).toBe("Eve t'a poussé dans le piège de ton coéquipier Max (0 point)");
    expect(notice("m", "v", "e", "e")).toBe("Tu as poussé Val dans le piège de son coéquipier Max (0 point)");
    expect(notice("m", "v", "e", "m")).toBe("Eve a poussé ton coéquipier Val dans ton piège (0 point)");
    expect(notice("m", "v", "e", "x")).toBe("Eve a poussé Val dans le piège de son coéquipier Max (0 point)");
  });

  it("a teammate kill with no other pusher blames the owner", () => {
    for (const pusher of [null, "m"]) {
      expect(notice("m", "v", pusher, "m")).toBe("Tu as tué ton coéquipier Val (0 point)");
      expect(notice("m", "v", pusher, "v")).toBe("Ton coéquipier Max t'a tué (0 point)");
      expect(notice("m", "v", pusher, "e")).toBe("Max a tué son coéquipier Val (0 point)");
    }
  });

  it("other kills read as before teams", () => {
    expect(notice("v", "v", null, "v")).toBe("Tu es mort dans ton propre piège !");
    expect(notice("v", "v", "e", "x")).toBe("Val est mort dans son propre piège !");
    expect(notice("e", "v", "e", "x", "+2")).toBe("Eve a poussé Val dans son piège ! +2");
    expect(notice("e", "v", "x", "v")).toBe("Xia t'a poussé dans le piège de Eve +1");
    expect(notice("e", "v", "x", "e")).toBe("Xia a poussé Val dans ton piège +1");
    expect(notice("e", "v", null, "v", "+0,5")).toBe("Tu es mort dans le piège de Eve +0,5");
    expect(notice("x", "e", null, "v")).toBe("Eve est mort dans le piège de Xia +1");
  });
});
