/**
 * The campaign's recap (« Semestre validé ! », campaignRecap.ts): the levels cleared in the
 * session in campaign order, attempts and times (a level cleared twice sums both), the totals, the
 * titles summed over the campaign, « Le Redoublant » with the wall's catches; the same card twice
 * in a row (a reconnect between levels) counts once; a new story starts a new recap. And the bots'
 * end cards of the real levels feed it.
 */
import { describe, expect, it } from "vitest";
import { COOP_LEVELS, coopTitles, type CoopTitle } from "@game/shared/coop";
import { runSolution } from "@game/shared/coop/bots";
import { COOP_SOLUTIONS } from "../../../shared/src/coop/levels/solutions";
import { CAMPAIGN_FINALE, CampaignRecap, campaignTitleValue, recapFor, recapLevelText, recapTotalText, recapView, type Person, type RecapClear, type RecapTitle } from "./campaignRecap";

const LEO: Person = { name: "Léo", color: 0x000000 };
const ZOE: Person = { name: "Zoé", color: 0xffffff };
const RUBEN: Person = { name: "Ruben", color: 0x2f6fd6 };

const title = (id: RecapTitle["id"], name: string, count: number, holders: Person[], value = "?"): RecapTitle => ({ id, name, count, holders, value });
const clear = (levelId: string, attempts: number, seconds: number, titles: RecapTitle[] = []): RecapClear => ({ levelId, attempts, seconds, titles });

