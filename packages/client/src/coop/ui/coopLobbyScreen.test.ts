/**
 * The co-op lobby screen (coopScreens.ts) as the host sees it: the story, « Reprendre au niveau 5 »,
 * the level list. Rendered on a tiny fake DOM (the tests run without a browser).
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CoopLobbyInfo } from "@game/shared/coop";

/** Just enough of an element for the screens: children, text, classes, clicks. */
class FakeEl {
  children: FakeEl[] = [];
  className = "";
  textContent = "";
  hidden = false;
  disabled = false;
  title = "";
  dataset: Record<string, string> = {};
  style: Record<string, string> = {};
  private clicks: Array<() => void> = [];
  constructor(readonly tag: string) {}
  classList = { add: (...c: string[]) => (this.className = [this.className, ...c].filter(Boolean).join(" ")) };
  append(...c: Array<FakeEl | string>): void {
    for (const x of c) if (typeof x !== "string") this.children.push(x);
  }
  replaceChildren(...c: FakeEl[]): void {
    this.children = [...c];
  }
  addEventListener(type: string, fn: () => void): void {
    if (type === "click") this.clicks.push(fn);
  }
  click(): void {
    for (const fn of this.clicks) fn();
  }
  blur(): void {}
  querySelector(): null {
    return null;
  }
  /** Every element under this one, this one first. */
  all(): FakeEl[] {
    return [this, ...this.children.flatMap((c) => c.all())];
  }
}

vi.mock("../../ui/overlay", () => ({
  el: (tag: string, className = "", text = "") => {
    const e = new FakeEl(tag);
    e.className = className;
    e.textContent = text;
    return e;
  },
  overlay: { root: new FakeEl("div"), showNotice: () => {} },
}));
vi.mock("../../ui/screens", () => ({ cssColor: () => "#000" }));

const { CoopLobbyScreen } = await import("./coopScreens");

const levels = Array.from({ length: 6 }, (_, i) => ({ label: `Niveau ${i + 1}`, cleared: false }));
const fifth = { index: 4, level: "niveau 5 · La Salle" };

function lobby(code: string, phase: CoopLobbyInfo["phase"] = "lobby"): CoopLobbyInfo {
  return {
    mode: "coop",
    code,
    hostId: "me",
    players: [
      { id: "me", name: "Léo", color: 0, connected: true, waiting: false },
      { id: "p1", name: "Alice", color: 1, connected: true, waiting: false },
    ],
    rubenId: null,
    phase,
    levelIndex: 0,
  };
}

const actions = { setRuben: vi.fn(), start: vi.fn(), play: vi.fn(), playChallenge: vi.fn(), replayIntro: vi.fn(), leave: vi.fn() };
const challenges = Array.from({ length: 20 }, (_, i) => ({ label: `Défi ${i + 1} · D${i + 1}`, name: `D${i + 1}`, tags: "→", cleared: i < 2 }));

function buttons(screen: InstanceType<typeof CoopLobbyScreen>): FakeEl[] {
  const div = (screen as unknown as { div: FakeEl }).div;
  return div.all().filter((e) => e.tag === "button");
}
function find(screen: InstanceType<typeof CoopLobbyScreen>, text: string | RegExp): FakeEl | undefined {
  // A button's text, or its spans' (the level list's buttons hold a tick and a name).
  const label = (b: FakeEl) => b.all().map((e) => e.textContent).join("");
  return buttons(screen).find((b) => (typeof text === "string" ? label(b) === text : text.test(label(b))));
}

beforeEach(() => {
  vi.stubGlobal("location", { origin: "", pathname: "/" });
  for (const f of Object.values(actions)) f.mockClear();
});

