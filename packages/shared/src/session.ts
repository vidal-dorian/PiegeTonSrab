/**
 * One game room: lobby, map draw, rounds (placement, race, score) and end of game.
 *
 * This is the referee described in HANDOFF.md: it runs the timers, receives placements and
 * checks them, attributes kills and counts points. It knows nothing about the network:
 * it receives messages through `handle()` and talks through the `SessionIO` it is given.
 * The Colyseus room on the server wraps it, and the offline solo mode runs the very same
 * class inside the browser.
 */
import { bodyInSpawnZone, isSolidCell, parseLevel, SPAWN_CONTACT_MARGIN, type Level, type LevelDefinition } from "./level";
import { DEFAULT_MOVEMENT } from "./movement/tuning";
import {
  defaultDir,
  erasableAt,
  hasErasable,
  OBJECT_DEFS,
  objectPlacementProblem,
  placementProblem,
  prepareObjects,
  supportFirst,
  withSolidObjects,
  type CardKind,
  type Dir,
  type ObjectKind,
  type PlacedObject,
} from "./objects";
import { erasureKeepsPath, PathGuard } from "./reachability";
import {
  createRng,
  drawFromBag,
  DEFAULT_GAME_CONFIG,
  drawOffer,
  objectsForRound,
  scoreRound,
  type GameConfig,
  type RaceResult,
} from "./rules";
import {
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  STOMP_MAX_DISTANCE,
  TIMING,
  type ClientMessage,
  type ClientMessageOf,
  type LobbyInfo,
  type PlacementChoice,
  type PlayerPose,
  type RaceStatus,
  type RefusedObject,
  type ServerMessage,
  type ServerMessageOf,
} from "./protocol";
import { RACE_LEVELS } from "./levelList";
import { isTeamChoice, sideTotals, startBlocker, teammatesOf, winningSide } from "./teams";

export interface SessionIO {
  /** Current time, milliseconds. */
  now(): number;
  send(playerId: string, msg: ServerMessage): void;
  broadcast(msg: ServerMessage): void;
  /** Run `fn` after `ms`; returns a function that cancels it. */
  setTimeout(fn: () => void, ms: number): () => void;
  setInterval(fn: () => void, ms: number): () => void;
  /** Random number in [0, 1), used to seed the game. */
  random(): number;
}

type Phase = "lobby" | "carousel" | "placement" | "countdown" | "race" | "raceEnd" | "score" | "over";

interface Player {
  id: string;
  /**
   * Random key the player's browser keeps (localStorage) and sends when joining, so that
   * after a reload, a closed tab or a long disconnection it can take its place back.
   */
  key: string;
  name: string;
  /** Colour index, spawn seat and identity on screen: unique in the room, never the team. */
  color: number;
  /**
   * The team this player picked in the lobby (TEAMS index, teams.ts), or null: alone. Kept
   * across games ("Rejouer", "Retour au salon"). Scoring uses the snapshot `GameSession.teams`.
   */
  team: number | null;
  connected: boolean;
  /** Took part in the current game (joined before it started). */
  inGame: boolean;
  // Placement
  offer: CardKind[];
  choice: PlacementChoice[];
  doneAt: number | null;
  // Race
  status: RaceStatus;
  pose: PlayerPose | null;
  finishTime: number | null;
  killedBy: string | null;
  /** Who pushed this player into the object that killed them (push-kill), if anyone. */
  pushedBy: string | null;
  placedBlock: boolean;
  lastBlockRequest: number;
  /**
   * Last cell this player was seen standing on that the race's path graph knows (y * width
   * + x), or -1. A dead player's block must keep the finish reachable from there too, so a
   * block dropped while someone is in mid-air can't shut them in.
   */
  lastStandCell: number;
}

export class GameSession {
  readonly code: string;
  private players = new Map<string, Player>();
  private hostId = "";
  private cfg: GameConfig = { ...DEFAULT_GAME_CONFIG };
  private phase: Phase = "lobby";

  private rng: () => number = Math.random;
  private levelIndex = -1;
  /** Map indices not played yet in this room's current pass (see drawFromBag). */
  private levelBag: number[] = [];
  private level: Level | null = null;
  private round = 0;
  private needed = 0;
  private objects: PlacedObject[] = [];
  private nextObjectId = 1;
  private scores = new Map<string, number>();
  /**
   * Each in-game player's team, frozen at game start (see teams.ts): scoring, the eraser and
   * the winner use it for the whole game, so a player who leaves still counts for their team
   * and a lobby pick changed on the end screen only applies to the next game.
   */
  private teams: Record<string, number | null> = {};

  private placementEndsAt = 0;
  private raceStartsAt = 0;
  private raceEndsAt = 0;
  /** When endRace ran: earlier than raceEndsAt when the race ended because nobody was running. */
  private raceClosedAt = 0;
  private raceGuard: PathGuard | null = null;
  /** Each player's objects refused at the end of placement, and how many they never placed. */
  private refused = new Map<string, RefusedObject[]>();
  private unplaced = new Map<string, number>();
  /** Vine id -> player holding it. */
  private vineHolders = new Map<number, string>();
  /** "stomper>victim" -> time of the last accepted stomp. */
  private lastStomp = new Map<string, number>();

  /** The end-of-game message, sent again to a player who reconnects on the end screen. */
  private overMsg: ServerMessageOf<"over"> | null = null;
  /** The last round's score message, sent again to a player who reconnects on the score screen. */
  private scoreMsg: ServerMessageOf<"score"> | null = null;

  private timers: Array<() => void> = [];
  private ghostTimer: (() => void) | null = null;

