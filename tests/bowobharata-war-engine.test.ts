// The battle engine and the three days (plan Task 5): stepped headless and seeded, with bots that play each day.
import { describe, it, expect } from 'vitest';
import { initChariot, NO_INPUT } from '../src/lib/bowobharata-game/drive';
import { hullCircles, hullMid } from '../src/lib/bowobharata-game/collide';
import { angleDiff, forward, nextRand, rightOf, yawOf } from '../src/lib/bowobharata-game/geom';
import { PAVILION, groundHeight } from '../src/lib/bowobharata/stage-math';
import { WAR } from '../src/lib/bowobharata-war/tuning';
import { ENEMY_ARROW_CAP, SEPARATION, hitUnit, type EnemyArrow, type Unit } from '../src/lib/bowobharata-war/units';
import { bowPoint, brahmastraTargets, chakraTargets, fireGandiva, snapAim, type Aim, type Arrow } from '../src/lib/bowobharata-war/weapons';
import { initWar, MELEE_CAP, pushOut, scoreOf, stepWar, WAVE_CLEAR, type DayId, type WarEvent, type WarInput, type WarState } from '../src/lib/bowobharata-war/engine';
import { KARNA } from '../src/lib/bowobharata-war/days';
import { botInput, type BotOpts } from '../src/lib/bowobharata-war/bot';

const H = 1 / 60;
const DEG = Math.PI / 180;
const IDLE: WarInput = { drive: NO_INPUT, aim: null, fire: false, brahmastra: false, chakra: false, snap: false };
const input = (over: Partial<WarInput> = {}): WarInput => ({ ...IDLE, ...over });
const BOT_TIMEOUT = { timeout: 20_000 };

/** A day with no waves: only its boss and its rings. */
function quiet(day: DayId, seed = 1): WarState {
  const s = initWar(day, seed, false);
  s.nextWave = Infinity;
  return s;
}

type Timed = { t: number; e: WarEvent };

/** Runs `n` substeps of 1/60 s with the input `f` gives for the state, and returns every event with the time it came. */
function steps(s: WarState, n: number, f: WarInput | ((s: WarState) => WarInput) = IDLE): Timed[] {
  const out: Timed[] = [];
  for (let k = 0; k < n; k++) for (const e of stepWar(s, typeof f === 'function' ? f(s) : f, H)) out.push({ t: s.t, e });
  return out;
}

/** The lob from the bow that meets the unit or the boss where it will be, as the snap leads it. */
function aimAt(s: WarState, target: Unit | 'boss'): Aim {
  const from = bowPoint(s.car);
  const p = target === 'boss' ? s.boss : target;
  const toward = { yaw: yawOf({ x: p.x - from.x, z: p.z - from.z }), pitch: 0 };
  return target === 'boss' ? snapAim(from, toward, [], s.boss, 30, 500) : snapAim(from, toward, [target], null, 30, 500);
}

const ofType = <T extends WarEvent['type']>(evs: readonly Timed[], type: T) =>
  evs.filter((x): x is { t: number; e: Extract<WarEvent, { type: T }> } => x.e.type === type);

/** Defeats ring-1 units outside the line from (x, z) toward the boss until `stand` of them remain. */
function thinRing(s: WarState, stand: number): void {
  const ring = s.units.filter((u) => u.ring === 1 && u.state !== 'fallen');
  const fromWest = (u: Unit) => Math.abs(angleDiff(yawOf({ x: u.x - s.boss.x, z: u.z - s.boss.z }), Math.PI));
  ring.sort((a, b) => fromWest(a) - fromWest(b));
  for (const u of ring.slice(0, ring.length - stand)) hitUnit(u, u.hp);
}

function play(day: DayId, seed: number, o: BotOpts, limit: number, over: Partial<WarInput> = {}) {
  const s = initWar(day, seed, false);
  let floorKept = true;
  while (s.outcome === 'play' && s.t < limit) {
    stepWar(s, { ...botInput(s, o), ...over }, H);
    if (!s.rule.vulnerable && s.boss.hp < 1) floorKept = false;
  }
  return { s, floorKept };
}

describe('the step', () => {
  it('determinism: the same seed and inputs over 1200 substeps give an identical state; another seed does not', () => {
    const o: BotOpts = { accuracy: 0.6, useUltimates: true, steer: 'circle' };
    const [a, b, c] = [initWar('day14', 7, false), initWar('day14', 7, false), initWar('day14', 8, false)];
    let shots = 0;
    for (let k = 0; k < 1200; k++) {
      shots += stepWar(a, botInput(a, o), H).filter((e) => e.type === 'shot').length;
      stepWar(b, botInput(b, o), H);
      stepWar(c, botInput(c, o), H);
    }
    expect(a).toEqual(b);
    expect(shots).toBeGreaterThan(20);
    expect(a.wave).toBeGreaterThan(0);
    expect(c).not.toEqual(a);
  });

  it('Review Focus 2: a dt of 0 (or below 0, or NaN) changes nothing', () => {
    const s = initWar('day10', 3, false);
    steps(s, 120, (x) => botInput(x, { accuracy: 0.6, useUltimates: true, steer: 'circle' }));
    stepWar(s, IDLE, 0.01);
    expect(s.acc).toBeGreaterThan(0);
    const before = structuredClone(s);
    const busy = input({ fire: true, chakra: true, drive: { ...NO_INPUT, throttle: 1 } });
    for (const dt of [0, -1, Number.NaN]) {
      expect(stepWar(s, busy, dt)).toEqual([]);
      expect(s).toEqual(before);
    }
  });

  it('Review Focus 2: a dt of 5 (or Infinity) behaves exactly like one step of 0.05', () => {
    const s = initWar('day10', 3, false);
    steps(s, 120, (x) => botInput(x, { accuracy: 0.6, useUltimates: true, steer: 'circle' }));
    stepWar(s, IDLE, 0.01);
    const busy = input({ fire: true, aim: { yaw: 0.1, pitch: 0.02 }, drive: { ...NO_INPUT, throttle: 1, steer: 0.4 } });
    const [a, b, c] = [structuredClone(s), structuredClone(s), structuredClone(s)];
    const ea = stepWar(a, busy, 5);
    const eb = stepWar(b, busy, 0.05);
    const ec = stepWar(c, busy, Infinity);
    expect(a).toEqual(b);
    expect(c).toEqual(b);
    expect(ea).toEqual(eb);
    expect(ec).toEqual(eb);
    // 0.01 carried + 0.05 = 3 whole substeps, 0.01 carried on.
    expect(b.t - s.t).toBeCloseTo(3 * H, 12);
    expect(b.acc).toBeCloseTo(0.01, 12);
    expect(ea.filter((e) => e.type === 'shot')).toHaveLength(1);
  });

  it('a non-finite aim is no shot: no event, no arrow, no reload spent', () => {
    const s = quiet('day10');
    const ev = steps(s, 1, input({ fire: true, aim: { yaw: Number.NaN, pitch: 0 } }));
    expect(ev).toEqual([]);
    expect(s.arrows).toEqual([]);
    expect(s.reload).toBe(0);
    expect(steps(s, 1, input({ fire: true })).map((x) => x.e)).toEqual([{ type: 'shot' }]);
    expect(s.reload).toBe(WAR.gandiva.reload);
  });

  it('with no aim the aim is the heading at pitch 0, and snap works from it', () => {
    const s = quiet('day10');
    s.car = initChariot(60, -10, 0.05);
    steps(s, 1, input());
    expect(s.aim).toEqual({ yaw: s.car.yaw, pitch: 0 });
    steps(s, 1, input({ snap: true }));
    expect(s.aim).toEqual(snapAim(bowPoint(s.car), { yaw: s.car.yaw, pitch: 0 }, s.units, s.boss));
    expect(s.aim.yaw).not.toBe(s.car.yaw);
  });

  it('waves come every 25 s at 30, 40, 50, 60, then 60, from the east half, and units never pass the cap', () => {
    expect(initWar('day10', 2, true).nextWave).toBe(25);
    const s = initWar('day10', 2, true);
    s.hp = 1e9;
    const ring = s.units.length;
    const sizes: number[] = [];
    let most = 0;
    for (let k = 0; k < 160 * 60; k++) {
      const n = s.units.length;
      const w = s.wave;
      stepWar(s, IDLE, H);
      if (s.wave > w) {
        sizes.push(s.units.length - n);
        for (const u of s.units.slice(n)) expect(u.x).toBeGreaterThan(40);
      }
      most = Math.max(most, s.units.length);
    }
    expect(sizes.slice(0, 4)).toEqual([30, 40, 50, 60]);
    expect(ring + 30 + 40 + 50 + 60).toBeLessThan(WAR.units.cap.mobile);
    expect(sizes[4]).toBe(WAR.units.cap.mobile - (ring + 30 + 40 + 50 + 60));
    expect(most).toBe(WAR.units.cap.mobile);
  });
});

