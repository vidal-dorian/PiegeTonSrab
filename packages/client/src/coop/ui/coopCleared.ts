/**
 * The end-of-level card of the co-op mode, and the host's level list (also shown in the lobby
 * between levels). The card tells the story of the level: its name, the attempts, the time, the
 * titles with their holders in their seat colours and the number that earned each. The host picks
 * the next level (every level is open, the next one preselected, the ones this computer cleared
 * ticked) and plays it, or goes back to the lobby; the others wait for the host.
 *
 * After the campaign's last level, the card first shows the campaign's recap (« Semestre validé ! »,
 * campaignRecap.ts): the levels this team cleared, their attempts and times, the totals and the
 * titles summed over the campaign; its button leads to the usual card and its level list.
 */
import { el, overlay } from "../../ui/overlay";
import { recapLevelText, recapTotalText, type Person, type RecapView } from "../campaignRecap";
import { hexColor } from "./coopHud";
import { attemptsText, formatDuration } from "./coopText";
import "./coop.css";

export interface ClearedTitle {
  name: string;
  value: string;
  holders: Array<{ name: string; color: number }>;
}

export interface ClearedInfo {
  level: string;
  attempts: number;
  seconds: number;
  titles: ClearedTitle[];
}

export interface LevelChoice {
  label: string;
  cleared: boolean;
}

/** A challenge in the grid (« Les Défis »): its number is its place, its line says what it is like. */
export interface ChallengeChoice extends LevelChoice {
  /** « La Cheminée ». */
  name: string;
  /** « ↑ vertical · acide », shown under the grid for the chosen one. */
  tags: string;
}

export interface HostChoice {
  levels: LevelChoice[];
  /** The challenges' grid instead of the story's list (the level just cleared was a challenge). */
  grid?: ChallengeChoice[];
  selected: number;
  onSelect(index: number): void;
  onPlay(index: number): void;
  onBack(): void;
}

function button(label: string, onClick: () => void, primary = false): HTMLButtonElement {
  const b = el("button", primary ? "ui-button primary" : "ui-button", label);
  b.addEventListener("click", () => {
    // Drop focus so Space (jump) can never press it again.
    b.blur();
    onClick();
  });
  return b;
}

/** A player's name on a pill in their colour (white and black seats stay readable). */
export function namePill(name: string, color: number): HTMLSpanElement {
  const pill = el("span", "coop-name", name);
  pill.style.background = hexColor(color);
  // Light seats (white) get ink text, dark ones white text.
  const r = (color >> 16) & 255;
  const g = (color >> 8) & 255;
  const b = color & 255;
  pill.style.color = 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#161616" : "#ffffff";
  return pill;
}

/** The list of levels: click to choose, the chosen one outlined, cleared ones ticked. */
export function levelPicker(levels: readonly LevelChoice[], selected: number, onSelect: (index: number) => void): HTMLElement {
  const list = el("ol", "coop-levels");
  levels.forEach((l, i) => {
    const li = el("li");
    const b = el("button", `coop-level${i === selected ? " chosen" : ""}${l.cleared ? " cleared" : ""}`);
    b.append(el("span", "coop-level-tick", l.cleared ? "✓" : ""), el("span", "coop-level-name", l.label));
    b.title = l.cleared ? "Déjà réussi sur cet ordinateur" : "";
    b.addEventListener("click", () => {
      b.blur();
      onSelect(i);
    });
    li.append(b);
    list.append(li);
  });
  // Keep the chosen level in view in a long list.
  queueMicrotask(() => list.querySelector<HTMLElement>(".chosen")?.scrollIntoView?.({ block: "nearest" }));
  return list;
}

/**
 * The challenges as a grid of numbered tiles (« Les Défis »): click to choose, the chosen one
 * outlined, cleared ones ticked, the name on hover; under it the chosen one's name and what it is
 * like. Shared by the lobby and the end card.
 */
export function challengeGrid(challenges: readonly ChallengeChoice[], selected: number, onSelect: (index: number) => void): HTMLElement {
  const box = el("div", "coop-defis");
  const done = challenges.filter((c) => c.cleared).length;
  box.append(el("div", "coop-next", `Les Défis · ${done} / ${challenges.length} réussis`));
  const grid = el("div", "coop-defis-grid");
  challenges.forEach((c, i) => {
    const b = el("button", `coop-defi${i === selected ? " chosen" : ""}${c.cleared ? " cleared" : ""}`);
    b.append(el("span", "coop-defi-num", String(i + 1)), el("span", "coop-defi-tick", c.cleared ? "✓" : ""));
    b.title = c.label;
    b.dataset.defi = String(i);
    b.addEventListener("click", () => {
      b.blur();
      onSelect(i);
    });
    grid.append(b);
  });
  box.append(grid);
  const chosen = challenges[selected];
  if (chosen) {
    const line = el("div", "coop-defi-line");
    line.append(el("span", "coop-defi-name", chosen.label), el("span", "coop-defi-tags", chosen.tags));
    box.append(line);
  }
  return box;
}

