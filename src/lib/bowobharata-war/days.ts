// The three Arjuna + Krishna days: day 10 Bhishma behind his shield-bearers, day 14 Jayadratha behind three phalanx
// rings before sunset, day 17 Karna's chariot duel with Vijaya and the sinking wheel. Each day's numbers are the
// builder's starting values (the spec leaves them to playtest). Pure: no three.js, no DOM, no clock.
import type { ChariotState } from '../bowobharata-game/drive';
import { hullMid } from '../bowobharata-game/collide';
import { forward, yawOf, type XZ } from '../bowobharata-game/geom';
import { groundHeight } from '../bowobharata/stage-math';
import type { DayId, WarEvent, WarState } from './engine';
import { WAR } from './tuning';
import { ENEMY_ARROW_CAP, type EnemyArrow, type Unit, type UnitKind } from './units';
import type { Boss } from './weapons';

const EPS = 1e-9;
const DEG = Math.PI / 180;

/** Where the chariot starts each day: on the dharma side, facing east toward the adharma side. */
export const START = { x: -30, z: -10, yaw: 0 } as const;

/** A ring round the boss, innermost first: ring k + 1 of the day's `rings`. */
interface Ring {
  count: number;
  radius: number;
  kind: UnitKind;
}

interface Day {
  boss: Boss;
  /** What the day turns round: the boss's post, or the centre of Karna's circle. */
  centre: XZ;
  rings: readonly Ring[];
  /** The boss is vulnerable while at most this many of ring 1 stand; null on day 17, where the wheel decides. */
  ringOneMax: number | null;
  /** Seconds of daylight; null when the day has no sunset. */
  sun: number | null;
  chakra: boolean;
  /** Battle time of the first wave, and each wave's make-up as weights, in order; the last repeats. */
  firstWave: number;
  mixes: readonly WaveMix[];
}

type WaveMix = Partial<Record<UnitKind, number>>;
/** The standard wave: mostly foot, with shields in front and archers behind. */
const MIXED: WaveMix = { foot: 6, shield: 2, archer: 2 };

/** A boss rides a chariot: his centre 2.6 m over the ground, struck within 1.5 m. */
const RIDER_Y = 2.6;
const BOSS_R = 1.5;

/** Day 17: Karna's circle, his Vijaya volleys and his chariot's wheel. */
export const KARNA = {
  centre: { x: 40, z: -10 },
  radius: 40,
  speed: 9,
  volleyEvery: 4,
  volleyArrows: 5,
  fanDeg: 20,
  tele: 1.2,
  /** The wheel sinks at this hp, and the window stays open this many seconds. */
  wheelAt: 30,
  window: 20,
  /** His hp when a window ends with him standing. */
  recover: 40,
} as const;

/** Height above the ground at the hull's middle that an arrow aims at, as an archer's does (units.ts). */
export const CHARIOT_MID = 1.2;

const boss = (kind: Boss['kind'], x: number, z: number, hp: number, speed: number, yaw: number): Boss =>
  ({ kind, x, z, yaw, speed, y: RIDER_Y, hp, max: hp, r: BOSS_R });

export const DAY_RULES: Readonly<Record<DayId, Day>> = {
  day10: {
    boss: boss('bhishma', 90, -10, 60, 0, Math.PI),
    centre: { x: 90, z: -10 },
    rings: [{ count: 16, radius: 8, kind: 'shield' }],
    ringOneMax: 4,
    sun: null,
    chakra: true,
    firstWave: 25,
    mixes: [{ foot: 1 }],
  },
  day14: {
    boss: boss('jayadratha', 110, 10, 30, 0, Math.PI),
    centre: { x: 110, z: 10 },
    rings: [
      { count: 20, radius: 10, kind: 'foot' },
      { count: 28, radius: 16, kind: 'foot' },
      { count: 36, radius: 22, kind: 'foot' },
    ],
    ringOneMax: 0,
    sun: 240,
    chakra: true,
    firstWave: 0,
    mixes: [MIXED],
  },
  day17: {
    // On his circle at yaw 0 from its centre, driving round it (yaw rising).
    boss: boss('karna', KARNA.centre.x + KARNA.radius, KARNA.centre.z, 100, KARNA.speed, Math.PI / 2),
    centre: KARNA.centre,
    rings: [],
    ringOneMax: null,
    sun: null,
    chakra: false,
    firstWave: 0,
    mixes: [MIXED],
  },
};

/** Whether the boss's guard has broken: at most `ringOneMax` of ring 1 stand. Always false on day 17. */
export function guardBroken(day: DayId, units: readonly Unit[]): boolean {
  const max = DAY_RULES[day].ringOneMax;
  if (max === null) return false;
  let standing = 0;
  for (const u of units) if (u.ring === 1 && u.state !== 'fallen') standing++;
  return standing <= max;
}