describe('the Brahmastra', () => {
  it('fires only at full charge, only once, and defeats every unit in its arc; a boss in it keeps hp ≥ 1', () => {
    const s = quiet('day10');
    s.car = initChariot(60, -10, 0);
    const behind: Unit = { id: 999, kind: 'foot', x: 30, z: -10, yaw: 0, hp: 1, state: 'advance', t: 0, cool: 0, hold: { x: 30, z: -10 }, ring: 0 };
    s.units.push(behind);
    const aim = { yaw: 0, pitch: 0 };
    s.brahmastra.charge = WAR.brahmastra.full - 1;
    expect(steps(s, 1, input({ aim, brahmastra: true })).map((x) => x.e.type)).not.toContain('brahmastra');
    expect(s.brahmastra.used).toBe(false);

    s.brahmastra.charge = WAR.brahmastra.full;
    const inArc = brahmastraTargets(s.car, 0, s.units).map((k) => s.units[k].id);
    expect(inArc).toHaveLength(16);
    const ev = steps(s, 1, input({ aim, brahmastra: true }));
    expect(ofType(ev, 'brahmastra')).toHaveLength(1);
    expect(ofType(ev, 'defeated').map((x) => x.e.unit).sort((p, q) => p - q)).toEqual([...inArc].sort((p, q) => p - q));
    for (const id of inArc) expect(s.units.find((u) => u.id === id)?.state).toBe('fallen');
    expect(behind.state).not.toBe('fallen');
    expect(s.defeated).toBe(16);
    expect(s.brahmastra).toMatchObject({ used: true, x: s.car.x, z: s.car.z, yaw: 0 });
    expect(s.boss.hp).toBe(60 - WAR.brahmastra.bossDamage * 60);

    s.brahmastra.charge = WAR.brahmastra.full;
    const hp = s.boss.hp;
    expect(ofType(steps(s, 30, input({ aim, brahmastra: true })), 'brahmastra')).toEqual([]);
    expect(s.boss.hp).toBe(hp);
  });

  it('its light eases up to 1 and back to 0, each over at least 0.6 s', () => {
    const s = quiet('day10');
    s.brahmastra.charge = WAR.brahmastra.full;
    let up = 0;
    let down = 0;
    let prev = 0;
    let peak = 0;
    for (let k = 0; k < 240; k++) {
      steps(s, 1, input({ brahmastra: k === 0 }));
      const l = s.brahmastra.light;
      peak = Math.max(peak, l);
      expect(Math.abs(l - prev)).toBeLessThanOrEqual(H / 0.6 + 1e-12);
      if (l > prev) up++;
      if (l < prev) down++;
      prev = l;
    }
    expect(up * H).toBeGreaterThanOrEqual(0.6);
    expect(down * H).toBeGreaterThanOrEqual(0.6);
    expect(peak).toBe(1);
    expect(prev).toBe(0);
  });

  it('day 17, in the wheel window: it takes Karna from 30 to 1, never to 0', () => {
    const s = quiet('day17');
    s.hp = 1e6;
    Object.assign(s.boss, { hp: 30, speed: 0 });
    s.rule.vulnerable = true;
    s.car = initChariot(s.boss.x - 20, s.boss.z, 0);
    s.brahmastra.charge = WAR.brahmastra.full;
    const ev = steps(s, 1, input({ aim: { yaw: 0, pitch: 0 }, brahmastra: true }));
    expect(ofType(ev, 'brahmastra')).toHaveLength(1);
    expect(s.boss.hp).toBe(1);
    expect(s.outcome).toBe('play');
  });

  it("a shield's first hit adds 1 to the charge", () => {
    const s = quiet('day10');
    s.car = initChariot(60, -10, 0);
    const west = s.units.reduce((a, u) => (u.x < a.x ? u : a));
    let ev: Timed[] = [];
    for (let k = 0; k < 60 && ofType(ev, 'hit').length === 0; k++) ev = ev.concat(steps(s, 1, input({ aim: aimAt(s, west), fire: k === 0 })));
    expect(ofType(ev, 'hit').map((x) => x.e.unit)).toEqual([west.id]);
    expect(west.hp).toBe(WAR.units.shield.hp - 1);
    expect(s.brahmastra.charge).toBe(1);
  });
});

describe('the Chakra', () => {
  it('goes from chakra-start to chakra after its wind-up, within one substep, once, and defeats every unit in reach', () => {
    const s = quiet('day10');
    s.hp = 1e6;
    s.car = initChariot(76, -10, 0);
    const inReach = chakraTargets(s.car, s.units).map((k) => s.units[k].id);
    expect(inReach).toHaveLength(16);
    const ev = steps(s, 200, input({ chakra: true }));
    const start = ofType(ev, 'chakra-start');
    const done = ofType(ev, 'chakra');
    expect(start).toHaveLength(1);
    expect(done).toHaveLength(1);
    expect(Math.abs(done[0].t - start[0].t - WAR.chakra.windup)).toBeLessThanOrEqual(H);
    expect(ofType(ev, 'defeated').map((x) => x.e.unit).sort((p, q) => p - q)).toEqual([...inReach].sort((p, q) => p - q));
    expect(s.boss.hp).toBe(60 - WAR.chakra.bossDamage * 60);
    expect(s.chakra).toMatchObject({ used: true, windup: null });
  });

  it('is unavailable on day 17, where a request does nothing', () => {
    const s = quiet('day17');
    expect(s.chakra.available).toBe(false);
    const ev = steps(s, 200, input({ chakra: true }));
    expect(ev.filter((x) => x.e.type === 'chakra-start' || x.e.type === 'chakra')).toEqual([]);
    expect(s.chakra).toMatchObject({ used: false, windup: null, light: 0 });
    expect(quiet('day10').chakra.available).toBe(true);
    expect(quiet('day14').chakra.available).toBe(true);
  });
});

