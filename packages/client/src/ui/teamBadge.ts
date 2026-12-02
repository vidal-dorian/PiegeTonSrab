/**
 * Team badges for the HTML interface: the team's symbol in its colour with an ink outline,
 * drawn in SVG from the same shapes as the in-game markers (render/teamSymbols.ts). A team
 * is never shown by its colour alone: the symbol is always there, and the name next to it
 * wherever there is room (lobby picker, score screen).
 */
import { TEAMS } from "@game/shared";
import { CIRCLE_RADIUS, teamSymbolPoints } from "../render/teamSymbols";
import { el } from "./overlay";

const SVG_NS = "http://www.w3.org/2000/svg";

/** CSS colour of a team ("#e8b923"). */
export function teamCss(team: number): string {
  return "#" + (TEAMS[team]?.color ?? 0x8c8c8c).toString(16).padStart(6, "0");
}

/** The team's symbol as an inline SVG of `size` CSS pixels, labelled with the team's name. */
export function teamSymbol(team: number, size = 18): SVGSVGElement {
  const def = TEAMS[team] ?? TEAMS[0]!;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "-1.3 -1.3 2.7 2.7");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("class", "team-symbol");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", def.name);
  const points = teamSymbolPoints(def.symbol);
  const shape = (dx: number, dy: number, fill: string, stroke: boolean): SVGElement => {
    let s: SVGElement;
    if (points) {
      s = document.createElementNS(SVG_NS, "polygon");
      s.setAttribute("points", points.map(([x, y]) => `${(x + dx).toFixed(3)},${(y + dy).toFixed(3)}`).join(" "));
    } else {
      s = document.createElementNS(SVG_NS, "circle");
      s.setAttribute("cx", String(dx));
      s.setAttribute("cy", String(dy));
      s.setAttribute("r", String(CIRCLE_RADIUS));
    }
    s.setAttribute("fill", fill);
    if (stroke) {
      s.setAttribute("stroke", "#161616");
      s.setAttribute("stroke-width", "0.26");
      s.setAttribute("stroke-linejoin", "round");
    }
    return s;
  };
  // Solid offset shadow, as everywhere in the sketchbook style, then the outlined symbol.
  svg.append(shape(0.16, 0.22, "#161616", false), shape(0, 0, teamCss(team), true));
  return svg;
}

/** A badge: the symbol, followed by the team's name (`label` "short" or "full") or nothing. */
export function teamBadge(team: number, label: "none" | "short" | "full" = "none", size = 18): HTMLSpanElement {
  const badge = el("span", "team-badge");
  badge.append(teamSymbol(team, size));
  const def = TEAMS[team];
  if (label !== "none" && def) badge.append(el("span", "team-name", label === "short" ? def.short : def.name));
  else badge.title = def?.name ?? "";
  return badge;
}

/**
 * The team chooser: "Seul" and one chip per team, the current pick pressed. Used in the lobby
 * and on the end screen (the pick then counts for the next game).
 */
export function teamPicker(current: number | null, onPick: (team: number | null) => void): HTMLDivElement {
  const row = el("div", "team-picker");
  const chip = (team: number | null): HTMLButtonElement => {
    const b = el("button", "ui-button team-chip");
    if (team === null) b.append(el("span", "team-name", "Seul"));
    else b.append(teamBadge(team, "short", 16));
    b.title = team === null ? "Jouer seul, sans équipe" : `Rejoindre l'${TEAMS[team]!.name.replace("Équipe", "équipe")}`;
    if (team === current) {
      b.classList.add("on");
      b.setAttribute("aria-pressed", "true");
    } else b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      b.blur();
      if (team !== current) onPick(team);
    });
    return b;
  };
  row.append(chip(null), ...TEAMS.map((_, t) => chip(t)));
  return row;
}
