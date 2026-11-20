// Gandiva (Arjuna's bow: arrows under gravity, hits swept per substep), the aim snap, and the reach of the two
// ultimates, the Brahmastra and the Chakra. Pure: no three.js, no DOM, no clock. Heights stand on `groundHeight`.
import { hullMid, sweptHit } from '../bowobharata-game/collide';
import type { ChariotState } from '../bowobharata-game/drive';
import { angleDiff, forward, yawOf, type XZ } from '../bowobharata-game/geom';
import { groundHeight } from '../bowobharata/stage-math';
import type { Grid } from './grid';
import { hitUnit, type Unit } from './units';
import { WAR } from './tuning';

/** The launch direction from the bow: world yaw (as `ChariotState.yaw`) and pitch (rad, + up). */
export interface Aim {
  yaw: number;
  pitch: number;
}

export interface Arrow {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** Seconds left in flight. */
  life: number;
}

export interface Boss {
  kind: 'bhishma' | 'jayadratha' | 'karna';
  x: number;
  z: number;
  yaw: number;
  /** m/s along `yaw`; 0 when still. */
  speed: number;
  /** The rider's centre above the ground: on a chariot deck, or on the elephant. */
  y: number;
  hp: number;
  max: number;
  r: number;
}

type P3 = { x: number; y: number; z: number };
export type ArrowEvent = { type: 'hit' | 'defeated'; unit: number } | { type: 'boss-hit'; dmg: number };

const EPS = 1e-9;
const DEG = Math.PI / 180;
/** A unit is hit within this of the arrow's path, while the arrow is 0..UNIT_TALL above the ground under the unit. */
const UNIT_R = 0.5;
const UNIT_TALL = 1.8;
/** Height above the ground of a unit's centre, the point the snap aims at. */
const UNIT_MID = 1.0;
/** A boss is hit while the arrow is within this of its rider's centre in height. */
const RIDER_HALF = 0.9;
/** Rounds of the snap's lead: each one re-times the flight to the last led point. */
const LEAD_ROUNDS = 4;

/** Where Gandiva launches: `WAR.gandiva.from` on the chariot, over the ground there. */
export function bowPoint(car: ChariotState): P3 {
  const f = forward(car.yaw);
  const x = car.x + f.x * WAR.gandiva.from.ahead;
  const z = car.z + f.z * WAR.gandiva.from.ahead;
  return { x, y: groundHeight(x, z) + WAR.gandiva.from.up, z };
}

/** The yaw from `from` to `to` and the low-arc pitch that lands a Gandiva arrow at `to`; 45° when it is out of reach. */
export function lob(from: P3, to: P3): Aim {
  const v = WAR.gandiva.speed;
  const g = WAR.gandiva.gravity;
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const d = Math.hypot(dx, dz);
  const h = to.y - from.y;
  const yaw = yawOf({ x: dx, z: dz });
  if (d < EPS) return { yaw, pitch: h >= 0 ? Math.PI / 2 : -Math.PI / 2 };
  const disc = v ** 4 - g * (g * d * d + 2 * h * v * v);
  if (!(disc >= 0)) return { yaw, pitch: Math.PI / 4 };
  return { yaw, pitch: Math.atan2(v * v - Math.sqrt(disc), g * d) };
}

/** Seconds a Gandiva arrow aimed by `aim` takes to fly `d` m across the ground. */
function flightTime(aim: Aim, d: number): number {
  return d / Math.max(WAR.gandiva.speed * Math.cos(aim.pitch), EPS);
}

/**
 * The nearest live target, unit or boss, within `coneDeg` of the aim's yaw and `range` m of `from` across the ground;
 * the lob that meets it where it will be when the arrow arrives, led by its velocity. The input aim when none is there.
 * A unit moves only while it advances in a wave (no anchor), at its kind's speed along its yaw; a boss at `boss.speed`.
 */