/** The host's part: the list, "Jouer", "Retour au salon". */
function hostChoice(c: HostChoice): HTMLElement[] {
  const play = button(c.grid ? `Jouer le défi ${c.selected + 1}` : "Jouer", () => c.onPlay(c.selected), true);
  const row = el("div", "ui-row");
  row.append(button("Retour au salon", () => c.onBack()), play);
  if (c.grid) return [challengeGrid(c.grid, c.selected, (i) => c.onSelect(i)), row];
  return [el("div", "coop-next", "Niveau suivant"), levelPicker(c.levels, c.selected, (i) => c.onSelect(i)), row];
}

/**
 * A title list (the level's, or the campaign's), with its holders and the number that earned each.
 * `compact` (the campaign's recap, ten titles): the number on the holders' line, not under it.
 */
function titleList(titles: ReadonlyArray<{ name: string; value: string; holders: readonly Person[] }>, none: string, compact = false): HTMLElement {
  const list = el("ul", compact ? "coop-titles coop-titles-compact" : "coop-titles");
  for (const t of titles) {
    const li = el("li");
    const holders = el("span", "coop-title-holders");
    for (const h of t.holders) holders.append(namePill(h.name, h.color));
    const value = el("span", "coop-title-value", t.value);
    if (compact) holders.append(value);
    li.append(el("span", "coop-title-name", t.name), holders);
    if (!compact) li.append(value);
    list.append(li);
  }
  if (titles.length === 0) list.append(el("li", "coop-title-none", none));
  return list;
}

/** The campaign's recap card: what `show` leads to after the last level is the `next` button. */
export interface FinaleCard {
  view: RecapView;
  /** Who played the last level, in seat colours. */
  team: Person[];
  /** The button to the usual card ("Choisir un niveau" for the host). */
  next: { label: string; onClick(): void };
}

export class CoopClearedScreen {
  private div = (() => {
    const d = el("div", "coop-cleared ui-panel");
    d.dataset.screen = "1";
    d.hidden = true;
    overlay.root.append(d);
    return d;
  })();

  /** The card; `host` for the host, else the name of the host everybody waits for. */
  show(info: ClearedInfo, who: { host: HostChoice } | { waitingFor: string }): void {
    const head = el("div", "coop-cleared-head");
    head.append(el("div", "coop-cleared-stamp", "Réussi !"), el("h2", "", info.level));
    const sub = el("div", "coop-cleared-sub", `${attemptsText(info.attempts)} · ${formatDuration(info.seconds)}`);
    const titles = titleList(info.titles, "Pas de titre cette fois : tout s'est passé sans histoire.");
    const parts: HTMLElement[] = [head, sub, titles];
    if ("host" in who) parts.push(...hostChoice(who.host));
    else parts.push(el("div", "coop-wait", `En attente de ${who.waitingFor}…`));
    this.div.replaceChildren(...parts);
    delete this.div.dataset.finale;
    this.div.hidden = false;
  }

  /** The campaign's recap (« Semestre validé ! »), after its last level. */
  showFinale(card: FinaleCard): void {
    const { view } = card;
    const head = el("div", "coop-cleared-head");
    head.append(el("div", "coop-cleared-stamp coop-finale-stamp", "Semestre validé !"), el("h2", "", "Le semestre de Ruben"));
    const team = el("div", "coop-title-holders coop-finale-team");
    for (const p of card.team) team.append(namePill(p.name, p.color));
    const sub = el("div", "coop-cleared-sub", recapTotalText(view.total));
    const levels = el("ol", "coop-finale-levels");
    for (const row of view.levels) {
      const li = el("li");
      li.append(el("span", "coop-finale-level", row.label), el("span", "coop-finale-score", recapLevelText(row)));
      levels.append(li);
    }
    const titles = titleList(view.titles, "Aucun titre de tout le semestre : un sans-faute.", true);
    // Two columns on a wide screen: the levels, then the semester's titles.
    const left = el("div", "coop-finale-col");
    left.append(el("div", "coop-next", "Les niveaux"), levels);
    const right = el("div", "coop-finale-col");
    right.append(el("div", "coop-next", "Les titres du semestre"), titles);
    const body = el("div", "coop-finale-body");
    body.append(left, right);
    const row = el("div", "ui-row");
    row.append(button(card.next.label, () => card.next.onClick(), true));
    this.div.replaceChildren(head, team, sub, body, row);
    this.div.dataset.finale = "1";
    this.div.hidden = false;
  }

  hide(): void {
    this.div.hidden = true;
  }
}

