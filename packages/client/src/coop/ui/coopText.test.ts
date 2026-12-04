/**
 * Texts of the co-op screens, and the cleared levels kept on this computer.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { COOP_LEVELS } from "@game/shared/coop";
import { showcaseLevel } from "../devShowcase";
import { loadResume, parseCleared, parseResume, RESUME_KEY, resumeAfter, saveResume } from "../progress";
import { attemptsText, bubbleMs, formatClock, formatDuration, levelLabel, lobbyStart, resumeChoice } from "./coopText";

describe("co-op texts", () => {
  it("numbers campaign levels, keeps the name of others", () => {
    expect(levelLabel(COOP_LEVELS, COOP_LEVELS[0]!)).toBe(`Niveau 1 · ${COOP_LEVELS[0]!.name}`);
    expect(levelLabel(COOP_LEVELS, showcaseLevel)).toBe("Vitrine des objets");
  });

  it("clock, durations and attempts", () => {
    expect(formatClock(7.9)).toBe("0:07");
    expect(formatClock(102)).toBe("1:42");
    expect(formatClock(3723)).toBe("1:02:03");
    expect(formatDuration(42)).toBe("42 s");
    expect(formatDuration(65)).toBe("1 min 05");
    expect(formatDuration(3720)).toBe("1 h 02 min");
    expect(attemptsText(1)).toBe("du premier coup");
    expect(attemptsText(3)).toBe("en 3 essais");
  });

  it("Claude's lines stay a second per 15 characters, within bounds", () => {
    expect(bubbleMs("C'est fait.")).toBe(2800);
    expect(bubbleMs("x".repeat(75))).toBe(5000);
    expect(bubbleMs("x".repeat(300))).toBe(7000);
  });

  it("reads the cleared levels, ignoring anything broken", () => {
    expect(parseCleared(null)).toEqual([]);
    expect(parseCleared("pas du json")).toEqual([]);
    expect(parseCleared('{"a":1}')).toEqual([]);
    expect(parseCleared('["coop01", 3, "", "coop02", "coop01"]')).toEqual(["coop01", "coop02"]);
  });
});

describe("where the group stopped (the level to resume)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  /** A localStorage of one map (the tests run without a browser). */
  function fakeStorage() {
    const m = new Map<string, string>();
    return {
      map: m,
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, String(v)),
      removeItem: (k: string) => void m.delete(k),
    };
  }

  it("reads the stored id, ignoring anything broken", () => {
    expect(parseResume(null)).toBeNull();
    expect(parseResume("")).toBeNull();
    expect(parseResume("   ")).toBeNull();
    expect(parseResume("x".repeat(65))).toBeNull();
    expect(parseResume("coop05")).toBe("coop05");
    expect(parseResume(" coop05 ")).toBe("coop05");
  });

  it("after a level, the next one; after the last (or an unknown level), nothing", () => {
    const last = COOP_LEVELS[COOP_LEVELS.length - 1]!;
    expect(resumeAfter(COOP_LEVELS, COOP_LEVELS[0]!.id)).toBe(COOP_LEVELS[1]!.id);
    expect(resumeAfter(COOP_LEVELS, COOP_LEVELS[3]!.id)).toBe(COOP_LEVELS[4]!.id);
    expect(resumeAfter(COOP_LEVELS, last.id)).toBeNull();
    expect(resumeAfter(COOP_LEVELS, "plus-dans-la-liste")).toBeNull();
  });

  it("is kept by id: found wherever the level now is, an unknown id falls back to level 1 with no line", () => {
    const fifth = COOP_LEVELS[4]!;
    expect(resumeChoice(COOP_LEVELS, fifth.id)).toEqual({ index: 4, level: `niveau 5 · ${fifth.name}` });
    // The same id after the levels were reordered.
    const reordered = [fifth, ...COOP_LEVELS.filter((l) => l !== fifth)];
    expect(resumeChoice(reordered, fifth.id)).toEqual({ index: 0, level: `niveau 1 · ${fifth.name}` });
    expect(resumeChoice(COOP_LEVELS, "coop99")).toBeNull();
    expect(resumeChoice(COOP_LEVELS, null)).toBeNull();
  });

  it("is saved, moved and forgotten in localStorage, and nothing breaks without storage", () => {
    const storage = fakeStorage();
    vi.stubGlobal("localStorage", storage);
    expect(loadResume()).toBeNull();
    saveResume("coop05");
    expect(storage.map.get(RESUME_KEY)).toBe("coop05");
    expect(loadResume()).toBe("coop05");
    saveResume(null);
    expect(storage.map.has(RESUME_KEY)).toBe(false);
    expect(loadResume()).toBeNull();

    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("bloqué");
      },
      setItem: () => {
        throw new Error("bloqué");
      },
      removeItem: () => {
        throw new Error("bloqué");
      },
    });
    expect(loadResume()).toBeNull();
    expect(() => saveResume("coop05")).not.toThrow();
    expect(() => saveResume(null)).not.toThrow();
    vi.stubGlobal("localStorage", undefined);
    expect(loadResume()).toBeNull();
    expect(() => saveResume("coop05")).not.toThrow();
  });
});

describe("the host's start in the lobby (the story, or « Commencer au niveau »)", () => {
  const fifth = resumeChoice(COOP_LEVELS, COOP_LEVELS[4]!.id);

  it("a new group: the story is the main button, level 1 preselected, no resume line", () => {
    expect(lobbyStart(3, false, COOP_LEVELS.length, null, null)).toEqual({
      allowed: true,
      storyLabel: "L'histoire de Ruben",
      selected: 0,
      playLabel: "Commencer au niveau 1",
      primary: "story",
    });
  });

  it("a group that stopped at level 5: it is preselected and said, resuming is the main button", () => {
    const plan = lobbyStart(2, false, COOP_LEVELS.length, fifth, null);
    expect(plan).toMatchObject({ allowed: true, selected: 4, primary: "play" });
    expect(plan.playLabel).toBe(`Reprendre au niveau 5 · ${COOP_LEVELS[4]!.name}`);
    // The host picks another level in the list.
    expect(lobbyStart(2, false, COOP_LEVELS.length, fifth, 2)).toMatchObject({ selected: 2, playLabel: "Commencer au niveau 3", primary: "play" });
  });

  it("the same player-count rule as the story: 2 connected, or alone where testing allows it", () => {
    expect(lobbyStart(1, false, COOP_LEVELS.length, fifth, null)).toMatchObject({ allowed: false, storyLabel: "L'histoire de Ruben" });
    expect(lobbyStart(1, true, COOP_LEVELS.length, fifth, null)).toMatchObject({ allowed: true, storyLabel: "L'histoire de Ruben (seul, test)" });
  });

  it("a choice outside the list stays in it", () => {
    expect(lobbyStart(2, false, 3, { index: 7, level: "niveau 8 · ?" }, null).selected).toBe(2);
    expect(lobbyStart(2, false, 3, null, -4).selected).toBe(0);
  });
});
