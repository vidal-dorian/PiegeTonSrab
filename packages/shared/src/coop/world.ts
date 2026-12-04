/**
 * The co-op world: every player's body, the rope between them and the level with its things
 * (props.ts), advanced in fixed steps from everyone's inputs. The same class runs on the server
 * (the referee: deaths, victory, titles), on every client (display, prediction), in the dev tool
 * and in the test bots.
 *
 * One step, in this order:
 * 1. Somebody inside the door who presses ↓ comes out.
 * 2. Platforms, seesaws and balances move (props.moveKinematic); a rising freight lift, pad or pan
 *    carries its pile up first (carryRisingPiles).
 * 3. Shoves: a grounded body that has pressed into another for COOP.shoveLean shoves it (and the
 *    bodies touching ahead of it) when the row pushing behind it is at least as heavy as what it
 *    pushes plus whoever pushes back (shoveBodies).
 * 4. Bodies and crates ("nodes") move bottom-up (whoever stands on someone moves after them):
 *    each is first carried by what it stands on, then takes its own step.
 * 5. The rope wraps the terrain corners the bodies swept and pulls the chain back together
 *    (rope.ts); a hauled body climbs over a lip; Ruben slides off any friend he landed on; the rope
 *    wraps what those moves swept.
 * 6. Weights are measured; a hard landing on a seesaw fires it; plates, gates, the key, the door,
 *    terminals... react (props.interact).
 * 7. Deaths: a body in a hazard or below the level freezes the world for a moment, then the whole
 *    level restarts for everyone. Everybody inside the door: the level is won.
 *
 * Determinism: no Math.sin/cos/random/Date in here, arrays in a fixed order (body index = place
 * in the chain), so the same inputs give the same bits on every machine (see detMath.ts).
 *
 * The referee's bookkeeping (who caused which death, the end-of-level titles) is not part of the
 * saved state: only the server's world, which never loads a snapshot, keeps it meaningfully.
 */
import { isSolidCell } from "../level";
import { HAZARD_INSET } from "../movement/tuning";
import { boxHitsHazard } from "../objects";
import { boxesOverlap, EPS, OBJECT_COLLIDER_BASE, spansOverlap, type BoxCollider, type CoopSpace, type Support } from "./colliders";
import { CoopController, MANTLE_REACH, MANTLE_WRAP_REACH, type CoopBodyState } from "./coopController";
import { COOP, COOP_DT, COOP_MOVEMENT, DEATH_FREEZE_STEPS, RESTART_HOLD_STEPS, ROPE_MAX_LENGTH, SHOVE_LEAN_STEPS } from "./coopTuning";
import { Fnv32 } from "./detMath";
import { decodeInput, type CoopInput } from "./inputBits";
import { raceObjectHazards, type CoopLevel } from "./levelFormat";
import { CoopProps, crateLaunchSpeed, PROPS, sweepY, type CoopCrate, type MoverRope, type PropEvent, type PropsHost } from "./props";
import { measureRope, placeWraps, solveRope, sweepRope, type RopeHost, type RopeLinkState, type RopeWraps } from "./rope";

export interface CoopPlayer {
  /** Shown above the body. */
  name: string;
  isRuben: boolean;
}

export type DeathCause = "fall" | "hazard" | "deadline";

/**
 * Why a death is someone's fault: they took the floor away, pulled the rope, let go of a plate,
 * fired the seesaw, shoved the victim (off a ledge, into a hazard).
 */
export type BlameWhy = "self" | "ground" | "rope" | "plate" | "switch" | "catapult" | "shove";

export type CoopEvent =
  | {
      kind: "death";
      victim: number;
      cause: DeathCause;
      x: number;
      y: number;
      /** Who caused it (the victim itself when it was its own fault). */
      blame: number;
      why: BlameWhy;
      /** The victim carried the key. */
      withKey: boolean;
    }
  /** The level restarts: after a death (by -1), or R held by enough players (by: the first holder). */
  | { kind: "restart"; attempt: number; by: number }
  | { kind: "squash"; body: number; by: number }
  /** Body `by` starts shoving body `body` (once per shove, when its lean is complete). */
  | { kind: "shove"; body: number; by: number }
  | { kind: "win" }
  | PropEvent;

export interface CoopWorldState {
  tick: number;
  /** Steps since the current attempt started. */
  levelTick: number;
  attempt: number;
  dying: number;
  victim: number;
  won: boolean;
  bodies: CoopBodyState[];
  /** Friends Ruben was overlapping at the end of the step (to report a squash only once). */
  squashing: boolean[];
  /** Bodies inside the door. */
  inside: boolean[];
  /** The props' state (props.ts save/load). */
  props: number[];
  /** Steps R has been held by enough players (restart at RESTART_HOLD_STEPS). */
  restartHeld: number;
  /** Each link's wrap points around the terrain (rope.ts RopeWraps), in chain order. */
  ropeWraps: number[][];
}

/** What the referee counts for the end-of-level titles, per body, over every attempt. */
export interface CoopStats {
  /** Deaths of others this body caused. */
  caused: number[];
  /** Deaths that were this body's own fault. */
  own: number[];
  /** Friends caught on the rope (they hung from this body and got back on their feet). */
  catches: number[];
  /** Seconds with someone standing on this body's head. */
  carried: number[];
  /** Seconds hanging from the rope. */
  hung: number[];
  /** Seconds standing on plates. */
  plates: number[];
  /** Died carrying the key. */
  kamikaze: number[];
  /** Who opened the door in the winning attempt (-1 none), who entered it first. */
  opener: number;
  firstIn: number;
  /** Deaths by the deadline wall, per body (level 9's « Le Redoublant »). */
  deadline: number[];
  /**
   * In a level with a deadline: who went through the door last in this attempt (-1 none), and how
   * long the wall would still have taken to reach him then, seconds.
   */
  lastIn: number;
  lastInMargin: number;
}

const NO_INPUT_BITS = 0;
const NO_COLLIDERS: readonly BoxCollider[] = [];
/** A death is blamed on whoever took the floor away up to this long before, seconds. */
const GROUND_BLAME_S = 1.5;
/** ... or on whoever pulled the victim by the rope (at least ROPE_BLAME_CELLS) up to this long before. */
const ROPE_BLAME_S = 1;
const ROPE_BLAME_CELLS = 0.3;
/**
 * A body hauled against a wall climbs over the lip unless the rope pulls it down more steeply than
 * this (drop per cell across, about 27°) and by more than COOP.hangHeight.
 */
const MANTLE_MAX_DROP = 0.5;
/**
 * A body that leaves its floor (or dies in a hazard) at most this many steps after a shove moved it
 * dies by that shove: the blame goes to the shover (0.1 s), unless it was walking that way itself.
 */
const SHOVE_BLAME_STEPS = 12;
/**
 * Bodies shove only bodies standing level with them (feet at most this far apart, cells): a body
 * on the floor never shoves a friend standing on a head beside it (0.1 higher when the head's
 * owner stands one cell lower, as in a notch).
 */
const SHOVE_LEVEL = 0.05;
/** Hanging at least this long, then standing again, counts as a catch for the anchor, seconds. */
const CATCH_MIN_S = 0.4;
/** On a non-slip floor's end, an idle anchor's slide stops with this much of its feet still on it, cells. */
const GRIP_FOOTING = 0.1;

export class CoopWorld implements CoopSpace, RopeHost, PropsHost {
  readonly bodies: CoopController[] = [];
  readonly props: CoopProps;
  /** Rope links after the last step. */
  readonly rope: RopeLinkState[] = [];
  /** Body indices in rope order (index order: friends in seat order, Ruben last). */
  readonly chain: number[] = [];
  /** Each link's wrap points around the terrain corners (history: saved with the world). */
  ropeWraps: RopeWraps[] = [];
  /** Steps since the level started (all attempts included). */
  tick = 0;
  /** Steps since the current attempt started (the platforms' clock). */
  levelTick = 0;
  /** 1 for the first try; each death or restart adds one. */
  attempt = 1;
  /** Steps left of the death freeze; 0 while playing. */
  dying = 0;
  /** Who died, during the freeze; -1 otherwise. */
  victim = -1;
  /** Everybody went through the door: the world stops. */
  won = false;
  /** Steps R has been held by enough players; the level restarts at RESTART_HOLD_STEPS. */
  restartHeld = 0;
  /** Bodies inside the door: fixed points of the rope, out of the game until they come out. */
  inside: boolean[] = [];
  /** What happened during the last step (deaths, squashes, the key...), for effects and the referee. */
  events: CoopEvent[] = [];
  readonly stats: CoopStats;

