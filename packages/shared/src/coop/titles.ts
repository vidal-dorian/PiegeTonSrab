/**
 * End-of-level titles and Claude's lines: what the referee saw, told as a story.
 *
 * Titles describe what happened, never a score: at most four are shown, each with the number
 * that earned it; nobody gets a title for zero, and ties share it. Claude's lines name whoever
 * caused a death ("Il semble que Léo ait lâché le bouton..."), which is what makes restarting the
 * whole level funny instead of frustrating. Texts are French (in-game text); the choice among
 * variants is deterministic so every player reads the same line.
 */
import type { CoopEvent, CoopStats } from "./world";

export type CoopTitleId = "hero" | "traitor" | "boulet" | "kamikaze" | "anchor" | "porter" | "hanged" | "squatter" | "first" | "redoublant";

export interface CoopTitle {
  id: CoopTitleId;
  /** "Le Traître". */
  name: string;
  /** Body indices (rope order) who share it. */
  holders: number[];
  /** What earned it, French: "3 morts causées". */
  value: string;
}

/** In this order when more than four could be shown: the betrayals first, the quiet ones last. */
export const COOP_TITLE_ORDER: readonly CoopTitleId[] = ["hero", "traitor", "boulet", "kamikaze", "anchor", "porter", "hanged", "squatter", "first"];

/** Each title's name (French). */
export const COOP_TITLE_NAMES: Readonly<Record<CoopTitleId, string>> = {
  hero: "Le Héros",
  traitor: "Le Traître",
  boulet: "Le Boulet",
  kamikaze: "Le Kamikaze",
  anchor: "L'Ancre",
  porter: "Le Porteur",
  hanged: "Le Pendu",
  squatter: "Le Squatteur",
  first: "Le Premier de la classe",
  redoublant: "Le Redoublant",
};

function plural(n: number, one: string, many: string): string {
  return `${n} ${n > 1 ? many : one}`;
}

/** Holders of the largest value (ties share), or none if the largest is zero. */
function best(values: readonly number[]): { holders: number[]; value: number } {
  let max = 0;
  for (const v of values) max = Math.max(max, v);
  if (max <= 0) return { holders: [], value: 0 };
  const holders: number[] = [];
  values.forEach((v, i) => {
    if (v === max) holders.push(i);
  });
  return { holders, value: max };
}

/** Seconds with one decimal and a French decimal comma ("2,4"). */
function frSeconds(s: number): string {
  return (Math.round(s * 10) / 10).toFixed(1).replace(".", ",");
}

/** « Le Redoublant » of the last one in, when the wall caught nobody: "rendu 2,4 s avant la deadline". */
export function deadlineMarginText(margin: number): string {
  return `rendu ${frSeconds(Math.max(0, margin))} s avant la deadline`;
}

/**
 * The bonus title of a level with a deadline (Les Partiels), shown on top of the others: the one the
 * wall caught most often over every attempt (ties share), or, when it never caught anyone, the last
 * one through the door, with how long the wall would still have taken to reach him. Null in a level
 * without a deadline (nobody was caught and nobody was timed).
 */
export function redoublant(stats: CoopStats): CoopTitle | null {
  const caught = best(stats.deadline ?? []);
  if (caught.holders.length > 0) {
    const value = caught.value > 1 ? `rattrapé ${caught.value} fois par la deadline` : "rattrapé par la deadline";
    return { id: "redoublant", name: COOP_TITLE_NAMES.redoublant, holders: caught.holders, value };
  }
  if ((stats.lastIn ?? -1) >= 0) {
    return { id: "redoublant", name: COOP_TITLE_NAMES.redoublant, holders: [stats.lastIn], value: deadlineMarginText(stats.lastInMargin) };
  }
  return null;
}

/** The titles of a cleared level, at most `max`, plus the deadline's bonus title (`redoublant`) where there is one. */
export function coopTitles(stats: CoopStats, max = 4): CoopTitle[] {
  const secs = (v: readonly number[]) => v.map((s) => Math.floor(s));
  const out: CoopTitle[] = [];
  const push = (id: CoopTitleId, holders: number[], value: string) => {
    if (holders.length > 0) out.push({ id, name: COOP_TITLE_NAMES[id], holders, value });
  };
  for (const id of COOP_TITLE_ORDER) {
    switch (id) {
      case "hero":
        if (stats.opener >= 0) push(id, [stats.opener], "a ouvert la porte");
        break;
      case "first":
        if (stats.firstIn >= 0) push(id, [stats.firstIn], "entré le premier");
        break;
      case "traitor": {
        const b = best(stats.caused);
        push(id, b.holders, plural(b.value, "mort causée", "morts causées"));
        break;
      }
      case "boulet": {
        const b = best(stats.own);
        push(id, b.holders, plural(b.value, "mort de sa faute", "morts de sa faute"));
        break;
      }
      case "kamikaze": {
        const b = best(stats.kamikaze);
        push(id, b.holders, b.value > 1 ? `mort ${b.value} fois avec la clé` : "mort avec la clé");
        break;
      }
      case "anchor": {
        const b = best(stats.catches);
        push(id, b.holders, plural(b.value, "chute rattrapée", "chutes rattrapées"));
        break;
      }
      case "porter": {
        const b = best(secs(stats.carried));
        push(id, b.holders, `${b.value} s avec quelqu'un sur la tête`);
        break;
      }
      case "hanged": {
        const b = best(secs(stats.hung));
        push(id, b.holders, `${b.value} s pendu`);
        break;
      }
      case "squatter": {
        const b = best(secs(stats.plates));
        push(id, b.holders, `${b.value} s sur les boutons`);
        break;
      }
    }
    if (out.length >= max) break;
  }
  const bonus = redoublant(stats);
  if (bonus) out.push(bonus);
  return out;
}

