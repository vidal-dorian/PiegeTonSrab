/**
 * Player colours from the art direction: black, white, blue, green, purple and, since rooms
 * take 6 players (2026-12-02), pink. Never orange or red (orange is the interface accent, red
 * means "kills"), and none of the team colours (TEAMS in the shared teams.ts). One per seat:
 * keep MAX_PLAYERS entries, and only ever append (co-op and the tutorial use the indices).
 */
export const PLAYER_COLORS = [0x161616, 0xffffff, 0x2b59c3, 0x3fa35c, 0x8a4fc7, 0xe0609e] as const;