  /** One solid box per body, kept in step with the bodies, then the props' colliders. */
  readonly colliders: BoxCollider[] = [];
  private inputs: CoopInput[] = [];
  private pendingRestart = false;
  private squashing: boolean[] = [];
  /** Nodes (bodies, then crates) in bottom-up order. */
  private order: number[] = [];
  /** Each body's y before its own step, this step (the haul speed counts every rise from there). */
  private startY: number[] = [];
  /** ... and its x (the rope never moves a friend back past it: a shove happens before it is taken). */
  private startX: number[] = [];
  /** ... and its x when the step began, before its support (or a shove) carried it. */
  private beginX: number[] = [];
  /** Each body's x before this step's shoves, and whether a shove moved it (shoveBodies; not saved). */
  private shoveX: number[] = [];
  private shoved: boolean[] = [];
  /** Bodies already shoved or shoving this step. */
  private shoveMoved: boolean[] = [];
  /** Each body's x just before the shove being applied (shoveBodies; not saved). */
  private shoveFrom: number[] = [];
  /**
   * Bodies a rising freight lift carried this step before anyone's own move (carryRisingPiles):
   * where they were, how far they went, what their head hit on the way.
   */
  private preCarried: boolean[] = [];
  private preX: number[] = [];
  private preY: number[] = [];
  private preDx: number[] = [];
  private preDy: number[] = [];
  private preHead: number[] = [];
  private preCarrying = false;
  /** The kinematic colliders whose piles carryRisingPiles carried up this step. */
  private readonly preLifts: BoxCollider[] = [];
  /** Body centres when the step began, then before the rope's solve: where the rope's wraps sweep from. */
  private ropeX: number[] = [];
  private ropeY: number[] = [];
  /** Weight of each node (with what it carries), and what stands on each collider (by index). */
  private weights: number[] = [];
  private loads: number[] = [];
  /** Loads counting only what stands (no hanging friends), for the plates that ask for it. */
  private standingLoads: number[] = [];
  private standers: number[][] = [];
  // Referee bookkeeping (not saved).
  private groundLost: Array<{ by: number; why: BlameWhy; tick: number } | null> = [];
  private ropePull: Array<{ by: number; tick: number; total: number } | null> = [];
  private launchedBy: Array<{ by: number; tick: number } | null> = [];
  /**
   * Who last shoved each body (it moved), when, and which way (the blame of a shove off a ledge or
   * into a hazard).
   */
  private shovedBy: Array<{ by: number; tick: number; dir: number } | null> = [];
  private prevSupport: Array<Support | null> = [];
  private hangSince: number[] = [];
  /** Who each body hangs from after the last step (-1: not hanging), and the last one it hung from. */
  private holder: number[] = [];
  private lastHolder: number[] = [];
  private lastSwitchBy = -1;
  private lastCrackBy = -1;

  constructor(
    readonly level: CoopLevel,
    readonly players: readonly CoopPlayer[],
  ) {
    const n = players.length;
    if (n < 1 || n > COOP.maxPlayers) throw new Error(`co-op world needs 1 to ${COOP.maxPlayers} players`);
    players.forEach((p, i) => {
      const b = new CoopController(level.collision, COOP_MOVEMENT);
      b.index = i;
      b.isRuben = p.isRuben;
      b.space = this;
      this.bodies.push(b);
      this.chain.push(i);
      this.colliders.push({ id: i, x: 0, y: 0, w: b.width, h: b.height, mode: "solid", dx: 0, dy: 0, body: i, node: i, off: false });
      this.squashing.push(false);
      this.inside.push(false);
    });
    for (let k = 0; k + 1 < n; k++) this.ropeWraps.push([]);
    this.props = new CoopProps(level, n);
    this.colliders.push(...this.props.colliders);
    const zeros = () => new Array<number>(n).fill(0);
    this.stats = { caused: zeros(), own: zeros(), catches: zeros(), carried: zeros(), hung: zeros(), plates: zeros(), kamikaze: zeros(), opener: -1, firstIn: -1, deadline: zeros(), lastIn: -1, lastInMargin: 0 };
    this.groundLost = new Array(n).fill(null);
    this.ropePull = new Array(n).fill(null);
    this.launchedBy = new Array(n).fill(null);
    this.shovedBy = new Array(n).fill(null);
    this.shoveX = new Array<number>(n).fill(0);
    this.shoved = new Array<boolean>(n).fill(false);
    this.shoveMoved = new Array<boolean>(n).fill(false);
    this.shoveFrom = new Array<number>(n).fill(0);
    this.prevSupport = new Array(n).fill(null);
    this.hangSince = new Array<number>(n).fill(-1);
    this.holder = new Array<number>(n).fill(-1);
    this.spawnAll();
  }

  get crates(): readonly CoopCrate[] {
    return this.props.crates;
  }

  /** Bodies and crates. */
  get nodeCount(): number {
    return this.bodies.length + this.props.crates.length;
  }

  // --- CoopSpace -----------------------------------------------------------------------

  ridesOn(rider: number, base: number): boolean {
    let cur = rider;
    for (let guard = 0; guard <= this.nodeCount; guard++) {
      const s = this.supportOf(cur);
      if (!s || s.kind !== "collider") return false;
      const owner = this.colliderById(s.id)?.node ?? -1;
      if (owner < 0) return false;
      if (owner === base) return true;
      cur = owner;
    }
    return false;
  }

  canStandOn(lander: number, _body: number): boolean {
    // Nobody can carry Ruben: he lives at the gym.
    return !this.bodies[lander]!.isRuben;
  }

  hasRiderNow(i: number): boolean {
    for (let node = 0; node < this.nodeCount; node++) {
      if (node === i) continue;
      const s = this.supportOf(node);
      if (s && s.kind === "collider" && s.id === i) return true;
    }
    return false;
  }

  // --- RopeHost ---------------------------------------------------------------------------

  isFixed(i: number): boolean {
    return this.inside[i] === true;
  }

  inputDir(i: number): number {
    const inp = this.inputs[i];
    if (!inp || this.inside[i]) return 0;
    return (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  }

  stepStartY(i: number): number {
    return this.startY[i] ?? this.bodies[i]!.y;
  }

  stepStartX(i: number): number {
    return this.startX[i] ?? this.bodies[i]!.x;
  }

  stepBeginX(i: number): number {
    return this.beginX[i] ?? this.bodies[i]!.x;
  }

  pileBase(i: number): number {
    let base = i;
    for (let guard = 0; guard < this.bodies.length; guard++) {
      const s = this.supportOf(base);
      if (!s || s.kind !== "collider" || s.body < 0) break;
      base = s.body;
    }
    return base;
  }

  solidCell(cx: number, cy: number): boolean {
    return isSolidCell(this.level.collision, cx, cy);
  }

  ropeSolid(cx: number, cy: number): boolean {
    // All the fixed scenery: terrain plus the static solid race objects ("=" placed blocks,
    // springs), i.e. the bodies' own grid. The co-op things (gates, crates, shelves, platforms,
    // fragile floors) are colliders, not in this grid: the rope goes through them.
    return isSolidCell(this.level.collision, cx, cy);
  }

  slideRoom(i: number, dx: number): number {
    const grip = this.level.grip;
    if (grip.size === 0 || dx === 0) return dx;
    const b = this.bodies[i]!;
    if (!b.grounded || b.support?.kind !== "terrain") return dx;
    const w = this.level.width;
    const row = Math.round(b.y + b.height);
    const side = dx > 0 ? 1 : -1;
    // The floor cell furthest towards the slide under its feet: is it a non-slip floor's end?
    const lead = Math.floor(side > 0 ? b.x + b.width - 1e-6 : b.x);
    const tail = Math.floor(side > 0 ? b.x : b.x + b.width - 1e-6);
    let end = -1;
    for (let cx = lead; cx !== tail - side; cx -= side) {
      if (this.solidCell(cx, row)) {
        end = cx;
        break;
      }
    }
    if (end < 0 || end >= w || !grip.has(row * w + end) || this.solidCell(end + side, row)) return dx;
    // It slides on until only GRIP_FOOTING of its feet are left on that end, never further.
    const limit = (side > 0 ? end + 1 : end) + side * (b.width / 2 - GRIP_FOOTING);
    const room = Math.max(0, (limit - b.cx) * side);
    return side * Math.min(Math.abs(dx), room);
  }

  moveStack(i: number, dx: number, dy: number): { dx: number; dy: number } {
    // The base never rises further than its riders can follow (CoopController.moveY asks riderRoom),
    // so moving the base first, then whoever stands on it by what it achieved, never overlaps them.
    const got = this.bodies[i]!.moveBy(dx, dy);
    this.syncCollider(i);
    if (got.dx === 0 && got.dy === 0) return got;
    const n = this.bodies.length;
    for (const j of this.order) {
      if (j === i || !this.ridesOn(j, i)) continue;
      if (j < n) {
        this.bodies[j]!.moveBy(got.dx, got.dy);
        this.syncCollider(j);
      } else {
        this.props.moveCrate(this, this.props.crates[j - n]!, got.dx, got.dy);
      }
    }
    return got;
  }

  riderRoom(base: number, want: number): number {
    return this.pileRoomAbove(base, want, 0);
  }

  liftRoom(id: number, want: number): number {
    const lift = this.colliderById(id);
    if (!lift || lift.off) return want;
    let room = want;
    // Bodies (out of the door) and crates: the colliders that belong to a node.
    for (const c of this.colliders) {
      if (room <= 0) break;
      if (c.node < 0 || c.off) continue;
      const s = this.supportOf(c.node);
      if (s && s.kind === "collider" && s.id === id) {
        // It stands on the lift: the lift rises only as far as it (and its pile) can follow.
        room = Math.min(room, this.nodeRoom(c.node, room, 1));
        continue;
      }
      // Anything else just above it (landing on it, or just thrown off it): the lift stops under it.
      if (!spansOverlap(c.x, c.w, lift.x, lift.w) || boxesOverlap(c.x, c.y, c.w, c.h, lift)) continue;
      const gap = lift.y - (c.y + c.h);
      if (gap < -EPS || gap >= room) continue;
      room = Math.max(0, gap);
    }
    return Math.max(0, room);
  }

  landingRoom(id: number, want: number, riders: boolean): number {
    const lift = this.colliderById(id);
    if (!lift || lift.off) return want;
    let room = want;
    for (const c of this.colliders) {
      if (room <= 0) break;
      if (c.node < 0 || c.off) continue;
      const s = this.supportOf(c.node);
      if (s && s.kind === "collider" && s.id === id) {
        // Its pile rises with it: a friend over its head who stands on another rider (two side by
        // side, a third on one of them and over the other) goes up too (carryRisingPiles).
        if (riders) room = Math.min(room, this.nodeRoom(c.node, room, 1, id));
        continue;
      }
      // A body in the air, falling, just above it: about to land on it.
      if (c.node >= this.bodies.length) continue;
      const b = this.bodies[c.node]!;
      if (b.grounded || b.vy <= 0) continue;
      if (!spansOverlap(c.x, c.w, lift.x, lift.w) || boxesOverlap(c.x, c.y, c.w, c.h, lift)) continue;
      const gap = lift.y - (c.y + c.h);
      if (gap < -EPS || gap >= room) continue;
      room = Math.max(0, gap);
    }
    return Math.max(0, room);
  }

  guideRiders(id: number, want: number, step: number): boolean {
    const lift = this.colliderById(id);
    if (!lift || lift.off) return false;
    let moved = false;
    for (let i = 0; i < this.bodies.length; i++) {
      if (this.inside[i] || !this.bodyChainOn(i, id)) continue;
      const b = this.bodies[i]!;
      const left = lift.x - b.x;
      const right = b.x + b.width - (lift.x + lift.w);
      const over = Math.max(left, right);
      if (over <= EPS) continue;
      // Only one the terrain stops (its head under a ceiling outside the shaft).
      const room = -sweepY(this.level.collision, NO_COLLIDERS, -1, b.x, b.y, b.width, b.height, -want, -1);
      if (room >= want) continue;
      const dx = (left > right ? 1 : -1) * Math.min(over, step);
      if (this.moveStack(i, dx, 0).dx !== 0) moved = true;
    }
    return moved;
  }

  moverRope(id: number, dx: number, dy: number, out: MoverRope): void {
    out.room = Number.POSITIVE_INFINITY;
    out.over = 0;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len <= 0) return;
    const on = this.standersOn(id);
    const carried = (i: number): boolean => {
      if (this.inside[i]) return false;
      for (const s of on) if (s === i || this.ridesOn(i, s)) return true;
      return false;
    };
    this.ropeRoomFor(carried, dx, dy, ROPE_MAX_LENGTH + PROPS.moverRopeGive, out);
  }