describe('enemy arrows', () => {
  it("an archer's arrow does not move for 1.0 s and then flies; the engine never changes tele", () => {
    const s = quiet('day10');
    s.units.push({ id: 500, kind: 'archer', x: s.car.x + 30, z: s.car.z, yaw: Math.PI, hp: 1, state: 'advance', t: 0, cool: 0, hold: null, ring: 0 });
    steps(s, 1);
    expect(s.enemyArrows).toHaveLength(1);
    const a = s.enemyArrows[0];
    const at = { x: a.x, y: a.y, z: a.z };
    expect(a.tele).toBe(WAR.units.archer.telegraph);
    for (let k = 1; k < 60; k++) {
      steps(s, 1);
      expect(a.tele).toBeCloseTo(WAR.units.archer.telegraph - k * H, 12);
      expect({ x: a.x, y: a.y, z: a.z }).toEqual(at);
      expect(a.life).toBe(WAR.enemyArrow.life);
    }
    steps(s, 1);
    expect(a.tele).toBe(0);
    expect(a.x).not.toBe(at.x);
    expect(a.life).toBeLessThan(WAR.enemyArrow.life);
  });

  it('an arrow in flight ends on the hull and costs its damage; grace covers a second one', () => {
    const s = quiet('day10');
    const m = hullMid(s.car);
    const y = groundHeight(s.car.x, s.car.z) + 1.2;
    const at = (dz: number): EnemyArrow => ({ x: m.x, y, z: m.z + dz, vx: 0, vy: 0, vz: -30, life: 3, tele: 0, dmg: 5 });
    s.enemyArrows.push(at(0.4), at(0.45));
    const ev = steps(s, 1);
    expect(ofType(ev, 'player-hit').map((x) => x.e.dmg)).toEqual([5]);
    expect(s.hp).toBe(WAR.player.hp - 5);
    expect(s.enemyArrows).toEqual([]);
    expect(s.grace).toBe(WAR.player.hitGrace);
  });

  it(`a Vijaya volley: 5 arrows at Karna's bow, tele 1.2, a 20° fan; it waits while they would pass ${ENEMY_ARROW_CAP}`, () => {
    const s = quiet('day17');
    s.hp = 1e6;
    const ev = steps(s, 4 * 60);
    expect(ofType(ev, 'enemy-volley')).toHaveLength(1);
    expect(s.enemyArrows).toHaveLength(5);
    const bow = { x: s.boss.x, y: groundHeight(s.boss.x, s.boss.z) + s.boss.y, z: s.boss.z };
    const yaws = s.enemyArrows.map((a) => angleDiff(yawOf({ x: a.vx, z: a.vz }), yawOf({ x: s.enemyArrows[0].vx, z: s.enemyArrows[0].vz })));
    for (const a of s.enemyArrows) {
      expect(a).toMatchObject({ tele: expect.closeTo(1.2, 12), dmg: WAR.vijaya.damage });
      expect(a.x).toBeCloseTo(bow.x, 9);
      expect(a.y).toBeCloseTo(bow.y, 9);
      expect(a.z).toBeCloseTo(bow.z, 9);
    }
    expect((Math.max(...yaws) - Math.min(...yaws)) / DEG).toBeCloseTo(20, 6);

    const t = quiet('day17');
    const stuck = (): EnemyArrow => ({ x: -100, y: 50, z: -100, vx: 0, vy: 0, vz: 0, life: 3, tele: 1000, dmg: 0 });
    t.enemyArrows = Array.from({ length: ENEMY_ARROW_CAP - 4 }, stuck);
    expect(ofType(steps(t, 5 * 60), 'enemy-volley')).toEqual([]);
    expect(t.enemyArrows).toHaveLength(ENEMY_ARROW_CAP - 4);
    t.enemyArrows.pop();
    expect(ofType(steps(t, 1), 'enemy-volley')).toHaveLength(1);
    expect(t.enemyArrows).toHaveLength(ENEMY_ARROW_CAP);
  });
});

describe('after the end', () => {
  it('after won: 600 more substeps with the player at hp 1 and a live unit in reach return no events; arrows are gone', () => {
    const s = quiet('day10');
    s.hp = 1e6;
    thinRing(s, 4);
    s.boss.hp = 2;
    s.car = initChariot(s.boss.x - 25, s.boss.z, 0);
    let ev: Timed[] = [];
    for (let k = 0; k < 600 && s.outcome === 'play'; k++) {
      const e = steps(s, 1, input({ aim: aimAt(s, 'boss'), fire: true }));
      if (e.some((x) => x.e.type === 'won')) {
        expect(s.arrows).toEqual([]);
        expect(s.enemyArrows).toEqual([]);
      }
      ev = ev.concat(e);
    }
    expect(ofType(ev, 'won')).toEqual([{ t: s.t, e: { type: 'won', score: scoreOf(s) } }]);
    expect(scoreOf(s)).toBe(s.defeated * WAR.score.unit + WAR.score.boss + s.hp * WAR.score.hpPoint);
    const m = hullMid(s.car);
    s.units.push({ id: 700, kind: 'foot', x: m.x, z: m.z + 4, yaw: 0, hp: 1, state: 'engage', t: 0, cool: 0, hold: null, ring: 0 });
    s.hp = 1;
    const t = s.t;
    expect(steps(s, 600, input({ aim: aimAt(s, 'boss'), fire: true, chakra: true, brahmastra: true }))).toEqual([]);
    expect(s).toMatchObject({ outcome: 'won', hp: 1, t, arrows: [], enemyArrows: [] });
  });

  it('every fallen unit is gone within 1.5 s of its defeat, even when the win came 0.3 s after it; lights ease to 0', () => {
    const s = quiet('day10');
    const u = s.units[0];
    hitUnit(u, u.hp);
    s.chakra.light = 1;
    s.brahmastra.light = 1;
    steps(s, 18);
    s.boss.hp = 0;
    expect(ofType(steps(s, 1), 'won')).toHaveLength(1);
    steps(s, 90 - 19 - 1);
    expect(s.units).toContain(u);
    steps(s, 1);
    expect(s.units).not.toContain(u);
    steps(s, 60);
    expect(s.chakra.light).toBe(0);
    expect(s.brahmastra.light).toBe(0);
  });

  it("after lost: sunset the boss's hp is unchanged, and arrows in flight at the result are gone, telegraphing ones too", () => {
    const s = quiet('day14');
    for (const u of s.units) if (u.ring === 1) hitUnit(u, u.hp);
    s.car = initChariot(s.boss.x - 30, s.boss.z, 0);
    s.sun = H;
    s.arrows.push(fireGandiva(s.car, aimAt(s, 'boss')) as Arrow);
    s.enemyArrows.push({ x: 0, y: 5, z: 0, vx: 0, vy: 0, vz: 0, life: 3, tele: 1, dmg: 5 });
    const ev = steps(s, 1);
    expect(ev.map((x) => x.e)).toContainEqual({ type: 'lost', reason: 'sunset' });
    expect(s.arrows).toEqual([]);
    expect(s.enemyArrows).toEqual([]);
    expect(steps(s, 300, input({ aim: aimAt(s, 'boss'), fire: true }))).toEqual([]);
    expect(s.boss.hp).toBe(30);
    expect(s).toMatchObject({ outcome: 'lost', arrows: [], enemyArrows: [] });
  });
});

