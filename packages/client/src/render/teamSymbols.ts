/**
 * Shapes of the team symbols (TEAMS in the shared teams.ts), in a unit box centred on 0
 * (x and y in -1..1, y down), so the DOM badges (ui/teamBadge.ts, SVG) and the in-game
 * markers (Phaser, playerView.drawTeamMark) draw exactly the same symbol. No Phaser here.
 */
import type { TeamSymbol } from "@game/shared";

/** Radius of the circle symbol in the unit box (the only symbol that is not a polygon). */
export const CIRCLE_RADIUS = 0.82;

/** Corners of a symbol's outline, clockwise from the top; null for the circle. */
export function teamSymbolPoints(symbol: TeamSymbol): Array<[number, number]> | null {
  switch (symbol) {
    case "circle":
      return null;
    case "star":
      return Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 === 0 ? 1 : 0.45;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        return [r * Math.cos(a), r * Math.sin(a) + 0.08] as [number, number];
      });
    case "triangle":
      return [
        [0, -0.95],
        [0.95, 0.75],
        [-0.95, 0.75],
      ];
    case "square":
      return [
        [-0.75, -0.75],
        [0.75, -0.75],
        [0.75, 0.75],
        [-0.75, 0.75],
      ];
    case "diamond":
      return [
        [0, -1],
        [0.8, 0],
        [0, 1],
        [-0.8, 0],
      ];
    case "cross": {
      const a = 0.3;
      const b = 0.92;
      return [
        [-a, -b],
        [a, -b],
        [a, -a],
        [b, -a],
        [b, a],
        [a, a],
        [a, b],
        [-a, b],
        [-a, a],
        [-b, a],
        [-b, -a],
        [-a, -a],
      ];
    }
  }
}