  /**
   * How much of the move (dx, dy) of the bodies `carried` says can be made before a link with
   * exactly one end among them gets longer than `give` (in multiples of the move: pass a unit
   * vector to get cells). With `out` (a mover), also how far past `give` plus the mover's slack the
   * longest such link already is. Only links longer than the rope's rest length count.
   */
  private ropeRoomFor(carried: (i: number) => boolean, dx: number, dy: number, give: number, out?: MoverRope): number {
    const n = this.bodies.length;
    let room = Number.POSITIVE_INFINITY;
    for (const l of this.rope) {
      if (l.length <= COOP.ropeLength || l.a >= n || l.b >= n) continue;
      const ca = carried(l.a);
      if (ca === carried(l.b)) continue;
      // The carried end and its pivot: the wrap point next to it, or the other end.
      const end = this.bodies[ca ? l.a : l.b]!;
      const other = this.bodies[ca ? l.b : l.a]!;
      const p = l.points;
      const px = p.length === 0 ? other.cx : ca ? p[0]! : p[p.length - 2]!;
      const py = p.length === 0 ? other.cy : ca ? p[1]! : p[p.length - 1]!;
      const sx = px - end.cx;
      const sy = py - end.cy;
      const d = Math.sqrt(sx * sx + sy * sy);
      if (d <= 1e-9) continue;
      // How much the whole move (dx, dy) lengthens this link (moving the end away from its pivot).
      const lengthen = -(dx * sx + dy * sy) / d;
      if (lengthen <= 1e-9) continue;
      room = Math.min(room, Math.max(0, give - l.length) / lengthen);
      if (out && l.length > give + PROPS.moverRopeSlack) out.over = Math.max(out.over, (l.length - give) / lengthen);
    }
    if (out) out.room = room;
    return room;
  }

  /**
   * How far everything standing directly or not on `base` can rise, at most `want`. With `lift`
   * (a collider id), nodes carried by it, directly or not, rise with it and stop nothing.
   */
  private pileRoomAbove(base: number, want: number, depth: number, lift = -1): number {
    let room = want;
    if (depth > this.nodeCount) return room;
    for (let node = 0; node < this.nodeCount && room > 0; node++) {
      // Carried up with a freight lift's pile already (top first), it has made its way.
      if (node === base || (this.preCarrying && this.preCarried[node] === true)) continue;
      const s = this.supportOf(node);
      if (!s || s.kind !== "collider" || this.colliderById(s.id)?.node !== base) continue;
      room = Math.min(room, this.nodeRoom(node, room, depth + 1, lift));
    }
    return Math.max(0, room);
  }

  /**
   * How far node (a body or a crate) can rise with its pile, at most `want`: terrain, then solid
   * things above (but those carried by `lift`, as for pileRoomAbove).
   */
  private nodeRoom(node: number, want: number, depth: number, lift = -1): number {
    const n = this.bodies.length;
    const body = node < n ? this.bodies[node]! : null;
    const crate = body ? null : this.props.crates[node - n]!;
    const x = body ? body.x : crate!.x;
    const y = body ? body.y : crate!.y;
    const w = body ? body.width : crate!.w;
    const h = body ? body.height : crate!.h;
    let room = -sweepY(body ? this.level.collision : this.level.crateGrid, NO_COLLIDERS, -1, x, y, w, h, -want, -1);
    for (const c of this.colliders) {
      if (c.off || c.mode !== "solid" || c.node === node) continue;
      if (!spansOverlap(x, w, c.x, c.w) || boxesOverlap(x, y, w, h, c)) continue;
      const gap = y - (c.y + c.h);
      if (gap < -EPS || gap >= room) continue;
      if (c.node >= 0 && this.ridesOn(c.node, node)) continue;
      if (lift >= 0 && c.node >= 0 && this.carriedBy(c.node, lift)) continue;
      room = Math.max(0, gap);
    }
    return this.pileRoomAbove(node, room, depth, lift);
  }

  /** Node stands on the collider with this id, directly or on things standing on it. */
  private carriedBy(node: number, id: number): boolean {
    let cur = node;
    for (let guard = 0; guard <= this.nodeCount; guard++) {
      const s = this.supportOf(cur);
      if (!s || s.kind !== "collider") return false;
      if (s.id === id) return true;
      const owner = this.colliderById(s.id)?.node ?? -1;
      if (owner < 0) return false;
      cur = owner;
    }
    return false;
  }

  /**
   * A freight lift going up with its riders (a `waits` mover moved by weight, landingRoom with
   * riders) carries its whole pile of bodies up before anyone's own move: a body may stand on one
   * rider with its feet also over another's head (two friends side by side, a third on one of them
   * and over the other), and the bottom-up order carried that other rider into the straddler's
   * feet still where they were (or where its own step had just dropped them, walking off its
   * friend's head): he stayed behind and the lift went up through him (La montée). Here the pile
   * goes up top first, and stepBody then carries each body only by what its support did on top of
   * that. Only these lifts: elsewhere every body is carried in its own step, bottom-up.
   */
  private carryRisingPiles(): void {
    const n = this.bodies.length;
    const lifts = this.preLifts;
    lifts.length = 0;
    for (const m of this.props.movers) if (m.def.waits === true && m.need !== null && m.collider.dy < 0) lifts.push(m.collider);
    // The rising pad of a seesaw and the rising pan of a balance too: a body stepping before the
    // pile (falling onto Ruben's head, or walking off a ledge onto it) went into the room the pan had
    // counted over his head, Ruben was carried only up to that body's feet and left inside the pan,
    // and it went on up through him (Soutenance 2/3: sealed under the bridge).
    for (const s of this.props.seesaws) for (const c of [s.left, s.right]) if (c.dy < 0) lifts.push(c);
    for (const b of this.props.balances) for (const c of [b.left.collider, b.right.collider]) if (c.dy < 0) lifts.push(c);
    for (const lift of lifts) {
      const pile: number[] = [];
      for (const i of this.order) if (i < n && !this.inside[i] && !this.preCarried[i] && this.bodyChainOn(i, lift.id)) pile.push(i);
      if (pile.length === 0) continue;
      // Top first: nothing a body is carried into has stayed where it was, and what stands on it
      // has gone up already (riderRoom leaves it out).
      pile.sort((a, b) => this.bodies[a]!.y - this.bodies[b]!.y || a - b);
      this.preCarrying = true;
      for (const i of pile) {
        const b = this.bodies[i]!;
        this.preCarried[i] = true;
        this.preX[i] = b.x;
        this.preY[i] = b.y;
        b.headCollider = -1;
        const got = b.moveBy(lift.dx, lift.dy);
        this.preDx[i] = got.dx;
        this.preDy[i] = got.dy;
        this.preHead[i] = b.headCollider;
        this.syncCollider(i);
      }
      this.preCarrying = false;
    }
  }