describe('the days', () => {
  it('day 10: the boss takes no Gandiva damage while more than 4 of ring 1 stand', () => {
    const s = quiet('day10');
    s.hp = 1e6;
    thinRing(s, 5);
    s.car = initChariot(s.boss.x - 30, s.boss.z, 0);
    const ev = steps(s, 6 * 60, (x) => input({ aim: aimAt(x, 'boss'), fire: true }));
    expect(ofType(ev, 'shot').length).toBeGreaterThan(10);
    expect(ofType(ev, 'boss-hit')).toEqual([]);
    expect(s.boss.hp).toBe(60);
    expect(s.rule.vulnerable).toBe(false);
    thinRing(s, 4);
    const open = steps(s, 3 * 60, (x) => input({ aim: aimAt(x, 'boss'), fire: true }));
    expect(ofType(open, 'boss-vulnerable').map((x) => x.e.on)).toEqual([true]);
    expect(ofType(open, 'boss-hit').length).toBeGreaterThan(3);
    expect(s.boss.hp).toBeLessThan(60);
  });

  it('day 14: lost "sunset" at t = 240 while the boss stands; vulnerable only once ring 1 is down', () => {
    const s = quiet('day14');
    expect(s.sun).toBe(240);
    expect(s.units.map((u) => u.ring).filter((r) => r === 1)).toHaveLength(20);
    expect(s.units.filter((u) => u.ring === 2)).toHaveLength(28);
    expect(s.units.filter((u) => u.ring === 3)).toHaveLength(36);
    const ev = steps(s, 250 * 60);
    expect(ofType(ev, 'lost').map((x) => x.e.reason)).toEqual(['sunset']);
    expect(Math.abs(ofType(ev, 'lost')[0].t - 240)).toBeLessThanOrEqual(H);
    expect(s.boss.hp).toBe(30);

    const v = quiet('day14');
    const ring1 = v.units.filter((u) => u.ring === 1);
    for (const u of ring1.slice(1)) hitUnit(u, u.hp);
    steps(v, 1);
    expect(v.rule.vulnerable).toBe(false);
    hitUnit(ring1[0], ring1[0].hp);
    expect(ofType(steps(v, 1), 'boss-vulnerable').map((x) => x.e.on)).toEqual([true]);
  });

  describe('day 17', () => {
    /** Day 17 with no waves, the chariot parked at the centre of Karna's circle, and the player beyond harm. */
    function duel(): WarState {
      const s = quiet('day17');
      s.hp = 1e6;
      s.car = initChariot(40, -10, 0);
      return s;
    }

    it('Gandiva hits alone take Karna from 100 to 30 and open the window; his hp is never below 1 outside it', () => {
      const s = duel();
      let ev: Timed[] = [];
      while (s.outcome === 'play' && s.t < 120 && !ev.some((x) => x.e.type === 'wheel-sunk')) {
        ev = ev.concat(steps(s, 1, (x) => input({ aim: aimAt(x, 'boss'), fire: true })));
        if (!s.rule.vulnerable) expect(s.boss.hp).toBeGreaterThanOrEqual(1);
      }
      expect(ofType(ev, 'boss-hit')).toHaveLength(70);
      expect(s.boss).toMatchObject({ hp: 30, speed: 0 });
      expect(s.rule.vulnerable).toBe(true);
      expect(ofType(ev, 'boss-vulnerable').map((x) => x.e.on)).toEqual([true]);
    });

    it('outside the window his hp floors at 1: a hit at hp 1 does not finish him', () => {
      const s = duel();
      s.boss.hp = 1;
      const rider = { x: s.boss.x, y: groundHeight(s.boss.x, s.boss.z) + s.boss.y, z: s.boss.z };
      s.arrows.push({ x: rider.x - 0.5, y: rider.y, z: rider.z, vx: 30, vy: 0, vz: 0, life: 1 });
      const ev = steps(s, 1);
      expect(ofType(ev, 'boss-hit')).toHaveLength(1);
      expect(s.boss.hp).toBe(1);
      expect(s.outcome).toBe('play');
    });

    it('the window opens at hp ≤ 30 and lasts 20 s; after it, his hp is back to 40 and he moves on', () => {
      const s = duel();
      s.boss.hp = 31;
      let ev: Timed[] = [];
      let fired = false;
      while (s.t < 10 && !ev.some((x) => x.e.type === 'wheel-sunk')) {
        ev = ev.concat(steps(s, 1, (x) => input({ aim: aimAt(x, 'boss'), fire: !fired })));
        fired = true;
      }
      expect(ofType(ev, 'wheel-sunk')).toHaveLength(1);
      expect(s.boss.hp).toBe(30);
      let open = 0;
      const after = steps(s, 21 * 60, (x) => {
        if (x.rule.vulnerable) open++;
        return IDLE;
      });
      expect(KARNA.window).toBe(20);
      expect(open).toBe(20 * 60);
      expect(ofType(ev.concat(after), 'boss-vulnerable').map((x) => x.e.on)).toEqual([true, false]);
      expect(s.boss.hp).toBe(40);
      expect(s.boss.speed).toBe(9);
      expect(s.rule).toMatchObject({ vulnerable: false, wheelT: 0 });
    });
  });
});

describe('the bot', () => {
  const o: BotOpts = { accuracy: 0.6, useUltimates: true, steer: 'circle' };
  const cases = (['day10', 'day14', 'day17'] as const).flatMap((day) => [1, 2, 3].map((seed) => [day, seed] as const));
  it.each(cases)('Review Focus 4: accuracy 0.6, ultimates, circling, wins %s for seed %i within 300 s', BOT_TIMEOUT, (day, seed) => {
    const { s, floorKept } = play(day, seed, o, 300);
    expect(s.outcome).toBe('won');
    expect(s.t).toBeLessThanOrEqual(300);
    expect(floorKept).toBe(true);
  });

  it.each([1, 2, 3])('Review Focus 4: a phone player (charge, no aim, snap, fire only) wins day 10 for seed %i within 360 s', BOT_TIMEOUT, (seed) => {
    const { s } = play('day10', seed, { accuracy: 1, useUltimates: false, steer: 'charge' }, 360, { aim: null, snap: true, brahmastra: false, chakra: false });
    expect(s.outcome).toBe('won');
    expect(s.brahmastra.used).toBe(false);
    expect(s.chakra.used).toBe(false);
  });

  it('not trivial: with accuracy 0, parked, day 10 ends lost: fallen within 300 s', BOT_TIMEOUT, () => {
    const { s } = play('day10', 1, { accuracy: 0, useUltimates: false, steer: 'park' }, 300);
    expect(s.outcome).toBe('lost');
    expect(s.hp).toBeLessThanOrEqual(0);
    expect(s.boss.hp).toBe(60);
  });
});

