/**
 * The campaign's recap (« Semestre validé ! »): the shared log (campaign.ts) and its layout
 * (campaignRecap.ts). The levels cleared since the story started in campaign order, attempts and
 * times (a level cleared twice sums both), the totals, and the titles awarded from each player's
 * raw numbers summed over the campaign (not from each level's end card, which shows at most four
 * titles, each with its best holder only); « Le Redoublant » with the wall's catches. The bots'
 * whole campaign, every solution and recovery, at 2-5 players: every title goes to the largest true
 * total with that total. The server's log (session.ts) is in coopSession.test.ts.
 */
import { describe, expect, it } from "vitest";
import { addClear, campaignTitles, COOP_HZ, COOP_LEVELS, coopTitles, emptyCampaign, type CoopStats, type CoopTitleId } from "@game/shared/coop";
import { roleOf, runSolution } from "@game/shared/coop/bots";
import { COOP_SOLUTIONS } from "../../../shared/src/coop/levels/solutions";
import { CAMPAIGN_FINALE, recapLevelText, recapTotalText, recapView, type Person } from "./campaignRecap";

const LEO: Person = { name: "Léo", color: 0x000000 };
const ZOE: Person = { name: "Zoé", color: 0xffffff };
const RUBEN: Person = { name: "Ruben", color: 0x2f6fd6 };

/** A level's stats for `n` bodies, with some numbers set. */
function stats(n: number, set: Partial<CoopStats> = {}): CoopStats {
  const z = () => Array.from({ length: n }, () => 0);
  return { caused: z(), own: z(), catches: z(), carried: z(), hung: z(), plates: z(), kamikaze: z(), opener: -1, firstIn: -1, deadline: z(), lastIn: -1, lastInMargin: 0, ...set };
}