export function snapAim(
  from: P3, aim: Aim, units: readonly Unit[], boss: Boss | null, coneDeg: number = WAR.snap.coneDeg, range: number = WAR.snap.range,
): Aim {
  const cone = coneDeg * DEG;
  const reach = (p: XZ): number => {
    const d = Math.hypot(p.x - from.x, p.z - from.z);
    if (!(d <= range)) return Infinity;
    return Math.abs(angleDiff(yawOf({ x: p.x - from.x, z: p.z - from.z }), aim.yaw)) <= cone ? d : Infinity;
  };

  // The chosen target: where it stands, its centre's height above the ground, and its velocity across the ground.
  let best = Infinity;
  let t: { x: number; z: number; yaw: number; up: number; pace: number } | null = null;
  for (const u of units) {
    if (u.state === 'fallen') continue;
    const d = reach(u);
    if (d < best) {
      best = d;
      const pace = u.state === 'advance' && u.hold === null ? WAR.units[u.kind].speed : 0;
      t = { x: u.x, z: u.z, yaw: u.yaw, up: UNIT_MID, pace };
    }
  }
  if (boss && boss.hp > 0 && reach(boss) < best) t = { x: boss.x, z: boss.z, yaw: boss.yaw, up: boss.y, pace: boss.speed };
  if (!t) return aim;

  const { x, z, up, pace } = t;
  const f = forward(t.yaw);
  const at = (s: number): P3 => {
    const px = x + f.x * pace * s;
    const pz = z + f.z * pace * s;
    return { x: px, y: groundHeight(px, pz) + up, z: pz };
  };
  let p = at(0);
  let shot = lob(from, p);
  for (let k = 0; k < LEAD_ROUNDS && pace !== 0; k++) {
    p = at(flightTime(shot, Math.hypot(p.x - from.x, p.z - from.z)));
    shot = lob(from, p);
  }
  return shot;
}

/**
 * A Gandiva arrow leaving `bowPoint(car)` along `aim` at Gandiva speed; null for an aim with a non-finite yaw or pitch.
 * The engine replaces a null aim with the chariot's heading, so this guards only against a bad number.
 */
export function fireGandiva(car: ChariotState, aim: Aim): Arrow | null {
  if (!Number.isFinite(aim.yaw) || !Number.isFinite(aim.pitch)) return null;
  const b = bowPoint(car);
  const v = WAR.gandiva.speed;
  const f = forward(aim.yaw);
  const across = v * Math.cos(aim.pitch);
  return { x: b.x, y: b.y, z: b.z, vx: f.x * across, vy: v * Math.sin(aim.pitch), vz: f.z * across, life: WAR.gandiva.life };
}

/** Where along the segment a→b (0..1) the point c comes closest across the ground. */
export function closestT(a: XZ, b: XZ, c: XZ): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len2 = dx * dx + dz * dz;
  return len2 > 0 ? Math.min(1, Math.max(0, ((c.x - a.x) * dx + (c.z - a.z) * dz) / len2)) : 0;
}

const near: number[] = [];

/**
 * Moves every arrow one step of `dt`, cut short at the end of its life, along its exact ballistic path, and ends it
 * on its first hit along that step, on reaching the ground, or when its life is spent. A unit takes 1 (`hit`, or
 * `defeated` when it falls). A vulnerable boss takes 1 (`boss-hit`) off `boss.hp`; one that is not vulnerable stops the
 * arrow and takes nothing. Only the rider's height band stops an arrow, so arrows below it fly past the animals. Mutates
 * `arrows`, `units` and `boss` in place.
 */
