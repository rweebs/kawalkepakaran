// The war's battle: one day's fight, stepped in fixed 1/60 s substeps. Krishna drives the shared chariot, Arjuna looses
// Gandiva, the Brahmastra and the Chakra; the units and the day's boss answer. Pure and seeded: no three.js, no DOM,
// no clock. The runtime calls stepWar once a frame and draws the state it leaves.
import { fieldEdge, hullCircles, hullMid, sweptHit } from '../bowobharata-game/collide';
import { initChariot, stepChariot, type ChariotInput, type ChariotState, type DriveEnv } from '../bowobharata-game/drive';
import { nextRand, yawOf } from '../bowobharata-game/geom';
import { PLAY } from '../bowobharata-game/world';
import { groundHeight } from '../bowobharata/stage-math';
import { CHARIOT_MID, DAY_RULES, START, dayAfterHits, dayBeforeHits, gandivaHurtsBoss, guardBroken, tick, KARNA } from './days';
import { buildGrid } from './grid';
import { WAR } from './tuning';
import { hitUnit, prune, spawnRing, spawnWave, stepUnits, type EnemyArrow, type Unit } from './units';
import {
  bowPoint, brahmastraHitsBoss, brahmastraTargets, chakraHitsBoss, chakraTargets, closestT, fireGandiva, snapAim, stepArrows, ultimateOnBoss,
  type Aim, type Arrow, type Boss,
} from './weapons';

export type DayId = 'day10' | 'day14' | 'day17';

export interface WarInput {
  drive: ChariotInput;
  aim: Aim | null;
  fire: boolean;
  brahmastra: boolean;
  chakra: boolean;
  snap: boolean;
}

export type WarEvent =
  | { type: 'shot' } | { type: 'hit'; unit: number } | { type: 'defeated'; unit: number }
  | { type: 'boss-hit'; dmg: number } | { type: 'boss-vulnerable'; on: boolean } | { type: 'player-hit'; dmg: number }
  | { type: 'enemy-volley' } | { type: 'brahmastra' } | { type: 'chakra-start' } | { type: 'chakra' }
  | { type: 'wheel-sunk' } | { type: 'won'; score: number } | { type: 'lost'; reason: 'fallen' | 'sunset' };

export interface WarState {
  day: DayId;
  /** Seconds of battle; it stops at the result. */
  t: number;
  /** Seconds carried to the next 1/60 s substep. */
  acc: number;
  car: ChariotState;
  hp: number;
  grace: number;
  reload: number;
  /** The aim the last substep used: snapped when snap is set; the heading at pitch 0 when the input's is null. */
  aim: Aim;
  units: Unit[];
  nextId: number;
  arrows: Arrow[];
  enemyArrows: EnemyArrow[];
  boss: Boss;
  /**
   * Where it fired, and toward which yaw. Once fired, the charge drains to 0 over `ease` s while the light rises to 1,
   * and the light then falls back to 0 over `ease` s.
   */
  brahmastra: { charge: number; used: boolean; light: number /* 0..1 eased */; x: number; z: number; yaw: number };
  /** The light rises while it winds up and falls once it has resolved. */
  chakra: { available: boolean; used: boolean; windup: number | null; light: number };
  /** Seconds of daylight left (day 14); null on the other days. */
  sun: number | null;
  /** Waves spawned so far, and the battle time of the next. */
  wave: number;
  nextWave: number;
  defeated: number;
  outcome: 'play' | 'won' | 'lost';
  rng: number;
  mobile: boolean;
  rule: {
    vulnerable: boolean;
    /** Day 17: s since the wheel sank, 0 while it has not. */
    wheelT: number;
    /** Day 17: s until Karna's next Vijaya volley; 0 while one waits on the arrow cap. */
    volley: number;
  };
}

const H = 1 / 60;
const EPS = 1e-9;
const MAX_DT = 0.05;
const DRIVE_ENV: DriveEnv = { cloud: false, edge: fieldEdge(PLAY) };
/** Where a wave forms: a box in the east half of the play disc (x > 40), inside its edge. */
const WAVE_FROM = { x0: 60, x1: 120, z0: -70, z1: 50 } as const;
/** A wave forms at least this far from the hull's middle, m, so it never forms on the chariot (a-engine-1). */
export const WAVE_CLEAR = 30;
/** Draws of a wave's spot before it is pushed out from the chariot instead. */
const WAVE_DRAWS = 8;
/**
 * The most one substep's melee takes from the player: the blows of a substep land as one hit, and a crowd whose strikes
 * fall together must not take the battle in one frame. Three foot blows; no blow of the competent or the phone bot is
 * larger (a-engine-1's probes: 8 and 12).
 */