  /**
   * Bodies shove each other by weight, before anyone's own step, from where everyone stood after
   * the last step and this step's inputs:
   * - a grounded body pressing into the body in front of it (touching, as for a crate: gap -0.2 to
   *   PROPS.pushTouch, and standing level with it: SHOVE_LEVEL) that does not press the same way
   *   leans; after SHOVE_LEAN_STEPS of leaning it shoves (a bump, or a hop over a friend, shoves
   *   nobody);
   * - the load: that body and those touching ahead of it, up to one pressing the same way (it walks
   *   off on its own) or a gap. Its resistance is its weight (with what stands on it and who hangs
   *   from it, weightOf) plus the strength of those pushing back (a friend 1, Ruben 2);
   * - the strength: the row pressing behind the front of the load (props.rowStrength: friend 1,
   *   Ruben 2, riders add nothing). It moves iff strength >= resistance: a friend shoves a friend,
   *   Ruben two, two friends Ruben, and of two rows pushing head-on the stronger wins (equal rows
   *   stall);
   * - the load goes front first at the crate speed (PROPS.pushSpeed) through normal collisions
   *   (walls, crates, gates, bodies in the air stop it), with what stands on it, and never takes a
   *   rope link past its hard stop. Nobody is pushed into anyone: a shove that would take a body
   *   further into something it already overlaps ahead (moveX lets overlaps separate, it does not
   *   stop on them) does not happen. It may go off a ledge or into a hazard: whoever shoved (the
   *   heaviest of the row, the front one on a tie) is blamed (shovedBy), for the bodies it really
   *   moved and that were not walking that way themselves.
   * Bodies on something moving (a platform, a pad, a pan), in the air or inside the door neither
   * shove nor are shoved. Fixed orders throughout (right then left, by index), so it is the same on
   * every machine; leanSteps is the only state it keeps (saved with the body): it counts up to
   * SHOVE_LEAN_STEPS while leaning, and becomes SHOVE_LEAN_STEPS + 1 once that lean has moved its
   * load (the « shove » event fires then, once per lean).
   */
  private shoveBodies(): void {
    const n = this.bodies.length;
    for (let i = 0; i < n; i++) this.shoveX[i] = this.bodies[i]!.x;
    // 1. Leaning: front pushers only.
    for (let i = 0; i < n; i++) {
      const b = this.bodies[i]!;
      const d = this.inputDir(i);
      const j = d !== 0 && this.shovable(i) ? this.frontOf(i, d) : -1;
      if (j < 0 || this.inputDir(j) === d) b.leanSteps = 0;
      else if (b.leanSteps <= SHOVE_LEAN_STEPS) b.leanSteps = Math.min(b.leanSteps + 1, SHOVE_LEAN_STEPS);
    }
    // 2. Shoves: rightwards then leftwards, front pushers by index.
    const moved = this.shoveMoved;
    moved.fill(false);
    for (const d of [1, -1] as const) {
      for (let i = 0; i < n; i++) {
        const b = this.bodies[i]!;
        if (moved[i] || this.inputDir(i) !== d || b.leanSteps < SHOVE_LEAN_STEPS || !this.shovable(i)) continue;
        const j = this.frontOf(i, d);
        if (j < 0 || moved[j] || this.inputDir(j) === d) continue;
        const load: number[] = [];
        let resist = 0;
        let ok = true;
        for (let k = j; k >= 0 && this.inputDir(k) !== d; k = this.frontOf(k, d)) {
          if (!this.shovable(k) || moved[k] || load.includes(k)) {
            ok = false;
            break;
          }
          load.push(k);
          resist += this.weightOf(k);
          if (this.inputDir(k) === -d) resist += this.bodies[k]!.mass;
        }
        if (!ok || load.length === 0) continue;
        const bj = this.bodies[j]!;
        const feet = bj.y + bj.height;
        const row: number[] = [];
        const okPusher = (p: number) => {
          const o = this.bodies[p]!;
          return this.shovable(p) && !moved[p] && Math.abs(o.y + o.height - feet) <= SHOVE_LEVEL;
        };
        const strength = this.props.rowStrength(this, bj.x, bj.y, bj.width, bj.height, d, okPusher, row);
        if (strength < resist) continue;
        // What goes with the load: the load and everything standing on it.
        const carried = (q: number): boolean => {
          if (q < n && this.inside[q]) return false;
          for (const k of load) if (q === k || this.ridesOn(q, k)) return true;
          return false;
        };
        const a = Math.min(PROPS.pushSpeed * COOP_DT, this.ropeRoomFor(carried, d, 0, ROPE_MAX_LENGTH));
        if (a <= 1e-9 || this.overlapsAhead(carried, d)) continue;
        for (let q = 0; q < n; q++) this.shoveFrom[q] = this.bodies[q]!.x;
        for (let q = load.length - 1; q >= 0; q--) {
          // Front first. A body already overlapping the one ahead of it in the load never goes
          // further than that one went (moveX would let it through).
          const k = load[q]!;
          const bk = this.bodies[k]!;
          let want = a;
          for (let r = q + 1; r < load.length; r++) {
            const m = load[r]!;
            const o = this.bodies[m]!;
            const from = this.shoveFrom[m]!;
            if (!spansOverlap(this.shoveFrom[k]!, bk.width, from, o.width) || !spansOverlap(bk.y, bk.height, o.y, o.height)) continue;
            want = Math.min(want, Math.abs(o.x - from));
          }
          if (want > 0) this.moveStack(k, d * want, 0);
        }
        // Stopped dead (a wall, a crate, a gate, a body in the air): nothing happened.
        if (!load.some((k) => this.bodies[k]!.x !== this.shoveFrom[k])) continue;
        for (const k of load) moved[k] = true;
        for (const p of row) moved[p] = true;
        // The shover: the heaviest of the row (the strength that did it), the front one on a tie.
        let by = i;
        for (const p of row) if (this.bodies[p]!.mass > this.bodies[by]!.mass) by = p;
        for (let q = 0; q < n; q++) {
          if (this.bodies[q]!.x !== this.shoveFrom[q] && this.inputDir(q) !== d && carried(q)) this.shovedBy[q] = { by, tick: this.tick, dir: d };
        }
        if (b.leanSteps === SHOVE_LEAN_STEPS) {
          b.leanSteps = SHOVE_LEAN_STEPS + 1;
          this.events.push({ kind: "shove", body: j, by });
        }
      }
    }
    for (let i = 0; i < n; i++) this.shoved[i] = this.bodies[i]!.x !== this.shoveX[i];
  }

  /**
   * Whether a body or crate the shove would carry already overlaps something solid outside the
   * carried set that lies ahead of it (its centre further towards d): moving it on would take it
   * further in, since moveX lets an overlap separate instead of stopping on it.
   */
  private overlapsAhead(carried: (node: number) => boolean, d: number): boolean {
    const n = this.bodies.length;
    for (let q = 0; q < this.nodeCount; q++) {
      if (!carried(q)) continue;
      const own = q < n ? this.colliders[q]! : this.props.crates[q - n]!.collider;
      const cx = own.x + own.w / 2;
      for (const c of this.colliders) {
        if (c === own || c.off || c.mode !== "solid") continue;
        if (c.node >= 0 && carried(c.node)) continue;
        if (!boxesOverlap(own.x, own.y, own.w, own.h, c)) continue;
        if ((c.x + c.w / 2 - cx) * d > 0) return true;
      }
    }
    return false;
  }

  /**
   * Body i can shove or be shoved: out of the door, grounded, not carried up by a freight lift this
   * step, and not standing on something that moved this step (a platform, a seesaw pad, a pan).
   */
  private shovable(i: number): boolean {
    const b = this.bodies[i]!;
    if (this.inside[i] || !b.grounded || this.preCarried[i] === true) return false;
    const s = b.support;
    if (s && s.kind === "collider") {
      const c = this.colliderById(s.id);
      if (c && (c.dx !== 0 || c.dy !== 0)) return false;
    }
    return true;
  }