export function stepArrows(
  arrows: Arrow[], units: Unit[], grid: Grid, boss: Boss | null, bossVulnerable: boolean, dt: number, ev: (e: ArrowEvent) => void,
): void {
  if (!(dt > 0)) return;
  const g = WAR.gandiva.gravity;
  const riderY = boss ? groundHeight(boss.x, boss.z) + boss.y : 0;
  let w = 0;
  for (const a of arrows) {
    const step = Math.min(dt, a.life);
    const from = { x: a.x, z: a.z };
    const to = { x: a.x + a.vx * step, z: a.z + a.vz * step };
    const yAt = (k: number) => a.y + a.vy * k * step - 0.5 * g * (k * step) ** 2;

    let hitT = Infinity;
    let hitIdx = -1;
    const mid = { x: (from.x + to.x) / 2, z: (from.z + to.z) / 2 };
    for (const i of grid.query(mid, Math.hypot(to.x - from.x, to.z - from.z) / 2 + UNIT_R, near)) {
      const u = units[i];
      if (u.state === 'fallen' || !sweptHit(from, to, u, UNIT_R)) continue;
      const k = closestT(from, to, u);
      const above = yAt(k) - groundHeight(u.x, u.z);
      if (above >= 0 && above <= UNIT_TALL && k < hitT) {
        hitT = k;
        hitIdx = i;
      }
    }
    let onBoss = false;
    if (boss && boss.hp > 0 && sweptHit(from, to, boss, boss.r)) {
      const k = closestT(from, to, boss);
      if (Math.abs(yAt(k) - riderY) <= RIDER_HALF && k < hitT) {
        hitT = k;
        onBoss = true;
      }
    }

    if (onBoss) {
      if (bossVulnerable) {
        boss!.hp -= 1;
        ev({ type: 'boss-hit', dmg: 1 });
      }
      continue;
    }
    if (hitIdx >= 0) {
      const u = units[hitIdx];
      ev({ type: hitUnit(u, 1) ? 'defeated' : 'hit', unit: u.id });
      continue;
    }

    a.y = yAt(1);
    a.vy -= g * step;
    a.x = to.x;
    a.z = to.z;
    a.life -= step;
    if (a.y <= groundHeight(a.x, a.z) || !(a.life > EPS)) continue;
    arrows[w++] = a;
  }
  arrows.length = w;
}

/** Whether `p` lies within the Brahmastra's arc from the chariot toward `aimYaw`, its range stretched by `extra`. */
function inArc(car: ChariotState, aimYaw: number, p: XZ, extra: number): boolean {
  const dx = p.x - car.x;
  const dz = p.z - car.z;
  const d = Math.hypot(dx, dz);
  if (!(d <= WAR.brahmastra.range + extra)) return false;
  return d < EPS || Math.abs(angleDiff(yawOf({ x: dx, z: dz }), aimYaw)) <= (WAR.brahmastra.arcDeg / 2) * DEG;
}

/** The index of every standing unit in the Brahmastra's arc: ±arcDeg/2 of `aimYaw` and `range` m from the chariot. */
export function brahmastraTargets(car: ChariotState, aimYaw: number, units: readonly Unit[]): number[] {
  const out: number[] = [];
  units.forEach((u, i) => {
    if (u.state !== 'fallen' && inArc(car, aimYaw, u, 0)) out.push(i);
  });
  return out;
}

/** The index of every standing unit within `WAR.chakra.radius` of the hull's middle, all round. */
export function chakraTargets(car: ChariotState, units: readonly Unit[]): number[] {
  const m = hullMid(car);
  const out: number[] = [];
  units.forEach((u, i) => {
    if (u.state !== 'fallen' && Math.hypot(u.x - m.x, u.z - m.z) <= WAR.chakra.radius) out.push(i);
  });
  return out;
}

/** Whether the boss's centre lies in the Brahmastra's arc, its range extended by `boss.r`. */
export function brahmastraHitsBoss(car: ChariotState, aimYaw: number, boss: Boss): boolean {
  return inArc(car, aimYaw, boss, boss.r);
}

/** Whether the boss's centre lies within `WAR.chakra.radius + boss.r` of the hull's middle. */
export function chakraHitsBoss(car: ChariotState, boss: Boss): boolean {
  const m = hullMid(car);
  return Math.hypot(boss.x - m.x, boss.z - m.z) <= WAR.chakra.radius + boss.r;
}

/**
 * The boss's hp after an ultimate that takes `fraction` of its max. It never leaves the boss below 1, so only a
 * Gandiva arrow can finish one, and never raises it: a boss already at hp ≤ 1 keeps its hp. A fraction that is not
 * positive (NaN included) takes nothing.
 */
export function ultimateOnBoss(boss: Boss, fraction: number): number {
  const f = fraction > 0 ? fraction : 0;
  return boss.hp <= 1 ? boss.hp : Math.max(1, boss.hp - f * boss.max);
}