/** Karna's next spot on his circle, `h` s on at his speed, facing along it. */
function driveKarna(b: Boss, h: number): void {
  const { centre, radius } = KARNA;
  const a = yawOf({ x: b.x - centre.x, z: b.z - centre.z }) + (b.speed * h) / radius;
  const p = forward(a);
  b.x = centre.x + radius * p.x;
  b.z = centre.z + radius * p.z;
  b.yaw = a + Math.PI / 2;
}

/**
 * A Vijaya volley: `volleyArrows` arrows at Karna's bow, telegraphing for `tele` s, spread evenly over a `fanDeg` fan
 * whose middle lands on the hull's middle where the chariot will be when they arrive, led by its velocity.
 */
function vijayaVolley(b: Boss, car: ChariotState): EnemyArrow[] {
  const { speed, gravity, life } = WAR.enemyArrow;
  const y = groundHeight(b.x, b.z) + b.y;
  const m = hullMid(car);
  let tx = m.x;
  let tz = m.z;
  let flight = 0;
  for (let k = 0; k < 3; k++) {
    flight = Math.max(Math.hypot(tx - b.x, tz - b.z) / speed, EPS);
    tx = m.x + car.vx * (KARNA.tele + flight);
    tz = m.z + car.vz * (KARNA.tele + flight);
  }
  const d = Math.hypot(tx - b.x, tz - b.z);
  flight = Math.max(d / speed, EPS);
  const vy = (groundHeight(tx, tz) + CHARIOT_MID - y) / flight + (gravity * flight) / 2;
  const middle = yawOf({ x: tx - b.x, z: tz - b.z });
  const n = KARNA.volleyArrows;
  return Array.from({ length: n }, (_, k) => {
    const f = forward(middle + (k / (n - 1) - 0.5) * KARNA.fanDeg * DEG);
    return { x: b.x, y, z: b.z, vx: f.x * (d / flight), vy, vz: f.z * (d / flight), life, tele: KARNA.tele, dmg: WAR.vijaya.damage };
  });
}

/** Seconds `v` less one substep `h`, held at 0 within the timers' tolerance. */
export const tick = (v: number, h: number): number => (v - h > EPS ? v - h : 0);

/**
 * The day's rule before the arrows fly. Day 17: Karna drives on round his circle (unless his wheel has sunk) and looses
 * a Vijaya volley every `volleyEvery` s, which waits while its arrows would take the field past ENEMY_ARROW_CAP.
 */
export function dayBeforeHits(s: WarState, h: number, emit: (e: WarEvent) => void): void {
  if (s.day !== 'day17') return;
  if (s.boss.speed > 0) driveKarna(s.boss, h);
  s.rule.volley = tick(s.rule.volley, h);
  if (s.rule.volley > 0 || s.enemyArrows.length + KARNA.volleyArrows > ENEMY_ARROW_CAP) return;
  s.enemyArrows.push(...vijayaVolley(s.boss, s.car));
  s.rule.volley = KARNA.volleyEvery;
  emit({ type: 'enemy-volley' });
}

/** Whether Gandiva can hurt the boss this substep: on day 17 at any time (the floor below keeps him up), else once his guard is broken. */
export function gandivaHurtsBoss(s: WarState): boolean {
  return s.day === 'day17' || s.rule.vulnerable;
}

/**
 * The day's rule after every hit of the substep. Days 10 and 14: the boss is vulnerable once his guard is broken.
 * Day 17: outside the window Karna's hp floors at 1, and at hp ≤ `wheelAt` the wheel sinks: he stops and the window
 * opens for `window` s, the only time he can fall; if it ends with him standing, his hp is back to `recover` and he
 * drives on.
 */
export function dayAfterHits(s: WarState, h: number, emit: (e: WarEvent) => void): void {
  const r = s.rule;
  if (s.day !== 'day17') {
    const open = guardBroken(s.day, s.units);
    if (open !== r.vulnerable) {
      r.vulnerable = open;
      emit({ type: 'boss-vulnerable', on: open });
    }
    return;
  }
  const b = s.boss;
  if (r.vulnerable) {
    if (b.hp <= 0) return;
    r.wheelT += h;
    if (r.wheelT < KARNA.window - EPS) return;
    r.vulnerable = false;
    r.wheelT = 0;
    b.hp = KARNA.recover;
    b.speed = KARNA.speed;
    emit({ type: 'boss-vulnerable', on: false });
    return;
  }
  if (b.hp < 1) b.hp = 1;
  if (b.hp > KARNA.wheelAt) return;
  r.vulnerable = true;
  r.wheelT = 0;
  b.speed = 0;
  emit({ type: 'wheel-sunk' });
  emit({ type: 'boss-vulnerable', on: true });
}
