/**
 * HTML panels of the co-op mode: the room's lobby (with the role of Ruben, the host's start, the
 * story or straight at a level, « Commencer au niveau », and this player's "Réactivité" setting) and the small panels shown over the game (waiting for the others after
 * the intro, a dropped player, "Prêt ?").
 * Built like the race mode's screens (ui/screens.ts): plain DOM in the overlay, textContent only.
 * The lobby reuses the race lobby's look (.ui-lobby) and its squared-paper background.
 */
import type { CoopLobbyInfo } from "@game/shared/coop";
import { el, overlay } from "../../ui/overlay";
import { cssColor } from "../../ui/screens";
import type { PredictionChoice, Reactivity } from "../net/reactivity";
import { challengeGrid, levelPicker, type ChallengeChoice, type LevelChoice } from "./coopCleared";
import { REACTIVITY_LABELS, lobbyStart, reactivityHint, reactivityStatus, type ResumeChoice } from "./coopText";
import "./coop.css";

function panel(className: string): HTMLDivElement {
  const div = el("div", `${className} ui-panel`);
  div.dataset.screen = "1";
  div.hidden = true;
  overlay.root.append(div);
  return div;
}

function button(label: string, onClick: () => void, primary = false): HTMLButtonElement {
  const b = el("button", primary ? "ui-button primary" : "ui-button", label);
  b.addEventListener("click", () => {
    b.blur();
    onClick();
  });
  return b;
}

export interface CoopLobbyActions {
  /** Claim the role (my id), give it (host), or free it (null). */
  setRuben(playerId: string | null): void;
  /** Host: the story from level 1, with the intro. */
  start(): void;
  /** Host: play this level now (between levels, or from the lobby without the intro). */
  play(index: number): void;
  /** Host: play this challenge (« Les Défis », 0 for the first). */
  playChallenge(index: number): void;
  replayIntro(): void;
  leave(): void;
}

/** This player's "Réactivité" setting (how their screen draws the online world), for the lobby. */
export interface ReactivityControls {
  setting(): Reactivity;
  choose(value: Reactivity): void;
  /** What a level starting now would choose (the auto decision and the ping it read). */
  preview(): PredictionChoice;
}

/**
 * The "Réactivité" block of the lobby: Auto / Stable / Instantanée, a hint, and in auto the
 * current decision with the ping (refreshed while the lobby is up: the ping moves).
 */
class ReactivityPanel {
  readonly div = el("div", "coop-reactivity");
  private status = el("div", "coop-reactivity-status");
  private controls: ReactivityControls | null = null;

  render(controls: ReactivityControls): HTMLElement {
    this.controls = controls;
    const setting = controls.setting();
    const choices = el("div", "ui-row ui-toggle coop-reactivity-choices");
    for (const { value, label } of REACTIVITY_LABELS) {
      const b = button(label, () => {
        controls.choose(value);
        this.render(controls);
      });
      b.classList.add("small");
      b.classList.toggle("on", value === setting);
      b.setAttribute("aria-pressed", String(value === setting));
      b.dataset.reactivity = value;
      choices.append(b);
    }
    this.div.replaceChildren(el("div", "coop-reactivity-title", "Réactivité"), choices, el("div", "coop-reactivity-hint", reactivityHint(setting)), this.status);
    this.refresh();
    return this.div;
  }

  refresh(): void {
    if (!this.controls) return;
    const text = reactivityStatus(this.controls.preview());
    this.status.textContent = text;
    this.status.hidden = text === "";
  }
}

export class CoopLobbyScreen {
  private div = panel("ui-lobby ui-coop-lobby");
  /** The level the host clicked in the list, for the server's next level it was picked against. */
  private picked: { index: number; next: number } | null = null;
  /** The level the host clicked in the lobby's « Commencer au niveau » list, for the level to resume it was picked against. */
  private lobbyPicked: { index: number; resume: number | null } | null = null;
  /** Whether the host opened that list (closed by default: the story, or resuming, comes first). */
  private lobbyListOpen = false;
  /** Whether the host opened « Les Défis » (their grid instead of the story's ways in). */
  private defisOpen = false;
  /** The challenge outlined in that grid. */
  private defiPicked = 0;
  /** The room those choices were made in (the screen outlives a room: a new room starts afresh). */
  private room = "";
  private reactivity = new ReactivityPanel();

