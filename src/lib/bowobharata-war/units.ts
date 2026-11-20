// The war's units: foot soldiers, archers and shield-bearers, and the archers' telegraphed arrows. Pure and seeded:
// no three.js, no DOM, no clock. Heights stand on the field's `groundHeight`; metres and seconds throughout.
import { hullCircles } from '../bowobharata-game/collide';
import type { ChariotState } from '../bowobharata-game/drive';
import { forward, nextRand, rightOf, type XZ } from '../bowobharata-game/geom';
import { groundHeight } from '../bowobharata/stage-math';
import { WAR } from './tuning';

export type UnitKind = 'foot' | 'archer' | 'shield';

export interface Unit {
  id: number;
  kind: UnitKind;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  state: 'advance' | 'engage' | 'fallen';
  /** Seconds in the current state. */
  t: number;
  /** Seconds until the unit may strike or loose again. */
  cool: number;
  /** A ring unit's anchor; null for a wave unit. */
  hold: XZ | null;
  /** 0 for a wave unit, 1 for the innermost ring. */
  ring: number;
}

export interface EnemyArrow {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  /** Seconds of telegraph left; 0 = in flight. */
  tele: number;
  dmg: number;
}

/** No archer starts a telegraph while the field holds this many enemy arrows. */
export const ENEMY_ARROW_CAP = 160;
/** Timers and distances compare with this tolerance. */
const EPS = 1e-9;
/** Height of an archer's bow above the ground under it. */
const BOW_UP = 1.4;
/** Height above the ground at the lead point that an archer aims at. */
const AIM_UP = 1.2;
/** Spacing of a wave's formation, and the most each unit is jittered off its slot. */
const SPACING = 1.6;
const JITTER = 0.3;
/** A wave's front-to-back order: shields lead, archers stand behind. */
const FRONT_TO_BACK: readonly UnitKind[] = ['shield', 'foot', 'archer'];

function makeUnit(id: number, kind: UnitKind, x: number, z: number, yaw: number, hold: XZ | null, ring: number): Unit {
  return { id, kind, x, z, yaw, hp: WAR.units[kind].hp, state: 'advance', t: 0, cool: 0, hold, ring };
}

/**
 * Each kind's head count: `mix` read as weights (a negative or non-finite weight counts as 0), shared out by largest
 * remainder so the counts sum to `size`; all foot when no weight is left.
 */
function headCounts(size: number, mix: Partial<Record<UnitKind, number>>): Record<UnitKind, number> {
  const w = FRONT_TO_BACK.map((k) => {
    const v = mix[k] ?? 0;
    return Number.isFinite(v) ? Math.max(0, v) : 0;
  });
  const total = w[0] + w[1] + w[2];
  const counts: Record<UnitKind, number> = { shield: 0, foot: 0, archer: 0 };
  if (total <= 0) {
    counts.foot = size;
    return counts;
  }
  const exact = w.map((v) => (size * v) / total);
  let left = size;
  FRONT_TO_BACK.forEach((k, i) => {
    counts[k] = Math.floor(exact[i]);
    left -= counts[k];
  });
  const byRemainder = [0, 1, 2].sort((a, b) => exact[b] - Math.floor(exact[b]) - (exact[a] - Math.floor(exact[a])) || a - b);
  for (let i = 0; left > 0; i++, left--) counts[FRONT_TO_BACK[byRemainder[i]]]++;
  return counts;
}

/**
 * A wave in a block formation: rows across `from`, facing `facing`, with shields in front, then foot, then archers
 * behind. Each slot is jittered by the seeded rng.
 */
export function spawnWave(
  size: number, from: XZ, facing: number, rng: number, nextId: number, mix: Partial<Record<UnitKind, number>>,
): { units: Unit[]; rng: number; nextId: number } {
  const counts = headCounts(size, mix);
  const cols = Math.max(1, Math.ceil(Math.sqrt(size * 2)));
  const f = forward(facing);
  const r = rightOf(facing);
  const units: Unit[] = [];
  let slot = 0;
  for (const kind of FRONT_TO_BACK) {
    for (let n = 0; n < counts[kind]; n++, slot++) {
      const row = Math.floor(slot / cols);
      const across = (slot % cols) - (cols - 1) / 2;
      const jx = nextRand(rng);
      const jz = nextRand(jx.a);
      rng = jz.a;
      const side = across * SPACING + (jx.v * 2 - 1) * JITTER;
      const back = row * SPACING + (jz.v * 2 - 1) * JITTER;
      units.push(makeUnit(nextId++, kind, from.x + r.x * side - f.x * back, from.z + r.z * side - f.z * back, facing, null, 0));
    }
  }
  return { units, rng, nextId };
}

/** `count` held units spaced evenly round a circle, each anchored where it stands and facing outward. */
export function spawnRing(count: number, centre: XZ, radius: number, kind: UnitKind, ring: number, nextId: number): { units: Unit[]; nextId: number } {
  const units: Unit[] = [];
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count;
    const x = centre.x + radius * Math.cos(a);
    const z = centre.z - radius * Math.sin(a);
    units.push(makeUnit(nextId++, kind, x, z, a, { x, z }, ring));
  }
  return { units, nextId };
}

function setState(u: Unit, s: Unit['state']): void {
  if (u.state !== s) {
    u.state = s;
    u.t = 0;
  }
}

