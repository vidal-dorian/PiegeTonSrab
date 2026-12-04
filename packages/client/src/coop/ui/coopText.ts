/**
 * Short texts of the co-op screens (French, in-game): level names, the level to resume, the clock, attempts, and how
 * long Claude's bubbles stay up, and the lobby's "Réactivité" setting. Pure functions, tested.
 */
import { COOP_CHALLENGES, type CoopLevelDef } from "@game/shared/coop";
import type { PredictionChoice, Reactivity } from "../net/reactivity";

/**
 * "Niveau 3 · L'Amphi" for a campaign level, "Défi 8 · La Cheminée" for a challenge; any other
 * level keeps its name.
 */
export function levelLabel(levels: readonly CoopLevelDef[], def: CoopLevelDef): string {
  const i = levels.findIndex((l) => l.id === def.id);
  if (i >= 0) return `Niveau ${i + 1} · ${def.name}`;
  const c = COOP_CHALLENGES.findIndex((l) => l.id === def.id);
  return c >= 0 ? `Défi ${c + 1} · ${def.name}` : def.name;
}

/** The challenges' tiles (« Les Défis »): « Défi 8 · La Cheminée », ticked when cleared on this computer. */
export function challengeChoices(challenges: readonly CoopLevelDef[], cleared: ReadonlySet<string>): Array<{ label: string; name: string; tags: string; cleared: boolean }> {
  return challenges.map((def) => ({ label: levelLabel([], def), name: def.name, tags: def.tags ?? "", cleared: cleared.has(def.id) }));
}

/** The level the lobby preselects to resume where the group stopped (progress.ts). */
export interface ResumeChoice {
  index: number;
  /** "niveau 5 · Le Partiel", for « Reprendre au niveau 5 · Le Partiel ». */
  level: string;
}

/** The campaign level to resume from its stored id; null when nothing is stored or the id is unknown (level 1, no line). */
export function resumeChoice(levels: readonly CoopLevelDef[], id: string | null): ResumeChoice | null {
  const index = id ? levels.findIndex((l) => l.id === id) : -1;
  return index >= 0 ? { index, level: `niveau ${index + 1} · ${levels[index]!.name}` } : null;
}

/** The host's way into a game from the lobby: the story, or straight to a level (« Commencer au niveau »). */
export interface LobbyStart {
  /** Enough players connected: 2, or alone where testing allows it. */
  allowed: boolean;
  storyLabel: string;
  /** The level outlined in the list: the one picked, else the one to resume, else level 1. */
  selected: number;
  /** « Reprendre au niveau 5 · Le Partiel » on the level to resume, else « Commencer au niveau 3 ». */
  playLabel: string;
  /** The orange button: the story for a new group, resuming for a group that stopped somewhere. */
  primary: "story" | "play";
}

export function lobbyStart(connected: number, allowSolo: boolean, levelCount: number, resume: ResumeChoice | null, picked: number | null): LobbyStart {
  const allowed = connected >= 2 || allowSolo;
  const selected = Math.max(0, Math.min(picked ?? resume?.index ?? 0, levelCount - 1));
  const resuming = resume !== null && selected === resume.index;
  return {
    allowed,
    storyLabel: allowed && connected < 2 ? "L'histoire de Ruben (seul, test)" : "L'histoire de Ruben",
    selected,
    playLabel: resuming ? `Reprendre au ${resume.level}` : `Commencer au niveau ${selected + 1}`,
    primary: resume ? "play" : "story",
  };
}

/** The HUD clock: "0:07", "1:42", "1:02:03". */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** The end-of-level card's time: "42 s", "1 min 05", "1 h 02 min". */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, "0")}`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
}

/** "du premier coup", "en 3 essais". */
export function attemptsText(attempts: number): string {
  return attempts <= 1 ? "du premier coup" : `en ${attempts} essais`;
}

/**
 * How long one of Claude's lines stays up, ms: at least a second per 15 characters (the intro's
 * reading rule), never less than 2.8 s nor more than 7 s.
 */
export function bubbleMs(text: string): number {
  return Math.min(7000, Math.max(2800, Math.round((text.length / 15) * 1000)));
}

/** The lobby's "Réactivité" choices, in their order on screen. */
export const REACTIVITY_LABELS: ReadonlyArray<{ value: Reactivity; label: string }> = [
  { value: "auto", label: "Auto" },
  { value: "stable", label: "Stable" },
  { value: "instant", label: "Instantanée" },
];

/** The one-line hint under the "Réactivité" choices. */
export function reactivityHint(setting: Reactivity): string {
  switch (setting) {
    case "auto":
      return "Instantanée si ton ping est bas, stable sinon.";
    case "stable":
      return "Tout reste fluide, tes touches répondent avec un petit retard.";
    case "instant":
      return "Tu bouges tout de suite, les autres peuvent être recalés.";
  }
}

/** "32 ms", or "en mesure…" before the first round trip. */
export function pingText(rttMs: number): string {
  return Number.isFinite(rttMs) ? `${Math.round(rttMs)} ms` : "en mesure…";
}

/**
 * What the "Réactivité" setting does now: in auto, the decision and the ping ("Auto :
 * instantanée (ping 32 ms)"); when the address forces it, that; else nothing to add ("").
 */
export function reactivityStatus(choice: PredictionChoice): string {
  const mode = choice.predict ? "instantanée" : "stable";
  if (choice.by === "address") return `Forcé par l'adresse (?predict) : ${mode}`;
  if (choice.by === "auto") return `Auto : ${mode} (ping ${pingText(choice.rttMs)})`;
  return "";
}