  show(
    info: CoopLobbyInfo,
    myId: string,
    actions: CoopLobbyActions,
    allowSolo: boolean,
    levels: readonly LevelChoice[] = [],
    reactivity: ReactivityControls | null = null,
    resume: ResumeChoice | null = null,
    challenges: readonly ChallengeChoice[] = [],
  ): void {
    const isHost = info.hostId === myId;
    const list = el("ul");
    for (const p of info.players) {
      const li = el("li", p.connected ? "" : "away");
      const swatch = el("span", "swatch");
      swatch.style.background = cssColor(p.color);
      const tags = [
        p.id === info.hostId ? "hôte" : "",
        p.id === myId ? "toi" : "",
        p.waiting ? "joue au prochain niveau" : "",
        p.connected ? "" : "déconnecté",
      ].filter(Boolean);
      const name = el("span", "", p.name);
      li.append(swatch, name);
      if (p.id === info.rubenId) li.append(el("span", "coop-ruben-tag", "joue Ruben"));
      li.append(el("span", "tag", tags.join(" · ")));
      if (isHost && p.id !== info.rubenId && info.phase === "lobby") {
        const give = button("Ruben", () => actions.setRuben(p.id));
        give.classList.add("small");
        give.title = `${p.name} joue Ruben`;
        li.append(give);
      }
      list.append(li);
    }

    const link = `${location.origin}${location.pathname}?salon=${info.code}`;
    const copy = button("Copier le lien", () => {
      navigator.clipboard?.writeText(link).then(
        () => overlay.showNotice("Lien copié"),
        () => overlay.showNotice(link, 8000),
      );
    });

    const amRuben = info.rubenId === myId;
    const rubenButton = amRuben
      ? button("Je ne joue plus Ruben", () => actions.setRuben(null))
      : button("Je suis Ruben", () => actions.setRuben(myId));
    const rubenNote = el(
      "div",
      "wait",
      info.rubenId
        ? "Ruben porte le bandeau, pèse 2 et ne se porte pas. On pousse jusqu'à son poids : un pote pousse un pote, Ruben deux potes, et il faut être deux pour pousser Ruben."
        : "Personne ne joue Ruben : un joueur qui s'appelle Ruben, sinon le sort décidera.",
    );

    const parts: HTMLElement[] = [
      el("h2", "", "Sauve Ton Srab · salon coop"),
      el("div", "code", info.code),
      copy,
      list,
      rubenButton,
      rubenNote,
    ];
    const connected = info.players.filter((p) => p.connected).length;
    const resumeIndex = resume?.index ?? null;
    if (info.code !== this.room) {
      this.room = info.code;
      this.picked = null;
      this.lobbyPicked = null;
      this.lobbyListOpen = false;
      this.defisOpen = false;
      this.defiPicked = 0;
    }
    if (info.phase !== "lobby" || (this.lobbyPicked && this.lobbyPicked.resume !== resumeIndex)) {
      this.lobbyPicked = null;
      this.lobbyListOpen = false;
    }
    if (info.phase === "select" && levels.length > 0) {
      // Between levels: the host picks the next one (the server's next is preselected).
      if (this.picked && this.picked.next !== info.levelIndex) this.picked = null;
      if (isHost && info.levelIndex >= levels.length && challenges.length > 0) {
        // After a challenge: the challenges' grid, the next one preselected.
        const selected = Math.min(Math.max(0, (this.picked?.index ?? info.levelIndex) - levels.length), challenges.length - 1);
        const grid = challengeGrid(challenges, selected, (i) => {
          this.picked = { index: levels.length + i, next: info.levelIndex };
          this.show(info, myId, actions, allowSolo, levels, reactivity, resume, challenges);
        });
        parts.push(grid, button(`Jouer le défi ${selected + 1}`, () => actions.playChallenge(selected), true));
      } else if (isHost) {
        const selected = Math.min(this.picked?.index ?? info.levelIndex, levels.length - 1);
        const list = levelPicker(levels, selected, (i) => {
          this.picked = { index: i, next: info.levelIndex };
          this.show(info, myId, actions, allowSolo, levels, reactivity, resume, challenges);
        });
        parts.push(el("div", "coop-next", "Niveau suivant"), list, button("Jouer", () => actions.play(selected), true), button("Rejouer l'histoire", () => actions.start()));
      } else {
        const host = info.players.find((p) => p.id === info.hostId)?.name ?? "l'hôte";
        parts.push(el("div", "wait", `${host} choisit le prochain niveau…`));
      }
    } else if (isHost) {
      // Two ways in, side by side: Ruben's story (from level 1 with the intro, or resuming where
      // the group stopped, or straight at a level) and « Les Défis » (any challenge, in any order).
      const plan = lobbyStart(connected, allowSolo, levels.length, resume, this.lobbyPicked?.index ?? null);
      const again = () => this.show(info, myId, actions, allowSolo, levels, reactivity, resume, challenges);
      const inLobby = info.phase === "lobby";
      const defis = this.defisOpen && inLobby && challenges.length > 0;
      const story = button(plan.storyLabel, () => actions.start(), !defis && plan.primary === "story");
      story.disabled = !plan.allowed;
      const sets = el("div", "ui-row coop-sets");
      sets.append(story);
      // Only in the lobby: during the story's intro a coopPlay would cut it short for everyone.
      if (inLobby && challenges.length > 0) {
        const open = button("Les Défis", () => {
          this.defisOpen = !this.defisOpen;
          again();
        }, defis);
        open.dataset.coopDefis = "1";
        open.setAttribute?.("aria-expanded", String(defis));
        sets.append(open);
      }
      parts.push(sets);
      if (!plan.allowed) parts.push(el("div", "wait", "Il faut au moins 2 joueurs : envoie le lien à un pote."));
      if (defis) {
        const chosen = Math.max(0, Math.min(this.defiPicked, challenges.length - 1));
        parts.push(
          challengeGrid(challenges, chosen, (i) => {
            this.defiPicked = i;
            again();
          }),
        );
        const play = button(`Jouer le défi ${chosen + 1}`, () => actions.playChallenge(chosen), true);
        play.disabled = !plan.allowed;
        play.dataset.coopDefi = String(chosen);
        parts.push(play);
      } else if (levels.length > 0 && inLobby) {
        const open = this.lobbyListOpen;
        if (resume || open) {
          // « Reprendre au niveau 5 · … » on the level this computer's last game stopped at.
          const play = button(plan.playLabel, () => actions.play(plan.selected), plan.primary === "play");
          play.disabled = !plan.allowed;
          play.dataset.coopPlay = String(plan.selected);
          parts.push(play);
        }
        if (open) {
          parts.push(
            el("div", "coop-next", "Les niveaux"),
            levelPicker(levels, plan.selected, (i) => {
              this.lobbyPicked = { index: i, resume: resumeIndex };
              again();
            }),
          );
        }
        const toggle = button(open ? "Masquer les niveaux" : resume ? "Choisir un autre niveau" : "Commencer à un autre niveau", () => {
          this.lobbyListOpen = !open;
          again();
        });
        toggle.classList.add("small", "coop-level-toggle");
        parts.push(toggle);
      }
    } else {
      parts.push(el("div", "wait", "En attente de l'hôte…"));
      if (info.phase === "lobby" && resume) parts.push(el("div", "wait", `Sur cet ordinateur, la dernière partie s'est arrêtée au ${resume.level}.`));
    }
    if (reactivity) parts.push(this.reactivity.render(reactivity));
    const bottom = el("div", "ui-row");
    bottom.append(button("Revoir l'intro", () => actions.replayIntro()), button("Quitter", () => actions.leave()));
    parts.push(bottom);
    this.div.replaceChildren(...parts);
    this.div.hidden = false;
  }

  /** Update the "Réactivité" decision and ping shown (the lobby calls it every second). */
  refreshReactivity(): void {
    if (!this.div.hidden) this.reactivity.refresh();
  }

  hide(): void {
    this.div.hidden = true;
  }
}

/** A small card in the middle of the screen over the game: waiting, pause, "Prêt ?". */
export class CoopBanner {
  private div = panel("coop-banner");

  show(title: string, sub = ""): void {
    this.div.replaceChildren(el("div", "coop-banner-title", title), ...(sub ? [el("div", "coop-banner-sub", sub)] : []));
    this.div.hidden = false;
  }

  hide(): void {
    this.div.hidden = true;
  }
}

export const coopLobbyScreen = new CoopLobbyScreen();
export const coopBanner = new CoopBanner();