describe('a wave never forms on the chariot, and a crowd never takes the battle in one frame (a-engine-1)', () => {
  /** The spot the first wave's first draw gives: where the old rule formed it, whatever the chariot. */
  function firstDraw(s: WarState): { x: number; z: number } {
    const rx = nextRand(s.rng);
    const rz = nextRand(rx.a);
    return { x: 60 + rx.v * 60, z: -70 + rz.v * 120 };
  }

  /** The day with no boss, rings or volleys in reach, the chariot parked at (x, z) and the first wave due next substep. */
  function parkedAt(day: DayId, seed: number, x: number, z: number): WarState {
    const s = initWar(day, seed, false);
    s.car = initChariot(x, z, 0);
    s.units.length = 0;
    s.boss.x = 500;
    s.boss.z = 500;
    s.rule.volley = 1e9;
    s.nextWave = H;
    return s;
  }

  const nearest = (s: WarState) => {
    const m = hullMid(s.car);
    return Math.min(...s.units.map((u) => Math.hypot(u.x - m.x, u.z - m.z)));
  };

  const runs = (['day10', 'day14', 'day17'] as const).flatMap((day) => [1, 2, 3, 7, 11].map((seed) => [day, seed] as const));
  it.each(runs)('%s seed %i: parked on the first draw\'s spot and 4 m in front of it, the wave forms clear and lands no blow in its first 2 s', (day, seed) => {
    for (const off of [0, 4]) {
      const spot = firstDraw(initWar(day, seed, false));
      const s = parkedAt(day, seed, spot.x - off, spot.z);
      steps(s, 1);
      expect(s.units, `off ${off}`).toHaveLength(30);
      // The block is 8 across at 1.6 m, so its nearest unit is within 6 m of the spot it forms on.
      expect(nearest(s), `off ${off}`).toBeGreaterThanOrEqual(WAVE_CLEAR - 6);
      const hits = ofType(steps(s, 120), 'player-hit');
      expect(hits.filter((x) => x.e.dmg > MELEE_CAP), `off ${off}`).toEqual([]);
      expect(hits, `off ${off}`).toEqual([]);
      expect(s.hp).toBe(WAR.player.hp);
    }
  });

  it('wherever the chariot stands, in the wave box or round it, a wave forms at least WAVE_CLEAR from it', () => {
    for (let x = 50; x <= 130; x += 10) {
      for (let z = -80; z <= 60; z += 10) {
        for (const seed of [1, 2, 3]) {
          const s = parkedAt('day10', seed, x, z);
          steps(s, 1);
          expect(nearest(s), `${x},${z} seed ${seed}`).toBeGreaterThanOrEqual(WAVE_CLEAR - 6);
        }
      }
    }
  });

  /**
   * The first seed whose eight draws of the wave's spot all fall within WAVE_CLEAR of `m` (so the wave is pushed out), whose
   * last draw is more than 10 m inside that circle (so a wave left on it would show), and whose push-out lands on the
   * WAVE_CLEAR circle itself, not on the box's corner (r1-1).
   */
  function seedPushedOut(m: { x: number; z: number }): number {
    for (let seed = 1; seed < 400_000; seed++) {
      let rng = seed;
      let last = { x: 0, z: 0 };
      let allNear = true;
      for (let k = 0; k < 8 && allNear; k++) {
        const rx = nextRand(rng);
        const rz = nextRand(rx.a);
        rng = rz.a;
        last = { x: 60 + rx.v * 60, z: -70 + rz.v * 120 };
        allNear = Math.hypot(last.x - m.x, last.z - m.z) < WAVE_CLEAR;
      }
      if (!allNear || Math.hypot(last.x - m.x, last.z - m.z) > WAVE_CLEAR - 10) continue;
      const out = pushOut(last, m);
      if (Math.abs(Math.hypot(out.x - m.x, out.z - m.z) - WAVE_CLEAR) < 1e-6) return seed;
    }
    throw new Error('no seed found whose draws all fall near the chariot');
  }

  it('a spot that falls near the chariot on all eight draws is pushed out to WAVE_CLEAR: the wave forms there, the same on two runs (r1-1)', () => {
    const car = initChariot(90, -20, 0);
    const m = hullMid(car);
    const seed = seedPushedOut(m);
    const run = () => {
      const s = parkedAt('day10', seed, 90, -20);
      steps(s, 1);
      return s;
    };
    const [a, b] = [run(), run()];
    expect(a.units).toHaveLength(30);
    const cx = a.units.reduce((t, u) => t + u.x, 0) / a.units.length;
    const cz = a.units.reduce((t, u) => t + u.z, 0) / a.units.length;
    // The block stands up to 4.8 m behind its spot, away from the chariot: its middle is at WAVE_CLEAR plus about 2.4 m.
    expect(Math.hypot(cx - m.x, cz - m.z)).toBeGreaterThanOrEqual(WAVE_CLEAR);
    expect(Math.hypot(cx - m.x, cz - m.z)).toBeLessThanOrEqual(WAVE_CLEAR + 6);
    expect(nearest(a)).toBeGreaterThanOrEqual(WAVE_CLEAR - 6);
    expect(b.units).toEqual(a.units);
    expect(b.rng).toBe(a.rng);
  });

  it(`one substep's melee takes at most MELEE_CAP (${MELEE_CAP}): thirty foot blows that fall together take ${MELEE_CAP}, not 120`, () => {
    const s = quiet('day10');
    s.units.length = 0;
    const m = hullMid(s.car);
    const r = rightOf(s.car.yaw);
    const d = hullCircles(s.car.x, s.car.z, s.car.yaw)[1].r + 3.5;
    for (let k = 0; k < 30; k++) {
      const hold = { x: m.x + r.x * d, z: m.z + r.z * d };
      s.units.push({ id: 1000 + k, kind: 'foot', ...hold, yaw: 0, hp: 1, state: 'engage', t: 1, cool: 0, hold, ring: 0 });
    }
    const hits = ofType(steps(s, 1), 'player-hit');
    expect(hits.map((x) => x.e.dmg)).toEqual([MELEE_CAP]);
    expect(s.hp).toBe(WAR.player.hp - MELEE_CAP);
    expect(MELEE_CAP).toBeLessThan(WAR.player.hp / 4);
  });
});

describe('pushOut: a wave spot that falls near the chariot is moved WAVE_CLEAR out, inside the wave box (r1-1)', () => {
  const BOX = { x0: 60, x1: 120, z0: -70, z1: 50 };
  const CORNERS = [{ x: 60, z: -70 }, { x: 60, z: 50 }, { x: 120, z: -70 }, { x: 120, z: 50 }];
  const away = (p: { x: number; z: number }, m: { x: number; z: number }) => Math.hypot(p.x - m.x, p.z - m.z);
  const inBox = (p: { x: number; z: number }) => p.x >= BOX.x0 && p.x <= BOX.x1 && p.z >= BOX.z0 && p.z <= BOX.z1;

  it('a chariot mid-field: the spot lands exactly WAVE_CLEAR (30 m) from it, on the line through the chariot and the old spot', () => {
    // A 3-4-5 line: 5 m off along (0.6, 0.8), so the new spot is 18 m and 24 m from the chariot, 30 m in all.
    const m = { x: 80, z: -10 };
    const out = pushOut({ x: 83, z: -6 }, m);
    expect(out.x).toBeCloseTo(98, 9);
    expect(out.z).toBeCloseTo(14, 9);
    expect(away(out, m)).toBeCloseTo(30, 9);
    // Straight along an axis, either way.
    expect(pushOut({ x: 95, z: -10 }, { x: 100, z: -10 })).toEqual({ x: 70, z: -10 });
    expect(pushOut({ x: 100, z: 0 }, { x: 100, z: 20 })).toEqual({ x: 100, z: -10 });
    // On the spot itself the push goes east.
    expect(pushOut({ x: 80, z: -10 }, { x: 80, z: -10 })).toEqual({ x: 110, z: -10 });
  });

  it('a spot WAVE_CLEAR away that lies inside the box is kept, not swapped for a corner by rounding (the last re-review)', () => {
    // Without a tolerance a spot built exactly 30 m away tests as 29.999999999999996 in about a third of the pushes and goes to the far corner.
    let checked = 0;
    for (let mx = 66; mx <= 114; mx += 3) for (let mz = -60; mz <= 40; mz += 5) for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8 + 0.1;
      const m = { x: mx, z: mz };
      const p = { x: mx + 4 * Math.cos(a), z: mz + 4 * Math.sin(a) };
      const want = { x: mx + WAVE_CLEAR * Math.cos(a), z: mz + WAVE_CLEAR * Math.sin(a) };
      if (!inBox(want)) continue;
      const out = pushOut(p, m);
      expect(out.x, `${mx},${mz},${k}`).toBeCloseTo(want.x, 9);
      expect(out.z, `${mx},${mz},${k}`).toBeCloseTo(want.z, 9);
      checked++;
    }
    expect(checked, 'the sweep reaches a good number of in-box pushes').toBeGreaterThan(300);
  });

  it('a push that would leave the box and fall short of WAVE_CLEAR goes to the box corner farthest from the chariot', () => {
    // The chariot near a corner, the spot between it and that corner: the push runs out of the box.
    expect(pushOut({ x: 118, z: 48 }, { x: 115, z: 45 })).toEqual({ x: 60, z: -70 });
    expect(pushOut({ x: 62, z: -68 }, { x: 65, z: -65 })).toEqual({ x: 120, z: 50 });
    expect(pushOut({ x: 62, z: 48 }, { x: 65, z: 45 })).toEqual({ x: 120, z: -70 });
    expect(pushOut({ x: 118, z: -68 }, { x: 115, z: -65 })).toEqual({ x: 60, z: 50 });
    // The chariot at an east corner, on the spot: east is outside the box, and the far corner is the opposite one.
    expect(pushOut({ x: 120, z: 50 }, { x: 120, z: 50 })).toEqual({ x: 60, z: -70 });
    expect(pushOut({ x: 120, z: -70 }, { x: 120, z: -70 })).toEqual({ x: 60, z: 50 });
    // Beside the east edge, on the spot: the same.
    expect(pushOut({ x: 110, z: 0 }, { x: 110, z: 0 })).toEqual({ x: 60, z: -70 });
    // At a west corner, on the spot, east is inside the box: 30 m east of the chariot.
    expect(pushOut({ x: 60, z: 50 }, { x: 60, z: 50 })).toEqual({ x: 90, z: 50 });
    expect(pushOut({ x: 60, z: -70 }, { x: 60, z: -70 })).toEqual({ x: 90, z: -70 });
  });

  it('a chariot outside the box: a push that the box clamps but that is still WAVE_CLEAR away is kept clamped', () => {
    const m = { x: 50, z: 80 };
    const out = pushOut({ x: 61, z: 55 }, m);
    expect(out.z).toBe(BOX.z1);
    expect(inBox(out)).toBe(true);
    expect(away(out, m)).toBeGreaterThanOrEqual(WAVE_CLEAR);
    expect(CORNERS).not.toContainEqual(out);
  });

  it('over a grid of chariots (in the box and round it) and spots nearer than WAVE_CLEAR: always inside the box, always WAVE_CLEAR away; both ways are taken', () => {
    let onCircle = 0;
    let corner = 0;
    let n = 0;
    for (let x = 20; x <= 160; x += 10) {
      for (let z = -100; z <= 80; z += 10) {
        for (let i = 0; i <= 6; i++) {
          for (let j = 0; j <= 6; j++) {
            const p = { x: BOX.x0 + (i * (BOX.x1 - BOX.x0)) / 6, z: BOX.z0 + (j * (BOX.z1 - BOX.z0)) / 6 };
            const m = { x, z };
            if (away(p, m) >= WAVE_CLEAR) continue;
            const out = pushOut(p, m);
            n++;
            expect(inBox(out), `${x},${z} from ${p.x},${p.z}`).toBe(true);
            expect(away(out, m), `${x},${z} from ${p.x},${p.z}`).toBeGreaterThanOrEqual(WAVE_CLEAR - 1e-9);
            if (CORNERS.some((c) => c.x === out.x && c.z === out.z)) corner++;
            else onCircle++;
          }
        }
      }
    }
    expect(n).toBeGreaterThan(1000);
    expect(onCircle).toBeGreaterThan(100);
    expect(corner).toBeGreaterThan(100);
  });
});