  constructor(
    private io: SessionIO,
    code: string,
    /** Maps to draw from; tests pass their own. */
    private levels: readonly LevelDefinition[] = RACE_LEVELS,
  ) {
    this.code = code;
  }

  // --- Players ------------------------------------------------------------------

  /** Returns an error message (in French, shown to the player) or null if the player joined. */
  addPlayer(id: string, rawName: string, rawKey: unknown = ""): string | null {
    const key = cleanKey(rawKey);
    if (this.phase !== "lobby") {
      // A player of this game coming back (page reloaded, tab closed, connection lost for
      // longer than the reconnection window): they take their place back.
      const back = this.returningPlayer(rawName, key);
      if (!back) return "La partie a déjà commencé. Pour reprendre ta place, rejoins avec le même pseudo.";
      this.takeOver(back, id);
      return null;
    }
    // A page reloaded in the lobby: the old connection waits out its reconnection window
    // (disconnected, still listed). Same browser key: take that entry back, so the player
    // keeps their team, colour and host role, and does not fill a second seat meanwhile.
    // Only a disconnected one: a second tab of a connected player gets a seat of its own.
    const reloaded = key ? [...this.players.values()].find((p) => !p.connected && p.key === key) : undefined;
    if (reloaded) {
      this.takeOver(reloaded, id);
      return null;
    }
    if (this.players.size >= MAX_PLAYERS) return `Le salon est plein (${MAX_PLAYERS} joueurs).`;
    // The colour index is also the player's spawn seat (spawnCell, level.ts): unique in the
    // room, so each body starts on its own cell of the spawn pad. Clients read it from the lobby.
    const used = new Set([...this.players.values()].map((p) => p.color));
    const color = Array.from({ length: MAX_PLAYERS }, (_, i) => i).find((c) => !used.has(c)) ?? 0;
    const name = cleanName(rawName) || `Joueur ${this.players.size + 1}`;
    // One key per room: two tabs of one browser share it, and a comeback must find the
    // right player. The second tab simply has none (it can still come back by pseudo).
    const uniqueKey = key && ![...this.players.values()].some((q) => q.key === key) ? key : "";
    this.players.set(id, {
      id,
      key: uniqueKey,
      name,
      color,
      team: null,
      connected: true,
      inGame: false,
      offer: [],
      choice: [],
      doneAt: null,
      status: "out",
      pose: null,
      finishTime: null,
      killedBy: null,
      pushedBy: null,
      placedBlock: false,
      lastBlockRequest: -Infinity,
      lastStandCell: -1,
    });
    if (!this.hostId) this.hostId = id;
    this.broadcastLobby();
    return null;
  }

  /**
   * The player of this game a newcomer is, if any, in this order:
   * 1. a disconnected player with the same browser key;
   * 2. the only disconnected player with the same name (another device, or a second tab of
   *    the same browser: keys are unique per room, so that tab has none, see addPlayer);
   * 3. a player still seen connected with the same key: a reload a few seconds ago, whose old
   *    connection is not detected dead yet. That old connection is then closed (onTakeover).
   * A name alone never takes the place of someone still playing.
   */
  private returningPlayer(rawName: string, key: string): Player | null {
    const players = this.inGamePlayers();
    const byKey = key ? players.find((p) => p.key === key) : undefined;
    if (byKey && !byKey.connected) return byKey;
    const name = cleanName(rawName).toLowerCase();
    const byName = name ? players.filter((p) => !p.connected && p.name.toLowerCase() === name) : [];
    if (byName.length === 1) return byName[0]!;
    return byKey ?? null;
  }

  /**
   * Player `p` comes back under the connection `newId`: same seat, colour, score and objects.
   * Everything the session keys by player id is renamed, then the player is brought up to
   * date like after a reconnection. The old connection, if it still exists, now names nobody.
   */
  private takeOver(p: Player, newId: string): void {
    const old = p.id;
    if (old === newId) return;
    // Still seen connected (the old connection is not detected dead yet): treat it as gone
    // first, so its vines are let go for everyone and its last pose stops counting.
    if (p.connected) {
      this.releaseVines(old);
      p.pose = null;
    }
    const rename = (id: string | null | undefined) => (id === old ? newId : id);
    const renameKeys = <V>(m: Map<string, V>) => new Map([...m].map(([k, v]) => [rename(k)!, v] as const));
    p.id = newId;
    this.players = renameKeys(this.players);
    this.scores = renameKeys(this.scores);
    this.refused = renameKeys(this.refused);
    this.unplaced = renameKeys(this.unplaced);
    this.teams = Object.fromEntries(Object.entries(this.teams).map(([id, t]) => [rename(id)!, t]));
    if (this.hostId === old) this.hostId = newId;
    for (const o of [...this.objects, ...(this.raceGuard?.objects ?? [])]) {
      if (o.ownerId === old) (o as PlacedObject).ownerId = newId;
    }
    for (const q of this.players.values()) {
      q.killedBy = rename(q.killedBy) ?? null;
      q.pushedBy = rename(q.pushedBy) ?? null;
    }
    for (const [vine, holder] of this.vineHolders) this.vineHolders.set(vine, rename(holder)!);
    this.lastStomp = new Map(
      [...this.lastStomp].map(([k, t]) => [k.split(">").map((id) => rename(id)).join(">"), t] as const),
    );
    if (this.overMsg) {
      const totals = Object.fromEntries(Object.entries(this.overMsg.totals).map(([id, v]) => [rename(id)!, v]));
      const sides = this.overMsg.sides.map((side) => ({
        ...side,
        key: side.team === null ? `p:${rename(side.members[0])}` : side.key,
        members: side.members.map((id) => rename(id)!),
      }));
      this.overMsg = { ...this.overMsg, winner: rename(this.overMsg.winner)!, totals, sides };
    }
    if (this.scoreMsg) {
      const totals = Object.fromEntries(Object.entries(this.scoreMsg.totals).map(([id, v]) => [rename(id)!, v]));
      const lines = this.scoreMsg.lines.map((l) => ({ ...l, playerId: rename(l.playerId)! }));
      this.scoreMsg = { ...this.scoreMsg, totals, lines };
    }
    // The other clients rename what they keep by id, then get the lobby with the new id.
    this.io.broadcast({ type: "renamed", from: old, to: newId });
    // Back in the game: like a reconnection (a race restarts from the spawn, resync).
    this.setConnected(newId, true);
    // On the end screen, the others redraw it with the new id (winner, totals).
    if (this.phase === "over" && this.overMsg) this.io.broadcast(this.overMsg);
    this.onTakeover?.(old, newId);
  }