/** Makes an archer's arrow at its bow, aimed to land on the chariot's middle after its telegraph and flight, over the terrain. */
function loose(u: Unit, mx: number, mz: number, car: ChariotState): EnemyArrow {
  const tele = WAR.units.archer.telegraph;
  const { speed, gravity, life } = WAR.enemyArrow;
  let tx = mx;
  let tz = mz;
  let flight = 0;
  for (let k = 0; k < 3; k++) {
    flight = Math.max(Math.hypot(tx - u.x, tz - u.z) / speed, EPS);
    tx = mx + car.vx * (tele + flight);
    tz = mz + car.vz * (tele + flight);
  }
  flight = Math.max(Math.hypot(tx - u.x, tz - u.z) / speed, EPS);
  const y = groundHeight(u.x, u.z) + BOW_UP;
  const ty = groundHeight(tx, tz) + AIM_UP;
  return {
    x: u.x, y, z: u.z,
    vx: (tx - u.x) / flight, vy: (ty - y) / flight + (gravity * flight) / 2, vz: (tz - u.z) / flight,
    life, tele, dmg: WAR.units.archer.damage,
  };
}

/**
 * One step of every unit: counts down the telegraph of every arrow in `out.arrows` (never moving one), then advances
 * wave units toward the chariot and returns held units to their anchors, keeps every unit `keepOff` from the hull,
 * and lets each unit in reach strike (adding to `out.damage`) or loose (adding to `out.arrows`). Mutates in place.
 */
export function stepUnits(units: Unit[], car: ChariotState, dt: number, out: { arrows: EnemyArrow[]; damage: number; rng: number }): void {
  if (!(dt > 0)) return;
  for (const a of out.arrows) {
    if (a.tele === 0) continue;
    const left = a.tele - dt;
    a.tele = left > EPS ? left : 0;
  }

  const circles = hullCircles(car.x, car.z, car.yaw);
  const rear = circles[0];
  const front = circles[circles.length - 1];
  const mid = circles[1];
  const r = rear.r;
  const keep = r + WAR.units.keepOff;
  const sx = front.x - rear.x;
  const sz = front.z - rear.z;
  const len2 = sx * sx + sz * sz;

  for (const u of units) {
    u.t += dt;
    if (u.state === 'fallen') continue;
    const spec = WAR.units[u.kind];
    u.cool = Math.max(0, u.cool - dt);

    // The nearest hull circle and the gap to its edge.
    let gap = Infinity;
    let cx = 0;
    let cz = 0;
    for (const c of circles) {
      const g = Math.hypot(u.x - c.x, u.z - c.z) - c.r;
      if (g < gap) {
        gap = g;
        cx = c.x;
        cz = c.z;
      }
    }

    if (u.hold) {
      const dx = u.hold.x - u.x;
      const dz = u.hold.z - u.z;
      const d = Math.hypot(dx, dz);
      const step = Math.min(spec.speed * dt, d);
      if (step > 0) {
        u.x += (dx / d) * step;
        u.z += (dz / d) * step;
      }
    } else {
      const stand = u.kind === 'archer' ? spec.reach : (WAR.units.keepOff + spec.reach) / 2;
      const step = Math.min(spec.speed * dt, gap - stand);
      if (step > 0) {
        const d = gap + r;
        u.x += ((cx - u.x) / d) * step;
        u.z += ((cz - u.z) / d) * step;
      }
    }

    // Keep off: the hull's three circles lie inside the capsule round their centres' spine, so a unit `keep` from the
    // spine is at least keepOff from every circle. A unit on the spine itself goes out to the chariot's right.
    const t = len2 > 0 ? Math.min(1, Math.max(0, ((u.x - rear.x) * sx + (u.z - rear.z) * sz) / len2)) : 0;
    const px = rear.x + sx * t;
    const pz = rear.z + sz * t;
    const off = Math.hypot(u.x - px, u.z - pz);
    if (off < keep) {
      const nx = off > EPS ? (u.x - px) / off : Math.sin(car.yaw);
      const nz = off > EPS ? (u.z - pz) / off : Math.cos(car.yaw);
      u.x = px + nx * keep;
      u.z = pz + nz * keep;
    }

    gap = Infinity;
    for (const c of circles) gap = Math.min(gap, Math.hypot(u.x - c.x, u.z - c.z) - c.r);
    u.yaw = Math.atan2(-(mid.z - u.z), mid.x - u.x);
    const inReach = gap <= spec.reach + EPS;
    setState(u, inReach ? 'engage' : 'advance');
    if (!inReach || u.cool > EPS) continue;
    if (u.kind === 'archer') {
      if (out.arrows.length >= ENEMY_ARROW_CAP) continue;
      out.arrows.push(loose(u, mid.x, mid.z, car));
    } else {
      out.damage += spec.damage;
    }
    u.cool = spec.every;
  }
}

/** Takes `dmg` hit points from a standing unit: true when this hit defeats it. */
export function hitUnit(u: Unit, dmg: number): boolean {
  if (u.state === 'fallen') return false;
  u.hp -= dmg;
  if (u.hp > 0) return false;
  u.hp = 0;
  setState(u, 'fallen');
  return true;
}

export function liveCount(units: readonly Unit[]): number {
  let n = 0;
  for (const u of units) if (u.state !== 'fallen') n++;
  return n;
}

/** Drops, in place, every fallen unit whose fall and fade are over. */
export function prune(units: Unit[]): void {
  const gone = WAR.units.fall + WAR.units.fade - EPS;
  let w = 0;
  for (const u of units) if (!(u.state === 'fallen' && u.t >= gone)) units[w++] = u;
  units.length = w;
}