describe('the war rules\' tuned numbers are pinned (r1-1)', () => {
  // A deliberate tuning check: the other tests read these constants, so they move with a change. Change these on purpose,
  // with the balance and the playtest the change needs (the owner's list: SEPARATION is the knob), and change them here.
  it('WAVE_CLEAR is 30 m, MELEE_CAP is 12 hit points and SEPARATION is 1.0 m', () => {
    expect(WAVE_CLEAR).toBe(30);
    expect(MELEE_CAP).toBe(12);
    expect(SEPARATION).toBe(1.0);
  });
});

describe('a crowd of several waves presses on a parked chariot and keeps its spacing (r1-6)', () => {
  const closest = (us: readonly Unit[]) => {
    let best = Infinity;
    for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) best = Math.min(best, Math.hypot(us[i].x - us[j].x, us[i].z - us[j].z));
    return best;
  };

  it.each([1, 2, 3])('chariot parked 20 m west of the wave box, hp pinned, 110 s of day 14, seed %i: no two wave units come within 0.65 m', BOT_TIMEOUT, (seed) => {
    const s = initWar('day14', seed, false);
    s.car = initChariot(40, -10, 0);
    s.boss.x = 500;
    s.boss.z = 500;
    s.hp = 1e9;
    let sampled = 0;
    let mostEngaged = 0;
    for (let k = 1; k <= 110 * 60; k++) {
      stepWar(s, IDLE, H);
      // Every second from 30 s on: the units that stand in reach (a unit still walking may brush a slower one for a moment).
      if (k % 60 === 0 && k >= 30 * 60) {
        const engaged = s.units.filter((u) => !u.hold && u.state === 'engage');
        expect(closest(engaged), `t ${k / 60} s`).toBeGreaterThanOrEqual(0.65);
        mostEngaged = Math.max(mostEngaged, engaged.length);
        sampled++;
      }
    }
    expect(s.outcome).toBe('play');
    expect(sampled).toBe(81);
    expect(mostEngaged).toBeGreaterThanOrEqual(100);
    const wave = s.units.filter((u) => !u.hold && u.state !== 'fallen');
    expect(wave.length).toBeGreaterThanOrEqual(200);
    expect(closest(wave)).toBeGreaterThanOrEqual(0.65);
  });
});

describe('day 17\'s wheel window, 20 s, is open to a touch player (a-engine-3)', () => {
  /** A touch player: aims with accuracy 0.8, snap on, one tap every 0.45 s, the Brahmastra kept for the sunk wheel. */
  function touch(seed: number) {
    const s = initWar('day17', seed, false);
    let n = 0;
    while (s.outcome === 'play' && s.t < 300) {
      const b = botInput(s, { accuracy: 0.8, useUltimates: true, steer: 'circle' });
      stepWar(s, { ...b, fire: b.brahmastra || n % 27 === 0, snap: true }, H);
      n++;
    }
    return s;
  }

  it.each([1, 2, 3, 4, 5])('a touch player (accuracy 0.8, snap, a tap every 0.45 s, the Brahmastra kept for the window) wins day 17, seed %i', BOT_TIMEOUT, (seed) => {
    const s = touch(seed);
    expect(s.outcome).toBe('won');
    expect(s.brahmastra.used).toBe(true);
  });

  it.each([1, 2, 3, 4, 5])('the Brahmastra fired as soon as it is charged (accuracy 0.8) still wins day 17, seed %i', BOT_TIMEOUT, (seed) => {
    const { s } = play('day17', seed, { accuracy: 0.8, useUltimates: false, steer: 'circle' }, 300, { brahmastra: true });
    expect(s.outcome).toBe('won');
    expect(s.brahmastra.used).toBe(true);
  });
});

/** A unit of `kind` standing (held) `d` m straight ahead of the chariot's bow. */
function ahead(s: WarState, kind: Unit['kind'], d: number, id: number): Unit {
  const b = bowPoint(s.car);
  const f = forward(s.car.yaw);
  const x = b.x + f.x * d;
  const z = b.z + f.z * d;
  const u: Unit = { id, kind, x, z, yaw: 0, hp: WAR.units[kind].hp, state: 'engage', t: 0, cool: 99, hold: { x, z }, ring: 0 };
  s.units.push(u);
  return u;
}

/** Fires one shot at `u` and steps until it is struck (at most 1 s); returns the events. */
function shootAt(s: WarState, u: Unit): Timed[] {
  let ev: Timed[] = [];
  for (let k = 0; k < 60 && !ev.some((x) => (x.e.type === 'hit' || x.e.type === 'defeated') && x.e.unit === u.id); k++) {
    ev = ev.concat(steps(s, 1, input({ aim: aimAt(s, u), fire: k === 0 })));
  }
  return ev;
}