  /**
   * Called after a player was taken back under a new connection (see takeOver), with the
   * old connection id: the room closes that connection if it is still open.
   */
  onTakeover: ((oldId: string, newId: string) => void) | null = null;

  /** The player left for good. */
  removePlayer(id: string): void {
    const p = this.players.get(id);
    if (!p) return;
    if (this.phase === "lobby" || !p.inGame) this.players.delete(id);
    else {
      p.connected = false;
      this.onPlayerGone(p);
    }
    if (this.hostId === id) {
      const next = [...this.players.values()].find((q) => q.connected);
      this.hostId = next?.id ?? "";
    }
    this.broadcastLobby();
  }

  /** Connection lost (may come back) or restored. */
  setConnected(id: string, connected: boolean): void {
    const p = this.players.get(id);
    if (!p) return;
    p.connected = connected;
    // Back during the race: the client restarts the character from spawn, so that run counts
    // again (a death in someone's trap scores for them).
    if (connected && (this.phase === "countdown" || this.phase === "race") && p.inGame && p.status === "out") {
      p.status = "running";
    }
    if (connected) this.resync(id);
    else this.onPlayerGone(p);
    this.broadcastLobby();
  }

  /** Whether this connection id is a player (not one whose place was taken back). */
  hasPlayer(id: string): boolean {
    return this.players.has(id);
  }

  get isEmpty(): boolean {
    return ![...this.players.values()].some((p) => p.connected);
  }

  /** Stop every timer (room disposed). */
  dispose(): void {
    this.clearTimers();
  }

  // --- Messages -----------------------------------------------------------------

  handle(id: string, msg: ClientMessage): void {
    const p = this.players.get(id);
    if (!p) return;
    switch (msg.type) {
      case "ping":
        this.io.send(id, { type: "pong", c: msg.c, s: this.io.now() });
        return;
      case "setTarget":
        if (id === this.hostId && this.phase === "lobby" && [10, 25].includes(msg.targetScore)) {
          this.cfg.targetScore = msg.targetScore;
          this.broadcastLobby();
        }
        return;
      case "setTeam":
        // Each player picks their own team, in the lobby or on the end screen (for a rematch).
        // Refused silently otherwise: an "error" reply would make the lobby screen leave.
        if ((this.phase === "lobby" || this.phase === "over") && isTeamChoice(msg.team) && p.team !== msg.team) {
          p.team = msg.team;
          this.broadcastLobby();
        }
        return;
      case "start":
        // With 2 or more players there must be 2 sides at least (startBlocker); the lobby
        // disables the button with the reason, so a refusal here is silent.
        if (id === this.hostId && (this.phase === "lobby" || this.phase === "over") && !startBlocker([...this.players.values()])) {
          this.startGame();
        }
        return;
      case "backToLobby":
        if (id === this.hostId && this.phase === "over") {
          this.phase = "lobby";
          // Players who left during the game are dropped now.
          for (const [pid, q] of this.players) if (!q.connected) this.players.delete(pid);
          this.broadcastLobby();
        }
        return;
      case "placement":
        this.onPlacement(p, msg);
        return;
      case "pose":
        if (this.phase === "race" && p.status === "running") {
          p.pose = { x: num(msg.x), y: num(msg.y), facing: msg.facing === -1 ? -1 : 1, slide: !!msg.slide };
          if (this.level && this.raceGuard) {
            const cell = standCellOf(p.pose, this.level);
            if (this.raceGuard.knowsCell(cell)) p.lastStandCell = cell;
          }
        }
        return;
      case "died":
        this.onDied(p, msg);
        return;
      case "finished":
        this.onFinished(p, msg);
        return;
      case "block":
        this.onBlock(p, msg);
        return;
      case "stomp":
        this.onStomp(p, msg);
        return;
      case "vine":
        this.onVine(p, msg);
        return;
    }
  }

  // --- Lobby and game start ---------------------------------------------------------

  private lobbyInfo(): LobbyInfo {
    return {
      code: this.code,
      hostId: this.hostId,
      players: [...this.players.values()].map(({ id, name, color, connected, team }) => ({ id, name, color, connected, team })),
      targetScore: this.cfg.targetScore,
      inGame: this.phase !== "lobby",
    };
  }

  private broadcastLobby(): void {
    this.io.broadcast({ type: "lobby", lobby: this.lobbyInfo() });
  }