  /**
   * The grounded body (out of the door) that body i touches towards d, standing level with it
   * (feet at most SHOVE_LEVEL apart; the crate's contact: gap -0.2 to PROPS.pushTouch), or -1. The
   * smallest gap wins, then the lower index.
   */
  private frontOf(i: number, d: number): number {
    const b = this.bodies[i]!;
    let best = -1;
    let bestGap = Number.POSITIVE_INFINITY;
    for (let k = 0; k < this.bodies.length; k++) {
      if (k === i || this.inside[k]) continue;
      const o = this.bodies[k]!;
      if (!o.grounded || Math.abs(o.y + o.height - (b.y + b.height)) > SHOVE_LEVEL) continue;
      const gap = d > 0 ? o.x - (b.x + b.width) : b.x - (o.x + o.width);
      if (gap < -0.2 || gap > PROPS.pushTouch || gap >= bestGap) continue;
      bestGap = gap;
      best = k;
    }
    return best;
  }

  /** Body i stands on the collider with this id, directly or on bodies standing on it. */
  private bodyChainOn(i: number, id: number): boolean {
    let cur = i;
    for (let guard = 0; guard <= this.bodies.length; guard++) {
      const s = this.supportOf(cur);
      if (!s || s.kind !== "collider") return false;
      if (s.id === id) return true;
      const owner = this.colliderById(s.id)?.node ?? -1;
      if (owner < 0 || owner >= this.bodies.length) return false;
      cur = owner;
    }
    return false;
  }

  onPull(i: number, by: number, dx: number, dy: number): void {
    // Holding a friend up is not pulling them into danger: only sideways or downward pulls count.
    const d = Math.sqrt(dx * dx + dy * dy);
    if (dy < 0.3 * d && Math.abs(dx) < 0.7 * d) return;
    const p = this.ropePull[i];
    if (p && p.by === by && this.tick - p.tick <= ROPE_BLAME_S / COOP_DT) {
      p.total += d;
      p.tick = this.tick;
    } else this.ropePull[i] = { by, tick: this.tick, total: d };
  }

  // --- PropsHost -----------------------------------------------------------------------------

  isInside(i: number): boolean {
    return this.inside[i] === true;
  }

  loadOn(id: number): number {
    return this.loads[this.colliderIndex(id)] ?? 0;
  }

  standingLoadOn(id: number): number {
    return this.standingLoads[this.colliderIndex(id)] ?? 0;
  }

  downPressed(i: number): boolean {
    return this.inputs[i]?.downPressed === true;
  }

  isGrounded(i: number): boolean {
    return this.bodies[i]!.grounded;
  }

  standersOn(id: number): number[] {
    return this.standers[this.colliderIndex(id)] ?? [];
  }

  launchNode(node: number, height: number, by: number): void {
    const n = this.bodies.length;
    if (node < n) {
      const b = this.bodies[node]!;
      b.launch(height, false);
      b.support = null;
      b.grounded = false;
      if (by >= 0 && by < n && by !== node) this.launchedBy[node] = { by, tick: this.tick };
    } else {
      const c = this.props.crates[node - n]!;
      c.vy = -crateLaunchSpeed(height);
      c.support = null;
    }
  }

  weightOf(node: number): number {
    return this.weights[node] ?? 0;
  }

  emit(e: PropEvent): void {
    this.events.push(e);
  }

  // --- Lifecycle -----------------------------------------------------------------------------

  /** Everyone back on the spawn cells, standing still; every prop as at the start. */
  spawnAll(): void {
    this.levelTick = 0;
    this.won = false;
    this.restartHeld = 0;
    this.props.reset();
    // Past a checkpoint flag (« Les Défis »): every thing as it was then, and everyone at the flag.
    this.props.restoreCheckpoint();
    this.bodies.forEach((b, i) => {
      this.inside[i] = false;
      this.colliders[i]!.off = false;
      const s = this.props.spawnOf(i);
      b.placeInCell(s.x, s.y);
      this.syncCollider(i);
      const c = this.colliders[i]!;
      c.dx = 0;
      c.dy = 0;
      this.squashing[i] = false;
      this.groundLost[i] = null;
      this.ropePull[i] = null;
      this.launchedBy[i] = null;
      this.shovedBy[i] = null;
      this.prevSupport[i] = null;
      this.hangSince[i] = -1;
      this.holder[i] = -1;
      this.lastHolder[i] = -1;
    });
    this.stats.opener = -1;
    this.stats.firstIn = -1;
    this.stats.lastIn = -1;
    this.stats.lastInMargin = 0;
    for (const w of this.ropeWraps) w.length = 0;
    measureRope(this.bodies, this.chain, this.ropeWraps, this.rope);
    this.order = this.bottomUp();
    for (const b of this.bodies) b.refreshContacts();
    for (const c of this.props.crates) c.support = this.props.crateSupport(this.level.crateGrid, this.colliders, c);
    this.computeLoads();
  }

  /** Put body i standing still with its top-left at (x, y) (tests, dev tools). */
  placeBody(i: number, x: number, y: number): void {
    const b = this.bodies[i]!;
    b.x = x;
    b.y = y;
    b.vx = 0;
    b.vy = 0;
    this.syncCollider(i);
    for (const o of this.bodies) o.refreshContacts();
    this.placeLinksOf(i);
    this.order = this.bottomUp();
    this.computeLoads();
  }

  /** Body i was put somewhere out of the blue: its links wrap the terrain as a rope put there would (no history). */
  private placeLinksOf(i: number): void {
    const k = this.chain.indexOf(i);
    for (const link of [k - 1, k]) {
      if (link < 0 || link + 1 >= this.chain.length) continue;
      const a = this.bodies[this.chain[link]!]!;
      const b = this.bodies[this.chain[link + 1]!]!;
      placeWraps(this, a.cx, a.cy, b.cx, b.cy, this.ropeWraps[link]!);
    }
    measureRope(this.bodies, this.chain, this.ropeWraps, this.rope);
  }

  /** Remember the body centres the rope's wraps will sweep from. */
  private markRope(): void {
    this.bodies.forEach((b, i) => {
      this.ropeX[i] = b.cx;
      this.ropeY[i] = b.cy;
    });
  }

  /** The level restarts for everyone (after a death: by -1; or R held by the team: the first holder). */
  restart(by = -1): void {
    this.attempt++;
    this.dying = 0;
    this.victim = -1;
    this.spawnAll();
    this.events.push({ kind: "restart", attempt: this.attempt, by });
  }

  /** The next step restarts the level instead of moving anyone (dev tools). */
  requestRestart(): void {
    this.pendingRestart = true;
  }

