/**
 * Colyseus room of the co-op mode ("Sauve Ton Srab"): a thin adapter between the network and
 * CoopSession (packages/shared/src/coop), like GameRoom for the race mode.
 *
 * Differences with GameRoom: the session's clock is monotonic (the co-op world runs on the
 * server and its ticks follow the clock; a wall-clock jump from NTP must not move them), and the
 * room ticks its clock at 60 Hz so the session can step the world and send snapshots on time.
 */
import { Room, ServerError, type Client } from "@colyseus/core";
import { JOIN_REFUSED_CODE, TAKEN_OVER_CODE, TAKEN_OVER_REASON } from "@game/shared";
import {
  COOP_LEVELS,
  COOP_PLAYABLE,
  COOP_RECONNECT_SECONDS,
  COOP_TICK_MS,
  CoopSession,
  COOP,
  type CoopClientMessage,
  type CoopServerMessage,
} from "@game/shared/coop";
import { newCode, releaseCode } from "./roomCodes";

/** Milliseconds on a clock that never jumps (performance.now), offset to look like Date.now(). */
const monotonicNow = (): number => performance.timeOrigin + performance.now();

export class CoopRoom extends Room {
  /**
   * Connections, not players: the session refuses a sixth player itself (addPlayer). The headroom
   * is for players coming back (page reloaded) while their old connection still holds a seat: its
   * reconnection seat, or a tab still open (as in GameRoom).
   */
  override maxClients = COOP.maxPlayers * 2;
  private session!: CoopSession;
  /** Pending reconnection of each dropped connection, so a comeback can cancel it. */
  private reconnections = new Map<string, ReturnType<Room["allowReconnection"]>>();

  override onCreate(): void {
    // The room id doubles as the code players type to join (shared with the race rooms).
    this.roomId = newCode();
    this.session = new CoopSession(
      {
        now: monotonicNow,
        send: (id, msg: CoopServerMessage) => this.clientById(id)?.send(msg.type, msg),
        broadcast: (msg: CoopServerMessage) => this.broadcast(msg.type, msg),
        setTimeout: (fn, ms) => {
          const t = this.clock.setTimeout(fn, ms);
          return () => t.clear();
        },
        setInterval: (fn, ms) => {
          const t = this.clock.setInterval(fn, ms);
          return () => t.clear();
        },
        random: () => Math.random(),
      },
      this.roomId,
      COOP_PLAYABLE,
      COOP_LEVELS.length,
    );
    // Tick the room clock (and so the session's timers) at 60 Hz; the default would be the 20 Hz
    // patch rate, too coarse to step the world and send snapshots on time.
    this.setSimulationInterval(() => undefined, COOP_TICK_MS);
    // A player came back under a new connection: close the old one if it is still open (it would
    // sit in the room with nobody to play), and free its reconnection seat.
    this.session.onTakeover = (oldId) => {
      this.clientById(oldId)?.leave(TAKEN_OVER_CODE, TAKEN_OVER_REASON);
      // allowReconnection hands back a plain rejected promise for a client that never finished
      // joining: only a pending reconnection can be cancelled.
      const pending = this.reconnections.get(oldId);
      if (pending && typeof pending.reject === "function") pending.reject(new Error("taken over"));
      this.reconnections.delete(oldId);
    };
    this.onMessage("*", (client, type, message) => {
      if (typeof type !== "string" || typeof message !== "object" || message === null) return;
      this.session.handle(client.sessionId, { ...(message as object), type } as CoopClientMessage);
    });
  }

  override onJoin(client: Client, options?: { name?: string; version?: number; key?: string }): void {
    // `key` lets a player who reloaded the page take their seat back at once.
    const error = this.session.addPlayer(client.sessionId, options?.name ?? "", options?.version, options?.key);
    if (error) throw new ServerError(JOIN_REFUSED_CODE, error);
  }

  override onDrop(client: Client): void {
    const id = client.sessionId;
    // A connection whose player was taken back (closed by onTakeover) has nothing to come back to.
    if (!this.session.hasPlayer(id)) return;
    this.session.setConnected(id, false);
    const reconnection = this.allowReconnection(client, COOP_RECONNECT_SECONDS);
    this.reconnections.set(id, reconnection);
    reconnection
      .then(() => this.reconnections.delete(id))
      .catch(() => {
        this.reconnections.delete(id);
        this.session.removePlayer(id);
      });
  }

  override onReconnect(client: Client): void {
    this.session.setConnected(client.sessionId, true);
  }

  override onLeave(client: Client): void {
    this.session.removePlayer(client.sessionId);
  }

  override onDispose(): void {
    this.session.dispose();
    releaseCode(this.roomId);
  }

  private clientById(id: string): Client | undefined {
    return this.clients.find((c) => c.sessionId === id);
  }
}