  private startGame(): void {
    this.clearTimers();
    this.rng = createRng(Math.floor(this.io.random() * 2 ** 32));
    this.levelIndex = drawFromBag(this.levelBag, this.levels.length, () => this.io.random(), this.levelIndex);
    this.level = parseLevel(this.levels[this.levelIndex]!);
    this.round = 0;
    // Objects drawn in the map itself (springs, vines, cannons...) are there from the start.
    this.objects = prepareObjects(this.level, this.level.initialObjects);
    this.nextObjectId = 1;
    this.scores = new Map();
    this.teams = {};
    for (const p of this.players.values()) {
      p.inGame = p.connected;
      if (p.inGame) {
        this.scores.set(p.id, 0);
        this.teams[p.id] = p.team;
      }
    }
    this.phase = "carousel";
    this.broadcastLobby();
    this.io.broadcast({
      type: "gameStart",
      levelIndex: this.levelIndex,
      spinMs: TIMING.carouselSpin,
      holdMs: TIMING.carouselHold,
      teams: { ...this.teams },
    });
    this.later(() => this.startPlacement(), TIMING.carouselSpin + TIMING.carouselHold);
  }

  private inGamePlayers(): Player[] {
    return [...this.players.values()].filter((p) => p.inGame);
  }

  // --- Placement ----------------------------------------------------------------------

  private startPlacement(): void {
    this.clearTimers();
    this.phase = "placement";
    this.round++;
    this.needed = objectsForRound(this.cfg, this.round, this.inGamePlayers().length);
    this.placementEndsAt = this.io.now() + this.cfg.placementTime * 1000;
    for (const p of this.inGamePlayers()) {
      const eraserChance = hasErasable(this.objects, p.id, teammatesOf(this.teams, p.id)) ? this.cfg.eraserChance : 0;
      p.offer = drawOffer(this.rng, this.needed + this.cfg.extraOffered, eraserChance);
      p.choice = [];
      p.doneAt = null;
      this.sendPlacement(p);
    }
    this.broadcastPlacedStatus();
    this.later(() => this.endPlacement(), this.cfg.placementTime * 1000 + TIMING.placementGrace);
  }

  private sendPlacement(p: Player): void {
    this.io.send(p.id, {
      type: "placement",
      round: this.round,
      needed: this.needed,
      offer: p.offer,
      endsAt: this.placementEndsAt,
      objects: this.objects,
      mine: p.choice,
      done: p.doneAt !== null,
    });
  }

  private onPlacement(p: Player, msg: ClientMessageOf<"placement">): void {
    if (this.phase !== "placement" || !p.inGame || p.doneAt !== null) return;
    const choice = this.cleanChoice(p, msg.objects);
    if (!choice) return;
    // First come, first served: an object on a cell already in another player's hand this round,
    // or an eraser on an object another player already erases, is refused now, so its owner is
    // told at once and can play the card elsewhere, instead of losing it at the end of placement.
    // Placement stays hidden: only the player who tried that cell learns it is taken, never what
    // is there nor whose it is.
    const taken = choice.filter((c) => this.cellInOtherHand(p, c));
    p.choice = taken.length === 0 ? choice : choice.filter((c) => !taken.includes(c));
    if (taken.length > 0) {
      this.io.send(p.id, { type: "placementTaken", cells: taken.map(({ x, y }) => ({ x, y })) });
      // Not validated: the player has an object back in hand to place again.
      return;
    }
    // A player may validate with fewer objects than needed: the client discards an object that
    // has no accepted cell left on a crowded map (or that the player gave up on), so nobody
    // waits for the timer because of it. Missing objects only cost that player their own
    // traps; they cannot hurt anyone else, so there is nothing to check.
    if (msg.done) {
      p.doneAt = this.io.now();
      this.broadcastPlacedStatus();
      if (this.inGamePlayers().every((q) => !q.connected || q.doneAt !== null)) this.endPlacement();
    }
  }

  /**
   * Whether another player in the game already has this choice's cell: an object of this round
   * on it, or, for an eraser, an eraser on the same object.
   */
  private cellInOtherHand(p: Player, choice: PlacementChoice): boolean {
    const erasing = choice.kind === "eraser";
    return this.inGamePlayers().some(
      (q) => q !== p && q.choice.some((c) => (c.kind === "eraser") === erasing && c.x === choice.x && c.y === choice.y),
    );
  }

  /** Keep only well-formed choices that use the player's offered objects. */
  private cleanChoice(p: Player, objects: unknown): PlacementChoice[] | null {
    if (!Array.isArray(objects) || objects.length > this.needed) return null;
    const available = [...p.offer];
    const out: PlacementChoice[] = [];
    for (const o of objects as PlacementChoice[]) {
      const i = available.indexOf(o?.kind);
      if (i < 0 || !Number.isInteger(o.x) || !Number.isInteger(o.y)) return null;
      available.splice(i, 1);
      const choice: PlacementChoice = { kind: o.kind, x: o.x, y: o.y };
      if (o.kind !== "eraser" && OBJECT_DEFS[o.kind].rotatable) choice.dir = cleanDir(o.dir, o.kind);
      out.push(choice);
    }
    return out;
  }

  private broadcastPlacedStatus(): void {
    const done = this.inGamePlayers()
      .filter((p) => p.doneAt !== null)
      .map((p) => p.id);
    this.io.broadcast({ type: "placedStatus", done });
  }

