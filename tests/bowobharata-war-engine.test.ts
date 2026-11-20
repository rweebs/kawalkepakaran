// The battle engine and the three days (plan Task 5): stepped headless and seeded, with bots that play each day.
import { describe, it, expect } from 'vitest';
import { initChariot, NO_INPUT } from '../src/lib/bowobharata-game/drive';
import { hullMid } from '../src/lib/bowobharata-game/collide';
import { angleDiff, yawOf } from '../src/lib/bowobharata-game/geom';
import { groundHeight } from '../src/lib/bowobharata/stage-math';
import { WAR } from '../src/lib/bowobharata-war/tuning';
import { ENEMY_ARROW_CAP, hitUnit, type EnemyArrow, type Unit } from '../src/lib/bowobharata-war/units';
import { bowPoint, brahmastraTargets, chakraTargets, fireGandiva, snapAim, type Aim, type Arrow } from '../src/lib/bowobharata-war/weapons';
import { initWar, scoreOf, stepWar, type DayId, type WarEvent, type WarInput, type WarState } from '../src/lib/bowobharata-war/engine';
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
    for (let k = 0; k < 240; k++) {
      steps(s, 1, input({ brahmastra: k === 0 }));
      const l = s.brahmastra.light;
      expect(Math.abs(l - prev)).toBeLessThanOrEqual(H / 0.6 + 1e-12);
      if (l > prev) up++;
      if (l < prev) down++;
      prev = l;
    }
    expect(up * H).toBeGreaterThanOrEqual(0.6);
    expect(down * H).toBeGreaterThanOrEqual(0.6);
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
      while (s.t < 120 && !ev.some((x) => x.e.type === 'wheel-sunk')) {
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

    it('the window opens at hp ≤ 30 and lasts 12 s; after it, his hp is back to 40 and he moves on', () => {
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
      const after = steps(s, 13 * 60, (x) => {
        if (x.rule.vulnerable) open++;
        return IDLE;
      });
      expect(open).toBe(12 * 60);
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
