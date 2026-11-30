/**
 * The co-op levels this computer has cleared, ticked in the host's level list. Kept in
 * localStorage (key "coop.cleared", a JSON list of level ids); storage may be unavailable
 * (private mode, blocked cookies), then nothing is remembered.
 */
export const CLEARED_KEY = "coop.cleared";

/** Level ids from the stored text (anything unreadable counts as nothing cleared). */
export function parseCleared(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && x.length > 0))] : [];
  } catch {
    return [];
  }
}

export function loadCleared(): Set<string> {
  try {
    return new Set(parseCleared(localStorage.getItem(CLEARED_KEY)));
  } catch {
    return new Set();
  }
}

export function markCleared(levelId: string): void {
  try {
    const ids = parseCleared(localStorage.getItem(CLEARED_KEY));
    if (!ids.includes(levelId)) ids.push(levelId);
    localStorage.setItem(CLEARED_KEY, JSON.stringify(ids));
  } catch {
    // Storage unavailable: the tick is simply not remembered.
  }
}

/**
 * Where the group stopped: the id of the co-op level to resume (key "coop.resume"), kept on every
 * player's computer so whoever hosts next time finds it preselected in the lobby. Set when a level
 * starts on this screen, moved to the next level when it is cleared, forgotten after the last one
 * (the campaign is over: the next game starts with the story). An id, not an index: levels can be
 * reordered; an id no longer in the list resumes nothing (the lobby falls back to level 1).
 */
export const RESUME_KEY = "coop.resume";

/** The stored level id, or null (nothing stored, or anything unreadable). */
export function parseResume(raw: string | null): string | null {
  const id = raw?.trim() ?? "";
  return id.length > 0 && id.length <= 64 ? id : null;
}

/** The level to resume once `clearedId` is cleared: the next one, or null after the last (or an unknown id). */
export function resumeAfter(levels: ReadonlyArray<{ id: string }>, clearedId: string): string | null {
  const i = levels.findIndex((l) => l.id === clearedId);
  return i >= 0 ? (levels[i + 1]?.id ?? null) : null;
}

export function loadResume(): string | null {
  try {
    return parseResume(localStorage.getItem(RESUME_KEY));
  } catch {
    return null;
  }
}

/** Remember the level to resume (null forgets it). */
export function saveResume(levelId: string | null): void {
  try {
    if (levelId) localStorage.setItem(RESUME_KEY, levelId);
    else localStorage.removeItem(RESUME_KEY);
  } catch {
    // Storage unavailable: the lobby simply starts at level 1 next time.
  }
}