  /**
   * Apply everyone's placements one at a time, in the order players validated (then the
   * others). Erasers go first, so they only ever remove objects of earlier rounds; an eraser
   * is refused if its target is already gone (two players erased the same object) or if
   * removing it would cut the path. Then objects are added, refusing any that is illegal or
   * would cut the last path to the finish.
   */
  private endPlacement(): void {
    if (this.phase !== "placement" || !this.level) return;
    this.clearTimers();
    const order = this.inGamePlayers().sort((a, b) => (a.doneAt ?? Infinity) - (b.doneAt ?? Infinity));
    this.refused = new Map(order.map((p) => [p.id, []]));
    this.unplaced = new Map();
    let remaining = this.objects;
    for (const p of order) {
      for (const c of p.choice) {
        if (c.kind !== "eraser") continue;
        const { target } = erasableAt(remaining, c.x, c.y, p.id, teammatesOf(this.teams, p.id));
        if (!target) this.refused.get(p.id)!.push({ kind: "eraser", reason: "gone" });
        else if (!erasureKeepsPath(this.level, remaining, target, DEFAULT_MOVEMENT)) {
          this.refused.get(p.id)!.push({ kind: "eraser", reason: "path" });
        } else remaining = remaining.filter((o) => o !== target);
      }
    }
    // Erasing a solid object can lengthen a cannon line or a vine: measure them again.
    const guard = new PathGuard(this.level, prepareObjects(this.level, remaining), DEFAULT_MOVEMENT);
    for (const p of order) {
      const refused = this.refused.get(p.id)!;
      // Objects that lean on a block go after the player's other objects, so spikes can lean
      // on a platform placed in the same hand (the client checks the hand in the same order).
      for (const c of supportFirst(p.choice)) {
        if (c.kind === "eraser") continue;
        const obj: PlacedObject = { id: this.nextObjectId, kind: c.kind, x: c.x, y: c.y, ownerId: p.id };
        if (c.dir !== undefined) obj.dir = c.dir;
        const problem = objectPlacementProblem(this.level, guard.objects, obj);
        if (problem) {
          const reason = problem === "taken" ? "taken" : problem === "support" ? "support" : "invalid";
          refused.push({ kind: c.kind, reason });
        } else if (guard.tryAdd(obj)) this.nextObjectId++;
        else refused.push({ kind: c.kind, reason: "path" });
      }
      // Who did not validate ran out of time: their objects still in hand are lost.
      if (p.doneAt === null) this.unplaced.set(p.id, Math.max(0, this.needed - p.choice.length));
    }
    // Cannon lines and vine ropes depend on everything around them: measure them now.
    this.objects = prepareObjects(this.level, guard.objects);
    this.startCountdown();
  }

  // --- Race ----------------------------------------------------------------------------

  private startCountdown(): void {
    if (!this.level) return;
    this.phase = "countdown";
    const now = this.io.now();
    this.raceStartsAt = now + TIMING.countdown;
    this.raceEndsAt = this.raceStartsAt + this.cfg.raceTime * 1000;
    for (const p of this.inGamePlayers()) {
      p.status = p.connected ? "running" : "out";
      p.pose = null;
      p.finishTime = null;
      p.killedBy = null;
      p.pushedBy = null;
      p.placedBlock = false;
      p.lastBlockRequest = -Infinity;
      p.lastStandCell = -1;
      this.sendCountdown(p);
    }
    this.vineHolders.clear();
    this.lastStomp.clear();
    // Built now so dead players' blocks can be checked quickly during the race. Cannon lines
    // stay as measured now, like on the clients: blocks don't stop balls.
    this.raceGuard = new PathGuard(this.level, this.objects, DEFAULT_MOVEMENT, { frozenRanges: true });
    this.later(() => this.startRace(), Math.max(0, this.raceStartsAt - this.io.now()));
  }

  private sendCountdown(p: Player): void {
    this.io.send(p.id, {
      type: "countdown",
      round: this.round,
      objects: this.objects,
      refused: this.refused.get(p.id)?.length ?? 0,
      refusedObjects: this.refused.get(p.id) ?? [],
      unplaced: this.unplaced.get(p.id) ?? 0,
      raceStartsAt: this.raceStartsAt,
      raceEndsAt: this.raceEndsAt,
      // A player rejoining mid-race resumes as the session has them (a dead player watches),
      // and their kill notices count the deaths they missed.
      status: p.status,
      deaths: this.inGamePlayers()
        .filter((q) => q.status === "dead" && q.killedBy !== null)
        .map((q) => ({ id: q.id, killerOwner: q.killedBy!, pushedBy: q.pushedBy })),
    });
  }

  private startRace(): void {
    this.phase = "race";
    this.ghostTimer = this.io.setInterval(() => this.broadcastGhosts(), TIMING.ghostInterval);
    this.later(() => this.endRace(), Math.max(0, this.raceEndsAt - this.io.now()));
    this.checkRaceDone();
  }

  private broadcastGhosts(): void {
    const players = this.inGamePlayers()
      .filter((p) => p.pose)
      .map((p) => ({ id: p.id, status: p.status, ...p.pose! }));
    this.io.broadcast({ type: "ghosts", t: this.io.now(), players });
  }

  private onDied(p: Player, msg: ClientMessageOf<"died">): void {
    if (!this.acceptsRaceReport(p)) return;
    p.status = "dead";
    // The client says which object killed it; the kill goes to that object's owner. A fall
    // or an object that cannot kill credits nobody.
    const killer =
      msg.fell || msg.killerId === null
        ? undefined
        : this.objects.find((o) => o.id === msg.killerId && OBJECT_DEFS[o.kind].family === "kill");
    p.killedBy = killer?.ownerId ?? null;
    p.pushedBy = killer ? this.checkPusher(p, msg.pushedBy) : null;
    this.releaseVines(p.id);
    this.io.broadcast({
      type: "playerDied",
      id: p.id,
      x: num(msg.x),
      y: num(msg.y),
      fell: !!msg.fell,
      killerOwner: p.killedBy,
      pushedBy: p.pushedBy,
    });
    this.checkRaceDone();
  }