export const MELEE_CAP = 12;

export function initWar(day: DayId, seed: number, mobile: boolean): WarState {
  const d = DAY_RULES[day];
  const units: Unit[] = [];
  let nextId = 0;
  d.rings.forEach((r, k) => {
    const made = spawnRing(r.count, d.boss, r.radius, r.kind, k + 1, nextId);
    units.push(...made.units);
    nextId = made.nextId;
  });
  return {
    day, t: 0, acc: 0,
    car: initChariot(START.x, START.z, START.yaw),
    hp: WAR.player.hp, grace: 0, reload: 0,
    aim: { yaw: START.yaw, pitch: 0 },
    units, nextId, arrows: [], enemyArrows: [],
    boss: { ...d.boss },
    brahmastra: { charge: 0, used: false, light: 0, x: 0, z: 0, yaw: 0 },
    chakra: { available: d.chakra, used: false, windup: null, light: 0 },
    sun: d.sun, wave: 0, nextWave: d.firstWave, defeated: 0,
    outcome: 'play', rng: seed >>> 0, mobile,
    rule: { vulnerable: guardBroken(day, units), wheelT: 0, volley: day === 'day17' ? KARNA.volleyEvery : 0 },
  };
}

/**
 * Advances the battle by `dt` s, clamped to [0, 0.05], in whole 1/60 s substeps, carrying the rest in `s.acc`, and
 * returns what happened. Mutates `s`. Once the outcome is decided it decides nothing more: it returns no events, does no
 * damage, spawning or checks, keeps the arrows emptied, and only lets the fallen fade and the lights ease out.
 */
export function stepWar(s: WarState, i: WarInput, dt: number): WarEvent[] {
  const ev: WarEvent[] = [];
  s.acc += dt > 0 ? Math.min(dt, MAX_DT) : 0;
  while (s.acc >= H - EPS) {
    s.acc = Math.max(0, s.acc - H);
    if (s.outcome === 'play') substep(s, i, ev);
    else afterEnd(s);
  }
  return ev;
}

/** Units defeated × `unit`; on a win, the boss and each hp point left on top. */
export function scoreOf(s: WarState): number {
  const won = s.outcome === 'won' ? WAR.score.boss + Math.max(0, s.hp) * WAR.score.hpPoint : 0;
  return Math.round(s.defeated * WAR.score.unit + won);
}

/** One step of `ease` s from 0 to 1 (or back), toward `to`. */
const toward = (v: number, to: number, ease: number): number => (to > v ? Math.min(to, v + H / ease) : Math.max(to, v - H / ease));

function substep(s: WarState, i: WarInput, ev: WarEvent[]): void {
  const emit = (e: WarEvent) => ev.push(e);
  s.car = stepChariot(s.car, i.drive, H, DRIVE_ENV);
  s.t += H;
  s.reload = tick(s.reload, H);
  s.grace = tick(s.grace, H);
  if (s.sun !== null) s.sun = tick(s.sun, H);

  const base = i.aim ?? { yaw: s.car.yaw, pitch: 0 };
  // A copy either way: snapAim returns its input when nothing is in the cone, and the state never holds the caller's object.
  const aim = i.snap ? snapAim(bowPoint(s.car), base, s.units, s.boss) : base;
  s.aim = { yaw: aim.yaw, pitch: aim.pitch };

  if (i.fire && s.reload === 0) {
    const a = fireGandiva(s.car, s.aim);
    if (a) {
      s.arrows.push(a);
      s.reload = WAR.gandiva.reload;
      emit({ type: 'shot' });
    }
  }
  brahmastra(s, i, emit);
  chakra(s, i, emit);

  const out = { arrows: s.enemyArrows, damage: 0, rng: s.rng };
  stepUnits(s.units, s.car, H, out);
  s.rng = out.rng;
  if (out.damage > 0) hurt(s, Math.min(out.damage, MELEE_CAP), emit);
  dayBeforeHits(s, H, emit);
  flyEnemyArrows(s, emit);

  stepArrows(s.arrows, s.units, buildGrid(s.units), s.boss, gandivaHurtsBoss(s), H, (e) => {
    if (e.type === 'defeated') s.defeated++;
    if (!s.brahmastra.used) s.brahmastra.charge = Math.min(WAR.brahmastra.full, s.brahmastra.charge + 1);
    emit(e);
  });
  dayAfterHits(s, H, emit);

  if (s.t >= s.nextWave - EPS) wave(s);

  if (s.boss.hp <= 0) end(s, 'won', emit);
  else if (s.hp <= 0) end(s, 'lost', emit, 'fallen');
  else if (s.sun === 0) end(s, 'lost', emit, 'sunset');
  prune(s.units);
}