describe('the step: cadence and copies', () => {
  it('fire held gives a shot every 21 substeps (0.35 s)', () => {
    const s = quiet('day10');
    const at: number[] = [];
    for (let k = 0; k < 106; k++) if (stepWar(s, input({ fire: true, aim: { yaw: Math.PI, pitch: 0.1 } }), H).some((e) => e.type === 'shot')) at.push(k);
    expect(at).toEqual([0, 21, 42, 63, 84, 105]);
  });

  it("the state never holds the caller's aim object, snapped or not", () => {
    for (const snap of [false, true]) {
      const s = quiet('day10');
      const aim = { yaw: Math.PI, pitch: 0.1 };
      steps(s, 1, input({ aim, snap }));
      expect(s.aim).toEqual(aim);
      expect(s.aim).not.toBe(aim);
    }
  });

  it('scoreOf: units only on a loss; on a win at hp ≤ 0 the hp adds nothing', () => {
    const s = quiet('day10');
    s.defeated = 3;
    s.outcome = 'lost';
    expect(scoreOf(s)).toBe(3 * WAR.score.unit);
    s.outcome = 'won';
    s.hp = -5;
    expect(scoreOf(s)).toBe(3 * WAR.score.unit + WAR.score.boss);
    s.hp = 7;
    expect(scoreOf(s)).toBe(3 * WAR.score.unit + WAR.score.boss + 7 * WAR.score.hpPoint);
  });
});

describe('waves: cadence, sizes and the cap', () => {
  it('on desktop: every 25 s from the first, 30, 40, 50, 60, then 60 again', () => {
    const s = initWar('day10', 4, false);
    s.hp = 1e9;
    const at: number[] = [];
    const sizes: number[] = [];
    while (s.t < 151 && s.outcome === 'play') {
      const n = s.units.length;
      const w = s.wave;
      stepWar(s, IDLE, H);
      if (s.wave > w) {
        at.push(s.t);
        sizes.push(s.units.length - n);
      }
    }
    expect(at.length).toBe(6);
    at.forEach((t, k) => expect(Math.abs(t - (25 + 25 * k))).toBeLessThanOrEqual(H));
    for (let k = 1; k < at.length; k++) expect(Math.abs(at[k] - at[k - 1] - 25)).toBeLessThan(1e-6);
    expect(sizes).toEqual([30, 40, 50, 60, 60, 60]);
  });

  it('fallen units still count against the cap until they are pruned', () => {
    const s = initWar('day10', 4, true);
    s.hp = 1e9;
    while (s.t < 124.5 && s.outcome === 'play') stepWar(s, IDLE, H);
    expect(s.outcome).toBe('play');
    expect(s.wave).toBe(4);
    const before = s.units.length;
    expect(before).toBe(16 + 30 + 40 + 50 + 60);
    let k = 0;
    for (const u of s.units) if (u.ring === 0 && k < 5 && hitUnit(u, u.hp)) k++;
    while (s.wave === 4 && s.outcome === 'play') stepWar(s, IDLE, H);
    expect(s.units.filter((u) => u.state === 'fallen')).toHaveLength(5);
    expect(s.units.length).toBe(WAR.units.cap.mobile);
  });
});

describe('the Brahmastra: charge and aim', () => {
  it('a hit that defeats a unit adds 1; the charge never passes full', () => {
    const s = quiet('day10');
    const u = ahead(s, 'foot', 30, 800);
    expect(ofType(shootAt(s, u), 'defeated').map((x) => x.e.unit)).toEqual([u.id]);
    expect(s.brahmastra.charge).toBe(1);
    s.brahmastra.charge = WAR.brahmastra.full;
    const v = ahead(s, 'shield', 30, 801);
    expect(ofType(shootAt(s, v), 'hit').map((x) => x.e.unit)).toEqual([v.id]);
    expect(s.brahmastra.charge).toBe(WAR.brahmastra.full);
    // The shield-bearer's second hit defeats it: a 'defeated' event at full charge leaves the charge full too.
    expect(ofType(shootAt(s, v), 'defeated').map((x) => x.e.unit)).toEqual([v.id]);
    expect(s.brahmastra.charge).toBe(WAR.brahmastra.full);
  });

  it('it records the aim yaw, not the heading, and once spent no hit charges it again', () => {
    const s = quiet('day10');
    s.car = initChariot(60, -10, 0);
    s.brahmastra.charge = WAR.brahmastra.full;
    steps(s, 1, input({ aim: { yaw: 0.5, pitch: 0 }, brahmastra: true }));
    expect(s.brahmastra).toMatchObject({ used: true, yaw: 0.5, x: s.car.x, z: s.car.z });
    steps(s, 60);
    expect(s.brahmastra.charge).toBe(0);
    const u = ahead(s, 'foot', 20, 802);
    expect(ofType(shootAt(s, u), 'defeated')).toHaveLength(1);
    expect(s.brahmastra.charge).toBe(0);
  });

  it('a non-finite aim yaw does not spend it', () => {
    const s = quiet('day10');
    s.brahmastra.charge = WAR.brahmastra.full;
    expect(steps(s, 1, input({ aim: { yaw: Number.NaN, pitch: 0 }, brahmastra: true }))).toEqual([]);
    expect(s.brahmastra).toMatchObject({ used: false, charge: WAR.brahmastra.full, light: 0 });
  });
});

describe('the Chakra: light, the end, the boss', () => {
  it('its light eases up to 1 and back to 0, each over at least 0.6 s', () => {
    const s = quiet('day10');
    let up = 0;
    let down = 0;
    let prev = 0;
    let peak = 0;
    for (let k = 0; k < 300; k++) {
      steps(s, 1, input({ chakra: k === 0 }));
      const l = s.chakra.light;
      expect(Math.abs(l - prev)).toBeLessThanOrEqual(H / 0.6 + 1e-12);
      if (l > prev) up++;
      if (l < prev) down++;
      peak = Math.max(peak, l);
      prev = l;
    }
    expect(up * H).toBeGreaterThanOrEqual(0.6);
    expect(down * H).toBeGreaterThanOrEqual(0.6);
    expect(peak).toBe(1);
    expect(prev).toBe(0);
  });

  it('a result during the wind-up leaves no wind-up', () => {
    const s = quiet('day10');
    steps(s, 10, input({ chakra: true }));
    expect(s.chakra.windup).not.toBeNull();
    s.boss.hp = 0;
    expect(ofType(steps(s, 1), 'won')).toHaveLength(1);
    expect(s.chakra.windup).toBeNull();
    expect(ofType(steps(s, 200), 'chakra')).toEqual([]);
  });

  it('on a boss at hp 1 it leaves hp 1', () => {
    const s = quiet('day10');
    s.hp = 1e6;
    s.car = initChariot(76, -10, 0);
    s.boss.hp = 1;
    expect(ofType(steps(s, 120, input({ chakra: true })), 'chakra')).toHaveLength(1);
    expect(s.boss.hp).toBe(1);
    expect(s.outcome).toBe('play');
  });
});

