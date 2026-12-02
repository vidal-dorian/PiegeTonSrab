/**
 * The kill notice shown to everyone when a player dies in someone's trap (GameScene.announceKill):
 * who died in whose trap, who pushed them in, and what the kill earns. Pure, so every case of
 * victim / owner / pusher / viewer can be tested without a scene.
 */

export interface KillNoticeInput {
  /** The trap's owner. */
  owner: string;
  victim: string;
  /** Who pushed the victim in, if anyone. */
  pusher: string | null;
  /** The player looking at the notice. */
  me: string;
  /** The victim and the owner are in the same team: the kill earns nothing. */
  teammates: boolean;
  /** The owner's gain, already formatted ("+1", "+0,5"); unused for a teammate or own kill. */
  plus: string;
  nameOf: (id: string) => string;
}

export function killNoticeText({ owner, victim, pusher, me, teammates, plus, nameOf: name }: KillNoticeInput): string {
  if (owner === victim) {
    return victim === me ? "Tu es mort dans ton propre piège !" : `${name(victim)} est mort dans son propre piège !`;
  }
  if (teammates) {
    // Traps kill teammates too, for nothing. When someone else pushed the victim in (often an
    // opponent using a team's own trap against it), they are named, as for any other kill.
    if (pusher && pusher !== owner) {
      const trap = owner === me ? "ton piège" : `le piège de ${victim === me ? "ton" : "son"} coéquipier ${name(owner)}`;
      if (pusher === me) return `Tu as poussé ${name(victim)} dans ${trap} (0 point)`;
      if (victim === me) return `${name(pusher)} t'a poussé dans ${trap} (0 point)`;
      if (owner === me) return `${name(pusher)} a poussé ton coéquipier ${name(victim)} dans ton piège (0 point)`;
      return `${name(pusher)} a poussé ${name(victim)} dans ${trap} (0 point)`;
    }
    if (owner === me) return `Tu as tué ton coéquipier ${name(victim)} (0 point)`;
    if (victim === me) return `Ton coéquipier ${name(owner)} t'a tué (0 point)`;
    return `${name(owner)} a tué son coéquipier ${name(victim)} (0 point)`;
  }
  if (pusher === owner) {
    if (owner === me) return `Tu as poussé ${name(victim)} dans ton piège ! ${plus}`;
    if (victim === me) return `${name(owner)} t'a poussé dans son piège ! ${plus}`;
    return `${name(owner)} a poussé ${name(victim)} dans son piège ! ${plus}`;
  }
  // The owner gets the kill; someone else pushing the victim in gets nothing.
  const trap = owner === me ? "ton piège" : `le piège de ${name(owner)}`;
  if (pusher === me) return `Tu as poussé ${name(victim)} dans ${trap} ${plus}`;
  if (pusher && victim === me) return `${name(pusher)} t'a poussé dans ${trap} ${plus}`;
  if (pusher) return `${name(pusher)} a poussé ${name(victim)} dans ${trap} ${plus}`;
  if (victim === me) return `Tu es mort dans ${trap} ${plus}`;
  return `${name(victim)} est mort dans ${trap} ${plus}`;
}