  /** Advance one step. `inputs[i]` is body i's input bits (inputBits.ts); missing means no input. */
  step(inputs: readonly number[]): void {
    this.events = [];
    this.tick++;
    if (this.won) return;
    const n = this.bodies.length;
    this.inputs = this.bodies.map((_, i) => decodeInput(inputs[i] ?? NO_INPUT_BITS));
    if (this.pendingRestart) {
      this.pendingRestart = false;
      this.restart();
      return;
    }
    if (this.dying > 0) {
      this.dying--;
      if (this.dying === 0) this.restart();
      return;
    }
    // R held long enough by one player (from 3 players: half the team) restarts the level.
    let holders = 0;
    let firstHolder = -1;
    this.inputs.forEach((inp, i) => {
      if (!inp.restart) return;
      holders++;
      if (firstHolder < 0) firstHolder = i;
    });
    this.restartHeld = holders >= (n >= 3 ? Math.ceil(n / 2) : 1) ? this.restartHeld + 1 : 0;
    if (this.restartHeld >= RESTART_HOLD_STEPS) {
      this.restart(firstHolder);
      return;
    }
    this.levelTick++;

    // ↓ inside the door: come back out.
    for (let i = 0; i < n; i++) {
      if (this.inside[i] && this.inputs[i]!.downPressed) {
        this.inside[i] = false;
        this.colliders[i]!.off = false;
        this.bodies[i]!.refreshContacts();
        this.events.push({ kind: "exit", body: i });
        // The press is used up: it must not send the body straight back in.
        this.inputs[i]!.downPressed = false;
      }
    }

    // Riders and the bottom-up order come from where everyone stood after the last step.
    for (const b of this.bodies) b.hasRider = false;
    for (let node = 0; node < this.nodeCount; node++) {
      const s = this.supportOf(node);
      if (!s || s.kind !== "collider") continue;
      const owner = this.colliderById(s.id)?.node ?? -1;
      if (owner >= 0 && owner < n) this.bodies[owner]!.hasRider = true;
    }
    this.order = this.bottomUp();
    for (const c of this.colliders) {
      c.dx = 0;
      c.dy = 0;
    }
    const wasGrounded = this.bodies.map((b) => b.grounded);
    for (let i = 0; i < n; i++) this.prevSupport[i] = this.bodies[i]!.support;
    this.markRope();

    this.props.moveKinematic(this);
    this.preCarried.fill(false);
    this.carryRisingPiles();
    this.shoveBodies();

    const stepped = new Array<boolean>(this.nodeCount).fill(false);
    for (const node of this.order) {
      stepped[node] = true;
      if (node < n) {
        this.stepBody(node);
        this.carryLateRiders(node, stepped);
      } else {
        const crate = this.props.crates[node - n]!;
        const x0 = crate.x;
        const y0 = crate.y;
        const s = crate.support;
        const carrier = s && s.kind === "collider" ? this.colliderById(s.id) : null;
        this.props.stepCrate(this, crate, carrier);
        crate.collider.dx = crate.x - x0;
        crate.collider.dy = crate.y - y0;
      }
    }

    // The rope wraps what the bodies' own moves swept, is solved, then wraps what the rope's pulls,
    // the mantle and Ruben's slide swept.
    sweepRope(this, this.chain, this.ropeWraps, this.ropeX, this.ropeY);
    this.markRope();
    solveRope(this, this.chain, this.ropeWraps, COOP_DT, this.rope);
    this.mantleHauled();
    for (let i = 0; i < n; i++) if (!this.inside[i]) this.bodies[i]!.refreshContacts();

    this.slideRubenOffFriends();
    sweepRope(this, this.chain, this.ropeWraps, this.ropeX, this.ropeY);
    measureRope(this.bodies, this.chain, this.ropeWraps, this.rope);
    this.updateRooted();
    this.computeLoads();

    // A hard landing on a seesaw's raised side fires it.
    const landings: Array<{ node: number; vy: number; support: number }> = [];
    for (let i = 0; i < n; i++) {
      const b = this.bodies[i]!;
      const s = b.support;
      if (!wasGrounded[i] && b.grounded && s && s.kind === "collider") landings.push({ node: i, vy: b.impactVy, support: s.id });
    }
    for (const c of this.props.crates) {
      const s = c.support;
      if (c.landed && s && s.kind === "collider") landings.push({ node: c.node, vy: c.impactVy, support: s.id });
    }
    if (landings.length > 0) this.props.catapults(this, landings);

    const before = this.events.length;
    this.props.interact(this);
    for (const e of this.events.slice(before)) {
      if (e.kind === "enter") this.enterDoor(e.body);
      else if (e.kind === "doorOpen") this.stats.opener = e.body;
      else if (e.kind === "switch") this.lastSwitchBy = e.body;
      else if (e.kind === "crack") this.lastCrackBy = this.heaviestOn(e.thing);
    }

    this.referee();
    this.checkDeaths();
    if (this.dying === 0 && this.props.flags.length > 0) this.props.checkFlags(this);
    if (this.dying === 0 && this.inside.every((x) => x)) {
      this.won = true;
      this.events.push({ kind: "win" });
    }
    // Door entries and catapult launches above changed who stands on whom: weigh again, so that
    // what the next step reads (the shoves) is what load() rebuilds from a snapshot of this one.
    this.computeLoads();
  }

  // --- Internals -----------------------------------------------------------------------------

  private stepBody(i: number): void {
    const b = this.bodies[i]!;
    const c = this.colliders[i]!;
    const pre = this.preCarried[i] === true;
    this.startY[i] = b.y;
    this.startX[i] = b.x;
    // A shove before the step counts like a carry (the rope's give-back and glide start from before it).
    this.beginX[i] = pre ? this.preX[i]! : this.shoved[i] ? this.shoveX[i]! : b.x;
    b.headCollider = pre ? this.preHead[i]! : -1;
    if (this.inside[i]) {
      c.dx = 0;
      c.dy = 0;
      return;
    }
    const x0 = pre ? this.preX[i]! : b.x;
    const y0 = pre ? this.preY[i]! : b.y;
    const s = b.support;
    let carrier: BoxCollider | null = null;
    if (s && s.kind === "collider") {
      carrier = this.colliderById(s.id);
      if (carrier) {
        // Carried up with a freight lift's pile already: only what its support did on top of that.
        const [cdx, cdy] = pre ? this.ownMove(carrier) : [carrier.dx, carrier.dy];
        if (cdx !== 0 || cdy !== 0) b.moveBy(cdx, cdy);
      }
    }
    // Carried head first into a solid thing (a lift under a switch block): that counts as a hit too.
    const carriedHead = b.headCollider;
    this.startY[i] = b.y;
    this.startX[i] = b.x;
    b.step(COOP_DT, this.inputs[i]!);
    if (b.headCollider < 0) b.headCollider = carriedHead;
    // Leaving a moving support keeps its horizontal speed (not its vertical one).
    if (carrier && carrier.dx !== 0) {
      const still = b.support && b.support.kind === "collider" && b.support.id === carrier.id;
      if (!still && !b.grounded) {
        const max = COOP.inheritMaxSpeed;
        b.vx = Math.max(-max, Math.min(max, b.vx + carrier.dx / COOP_DT));
      }
    }
    this.syncCollider(i);
    c.dx = b.x - x0;
    c.dy = b.y - y0;
  }

  /**
   * Nodes that landed on body i earlier in this step (they stepped before it) were not carried by
   * its own move: carry them now, so they stay on top instead of sinking into it.
   */
  private carryLateRiders(i: number, stepped: readonly boolean[]): void {
    const c = this.colliders[i]!;
    // Carried up with a freight lift's pile, it landed on body i where the lift had put it.
    const [dx, dy] = this.preCarried[i] === true ? this.ownMove(c) : [c.dx, c.dy];
    if (dx === 0 && dy === 0) return;
    const n = this.bodies.length;
    for (let j = 0; j < this.nodeCount; j++) {
      if (j === i || !stepped[j]) continue;
      const s = this.supportOf(j);
      if (!s || s.kind !== "collider" || s.id !== i) continue;
      if (j < n) {
        this.bodies[j]!.moveBy(dx, dy);
        this.syncCollider(j);
      } else this.props.moveCrate(this, this.props.crates[j - n]!, dx, dy);
    }
  }

  /**
   * What a support did this step on top of carrying its pile up with a freight lift
   * (carryRisingPiles): nothing for the lift itself, a pre-carried body's own move.
   */
  private ownMove(carrier: BoxCollider): [number, number] {
    const k = carrier.node;
    if (k >= 0 && k < this.bodies.length && this.preCarried[k] === true) return [carrier.dx - this.preDx[k]!, carrier.dy - this.preDy[k]!];
    for (const m of this.props.movers) if (m.collider === carrier) return [0, 0];
    if (this.preLifts.includes(carrier)) return [0, 0];
    return [carrier.dx, carrier.dy];
  }

  private enterDoor(i: number): void {
    const door = this.level.door;
    if (!door || this.inside[i]) return;
    const b = this.bodies[i]!;
    const dl = this.level.deadline;
    if (dl) {
      // How long the wall would still have taken to reach his back (the referee's « Le Redoublant »).
      const front = this.props.deadlineX(this.levelTick) ?? dl.x0;
      this.stats.lastIn = i;
      const gap = this.props.wallDir > 0 ? b.x - front : front - (b.x + b.width);
      this.stats.lastInMargin = gap / dl.speed + Math.max(0, dl.delay - (this.levelTick - this.props.wallTick) * COOP_DT);
    }
    this.inside[i] = true;
    b.x = door.x + door.w / 2 - b.width / 2;
    b.y = door.y + door.h - b.height;
    b.vx = 0;
    b.vy = 0;
    b.support = null;
    b.hanging = false;
    b.headCollider = -1;
    this.syncCollider(i);
    this.colliders[i]!.off = true;
    // Teleported into the door: its links lie as a rope put there would.
    this.placeLinksOf(i);
    if (this.stats.firstIn < 0) this.stats.firstIn = i;
  }

  supportOf(node: number): Support | null {
    const n = this.bodies.length;
    if (node < n) return this.inside[node] ? null : this.bodies[node]!.support;
    return this.props.crates[node - n]?.support ?? null;
  }

  colliderIndex(id: number): number {
    return id < OBJECT_COLLIDER_BASE ? id : this.bodies.length + id - OBJECT_COLLIDER_BASE;
  }

  colliderById(id: number): BoxCollider | null {
    return this.colliders[this.colliderIndex(id)] ?? null;
  }

  private syncCollider(i: number): void {
    const b = this.bodies[i]!;
    const c = this.colliders[i]!;
    c.x = b.x;
    c.y = b.y;
  }

  /** Node indices sorted so that every node comes after the one it stands on (crates first at a level). */
  private bottomUp(): number[] {
    const count = this.nodeCount;
    const n = this.bodies.length;
    const depth = new Array<number>(count);
    for (let node = 0; node < count; node++) {
      let d = 0;
      let cur = node;
      for (let guard = 0; guard < count; guard++) {
        const s = this.supportOf(cur);
        if (!s || s.kind !== "collider") break;
        const owner = this.colliderById(s.id)?.node ?? -1;
        if (owner < 0) break;
        d++;
        cur = owner;
      }
      depth[node] = d;
    }
    const nodes = Array.from({ length: count }, (_, k) => k);
    return nodes.sort((a, b) => depth[a]! - depth[b]! || (a < n ? 1 : 0) - (b < n ? 1 : 0) || a - b);
  }