  /**
   * The pusher a dead player names, if it can be true: another player of this game, and not
   * during the contact grace at the start of the race (no stomp or bump is possible then).
   *
   * Trust: the claim is otherwise taken as is, like the death itself (the victim's client
   * already says which object killed it). Stomps could be checked against the ones this
   * session relayed (lastStomp), but bumps send no message at all, so the server has nothing
   * to check them against; checking only stomps would add code without closing the gap.
   * This is a game among friends: a client that lies about pushes could lie about deaths too.
   */
  private checkPusher(victim: Player, claimed: unknown): string | null {
    if (typeof claimed !== "string") return null;
    const pusher = this.players.get(claimed);
    if (!pusher || pusher.id === victim.id || !pusher.inGame) return null;
    if (this.io.now() - this.raceStartsAt < TIMING.contactGrace) return null;
    return pusher.id;
  }

  private onFinished(p: Player, msg: ClientMessageOf<"finished">): void {
    if (!this.acceptsRaceReport(p)) return;
    p.status = "finished";
    p.finishTime = Math.min(Math.max(num(msg.time), 0), this.cfg.raceTime);
    this.releaseVines(p.id);
    this.io.broadcast({ type: "playerFinished", id: p.id, time: p.finishTime });
    this.checkRaceDone();
  }

  /** A dead player places their one platform for this round. */
  private onBlock(p: Player, msg: ClientMessageOf<"block">): void {
    const refuse = (reason: string) => this.io.send(p.id, { type: "blockRefused", reason });
    if (this.phase !== "race" || !this.level || !this.raceGuard) return refuse("Pas maintenant.");
    if (p.status !== "dead") return refuse("Seuls les joueurs morts posent des blocs.");
    if (p.placedBlock) return refuse("Un seul bloc par round.");
    const now = this.io.now();
    if (now - p.lastBlockRequest < TIMING.blockThrottle) return refuse("Doucement !");
    p.lastBlockRequest = now;
    const x = msg.x;
    const y = msg.y;
    if (!Number.isInteger(x) || !Number.isInteger(y)) return refuse("Case invalide.");
    const problem = placementProblem(this.level, this.raceGuard.objects, x, y);
    if (problem === "protected") return refuse("Pas dans la zone de départ ni près de l'arrivée.");
    if (problem) return refuse("Case occupée.");
    const block: PlacedObject = { id: this.nextObjectId, kind: "platform", x, y, ownerId: p.id };
    // Never shut a living player in (decided 2026-11-26: a dead player's block must not be a
    // way to trap someone). Three checks, from the cheapest:
    // 1. Not within BLOCK_CLEARANCE cells of a living player's body: the block appears
    //    TIMING.blockDelay after this, and the pose is a little old, so the player may have
    //    moved closer meanwhile.
    // 2. The finish stays reachable from where each living player is and from anywhere they
    //    could get to before the block turns solid: the cell they stand on or would land on
    //    falling straight down, the last cell they were seen standing on, and the stand
    //    cells they can reach from there in the time the block takes to appear
    //    (BLOCK_LOOKAHEAD), so a block can't close a dead end they are running into.
    // 3. A player the path graph can't place (on a vine, somewhere the graph never reached)
    //    gets a wider clearance instead, since the path check can't speak for them.
    const collision = withSolidObjects(this.level, this.raceGuard.objects);
    const from: number[] = [];
    for (const q of this.inGamePlayers()) {
      if (q.status !== "running" || !q.pose) continue;
      if (blockNearBody(q.pose, x, y, BLOCK_CLEARANCE)) return refuse("Trop près d'un joueur.");
      const cells = landingCellsOf(q.pose, collision).filter((c) => this.raceGuard!.knowsCell(c));
      if (cells.length === 0 && blockNearBody(q.pose, x, y, BLOCK_CLEARANCE_UNKNOWN)) return refuse("Trop près d'un joueur.");
      if (q.lastStandCell >= 0) cells.push(q.lastStandCell);
      from.push(...reachableSoon(q.pose, cells, this.level, this.raceGuard));
    }
    if (!this.raceGuard.keepsPathFrom(from, block)) return refuse("Enfermerait un joueur.");
    if (!this.raceGuard.tryAdd(block)) return refuse("Bloquerait le chemin vers l'arrivée.");
    this.nextObjectId++;
    p.placedBlock = true;
    const roundTime = (this.io.now() - this.raceStartsAt) / 1000;
    this.io.broadcast({ type: "block", block, appearsAt: roundTime + TIMING.blockDelay / 1000 });
  }