describe("the campaign's recap", () => {
  it("lists the cleared levels in campaign order, sums a level cleared twice, and totals", () => {
    const c = emptyCampaign();
    addClear(c, "coop03", 2, 75, stats(2), [LEO, RUBEN]);
    addClear(c, "coop01", 1, 42, stats(2), [LEO, RUBEN]);
    addClear(c, "coop03", 1, 30, stats(2), [LEO, RUBEN]);
    const v = recapView(c, COOP_LEVELS);
    expect(v.levels.map((l) => l.label)).toEqual(["Niveau 1 · La Rentrée", "Niveau 3 · L'Amphi"]);
    expect(v.levels[1]).toMatchObject({ attempts: 3, seconds: 105, plays: 2 });
    expect(v.total).toEqual({ levels: 2, attempts: 4, seconds: 147 });
    expect(recapTotalText(v.total)).toBe("2 niveaux · 4 essais · 2 min 27");
    expect(recapLevelText(v.levels[0]!)).toBe("du premier coup · 42 s");
    expect(recapLevelText(v.levels[1]!)).toBe("3 essais · 1 min 45 (2 fois)");
    expect(recapTotalText({ levels: 1, attempts: 1, seconds: 9 })).toBe("1 niveau · 1 essai · 9 s");
  });

  it("a level outside the campaign comes after it", () => {
    const c = emptyCampaign();
    addClear(c, "sandbox", 1, 5, stats(2), [LEO, RUBEN]);
    addClear(c, "coop02", 3, 50, stats(2), [LEO, RUBEN]);
    expect(recapView(c, COOP_LEVELS).levels.map((l) => l.label)).toEqual(["Niveau 2 · Le Labo Réseau", "sandbox"]);
  });

  it("awards the titles from the raw totals: a player never on top of a level can hold the campaign's, every title is there", () => {
    const c = emptyCampaign();
    // Three levels, three players. Zoé is never the best on plates in a level (Léo, then Ruben,
    // then Léo again) but has the most seconds on them over the campaign; every level's end card
    // fills its four slots before « Le Squatteur » and « Le Premier de la classe ».
    const team = [LEO, ZOE, RUBEN];
    const busy = { opener: 0, caused: [1, 0, 0], own: [0, 1, 0], kamikaze: [0, 0, 1] };
    addClear(c, "coop01", 2, 30, stats(3, { ...busy, plates: [12.5, 10.9, 3], firstIn: 1 }), team);
    addClear(c, "coop02", 1, 40, stats(3, { ...busy, plates: [0, 10.4, 11], firstIn: 1, catches: [0, 2, 1] }), team);
    addClear(c, "coop04", 1, 40, stats(3, { ...busy, opener: 2, plates: [10.2, 10, 0], firstIn: 2, carried: [0, 0, 7.5], hung: [3.2, 0, 0] }), team);
    expect(coopTitles(stats(3, { ...busy, plates: [12, 10, 3], firstIn: 1 })).map((t) => t.id)).toEqual(["hero", "traitor", "boulet", "kamikaze"]);
    const v = recapView(c, COOP_LEVELS);
    const by = (id: CoopTitleId) => v.titles.find((t) => t.id === id);
    expect(by("squatter")).toMatchObject({ value: "31 s sur les boutons", holders: [ZOE] });
    expect(by("first")).toMatchObject({ value: "entré le premier 2 fois", holders: [ZOE] });
    expect(by("hero")).toMatchObject({ name: "Le Héros", value: "a ouvert 2 portes", holders: [LEO] });
    expect(by("traitor")).toMatchObject({ value: "3 morts causées", holders: [LEO] });
    expect(by("boulet")).toMatchObject({ value: "3 morts de sa faute", holders: [ZOE] });
    expect(by("kamikaze")).toMatchObject({ value: "mort 3 fois avec la clé", holders: [RUBEN] });
    expect(by("anchor")).toMatchObject({ value: "2 chutes rattrapées", holders: [ZOE] });
    expect(by("porter")).toMatchObject({ value: "7 s avec quelqu'un sur la tête", holders: [RUBEN] });
    expect(by("hanged")).toMatchObject({ value: "3 s pendu", holders: [LEO] });
    // In the end card's order, betrayals first, all nine.
    expect(v.titles.map((t) => t.id)).toEqual(["hero", "traitor", "boulet", "kamikaze", "anchor", "porter", "hanged", "squatter", "first"]);
    // A tie shares; nobody gets a title for zero.
    addClear(c, "coop05", 1, 20, stats(3, { catches: [2, 0, 0] }), team);
    expect(recapView(c, COOP_LEVELS).titles.find((t) => t.id === "anchor")).toMatchObject({ value: "2 chutes rattrapées", holders: [LEO, ZOE] });
    const quiet = emptyCampaign();
    addClear(quiet, "coop01", 1, 20, stats(2), [LEO, RUBEN]);
    expect(recapView(quiet, COOP_LEVELS).titles).toEqual([]);
  });

  it("follows a player by name across levels and seats (a new seat, a reload, someone joining)", () => {
    const c = emptyCampaign();
    addClear(c, "coop01", 1, 20, stats(2, { plates: [9, 0] }), [LEO, RUBEN]);
    addClear(c, "coop02", 1, 20, stats(3, { plates: [0, 0, 9] }), [ZOE, RUBEN, LEO]);
    expect(c.people.map((p) => p.name)).toEqual(["Léo", "Ruben", "Zoé"]);
    expect(recapView(c, COOP_LEVELS).titles.find((t) => t.id === "squatter")).toMatchObject({ value: "18 s sur les boutons", holders: [LEO] });
  });

  it("« Le Redoublant »: the wall's catches summed; else the last one it timed; else nothing", () => {
    const team = [LEO, RUBEN];
    const none = emptyCampaign();
    addClear(none, "coop01", 1, 30, stats(2), team);
    expect(recapView(none, COOP_LEVELS).titles.find((t) => t.id === "redoublant")).toBeUndefined();

    const timed = emptyCampaign();
    addClear(timed, "coop09", 1, 40, stats(2, { lastIn: 1, lastInMargin: 2.44 }), team);
    expect(recapView(timed, COOP_LEVELS).titles.at(-1)).toMatchObject({ id: "redoublant", name: "Le Redoublant", value: "rendu 2,4 s avant la deadline", holders: [RUBEN] });

    const caught = emptyCampaign();
    addClear(caught, "coop09", 3, 90, stats(2, { deadline: [0, 2], lastIn: 0, lastInMargin: 1 }), team);
    addClear(caught, "coop09", 2, 70, stats(2, { deadline: [1, 1], lastIn: 1, lastInMargin: 1 }), team);
    expect(recapView(caught, COOP_LEVELS).titles.at(-1)).toMatchObject({ id: "redoublant", value: "rattrapé 3 fois par la deadline", holders: [RUBEN] });
  });

  it("the bots' whole campaign (every solution and recovery) at 2-5 players: every title goes to the largest true total, with it", () => {
    expect(COOP_LEVELS.some((l) => l.id === CAMPAIGN_FINALE)).toBe(true);
    for (const n of [2, 3, 4, 5]) {
      const team: Person[] = Array.from({ length: n }, (_, i) => ({ name: roleOf(i, n), color: i }));
      const c = emptyCampaign();
      const truth = new Map<CoopTitleId, number[]>();
      const add = (id: CoopTitleId, v: readonly number[]) => truth.set(id, (truth.get(id) ?? v.map(() => 0)).map((x, i) => x + v[i]!));
      let clears = 0;
      for (const def of COOP_LEVELS) {
        const s = COOP_SOLUTIONS[def.id]!;
        for (const sol of [s.solution, ...Object.values(s.recoveries ?? {})]) {
          const run = runSolution(def, n, sol);
          if (!run.ok) continue;
          const st = run.world.stats;
          addClear(c, def.id, run.world.attempt, Math.round(run.world.tick / COOP_HZ), st, team);
          clears++;
          add("traitor", st.caused);
          add("boulet", st.own);
          add("kamikaze", st.kamikaze);
          add("anchor", st.catches);
          add("porter", st.carried);
          add("hanged", st.hung);
          add("squatter", st.plates);
          add("hero", team.map((_, i) => (st.opener === i ? 1 : 0)));
          add("first", team.map((_, i) => (st.firstIn === i ? 1 : 0)));
        }
      }
      const v = recapView(c, COOP_LEVELS);
      expect(v.levels.length, `${n} players`).toBe(COOP_LEVELS.length);
      expect(v.total.levels).toBe(COOP_LEVELS.length);
      expect(c.levels.reduce((k, l) => k + l.plays, 0)).toBe(clears);
      for (const [id, totals] of truth) {
        const whole = totals.map((x) => Math.floor(x + 1e-6));
        const max = Math.max(...whole);
        const t = v.titles.find((x) => x.id === id);
        if (max <= 0) {
          expect(t, `${n} players, ${id}`).toBeUndefined();
          continue;
        }
        expect(t?.holders.map((h) => h.name), `${n} players, ${id}`).toEqual(team.filter((_, i) => whole[i] === max).map((p) => p.name));
        expect(t?.value, `${n} players, ${id}`).toMatch(new RegExp(`(^|\\D)${max}(\\D|$)|^a ouvert la porte$|^entré le premier$`));
      }
      // The same as the titles the shared log awards itself.
      expect(v.titles.map((t) => t.id)).toEqual(campaignTitles(c).map((t) => t.id));
    }
  }, 300_000);
});