  /**
   * Weights: each node weighs itself (a friend 1, Ruben 2, a crate its weight) plus whatever stands
   * on it, plus the friends hanging from it on the rope. Then the load on each collider.
   */
  private computeLoads(): void {
    const n = this.bodies.length;
    const count = this.nodeCount;
    const riders: number[][] = Array.from({ length: count }, () => []);
    const hangers: number[][] = Array.from({ length: n }, () => []);
    this.standers = this.colliders.map(() => []);
    for (let node = 0; node < count; node++) {
      const s = this.supportOf(node);
      if (!s || s.kind !== "collider") continue;
      const idx = this.colliderIndex(s.id);
      this.standers[idx]?.push(node);
      const owner = this.colliders[idx]?.node ?? -1;
      if (owner >= 0) riders[owner]!.push(node);
    }
    // Hanging: from the highest taut neighbour that is at least hangHeight higher.
    for (let i = 0; i < n; i++) {
      this.holder[i] = -1;
      const b = this.bodies[i]!;
      if (b.grounded || this.inside[i]) continue;
      let best = -1;
      for (const l of this.rope) {
        if (!l.taut || (l.a !== i && l.b !== i)) continue;
        const j = l.a === i ? l.b : l.a;
        const a = this.bodies[j]!;
        if (a.cy > b.cy - COOP.hangHeight) continue;
        if (best < 0 || a.cy < this.bodies[best]!.cy) best = j;
      }
      if (best >= 0) {
        this.holder[i] = best;
        if (!this.inside[best]) hangers[best]!.push(i);
      }
    }
    const memo = new Array<number>(count).fill(-1);
    const visiting = new Array<boolean>(count).fill(false);
    const weigh = (node: number): number => {
      if (memo[node]! >= 0) return memo[node]!;
      if (visiting[node]) return 0;
      visiting[node] = true;
      let w = node < n ? (this.inside[node] ? 0 : this.bodies[node]!.mass) : this.props.crates[node - n]!.weight;
      for (const r of riders[node]!) w += weigh(r);
      if (node < n) for (const h of hangers[node]!) w += weigh(h);
      visiting[node] = false;
      memo[node] = w;
      return w;
    };
    this.weights = memo.map((_, k) => weigh(k));
    this.loads = this.colliders.map(() => 0);
    this.standers.forEach((list, idx) => {
      for (const node of list) this.loads[idx]! += this.weights[node]!;
    });
    if (!this.props.plates.some((p) => p.standing)) return;
    // The same without the friends hanging on the rope (plates with `standing`).
    const memoS = new Array<number>(count).fill(-1);
    const weighS = (node: number): number => {
      if (memoS[node]! >= 0) return memoS[node]!;
      if (visiting[node]) return 0;
      visiting[node] = true;
      let w = node < n ? (this.inside[node] ? 0 : this.bodies[node]!.mass) : this.props.crates[node - n]!.weight;
      for (const r of riders[node]!) w += weighS(r);
      visiting[node] = false;
      memoS[node] = w;
      return w;
    };
    this.standingLoads = this.colliders.map(() => 0);
    this.standers.forEach((list, idx) => {
      for (const node of list) this.standingLoads[idx]! += weighS(node);
    });
  }

  /** Index of the body that weighs most on a thing's collider (for the blame of a broken floor). */
  private heaviestOn(thing: number): number {
    const f = this.props.fragiles.find((x) => x.thing.index === thing);
    if (!f) return -1;
    let best = -1;
    let bestW = 0;
    for (const node of this.standersOn(f.collider.id)) {
      const w = this.weights[node]!;
      if (node < this.bodies.length && w > bestW) {
        bestW = w;
        best = node;
      }
    }
    return best;
  }

  /**
   * A pile is rooted when it rests on something solid. Standing on a body that is in the air
   * (it walked off a ledge) roots nothing: no jump from there, not even in coyote time.
   */
  private updateRooted(): void {
    const n = this.bodies.length;
    for (const node of this.bottomUp()) {
      if (node >= n) continue;
      const b = this.bodies[node]!;
      if (!b.grounded) continue; // keeps the last value: a coyote jump after leaving solid ground
      const s = b.support;
      if (!s || s.kind === "terrain") {
        b.rooted = true;
        continue;
      }
      const owner = this.colliderById(s.id)?.node ?? -1;
      if (owner < 0) b.rooted = true;
      else if (owner < n) {
        const base = this.bodies[owner]!;
        b.rooted = base.grounded && base.rooted;
      } else b.rooted = this.props.crates[owner - n]!.support !== null;
    }
  }

  /** The point of link k's path next to body i (its wrap point there, or the other end's centre). */
  private pivotOf(k: number, i: number): { x: number; y: number } {
    const l = this.rope[k]!;
    const p = l.points;
    if (p.length === 0) {
      const o = this.bodies[l.a === i ? l.b : l.a]!;
      return { x: o.cx, y: o.cy };
    }
    return l.a === i ? { x: p[0]!, y: p[1]! } : { x: p[p.length - 2]!, y: p[p.length - 1]! };
  }

  /**
   * A body the rope pulls sideways against a wall, towards its pivot (the corner it hangs over, or
   * the hauler) level with it, higher, or lower but far to the side, climbs over the lip
   * (CoopController.mantle) at the haul speed.
   */
  private mantleHauled(): void {
    this.rope.forEach((l, k) => {
      if (!l.taut) return;
      for (const [i, j] of [
        [l.a, l.b],
        [l.b, l.a],
      ] as const) {
        const b = this.bodies[i]!;
        const pivot = this.pivotOf(k, i);
        if (b.grounded || this.inside[i]) continue;
        const drop = pivot.y - b.cy;
        if (drop > COOP.hangHeight && drop > MANTLE_MAX_DROP * Math.abs(pivot.x - b.cx)) continue;
        // Only a hauled body climbs: someone up the rope walks away. One merely hanging near the lip does not.
        if (!this.haulsAway(j, k, 0)) continue;
        // Over a lip (the link wraps a corner), towards the corner; else towards an anchor well to the side.
        const wrapped = l.points.length > 0;
        const dx = pivot.x - b.cx;
        if (!wrapped && Math.abs(dx) < 0.3 * l.length) continue;
        const cap = b.isRuben ? COOP.riseCap.ruben : COOP.riseCap.friend;
        const rose = this.stepStartY(i) - b.y;
        const rise = b.mantleRise(dx > 0 ? 1 : -1, cap * COOP_DT - Math.max(0, rose), wrapped ? MANTLE_WRAP_REACH : MANTLE_REACH);
        if (rise > 0) {
          const got = this.moveStack(i, 0, -rise);
          if (got.dy < 0 && b.vy > 0) b.vy = 0;
        }
      }
    });
  }

  /**
   * Whether body j pulls link k away from its other end: it walks away from its pivot on that link
   * (or braces), or the friend it stands on does, or it is held by a taut link to a friend further
   * the same way who does (a pull through a friend standing still in the middle of the chain).
   */
  private haulsAway(j: number, k: number, depth: number): boolean {
    if (this.inside[j] || depth >= this.bodies.length) return false;
    const away = Math.sign(this.bodies[j]!.cx - this.pivotOf(k, j).x);
    if (away === 0) return false;
    if (this.inputDir(j) === away || this.inputDir(this.pileBase(j)) === away) return true;
    for (let k2 = 0; k2 < this.rope.length; k2++) {
      const l = this.rope[k2]!;
      if (k2 === k || !l.taut || (l.a !== j && l.b !== j)) continue;
      if (Math.sign(this.pivotOf(k2, j).x - this.bodies[j]!.cx) !== away) continue;
      if (this.haulsAway(l.a === j ? l.b : l.a, k2, depth + 1)) return true;
    }
    return false;
  }

  /**
   * Nobody can carry Ruben: if he lands on (or ends up inside) friends, they are squashed and he
   * slides off, all of them at once, towards the side that clears them soonest. Against a wall,
   * the friends get out of the way instead.
   */
  private slideRubenOffFriends(): void {
    this.bodies.forEach((r, ri) => {
      if (!r.isRuben || this.inside[ri]) return;
      const over: number[] = [];
      this.bodies.forEach((f, fi) => {
        if (fi === ri || this.inside[fi]) return;
        if (!boxesOverlap(r.x, r.y, r.width, r.height, this.colliders[fi]!)) {
          this.squashing[fi] = false;
          return;
        }
        over.push(fi);
        if (!this.squashing[fi]) {
          this.squashing[fi] = true;
          f.squashTimer = COOP.squashTime;
          this.events.push({ kind: "squash", body: fi, by: ri });
        }
      });
      if (over.length === 0) return;
      let clearRight = 0;
      let clearLeft = 0;
      for (const fi of over) {
        const f = this.bodies[fi]!;
        clearRight = Math.max(clearRight, f.x + f.width - r.x);
        clearLeft = Math.max(clearLeft, r.x + r.width - f.x);
      }
      const dir = clearRight < clearLeft ? 1 : clearLeft < clearRight ? -1 : r.facing;
      const clear = dir > 0 ? clearRight : clearLeft;
      const want = Math.min(clear + EPS, COOP.rubenSlideSpeed * COOP_DT);
      const got = r.moveBy(dir * want, 0);
      this.syncCollider(ri);
      const rest = want - Math.abs(got.dx);
      if (rest > EPS) {
        for (const fi of over) {
          this.bodies[fi]!.moveBy(-dir * rest, 0);
          this.syncCollider(fi);
        }
      }
    });
  }