describe("the host's start in the co-op lobby", () => {
  it("resumes at the stored level, or picks another in the list", () => {
    const screen = new CoopLobbyScreen();
    const show = () => screen.show(lobby("ABCD"), "me", actions, false, levels, null, fifth);
    show();
    find(screen, "Reprendre au niveau 5 · La Salle")!.click();
    expect(actions.play).toHaveBeenLastCalledWith(4);
    find(screen, "Choisir un autre niveau")!.click();
    find(screen, "Niveau 3")!.click();
    find(screen, "Commencer au niveau 3")!.click();
    expect(actions.play).toHaveBeenLastCalledWith(2);
    // A lobby update (someone joins) keeps the host's pick.
    show();
    expect(find(screen, "Commencer au niveau 3")).toBeDefined();
  });

  it("a new room starts afresh: no pick, nor an open list, from the room the host left", () => {
    const screen = new CoopLobbyScreen();
    screen.show(lobby("ABCD"), "me", actions, false, levels, null, fifth);
    find(screen, "Choisir un autre niveau")!.click();
    find(screen, "Niveau 3")!.click();
    expect(find(screen, "Commencer au niveau 3")).toBeDefined();
    // Back to the menu, a new room (the screen is one object for the whole page).
    screen.show(lobby("WXYZ"), "me", actions, false, levels, null, fifth);
    expect(find(screen, "Commencer au niveau 3")).toBeUndefined();
    expect(find(screen, "Niveau 3")).toBeUndefined();
    find(screen, "Reprendre au niveau 5 · La Salle")!.click();
    expect(actions.play).toHaveBeenLastCalledWith(4);
  });

  it("during the story's intro, no button starts a level (it would cut the intro short)", () => {
    const screen = new CoopLobbyScreen();
    screen.show(lobby("ABCD", "intro"), "me", actions, false, levels, null, fifth);
    expect(find(screen, /^Reprendre|^Commencer|niveau/)).toBeUndefined();
  });

  it("not enough players: both ways in are disabled", () => {
    const screen = new CoopLobbyScreen();
    const alone = { ...lobby("ABCD"), players: [lobby("ABCD").players[0]!] };
    screen.show(alone, "me", actions, false, levels, null, fifth);
    expect(find(screen, "L'histoire de Ruben")!.disabled).toBe(true);
    expect(find(screen, "Reprendre au niveau 5 · La Salle")!.disabled).toBe(true);
  });
});

describe("« Les Défis » in the co-op lobby", () => {
  it("two buttons side by side; the second opens the grid of challenges, any one can be played", () => {
    const screen = new CoopLobbyScreen();
    const show = () => screen.show(lobby("ABCD"), "me", actions, false, levels, null, null, challenges);
    show();
    const story = find(screen, "L'histoire de Ruben")!;
    const defis = find(screen, "Les Défis")!;
    expect(story.className).toContain("primary");
    expect(defis.className).not.toContain("primary");
    // Closed: no tile.
    expect(find(screen, "8")).toBeUndefined();
    defis.click();
    expect(find(screen, "Les Défis")!.className).toContain("primary");
    expect(find(screen, "L'histoire de Ruben")!.className).not.toContain("primary");
    // 20 tiles, the cleared ones ticked; the 8th picked, then played.
    expect(find(screen, "1✓")).toBeDefined();
    find(screen, "8")!.click();
    find(screen, "Jouer le défi 8")!.click();
    expect(actions.playChallenge).toHaveBeenLastCalledWith(7);
    // The story's level list is not shown meanwhile; the story button still launches it.
    expect(find(screen, "Choisir un autre niveau")).toBeUndefined();
    find(screen, "L'histoire de Ruben")!.click();
    expect(actions.start).toHaveBeenCalled();
    // Closing the grid brings the story's ways in back.
    find(screen, "Les Défis")!.click();
    expect(find(screen, "Commencer à un autre niveau")).toBeDefined();
  });

  it("not enough players: a challenge cannot be launched", () => {
    const screen = new CoopLobbyScreen();
    const alone = { ...lobby("ABCD"), players: [lobby("ABCD").players[0]!] };
    screen.show(alone, "me", actions, false, levels, null, null, challenges);
    find(screen, "Les Défis")!.click();
    expect(find(screen, "Jouer le défi 1")!.disabled).toBe(true);
  });

  it("between two challenges, the grid with the next one preselected", () => {
    const screen = new CoopLobbyScreen();
    const info = { ...lobby("ABCD", "select"), levelIndex: levels.length + 4 };
    screen.show(info, "me", actions, false, levels, null, null, challenges);
    find(screen, "Jouer le défi 5")!.click();
    expect(actions.playChallenge).toHaveBeenLastCalledWith(4);
  });
});