type DeathEvent = Extract<CoopEvent, { kind: "death" }>;

function pick(lines: readonly string[], seed: number): string {
  return lines[Math.abs(seed) % lines.length]!;
}

/** Claude's line after a death (`names`: body index to pseudo; `attempt`: the attempt that ended). */
export function deathQuip(e: DeathEvent, names: readonly string[], attempt: number): string {
  const v = names[e.victim] ?? "Quelqu'un";
  const b = names[e.blame] ?? v;
  const seed = attempt * 7 + e.victim;
  if (e.withKey && e.why === "self") {
    return pick([`${v} est parti avec la clé USB. Le projet aussi.`, `${v} avait la clé. Voulez-vous que je résume la situation ?`], seed);
  }
  switch (e.why) {
    case "ground":
      return pick(
        [`Il semble que ${b} ait bougé au mauvais moment. Voulez-vous que je reformule ?`, `${b} a retiré le sol sous les pieds de ${v}. Techniquement, c'est du travail d'équipe.`],
        seed,
      );
    case "plate":
      return pick([`Il semble que ${b} ait lâché le bouton. Voulez-vous que je reformule ?`, `${b} est descendu du bouton. ${v} n'était pas prévenu.`], seed);
    case "rope":
      return pick([`${b} a tiré un peu fort sur la corde. C'est une remarque, pas un reproche.`, `D'après mes calculs, la corde de ${b} a emmené ${v} au mauvais endroit.`], seed);
    case "switch":
      return pick([`${b} a appuyé sur l'interrupteur. Personne ne lui avait rien demandé.`, `Les étagères ont changé grâce à ${b}. ${v} était dessus.`], seed);
    case "catapult":
      return pick([`${b} a sauté un peu fort sur la bascule. Bel envol de ${v}.`, `Décollage réussi pour ${v}. L'atterrissage, moins. Merci ${b}.`], seed);
    case "shove":
      return pick([`${b} a poussé ${v} un peu trop loin. Techniquement, c'est du travail d'équipe.`, `D'après mes calculs, ${v} ne voulait pas avancer. ${b} a insisté.`], seed);
    case "self":
      break;
  }
  if (e.cause === "deadline") return pick([`La deadline a rattrapé ${v}. Comme d'habitude.`, `${v} n'a pas rendu à temps. Je peux proposer un planning ?`], seed);
  if (e.cause === "fall") {
    return pick([`${v} est tombé tout seul. Je peux proposer un plan en trois étapes ?`, `${v} a quitté le niveau par le bas. C'est une approche.`], seed);
  }
  return pick([`${v} a rencontré quelque chose de pointu. Je le note pour la prochaine fois.`, `${v} a testé les pics. Résultat : ils piquent.`], seed);
}

/**
 * Claude's answer at a terminal: `inverted` when Ruben typed the prompt (Claude did the opposite);
 * `reply` is the level's own answer to Ruben, when it has one; `unpowered` when the terminal had no
 * power (its plate was not held). `who.byRuben`: Ruben typed it (at a `rubenOnly` terminal his
 * prompt is not inverted, and `reply` is Claude's answer to that); `who.refused`: a friend typed a
 * terminal that only takes Ruben's prompts.
 */
export function terminalQuip(
  prompt: string,
  inverted: boolean,
  waiting: boolean,
  seed: number,
  reply?: string,
  unpowered = false,
  who: { byRuben?: boolean; refused?: boolean } = {},
): string {
  if (who.refused) return pick(["C'est la démo de Ruben : le jury veut le voir prompter.", "Désolé, je n'écoute que Ruben. C'est sa soutenance."], seed);
  if (unpowered) return pick(["Je n'ai plus de courant. Il manque quelqu'un sur la plaque ?", "Écran noir : il faut du poids sur la plaque."], seed);
  if (waiting) return "Il faut valider les deux terminaux en même temps. 3, 2, 1, Entrée !";
  if (!inverted && who.byRuben && reply !== undefined) return reply;
  if (!inverted) return pick(["C'est fait.", "Voilà. Autre chose ?", "Terminé, en 0,3 seconde."], seed);
  if (reply !== undefined) return reply;
  return pick(
    [
      `J'ai fait l'inverse de « ${prompt} », comme demandé. Autre chose ?`,
      `« fé ${prompt.toLowerCase()} stp » : j'ai interprété librement.`,
      "Bien sûr ! J'ai fait exactement le contraire. Voulez-vous que je reformule ?",
    ],
    seed,
  );
}