describe("the campaign's recap", () => {
  it("lists the cleared levels in campaign order, sums a level cleared twice, and totals", () => {
    const r = new CampaignRecap();
    r.add(clear("coop03", 2, 75));
    r.add(clear("coop01", 1, 42));
    r.add(clear("coop03", 1, 30));
    const v = recapView(r, COOP_LEVELS);
    expect(v.levels.map((l) => l.label)).toEqual(["Niveau 1 · La Rentrée", "Niveau 3 · L'Amphi"]);
    expect(v.levels[1]).toMatchObject({ attempts: 3, seconds: 105, plays: 2 });
    expect(v.total).toEqual({ levels: 2, attempts: 4, seconds: 147 });
    expect(recapTotalText(v.total)).toBe("2 niveaux · 4 essais · 2 min 27");
    expect(recapLevelText(v.levels[0]!)).toBe("du premier coup · 42 s");
    expect(recapLevelText(v.levels[1]!)).toBe("3 essais · 1 min 45 (2 fois)");
    expect(recapTotalText({ levels: 1, attempts: 1, seconds: 9 })).toBe("1 niveau · 1 essai · 9 s");
  });

  it("a level outside the campaign comes after it, by its id", () => {
    const r = new CampaignRecap();
    r.add(clear("sandbox", 1, 5));
    r.add(clear("coop02", 3, 50));
    expect(recapView(r, COOP_LEVELS).levels.map((l) => l.label)).toEqual(["Niveau 2 · Le Labo Réseau", "sandbox"]);
  });

  it("the same card twice in a row counts once (the server resends it on a reconnect)", () => {
    const r = new CampaignRecap();
    const c = clear("coop05", 2, 61, [title("hero", "Le Héros", 1, [LEO])]);
    expect(r.add(c)).toBe(true);
    expect(r.add({ ...c, titles: c.titles.map((t) => ({ ...t, holders: [...t.holders] })) })).toBe(false);
    expect(r.add(clear("coop05", 2, 62))).toBe(true);
    expect(r.clears.length).toBe(2);
    r.reset();
    expect(r.clears.length).toBe(0);
  });

  it("sums the titles over the campaign: the most levels for « Le Héros », the largest sum for the others, ties share", () => {
    const r = new CampaignRecap();
    r.add(clear("coop01", 1, 30, [title("hero", "Le Héros", 1, [LEO]), title("anchor", "L'Ancre", 2, [ZOE]), title("porter", "Le Porteur", 12, [RUBEN])]));
    r.add(clear("coop02", 2, 40, [title("hero", "Le Héros", 1, [LEO]), title("anchor", "L'Ancre", 3, [LEO]), title("porter", "Le Porteur", 5, [RUBEN, LEO])]));
    r.add(clear("coop04", 1, 40, [title("hero", "Le Héros", 1, [ZOE]), title("anchor", "L'Ancre", 3, [ZOE]), title("traitor", "Le Traître", 2, [RUBEN])]));
    const v = recapView(r, COOP_LEVELS);
    const by = (id: string) => v.titles.find((t) => t.id === id)!;
    expect(by("hero")).toMatchObject({ name: "Le Héros", value: "a ouvert 2 portes", holders: [LEO] });
    expect(by("anchor")).toMatchObject({ value: "5 chutes rattrapées", holders: [ZOE] });
    expect(by("porter")).toMatchObject({ value: "17 s avec quelqu'un sur la tête", holders: [RUBEN] });
    expect(by("traitor")).toMatchObject({ value: "2 morts causées", holders: [RUBEN] });
    // In the end card's order, betrayals first.
    expect(v.titles.map((t) => t.id)).toEqual(["hero", "traitor", "anchor", "porter"]);
    // A tie shares.
    r.add(clear("coop05", 1, 20, [title("anchor", "L'Ancre", 2, [LEO])]));
    expect(recapView(r, COOP_LEVELS).titles.find((t) => t.id === "anchor")).toMatchObject({ value: "5 chutes rattrapées", holders: [ZOE, LEO] });
  });

  it("« Le Redoublant »: the wall's catches summed; else the last time it timed someone; else nothing", () => {
    const none = new CampaignRecap();
    none.add(clear("coop01", 1, 30));
    expect(recapView(none, COOP_LEVELS).titles.find((t) => t.id === "redoublant")).toBeUndefined();

    const timed = new CampaignRecap();
    timed.add(clear("coop09", 1, 40, [title("redoublant", "Le Redoublant", 0, [RUBEN], "rendu 2,4 s avant la deadline")]));
    expect(recapView(timed, COOP_LEVELS).titles.at(-1)).toMatchObject({ id: "redoublant", value: "rendu 2,4 s avant la deadline", holders: [RUBEN] });

    const caught = new CampaignRecap();
    caught.add(clear("coop09", 3, 90, [title("redoublant", "Le Redoublant", 2, [RUBEN], "rattrapé 2 fois par la deadline")]));
    caught.add(clear("coop09", 2, 70, [title("redoublant", "Le Redoublant", 1, [RUBEN, LEO], "rattrapé par la deadline")]));
    expect(recapView(caught, COOP_LEVELS).titles.at(-1)).toMatchObject({ id: "redoublant", value: "rattrapé 3 fois par la deadline", holders: [RUBEN] });
    expect(campaignTitleValue("redoublant", 1, 1)).toBe("rattrapé par la deadline");
  });

  it("one recap per session (the room link online, the page locally)", () => {
    const a = {};
    const b = {};
    recapFor(a).add(clear("coop01", 1, 10));
    expect(recapFor(a).clears.length).toBe(1);
    expect(recapFor(b).clears.length).toBe(0);
  });

  it("is fed by the real end cards: the bots' campaign at 2 players, every title with its number, the finale last", () => {
    expect(COOP_LEVELS.some((l) => l.id === CAMPAIGN_FINALE)).toBe(true);
    const seats: Person[] = [LEO, RUBEN];
    const r = new CampaignRecap();
    for (const def of COOP_LEVELS) {
      const s = COOP_SOLUTIONS[def.id];
      if (!s) continue;
      const run = runSolution(def, 2, s.solution);
      expect(run.ok, def.id).toBe(true);
      const titles: CoopTitle[] = coopTitles(run.world.stats);
      for (const t of titles) expect(Number.isFinite(t.count), `${def.id} ${t.id}`).toBe(true);
      r.add({ levelId: def.id, attempts: run.world.attempt, seconds: Math.round(run.seconds), titles: titles.map((t) => ({ ...t, holders: t.holders.map((i) => seats[i]!) })) });
    }
    const v = recapView(r, COOP_LEVELS);
    expect(v.levels.length).toBe(COOP_LEVELS.length);
    expect(v.levels.at(-1)!.label).toMatch(/Soutenance 3\/3 · La démo$/);
    expect(v.total.attempts).toBe(COOP_LEVELS.length);
    // Les Partiels gives « Le Redoublant » (Ruben, the last one in, timed by the wall).
    expect(v.titles.find((t) => t.id === "redoublant")).toMatchObject({ holders: [RUBEN] });
    expect(v.titles.find((t) => t.id === "hero")!.value).toMatch(/^a ouvert/);
  }, 60_000);
});