  /**
   * A player landed on another one's head. The stomper's machine detects it (it sees the
   * victim where the victim was ~100 ms ago); the server only checks it is plausible and
   * tells everyone, and the victim's machine pushes its own character down.
   */
  private onStomp(p: Player, msg: ClientMessageOf<"stomp">): void {
    if (this.phase !== "race" || p.status !== "running") return;
    const victim = this.players.get(String(msg.victim));
    if (!victim || victim.id === p.id || !victim.inGame || victim.status !== "running") return;
    if (p.pose && victim.pose) {
      const far = Math.abs(p.pose.x - victim.pose.x) > STOMP_MAX_DISTANCE || Math.abs(p.pose.y - victim.pose.y) > STOMP_MAX_DISTANCE;
      if (far) return;
      // Players never touch each other in the start zone (decided 2026-11-26).
      if (this.level) {
        const m = DEFAULT_MOVEMENT;
        // Shrunk by the lag allowance: only bodies clearly inside, so a stomp a client sent from
        // just outside is not dropped because the pose here is a little old.
        const k = -SPAWN_CONTACT_MARGIN;
        if (bodyInSpawnZone(this.level, p.pose.x, p.pose.y, m.bodyWidth, m.bodyHeight, k)) return;
        if (bodyInSpawnZone(this.level, victim.pose.x, victim.pose.y, m.bodyWidth, m.bodyHeight, k)) return;
      }
    }
    const now = this.io.now();
    if (now - this.raceStartsAt < TIMING.contactGrace) return;
    const key = `${p.id}>${victim.id}`;
    if (now - (this.lastStomp.get(key) ?? -Infinity) < TIMING.stompCooldown) return;
    this.lastStomp.set(key, now);
    // The victim's machine lets go of any vine when slammed; don't wait for it to say so.
    this.releaseVines(victim.id);
    this.io.broadcast({ type: "stomped", by: p.id, victim: victim.id });
  }

  /** Grab or let go of a vine. The first to grab it holds it; the others are told it is taken. */
  private onVine(p: Player, msg: ClientMessageOf<"vine">): void {
    if (this.phase !== "race" && this.phase !== "countdown") return;
    const id = msg.id;
    if (!Number.isInteger(id) || !this.objects.some((o) => o.id === id && o.kind === "vine")) return;
    const holder = this.vineHolders.get(id);
    if (msg.hold) {
      if (p.status !== "running") return;
      if (holder && holder !== p.id) {
        // Someone else got there first: tell this player so their client lets go.
        this.io.send(p.id, { type: "vine", id, holder });
        return;
      }
      if (holder === p.id) return;
      this.releaseVines(p.id);
      this.vineHolders.set(id, p.id);
      this.io.broadcast({ type: "vine", id, holder: p.id });
    } else if (holder === p.id) {
      this.vineHolders.delete(id);
      this.io.broadcast({ type: "vine", id, holder: null });
    }
  }

  private releaseVines(playerId: string): void {
    for (const [id, holder] of this.vineHolders) {
      if (holder !== playerId) continue;
      this.vineHolders.delete(id);
      this.io.broadcast({ type: "vine", id, holder: null });
    }
  }

  private raceRunning(): boolean {
    return this.phase === "race" || this.phase === "countdown";
  }

  /**
   * Whether a death or finish from this player still counts: during the race, or up to
   * TIMING.lateReport after it closed (the report was on its way). "out" only ever means a
   * player who dropped, so a death they sent just before dropping still counts.
   */
  private acceptsRaceReport(p: Player): boolean {
    const late = this.io.now() - Math.min(this.raceClosedAt, this.raceEndsAt) <= TIMING.lateReport;
    const open = this.raceRunning() || (this.phase === "raceEnd" && late);
    return open && (p.status === "running" || p.status === "out");
  }

  private checkRaceDone(): void {
    if (this.phase !== "race") return;
    if (!this.inGamePlayers().some((p) => p.status === "running")) this.endRace();
  }

  private endRace(): void {
    if (this.phase !== "race") return;
    this.clearTimers();
    this.phase = "raceEnd";
    this.raceClosedAt = this.io.now();
    this.broadcastGhosts();
    this.later(() => this.showScore(), TIMING.raceEndPause);
  }

  /** A player who disconnects or leaves stops counting as running or as pending. */
  private onPlayerGone(p: Player): void {
    if (this.phase === "placement" && this.inGamePlayers().every((q) => !q.connected || q.doneAt !== null)) {
      this.endPlacement();
    } else if (this.phase === "race" || this.phase === "countdown") {
      if (p.status === "running") p.status = "out";
      this.releaseVines(p.id);
      this.checkRaceDone();
    }
  }

  // --- Score and end of game -----------------------------------------------------------

  private showScore(): void {
    this.phase = "score";
    const players = this.inGamePlayers();
    const results: RaceResult[] = players.map((p) => ({
      playerId: p.id,
      finishTime: p.finishTime,
      killedBy: p.killedBy,
      pushedBy: p.pushedBy,
    }));
    const rs = scoreRound(results, this.cfg, players.length === 1, this.teams);
    for (const l of rs.lines) this.scores.set(l.playerId, (this.scores.get(l.playerId) ?? 0) + l.total);
    this.scoreMsg = {
      type: "score",
      round: this.round,
      verdict: rs.verdict,
      lines: rs.lines,
      totals: Object.fromEntries(this.scores),
      endsAt: this.io.now() + this.cfg.scoreTime * 1000,
    };
    this.io.broadcast(this.scoreMsg);
    this.later(() => this.afterScore(), this.cfg.scoreTime * 1000);
  }

  private afterScore(): void {
    // Sides (teams and players alone) compete, as in gameWinner. `winner` stays a player id
    // (the winning side's best member: the winner alone in a free-for-all).
    const side = winningSide(this.scores, this.teams, this.cfg.targetScore);
    const winner = side?.members[0];
    if (!side || !winner) {
      this.startPlacement();
      return;
    }
    this.clearTimers();
    this.phase = "over";
    this.overMsg = {
      type: "over",
      winner,
      winnerTeam: side.team,
      totals: Object.fromEntries(this.scores),
      sides: sideTotals(this.scores, this.teams),
      rounds: this.round,
    };
    this.io.broadcast(this.overMsg);
    this.broadcastLobby();
  }