/** Defeats the unit at index `k`, if it still stands. */
function defeat(s: WarState, k: number, emit: (e: WarEvent) => void): void {
  const u = s.units[k];
  if (!hitUnit(u, u.hp)) return;
  s.defeated++;
  emit({ type: 'defeated', unit: u.id });
}

function brahmastra(s: WarState, i: WarInput, emit: (e: WarEvent) => void): void {
  const b = s.brahmastra;
  // A non-finite aim yaw reaches nothing, so it does not spend the Brahmastra.
  if (i.brahmastra && !b.used && b.charge >= WAR.brahmastra.full - EPS && Number.isFinite(s.aim.yaw)) {
    b.used = true;
    b.x = s.car.x;
    b.z = s.car.z;
    b.yaw = s.aim.yaw;
    for (const k of brahmastraTargets(s.car, b.yaw, s.units)) defeat(s, k, emit);
    if (brahmastraHitsBoss(s.car, b.yaw, s.boss)) s.boss.hp = ultimateOnBoss(s.boss, WAR.brahmastra.bossDamage);
    emit({ type: 'brahmastra' });
  }
  // The light's target is read before the drain, so the light reaches 1 on the substep the charge reaches 0.
  b.light = toward(b.light, b.used && b.charge > EPS ? 1 : 0, WAR.brahmastra.ease);
  if (b.used) b.charge = Math.max(0, b.charge - (WAR.brahmastra.full / WAR.brahmastra.ease) * H);
}

function chakra(s: WarState, i: WarInput, emit: (e: WarEvent) => void): void {
  const c = s.chakra;
  if (c.windup !== null) {
    c.windup = tick(c.windup, H);
    if (c.windup === 0) {
      c.windup = null;
      for (const k of chakraTargets(s.car, s.units)) defeat(s, k, emit);
      if (chakraHitsBoss(s.car, s.boss)) s.boss.hp = ultimateOnBoss(s.boss, WAR.chakra.bossDamage);
      emit({ type: 'chakra' });
    }
  } else if (i.chakra && c.available && !c.used) {
    c.used = true;
    c.windup = WAR.chakra.windup;
    emit({ type: 'chakra-start' });
  }
  c.light = toward(c.light, c.windup !== null ? 1 : 0, WAR.chakra.ease);
}

/** A blow or an arrow on the chariot: it lands unless grace covers it, and each one that lands starts grace. */
function hurt(s: WarState, dmg: number, emit: (e: WarEvent) => void): void {
  if (s.grace > 0) return;
  s.hp -= dmg;
  s.grace = WAR.player.hitGrace;
  emit({ type: 'player-hit', dmg });
}

/**
 * Moves each enemy arrow in flight (tele 0) one substep along its ballistic path, and ends it on a hull circle (within
 * `hitR` of the hull's height over the ground under the chariot), on the ground, or at the end of its life. A
 * telegraphing arrow stays at its bow; stepUnits counts its telegraph down.
 */
function flyEnemyArrows(s: WarState, emit: (e: WarEvent) => void): void {
  const g = WAR.enemyArrow.gravity;
  const circles = hullCircles(s.car.x, s.car.z, s.car.yaw);
  const hullY = groundHeight(s.car.x, s.car.z) + CHARIOT_MID;
  let w = 0;
  for (const a of s.enemyArrows) {
    if (a.tele > 0) {
      s.enemyArrows[w++] = a;
      continue;
    }
    const from = { x: a.x, z: a.z };
    const to = { x: a.x + a.vx * H, z: a.z + a.vz * H };
    const yAt = (k: number) => a.y + a.vy * k * H - 0.5 * g * (k * H) ** 2;
    const struck = circles.some((c) => sweptHit(from, to, c, c.r) && Math.abs(yAt(closestT(from, to, c)) - hullY) <= WAR.enemyArrow.hitR);
    if (struck) {
      hurt(s, a.dmg, emit);
      continue;
    }
    a.y = yAt(1);
    a.vy -= g * H;
    a.x = to.x;
    a.z = to.z;
    a.life -= H;
    if (a.y <= groundHeight(a.x, a.z) || !(a.life > EPS)) continue;
    s.enemyArrows[w++] = a;
  }
  s.enemyArrows.length = w;
}

