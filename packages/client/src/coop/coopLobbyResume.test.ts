/**
 * The co-op lobby resumes where the group stopped: the level kept on this computer (progress.ts,
 * "coop.resume") is handed to the lobby screen preselected, and the host's « Commencer au niveau »
 * sends that level straight to the server (coopPlay), without the intro.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COOP_LEVELS, type CoopClientMessage, type CoopLobbyInfo } from "@game/shared/coop";
import type { CoopLobbyActions } from "./ui/coopScreens";
import type { ResumeChoice } from "./ui/coopText";

const h = vi.hoisted(() => ({
  shown: [] as Array<{ actions: CoopLobbyActions; resume: ResumeChoice | null }>,
}));

vi.mock("phaser", () => ({ default: { Scene: class {}, Scenes: { Events: { SHUTDOWN: "shutdown" } } } }));
vi.mock("./CoopScene", () => ({ COOP_SCENE_KEY: "coop" }));
vi.mock("./intro/introContract", () => ({ INTRO_SCENE_KEY: "intro" }));
vi.mock("../ui/overlay", () => ({ overlay: { hideAll: () => {}, showNotice: () => {} } }));
vi.mock("./ui/coopScreens", () => ({
  coopBanner: { show: () => {}, hide: () => {} },
  coopLobbyScreen: {
    show: (_info: unknown, _me: unknown, actions: CoopLobbyActions, _solo: unknown, _levels: unknown, _r: unknown, resume: ResumeChoice | null) => {
      h.shown.push({ actions, resume });
    },
    hide: () => {},
    refreshReactivity: () => {},
  },
}));

const { CoopLobbyScene } = await import("./CoopLobbyScene");

const lobby: CoopLobbyInfo = {
  mode: "coop",
  code: "ABCD",
  hostId: "me",
  players: [
    { id: "me", name: "Léo", color: 0, connected: true, waiting: false },
    { id: "p1", name: "Alice", color: 1, connected: true, waiting: false },
  ],
  rubenId: null,
  phase: "lobby",
  levelIndex: 0,
};

function openLobby() {
  const sent: CoopClientMessage[] = [];
  const link = {
    myId: "me",
    recentRtt: 0,
    send: (m: CoopClientMessage) => sent.push(m),
    setHandler: () => {},
    onStatus: null,
  };
  const scene = new CoopLobbyScene() as unknown as {
    create(data: object): void;
    time: { addEvent(): void };
    events: { once(): void };
  };
  scene.time = { addEvent: () => {} };
  scene.events = { once: () => {} };
  scene.create({ link, lobby });
  return { sent, shown: h.shown[h.shown.length - 1]! };
}

let store: Map<string, string>;

beforeEach(() => {
  h.shown = [];
  store = new Map();
  vi.stubGlobal("location", { search: "", origin: "", pathname: "/" });
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the lobby resumes where the group stopped", () => {
  it("hands the stored level to the lobby, and « Commencer au niveau » sends it to the server", () => {
    const fifth = COOP_LEVELS[4]!;
    store.set("coop.resume", fifth.id);
    const { sent, shown } = openLobby();
    expect(shown.resume).toEqual({ index: 4, level: `niveau 5 · ${fifth.name}` });
    shown.actions.play(4);
    expect(sent).toEqual([{ type: "coopPlay", index: 4 }]);
    // The story stays the other way in.
    shown.actions.start();
    expect(sent[1]).toEqual({ type: "coopStart" });
  });

  it("nothing stored, or a level no longer in the list: nothing to resume (level 1)", () => {
    expect(openLobby().shown.resume).toBeNull();
    store.set("coop.resume", "coop-supprime");
    expect(openLobby().shown.resume).toBeNull();
  });
});