  // --- Reconnection --------------------------------------------------------------------

  /** Bring a reconnected player up to date with the current phase. */
  private resync(id: string): void {
    const p = this.players.get(id);
    if (!p) return;
    this.io.send(id, { type: "lobby", lobby: this.lobbyInfo() });
    if (this.phase === "lobby" || !p.inGame) return;
    // The game screen (re)starts on this game's level with the scores so far, then gets the
    // current phase. A client coming from the lobby screen (page reloaded) needs the
    // gameStart to open the game screen at all.
    const totals = Object.fromEntries(this.scores);
    this.io.send(id, { type: "gameStart", levelIndex: this.levelIndex, spinMs: 0, holdMs: 0, totals, teams: { ...this.teams } });
    if (this.phase === "over") {
      // The end screen again, with its buttons.
      if (this.overMsg) this.io.send(id, this.overMsg);
    } else if (this.phase === "score") {
      if (this.scoreMsg) this.io.send(id, this.scoreMsg);
    } else if (this.phase === "placement") {
      this.sendPlacement(p);
      this.broadcastPlacedStatus();
    } else if (this.phase === "countdown" || this.phase === "race" || this.phase === "raceEnd") {
      this.sendCountdown(p);
      for (const [vid, holder] of this.vineHolders) this.io.send(id, { type: "vine", id: vid, holder });
    }
  }

  // --- Timers ----------------------------------------------------------------------------

  private later(fn: () => void, ms: number): void {
    this.timers.push(this.io.setTimeout(fn, ms));
  }

  private clearTimers(): void {
    for (const cancel of this.timers) cancel();
    this.timers = [];
    this.ghostTimer?.();
    this.ghostTimer = null;
  }
}

/** Browser keys are short random strings; anything else is ignored. */
function cleanKey(raw: unknown): string {
  return typeof raw === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(raw) ? raw : "";
}

function cleanName(raw: unknown): string {
  return String(raw ?? "")
    .replace(/[\u0000-\u001f]/g, "")
    .trim()
    .slice(0, MAX_NAME_LENGTH);
}

/** The stand cell under a player's pose (the cell holding their feet). */
function standCellOf(pose: PlayerPose, level: Level): number {
  const m = DEFAULT_MOVEMENT;
  const cx = Math.floor(pose.x + m.bodyWidth / 2);
  const cy = Math.floor(pose.y + m.bodyHeight - 0.01);
  return cy * level.width + cx;
}

function cleanDir(v: unknown, kind: ObjectKind): Dir {
  return v === 0 || v === 1 || v === 2 || v === 3 ? v : defaultDir(kind);
}

/** No dead player's block within this many cells of a living player's body. */
export const BLOCK_CLEARANCE = 2;
/** The same, for a living player the path graph can't place (see onBlock). */
const BLOCK_CLEARANCE_UNKNOWN = 4;

/**
 * How far a running player may get before a dead player's block turns solid: TIMING.blockDelay
 * plus the age of the pose and the network delay, about 0.45 s. That is up to 4 cells
 * sideways at run speed, a jump up, a fall down; and a few moves of the path graph.
 */
const BLOCK_LOOKAHEAD = { side: 4, up: 3, down: 10, hops: 5 };

/**
 * Stand cells a living player at `pose`, starting from `cells`, may get to before a block
 * turns solid: within BLOCK_LOOKAHEAD.hops moves of the path graph, inside the box
 * BLOCK_LOOKAHEAD draws around the body.
 */
function reachableSoon(pose: PlayerPose, cells: readonly number[], level: Level, guard: PathGuard): number[] {
  const m = DEFAULT_MOVEMENT;
  const L = BLOCK_LOOKAHEAD;
  const x0 = Math.floor(pose.x) - L.side;
  const x1 = Math.floor(pose.x + m.bodyWidth) + L.side;
  const y0 = Math.floor(pose.y) - L.up;
  const y1 = Math.floor(pose.y + m.bodyHeight) + L.down;
  const inBox = (cell: number) => {
    const cx = cell % level.width;
    const cy = Math.floor(cell / level.width);
    return cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1;
  };
  return guard.cellsWithin(cells, L.hops, inBox);
}

/** Whether the cell (x, y) is within `margin` cells of the body at `pose` (box grown by margin on every side). */
function blockNearBody(pose: PlayerPose, x: number, y: number, margin: number): boolean {
  const m = DEFAULT_MOVEMENT;
  return (
    pose.x - margin < x + 1 && pose.x + m.bodyWidth + margin > x && pose.y - margin < y + 1 && pose.y + m.bodyHeight + margin > y
  );
}

/**
 * Cells a body at `pose` stands on, or would land on falling straight down from where it is
 * (one per column under the body, deduplicated): where the path check starts for a player.
 */
function landingCellsOf(pose: PlayerPose, collision: Level): number[] {
  const m = DEFAULT_MOVEMENT;
  const cells = new Set<number>();
  const top = Math.max(0, Math.floor(pose.y + m.bodyHeight - 0.01));
  const cols = [Math.floor(pose.x + m.bodyWidth / 2), Math.floor(pose.x + 0.01), Math.floor(pose.x + m.bodyWidth - 0.01)];
  for (const cx of cols) {
    if (cx < 0 || cx >= collision.width) continue;
    for (let cy = top; cy < collision.height; cy++) {
      if (isSolidCell(collision, cx, cy)) break;
      if (isSolidCell(collision, cx, cy + 1)) {
        cells.add(cy * collision.width + cx);
        break;
      }
    }
  }
  return [...cells];
}

function num(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}