/**
 * The next wave from a seeded spot on the adharma side, facing the chariot, cut so the units never pass the cap. The
 * spot is drawn again (at most WAVE_DRAWS times) while it is within WAVE_CLEAR of the hull's middle; the last draw is
 * then pushed out along the line from the chariot and kept in the box, or, should the box's edge hold it closer, moved
 * to the box's corner farthest from the chariot.
 */
function wave(s: WarState): void {
  const sizes = WAR.waves.sizes;
  const mixes = DAY_RULES[s.day].mixes;
  const mix = mixes[Math.min(s.wave, mixes.length - 1)];
  const size = Math.min(sizes[Math.min(s.wave, sizes.length - 1)], (s.mobile ? WAR.units.cap.mobile : WAR.units.cap.desktop) - s.units.length);
  s.wave++;
  s.nextWave += WAR.waves.every;
  if (size <= 0) return;
  const m = hullMid(s.car);
  const clear = (p: { x: number; z: number }) => Math.hypot(p.x - m.x, p.z - m.z) >= WAVE_CLEAR;
  let rng = s.rng;
  let from = { x: 0, z: 0 };
  for (let k = 0; k < WAVE_DRAWS; k++) {
    const rx = nextRand(rng);
    const rz = nextRand(rx.a);
    rng = rz.a;
    from = { x: WAVE_FROM.x0 + rx.v * (WAVE_FROM.x1 - WAVE_FROM.x0), z: WAVE_FROM.z0 + rz.v * (WAVE_FROM.z1 - WAVE_FROM.z0) };
    if (clear(from)) break;
  }
  if (!clear(from)) from = pushOut(from, m);
  const made = spawnWave(size, from, yawOf({ x: s.car.x - from.x, z: s.car.z - from.z }), rng, s.nextId, mix);
  s.units.push(...made.units);
  s.rng = made.rng;
  s.nextId = made.nextId;
}

/** `p` moved to WAVE_CLEAR from `m` along the line from `m` (east when they coincide), kept in the wave box. Exported for its test. */
export function pushOut(p: { x: number; z: number }, m: { x: number; z: number }): { x: number; z: number } {
  const dx = p.x - m.x;
  const dz = p.z - m.z;
  const d = Math.hypot(dx, dz);
  const ux = d > EPS ? dx / d : 1;
  const uz = d > EPS ? dz / d : 0;
  const keep = (x: number, z: number) => ({
    x: Math.min(WAVE_FROM.x1, Math.max(WAVE_FROM.x0, x)),
    z: Math.min(WAVE_FROM.z1, Math.max(WAVE_FROM.z0, z)),
  });
  const out = keep(m.x + ux * WAVE_CLEAR, m.z + uz * WAVE_CLEAR);
  // Rounding can leave a spot built exactly WAVE_CLEAR away a hair short of it (29.999999999999996): the tolerance keeps it.
  if (Math.hypot(out.x - m.x, out.z - m.z) >= WAVE_CLEAR - EPS) return out;
  // The box's half-diagonal is over 67 m, so its farthest corner is always clear.
  return { x: m.x < (WAVE_FROM.x0 + WAVE_FROM.x1) / 2 ? WAVE_FROM.x1 : WAVE_FROM.x0, z: m.z < (WAVE_FROM.z0 + WAVE_FROM.z1) / 2 ? WAVE_FROM.z1 : WAVE_FROM.z0 };
}

/** The result: sent once, and from this substep on no arrow is left in the air. */
function end(s: WarState, outcome: 'won' | 'lost', emit: (e: WarEvent) => void, reason?: 'fallen' | 'sunset'): void {
  s.outcome = outcome;
  emit(outcome === 'won' ? { type: 'won', score: scoreOf(s) } : { type: 'lost', reason: reason ?? 'fallen' });
  clearAir(s);
}

function clearAir(s: WarState): void {
  s.arrows.length = 0;
  s.enemyArrows.length = 0;
  s.chakra.windup = null;
}

/** After the result: the fallen go on fading and are dropped, the lights ease out, and nothing else moves. */
function afterEnd(s: WarState): void {
  for (const u of s.units) if (u.state === 'fallen') u.t += H;
  prune(s.units);
  clearAir(s);
  s.brahmastra.light = toward(s.brahmastra.light, 0, WAR.brahmastra.ease);
  s.chakra.light = toward(s.chakra.light, 0, WAR.chakra.ease);
}