describe('enemy arrows: height, ground and life', () => {
  /** An arrow in flight 0.4 m beside the hull's middle at height `y`, flying across it. */
  const across = (s: WarState, y: number): EnemyArrow => {
    const m = hullMid(s.car);
    return { x: m.x, y, z: m.z + 0.4, vx: 0, vy: 0, vz: -30, life: 3, tele: 0, dmg: 5 };
  };

  it('an arrow just above the hull band passes over; one just inside it is struck', () => {
    const s = quiet('day10');
    const band = groundHeight(s.car.x, s.car.z) + 1.2 + WAR.enemyArrow.hitR;
    s.enemyArrows.push(across(s, band + 0.01));
    expect(steps(s, 1)).toEqual([]);
    expect(s.enemyArrows).toHaveLength(1);
    s.enemyArrows = [across(s, band - 0.01)];
    expect(ofType(steps(s, 1), 'player-hit')).toHaveLength(1);
  });

  it('on the pavilion mound the hull is struck at the ground there + 1.2, not at 1.2 above y = 0', () => {
    const high = quiet('day10');
    high.car = initChariot(PAVILION.x - 1.6, PAVILION.z, 0);
    const ground = groundHeight(high.car.x, high.car.z);
    expect(ground).toBeGreaterThan(2.9);
    high.enemyArrows.push(across(high, ground + 1.2));
    expect(ofType(steps(high, 1), 'player-hit')).toHaveLength(1);
    const low = quiet('day10');
    low.car = initChariot(PAVILION.x - 1.6, PAVILION.z, 0);
    low.enemyArrows.push(across(low, 1.2));
    expect(steps(low, 1)).toEqual([]);
  });

  it('a falling arrow ends at the ground, and one whose life is spent ends in the air', () => {
    const s = quiet('day10');
    const x = s.car.x - 30;
    s.enemyArrows.push({ x, y: groundHeight(x, s.car.z) + 0.05, z: s.car.z, vx: 0, vy: -10, vz: 0, life: 3, tele: 0, dmg: 5 });
    steps(s, 1);
    expect(s.enemyArrows).toEqual([]);
    const air = (life: number): EnemyArrow => ({ x, y: 50, z: s.car.z, vx: 0, vy: 0, vz: 0, life, tele: 0, dmg: 5 });
    s.enemyArrows.push(air(H), air(3 * H));
    steps(s, 1);
    expect(s.enemyArrows.map((a) => a.life)).toEqual([expect.closeTo(2 * H, 12)]);
  });
});

describe('after the end: within one call, and every step after', () => {
  it('stepWar(dt 0.05) with the win on substep 1 and a blow due on substep 2 sends only won', () => {
    const s = quiet('day10');
    s.hp = 1;
    s.boss.hp = 0;
    const m = hullMid(s.car);
    s.units.push({ id: 900, kind: 'foot', x: m.x, z: m.z + 4, yaw: 0, hp: 1, state: 'engage', t: 0, cool: 0.025, hold: null, ring: 0 });
    expect(stepWar(s, IDLE, 0.05)).toEqual([{ type: 'won', score: scoreOf(s) }]);
    expect(s.hp).toBe(1);
    expect(s.t).toBeCloseTo(H, 12);
  });

  it('a win and a loss on the same substep send only won', () => {
    const s = quiet('day10');
    s.boss.hp = 0;
    s.hp = 0;
    expect(stepWar(s, IDLE, H)).toEqual([{ type: 'won', score: scoreOf(s) }]);
    expect(s.outcome).toBe('won');
  });

  it('arrows put in the air after the result are gone on the next step', () => {
    const s = quiet('day10');
    s.boss.hp = 0;
    steps(s, 1);
    expect(s.outcome).toBe('won');
    s.arrows.push(fireGandiva(s.car, { yaw: 0, pitch: 0.1 }) as Arrow);
    s.enemyArrows.push({ x: 0, y: 5, z: 0, vx: 0, vy: 0, vz: 0, life: 3, tele: 1, dmg: 5 });
    expect(steps(s, 1)).toEqual([]);
    expect(s.arrows).toEqual([]);
    expect(s.enemyArrows).toEqual([]);
  });
});

describe("the days' geometry and Karna's aim", () => {
  it('the bosses stand at their posts with their rings round them', () => {
    const ten = quiet('day10');
    expect(ten.boss).toMatchObject({ kind: 'bhishma', x: 90, z: -10, hp: 60, max: 60 });
    expect(ten.units).toHaveLength(16);
    for (const u of ten.units) expect(Math.hypot(u.x - 90, u.z + 10)).toBeCloseTo(8, 9);
    const fourteen = quiet('day14');
    expect(fourteen.boss).toMatchObject({ kind: 'jayadratha', x: 110, z: 10, hp: 30, max: 30 });
    for (const [ring, radius, count] of [[1, 10, 20], [2, 16, 28], [3, 22, 36]] as const) {
      const r = fourteen.units.filter((u) => u.ring === ring);
      expect(r).toHaveLength(count);
      for (const u of r) expect(Math.hypot(u.x - 110, u.z - 10)).toBeCloseTo(radius, 9);
    }
    expect(quiet('day17').boss).toMatchObject({ kind: 'karna', hp: 100, max: 100, speed: 9 });
  });

  it('Karna drives round (40, −10) at radius 40 and 9 m/s', () => {
    const s = quiet('day17');
    s.hp = 1e6;
    for (let k = 0; k < 180; k++) {
      const from = { x: s.boss.x, z: s.boss.z };
      steps(s, 1);
      expect(Math.hypot(s.boss.x - 40, s.boss.z + 10)).toBeCloseTo(40, 9);
      expect(Math.hypot(s.boss.x - from.x, s.boss.z - from.z)).toBeCloseTo(9 * H, 6);
    }
  });

  it('a parked chariot takes a Vijaya arrow from nearly every volley', () => {
    const s = quiet('day17');
    s.hp = 1e6;
    s.car = initChariot(40, -10, 0);
    const ev = steps(s, 60 * 60);
    expect(ofType(ev, 'enemy-volley')).toHaveLength(15);
    expect(ofType(ev, 'player-hit').length).toBeGreaterThanOrEqual(13);
  });

  it("a parked chariot gets the fan's middle arrow aimed at its hull, within a degree", () => {
    const s = quiet('day17');
    s.hp = 1e6;
    s.car = initChariot(40, -10, 0);
    s.rule.volley = 0.02;
    for (let n = 0; s.enemyArrows.length === 0 && s.outcome === 'play' && n < 600; n++) steps(s, 1);
    expect(s.enemyArrows.length).toBeGreaterThan(0);
    const mid = s.enemyArrows[2];
    const m = hullMid(s.car);
    expect(Math.abs(angleDiff(yawOf({ x: mid.vx, z: mid.vz }), yawOf({ x: m.x - mid.x, z: m.z - mid.z })))).toBeLessThan(1 * DEG);
  });

  it("the volley's fan leads a moving chariot", () => {
    const s = quiet('day17');
    s.hp = 1e6;
    s.car = { ...initChariot(40, -10, -Math.PI / 2), vz: 8 };
    s.rule.volley = 0.02;
    const hold = input({ drive: { ...NO_INPUT, throttle: 0.6 } });
    for (let n = 0; s.enemyArrows.length === 0 && s.outcome === 'play' && n < 600; n++) steps(s, 1, hold);
    expect(s.enemyArrows.length).toBeGreaterThan(0);
    const mid = s.enemyArrows[2];
    const m = hullMid(s.car);
    const lead = angleDiff(yawOf({ x: mid.vx, z: mid.vz }), yawOf({ x: m.x - mid.x, z: m.z - mid.z }));
    // The chariot runs toward +z; seen from Karna in the east the lead swings the fan that way, by 27.5° here (the engine's
    // own value at this speed and range), so a lead from the telegraph or the flight alone, or half of it, fails.
    expect(Math.abs(Math.abs(lead) - 27.5 * DEG)).toBeLessThan(1.5 * DEG);
    expect(Math.sign(forward(yawOf({ x: mid.vx, z: mid.vz })).z - forward(yawOf({ x: m.x - mid.x, z: m.z - mid.z })).z)).toBe(1);
  });
});