  /** The referee's bookkeeping: floors taken away, catches, time carrying, hanging, on plates. */
  private referee(): void {
    const n = this.bodies.length;
    const plateIds = new Set(this.props.plates.map((p) => p.collider.id));
    for (let i = 0; i < n; i++) {
      if (this.inside[i]) continue;
      const b = this.bodies[i]!;
      // The floor went away from under a body that did not jump.
      const prev = this.prevSupport[i];
      const sh = this.shovedBy[i];
      const leftFloor = prev !== null && !b.grounded && b.vy >= 0;
      // Walking off the floor the way it was shoved is one's own doing: the shove is forgotten.
      if (leftFloor && sh && this.inputDir(i) === sh.dir) this.shovedBy[i] = null;
      if (leftFloor && sh && sh.by !== i && this.inputDir(i) !== sh.dir && this.tick - sh.tick <= SHOVE_BLAME_STEPS) {
        // Shoved off its floor (a ledge, a friend's head): the shover's doing.
        this.groundLost[i] = { by: sh.by, why: "shove", tick: this.tick };
      } else if (prev && prev.kind === "collider" && !b.grounded && b.vy >= 0) {
        const c = this.colliderById(prev.id);
        // A friend who moved away from under this body (walking off a friend's head is one's own doing).
        if (c && c.node >= 0 && c.node < n && c.node !== i) {
          if (Math.abs(c.dx) > 1e-4 || c.dy > 1e-4) this.groundLost[i] = { by: c.node, why: "ground", tick: this.tick };
        } else if (c && c.off) {
          // A shelf swapped away (the switch), a gate opened (a plate let go, or one pressed for a
          // trapdoor that opens with its link), a floor broke.
          const shelf = this.props.shelves.some((x) => x.collider === c);
          const gate = this.props.gates.find((g) => g.collider === c);
          const switchedBy = gate ? (gate.inverted ? this.props.releasedBy : this.props.pressedBy).get(gate.link) : undefined;
          const by = shelf ? this.lastSwitchBy : gate ? (switchedBy ?? -1) : this.lastCrackBy;
          const why: BlameWhy = shelf ? "switch" : gate ? "plate" : "ground";
          if (by >= 0 && by !== i) this.groundLost[i] = { by, why, tick: this.tick };
        }
      }
      // Time counters.
      if (b.hanging) this.stats.hung[i]! += COOP_DT;
      const s = b.support;
      if (s && s.kind === "collider" && plateIds.has(s.id)) this.stats.plates[i]! += COOP_DT;
      // Catches: a friend hung from this body long enough, then stood again.
      if (this.holder[i]! >= 0 && b.hanging) {
        if (this.hangSince[i]! < 0) this.hangSince[i] = this.tick;
      } else if (b.grounded && this.hangSince[i]! >= 0) {
        const held = this.holderAtEnd(i);
        if ((this.tick - this.hangSince[i]!) * COOP_DT >= CATCH_MIN_S && held >= 0) this.stats.catches[held]! += 1;
        this.hangSince[i] = -1;
      } else if (b.grounded) this.hangSince[i] = -1;
    }
    for (let node = 0; node < n; node++) {
      const s = this.supportOf(node);
      if (!s || s.kind !== "collider") continue;
      const owner = this.colliderById(s.id)?.node ?? -1;
      if (owner >= 0 && owner < n) this.stats.carried[owner]! += COOP_DT;
    }
  }

  private holderAtEnd(i: number): number {
    if (this.holder[i]! >= 0) this.lastHolder[i] = this.holder[i]!;
    return this.lastHolder[i] ?? -1;
  }

  private checkDeaths(): void {
    const t = this.levelTick * COOP_DT;
    const n = this.bodies.length;
    for (const [i, b] of this.bodies.entries()) {
      if (this.inside[i]) continue;
      if (this.holder[i]! >= 0) this.lastHolder[i] = this.holder[i]!;
      let cause: DeathCause | null = null;
      const box = {
        x: b.x + HAZARD_INSET,
        y: b.y + HAZARD_INSET,
        w: b.width - 2 * HAZARD_INSET,
        h: b.height - 2 * HAZARD_INSET,
      };
      if (b.y > this.level.killY) cause = "fall";
      else {
        for (const obj of this.level.objects) {
          if (raceObjectHazards(obj, t).some((hz) => boxHitsHazard(box, hz, b.vy))) {
            cause = "hazard";
            break;
          }
        }
        cause ??= this.props.killsBox(box.x, box.y, box.w, box.h, this.levelTick);
      }
      if (!cause) continue;
      const { blame, why } = this.blameFor(i);
      const withKey = this.props.keyCarrier === i;
      this.dying = DEATH_FREEZE_STEPS;
      this.victim = i;
      // A catch by the deadline counts only as such (« Le Redoublant »), not as a death of one's
      // own or caused by someone (« Le Boulet », « Le Traître »): one death, one title.
      if (cause === "deadline") this.stats.deadline[i]! += 1;
      else if (blame !== i && blame >= 0 && blame < n) this.stats.caused[blame]! += 1;
      else this.stats.own[i]! += 1;
      if (withKey) this.stats.kamikaze[i]! += 1;
      this.events.push({ kind: "death", victim: i, cause, x: b.cx, y: b.cy, blame, why, withKey });
      return;
    }
  }

  /** Who a death is on: who shoved the victim, took the floor away, fired the seesaw, pulled the rope; else the victim. */
  private blameFor(v: number): { blame: number; why: BlameWhy } {
    const now = this.tick;
    // Shoved into a hazard (or the deadline) right now, not walking into it that way itself.
    const sh = this.shovedBy[v];
    if (sh && sh.by !== v && this.inputDir(v) !== sh.dir && now - sh.tick <= SHOVE_BLAME_STEPS) return { blame: sh.by, why: "shove" };
    const g = this.groundLost[v];
    if (g && (now - g.tick) * COOP_DT <= GROUND_BLAME_S) return { blame: g.by, why: g.why };
    const l = this.launchedBy[v];
    if (l && l.by >= 0 && (now - l.tick) * COOP_DT <= GROUND_BLAME_S) return { blame: l.by, why: "catapult" };
    const r = this.ropePull[v];
    if (r && (now - r.tick) * COOP_DT <= ROPE_BLAME_S && r.total >= ROPE_BLAME_CELLS) return { blame: r.by, why: "rope" };
    return { blame: v, why: "self" };
  }

  // --- Snapshots -----------------------------------------------------------------------------

  save(): CoopWorldState {
    return {
      tick: this.tick,
      levelTick: this.levelTick,
      attempt: this.attempt,
      dying: this.dying,
      victim: this.victim,
      won: this.won,
      bodies: this.bodies.map((b) => b.save()),
      squashing: this.squashing.slice(),
      inside: this.inside.slice(),
      props: this.props.save(),
      restartHeld: this.restartHeld,
      ropeWraps: this.ropeWraps.map((w) => w.slice()),
    };
  }

  load(s: CoopWorldState): void {
    this.tick = s.tick;
    this.levelTick = s.levelTick;
    this.attempt = s.attempt;
    this.dying = s.dying;
    this.victim = s.victim;
    this.won = s.won;
    this.restartHeld = s.restartHeld;
    s.bodies.forEach((bs, i) => {
      this.bodies[i]!.load(bs);
      this.syncCollider(i);
    });
    this.squashing = s.squashing.slice();
    this.inside = s.inside.slice();
    this.inside.forEach((x, i) => {
      this.colliders[i]!.off = x;
    });
    this.props.load(s.props, this.levelTick);
    this.ropeWraps.forEach((w, k) => {
      w.length = 0;
      const saved = s.ropeWraps?.[k];
      if (saved) w.push(...saved);
    });
    measureRope(this.bodies, this.chain, this.ropeWraps, this.rope);
    this.order = this.bottomUp();
    this.computeLoads();
  }

  /** A hash of the whole state, to compare worlds bit for bit. */
  hash(): number {
    const f = new Fnv32();
    const s = this.save();
    f.num(s.tick);
    f.num(s.levelTick);
    f.num(s.attempt);
    f.num(s.dying);
    f.num(s.victim);
    f.bool(s.won);
    f.num(s.restartHeld);
    for (const b of s.bodies) {
      for (const v of Object.values(b)) f.num(typeof v === "boolean" ? (v ? 1 : 0) : v);
    }
    for (const q of s.squashing) f.bool(q);
    for (const q of s.inside) f.bool(q);
    for (const v of s.props) f.num(v);
    for (const w of s.ropeWraps) {
      f.num(w.length);
      for (const v of w) f.num(v);
    }
    return f.h;
  }
}

