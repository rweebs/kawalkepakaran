// The war's units, their grid and the archers' arrows (plan Task 3): pure, seeded, stepped headless.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { initChariot, type ChariotState } from '../src/lib/bowobharata-game/drive';
import { hullCircles, hullMid } from '../src/lib/bowobharata-game/collide';
import { dist, yawOf, type XZ } from '../src/lib/bowobharata-game/geom';
import { WAR } from '../src/lib/bowobharata-war/tuning';
import { PAVILION, groundHeight } from '../src/lib/bowobharata/stage-math';
import { buildGrid, NeighbourHash } from '../src/lib/bowobharata-war/grid';
import {
  ENEMY_ARROW_CAP, SEPARATION, SPAWN_COOL, hitUnit, liveCount, prune, spawnRing, spawnWave, stepUnits,
  type EnemyArrow, type Unit, type UnitKind,
} from '../src/lib/bowobharata-war/units';

const H = 1 / 60;
const EPS = 1e-9;

function parked(x = 0, z = 0, yaw = 0): ChariotState {
  return initChariot(x, z, yaw);
}

/** The chariot driving a circle of radius r round (cx, cz) at speed v, at time t: its tangent is its heading. */
function circling(t: number, r = 20, v = 10, cx = 0, cz = 0): ChariotState {
  const w = v / r;
  const a = w * t;
  const s = initChariot(cx + r * Math.cos(a), cz - r * Math.sin(a), a + Math.PI / 2);
  s.vx = -v * Math.sin(a);
  s.vz = -v * Math.cos(a);
  return s;
}

function unit(kind: UnitKind, x: number, z: number, id = 0): Unit {
  return { id, kind, x, z, yaw: 0, hp: WAR.units[kind].hp, state: 'advance', t: 0, cool: 0, hold: null, ring: 0 };
}

function freshOut(): { arrows: EnemyArrow[]; damage: number; rng: number } {
  return { arrows: [], damage: 0, rng: 1 };
}

/** The smallest gap from any live unit to any hull circle's edge. */
function minGap(units: readonly Unit[], car: ChariotState): number {
  let best = Infinity;
  for (const c of hullCircles(car.x, car.z, car.yaw)) {
    for (const u of units) if (u.state !== 'fallen') best = Math.min(best, dist(u, c) - c.r);
  }
  return best;
}

describe('spawnWave', () => {
  it('returns 30 units with distinct ids and a deterministic layout per seed', () => {
    const from = { x: 40, z: 0 };
    const a = spawnWave(30, from, Math.PI, 7, 100, { foot: 0.6, archer: 0.2, shield: 0.2 });
    const b = spawnWave(30, from, Math.PI, 7, 100, { foot: 0.6, archer: 0.2, shield: 0.2 });
    const c = spawnWave(30, from, Math.PI, 8, 100, { foot: 0.6, archer: 0.2, shield: 0.2 });
    expect(a.units).toHaveLength(30);
    expect(new Set(a.units.map((u) => u.id)).size).toBe(30);
    expect(a.nextId).toBe(130);
    expect(a).toEqual(b);
    expect(a.rng).not.toBe(7);
    expect(c.units.map((u) => [u.x, u.z])).not.toEqual(a.units.map((u) => [u.x, u.z]));
    for (const u of a.units) {
      expect(u.hold).toBeNull();
      expect(u.ring).toBe(0);
      expect(u.hp).toBe(WAR.units[u.kind].hp);
      expect(dist(u, from)).toBeLessThan(15);
    }
    expect(a.units.filter((u) => u.kind === 'archer')).toHaveLength(6);
    expect(a.units.filter((u) => u.kind === 'shield')).toHaveLength(6);
    expect(spawnWave(0, from, 0, 7, 5, { foot: 1 })).toEqual({ units: [], rng: 7, nextId: 5 });
  });

  it('a negative or non-finite weight counts as 0, and the counts still sum to size', () => {
    const kinds = (mix: Partial<Record<UnitKind, number>>) => spawnWave(30, { x: 0, z: 0 }, 0, 7, 0, mix).units.map((u) => u.kind);
    expect(kinds({ foot: NaN, archer: 1 })).toEqual(Array(30).fill('archer'));
    expect(kinds({ foot: Infinity, shield: 2, archer: -1 })).toEqual(Array(30).fill('shield'));
    expect(kinds({ foot: NaN, archer: NaN })).toEqual(Array(30).fill('foot'));
    const mixed = kinds({ foot: 1, archer: NaN, shield: 1 });
    expect(mixed).toHaveLength(30);
    expect(mixed.filter((k) => k === 'shield')).toHaveLength(15);
    // Shares that are not whole numbers still sum to size (the largest remainders take the spare unit).
    const odd = spawnWave(31, { x: 0, z: 0 }, 0, 7, 0, { foot: 1, archer: NaN, shield: 1 }).units.map((u) => u.kind);
    expect(odd).toHaveLength(31);
    expect(odd.filter((k) => k === 'shield')).toHaveLength(16);
    expect(odd.filter((k) => k === 'foot')).toHaveLength(15);
  });
});

describe('stepUnits: keep-off', () => {
  it('no live unit comes within 3 m of a hull circle over 30 s, the chariot parked or driving a circle', { timeout: 20_000 }, () => {
    expect(WAR.units.keepOff).toBe(3);
    for (const drive of [false, true]) {
      let { units } = spawnWave(30, { x: 0, z: -12 }, -Math.PI / 2, 3, 0, { foot: 0.5, shield: 0.3, archer: 0.2 });
      units = units.concat(spawnRing(12, { x: 0, z: 0 }, 20, 'foot', 1, 30).units);
      const out = freshOut();
      let worst = Infinity;
      for (let k = 0; k < 30 * 60; k++) {
        const car = drive ? circling(k * H) : parked(0, 0, 0);
        stepUnits(units, car, H, out);
        worst = Math.min(worst, minGap(units, car));
      }
      expect(worst).toBeGreaterThanOrEqual(WAR.units.keepOff - EPS);
      expect(out.damage).toBeGreaterThan(0);
    }
  });

  it('a unit on the hull, even on its spine, is put out to keepOff', () => {
    const car = parked(0, 0, 0);
    const mid = hullMid(car);
    const units = [unit('foot', mid.x, mid.z), unit('foot', car.x + 0.5, car.z + 1)];
    stepUnits(units, car, H, freshOut());
    expect(minGap(units, car)).toBeGreaterThanOrEqual(WAR.units.keepOff - EPS);
  });
});

describe('stepUnits: melee', () => {
  it('a foot unit within reach deals 4 damage per 1.6 s', () => {
    const car = parked(0, 0, 0);
    const mid = hullMid(car);
    const units = [unit('foot', mid.x, mid.z + 1.45 + 3.5)];
    const out = freshOut();
    for (let k = 0; k < 16 * 60; k++) stepUnits(units, car, H, out);
    expect(out.damage).toBe(40);
    expect(units[0].state).toBe('engage');
  });

  it('a unit beyond reach strikes nothing', () => {
    const units = [unit('shield', 0, 30)];
    const out = freshOut();
    stepUnits(units, parked(), H, out);
    expect(out.damage).toBe(0);
    expect(units[0].state).toBe('advance');
  });

  it('a step of 0 changes nothing', () => {
    const car = parked(0, 0, 0);
    const units = [unit('foot', 0, 4.95), unit('archer', 0, 20)];
    const before = JSON.stringify(units);
    const out = freshOut();
    out.arrows.push({ x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, life: 3, tele: 0.5, dmg: 6 });
    stepUnits(units, car, 0, out);
    expect(JSON.stringify(units)).toBe(before);
    expect(out.damage).toBe(0);
    expect(out.arrows).toHaveLength(1);
    expect(out.arrows[0].tele).toBe(0.5);
  });
});

describe('stepUnits: archers and arrows', () => {
  it('an archer telegraphs 1.0 s before its arrow flies, fires no more than every 3.2 s, and its arrow carries dmg 5', { timeout: 20_000 }, () => {
    const car = parked(0, 0, 0);
    const units = [unit('archer', 0, 30)];
    const out = freshOut();
    const made: number[] = [];
    for (let k = 0; k < 20 * 60; k++) {
      const n = out.arrows.length;
      stepUnits(units, car, H, out);
      if (out.arrows.length > n) made.push(k);
    }
    expect(made.length).toBeGreaterThanOrEqual(5);
    for (let i = 1; i < made.length; i++) expect((made[i] - made[i - 1]) * H).toBeGreaterThanOrEqual(WAR.units.archer.every - EPS);
    for (const a of out.arrows) expect(a.dmg).toBe(5);

    const one = [unit('archer', 0, 30)];
    const o = freshOut();
    stepUnits(one, car, H, o);
    expect(o.arrows).toHaveLength(1);
    expect(o.arrows[0].tele).toBe(WAR.units.archer.telegraph);
    expect(one[0].cool).toBe(WAR.units.archer.every);
    for (let k = 1; k < 60; k++) {
      stepUnits(one, car, H, o);
      expect(o.arrows[0].tele).toBeGreaterThan(0);
    }
    stepUnits(one, car, H, o);
    expect(o.arrows[0].tele).toBe(0);
    expect(o.arrows).toHaveLength(1);
  });

  it('no archer starts a telegraph while out.arrows holds 160', () => {
    expect(ENEMY_ARROW_CAP).toBe(160);
    const units = [unit('archer', 0, 30, 0), unit('archer', 10, 30, 1), spawnRing(1, { x: 0, z: 0 }, 25, 'archer', 1, 2).units[0]];
    const out = freshOut();
    for (let i = 0; i < 159; i++) out.arrows.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 3, tele: 0, dmg: 5 });
    stepUnits(units, parked(), H, out);
    expect(out.arrows).toHaveLength(160);
    for (let k = 0; k < 600; k++) stepUnits(units, parked(), H, out);
    expect(out.arrows).toHaveLength(160);
  });

  it('counts down every arrow it holds, a Vijaya volley included, and never moves one', () => {
    const out = freshOut();
    const volley: EnemyArrow[] = [];
    for (let i = 0; i < 8; i++) volley.push({ x: i, y: 2, z: -i, vx: 30, vy: 4, vz: -5, life: 3, tele: 1.2, dmg: WAR.vijaya.damage });
    out.arrows.push(...volley);
    out.arrows.push({ x: 5, y: 1, z: 5, vx: 1, vy: 1, vz: 1, life: 2, tele: 0, dmg: 5 });
    const where = JSON.stringify(out.arrows.map((a) => [a.x, a.y, a.z, a.vx, a.vy, a.vz, a.life, a.dmg]));
    const units: Unit[] = [];
    for (let k = 1; k < 72; k++) {
      stepUnits(units, parked(), H, out);
      for (const a of volley) expect(a.tele).toBeGreaterThan(0);
    }
    stepUnits(units, parked(), H, out);
    for (const a of out.arrows) expect(a.tele).toBe(0);
    stepUnits(units, parked(), 5, out);
    for (const a of out.arrows) expect(a.tele).toBe(0);
    expect(JSON.stringify(out.arrows.map((a) => [a.x, a.y, a.z, a.vx, a.vy, a.vz, a.life, a.dmg]))).toBe(where);
    const bad = freshOut();
    bad.arrows.push({ x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, life: 3, tele: -0.3, dmg: 5 });
    stepUnits(units, parked(), H, bad);
    expect(bad.arrows[0].tele).toBe(0);
    // The 1e-9 snap: a remainder under it is 0, one over it is not.
    const snap = freshOut();
    snap.arrows.push({ x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, life: 3, tele: 0.5 + 5e-10, dmg: 5 }, { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, life: 3, tele: 0.5 + 5e-9, dmg: 5 });
    stepUnits(units, parked(), 0.5, snap);
    expect(snap.arrows[0].tele).toBe(0);
    expect(snap.arrows[1].tele).toBeGreaterThan(0);
  });

  /**
   * Flies an archer's arrow after its telegraph (semi-implicit Euler at 1/60 s) and returns its closest 3D approach to
   * the point it should hit: the middle of the chariot moving on at constant velocity, AIM_UP over the ground there.
   */
  function miss(a: EnemyArrow, car: ChariotState): number {
    let { x, y, z, vy } = a;
    let t = a.tele;
    let best = Infinity;
    while (t < a.tele + a.life) {
      x += a.vx * H;
      z += a.vz * H;
      vy -= WAR.enemyArrow.gravity * H;
      y += vy * H;
      t += H;
      const m = hullMid({ x: car.x + car.vx * t, z: car.z + car.vz * t, yaw: car.yaw });
      best = Math.min(best, Math.hypot(x - m.x, y - (groundHeight(m.x, m.z) + 1.2), z - m.z));
    }
    return best;
  }

  it('aims at where the chariot will be: the arrow, flown after its telegraph, lands within hitR of the hull', () => {
    for (const v of [0, 8]) {
      const car = parked(0, 0, 0);
      car.vx = v;
      const units = [unit('archer', -10, 30)];
      const out = freshOut();
      stepUnits(units, car, H, out);
      expect(out.arrows[0].tele).toBe(WAR.units.archer.telegraph);
      expect(miss(out.arrows[0], car)).toBeLessThan(WAR.enemyArrow.hitR);
    }
  });

  it('rides the terrain: an archer on the mound looses from its bow over the ground, and aims over the ground at the lead point', () => {
    expect(groundHeight(PAVILION.x, PAVILION.z)).toBeGreaterThan(2);
    const onMound = [unit('archer', PAVILION.x, PAVILION.z)];
    const o1 = freshOut();
    stepUnits(onMound, parked(PAVILION.x, PAVILION.z + 30, 0), H, o1);
    expect(o1.arrows).toHaveLength(1);
    expect(o1.arrows[0].y).toBeCloseTo(groundHeight(PAVILION.x, PAVILION.z) + 1.4, 9);

    for (const v of [0, 6]) {
      const car = parked(PAVILION.x - 1.6, PAVILION.z, 0);
      car.vz = v;
      expect(hullMid(car).x).toBeCloseTo(PAVILION.x, 9);
      const units = [unit('archer', PAVILION.x - 5, PAVILION.z - 30)];
      const out = freshOut();
      stepUnits(units, car, H, out);
      expect(out.arrows[0].y).toBeCloseTo(groundHeight(units[0].x, units[0].z) + 1.4, 9);
      // The real error is the Euler step's floor (about 0.2 m); hitR (1.6) would let a half-applied terrain correction pass.
      expect(miss(out.arrows[0], car)).toBeLessThan(0.5);
    }
  });
});

describe('spawnRing and held units', () => {
  it('places 24 held units 8 m from the centre, evenly spaced', () => {
    const c = { x: 5, z: -3 };
    const r = spawnRing(24, c, 8, 'shield', 1, 0);
    expect(r.units).toHaveLength(24);
    expect(r.nextId).toBe(24);
    expect(new Set(r.units.map((u) => u.id)).size).toBe(24);
    const angles = r.units.map((u) => Math.atan2(-(u.z - c.z), u.x - c.x)).map((a) => (a + 2 * Math.PI) % (2 * Math.PI)).sort((p, q) => p - q);
    for (const u of r.units) {
      expect(dist(u, c)).toBeCloseTo(8, 9);
      expect(u.hold).toEqual({ x: u.x, z: u.z });
      expect(u.ring).toBe(1);
      expect(u.kind).toBe('shield');
    }
    for (let i = 0; i < 24; i++) {
      const next = i === 23 ? angles[0] + 2 * Math.PI : angles[i + 1];
      expect(next - angles[i]).toBeCloseTo((2 * Math.PI) / 24, 9);
    }
  });

  it('a held unit stays within 0.5 m of its anchor over 30 s while the chariot circles it at 20 m, and faces the chariot', { timeout: 20_000 }, () => {
    const c = { x: 0, z: 0 };
    const { units } = spawnRing(24, c, 8, 'shield', 1, 0);
    const out = freshOut();
    for (let k = 0; k < 30 * 60; k++) {
      const car = circling(k * H, 20, 10, c.x, c.z);
      stepUnits(units, car, H, out);
      for (const u of units) expect(dist(u, u.hold as XZ)).toBeLessThanOrEqual(0.5);
    }
    const car = circling(30, 20, 10, c.x, c.z);
    stepUnits(units, car, H, out);
    const u = units[0];
    const mid = hullMid(car);
    const toward = Math.atan2(-(mid.z - u.z), mid.x - u.x);
    expect(Math.abs(Math.atan2(Math.sin(u.yaw - toward), Math.cos(u.yaw - toward)))).toBeLessThan(0.6);
    expect(out.damage).toBe(0);
  });

  it('a held unit pushed off its anchor goes back once keepOff allows, and strikes only with the chariot in reach', () => {
    const { units } = spawnRing(1, { x: 0, z: 0 }, 8, 'foot', 1, 0);
    const u = units[0];
    u.x += 2;
    const out = freshOut();
    for (let k = 0; k < 3 * 60; k++) stepUnits(units, parked(-40, 0, 0), H, out);
    expect(dist(u, u.hold as XZ)).toBeLessThanOrEqual(0.5);
    expect(out.damage).toBe(0);
    const near = parked(u.x - 3.6 - 1.45 - 3.5, u.z, 0);
    stepUnits(units, near, H, out);
    expect(out.damage).toBe(WAR.units.foot.damage);
  });
});

describe('hitUnit, liveCount and prune', () => {
  it('a shield unit is defeated only on its last hit point (WAR.units.shield.hp hits)', () => {
    const u = unit('shield', 0, 0);
    expect(WAR.units.shield.hp).toBeGreaterThan(1);
    for (let k = 1; k < WAR.units.shield.hp; k++) expect(hitUnit(u, 1)).toBe(false);
    expect(hitUnit(u, 1)).toBe(true);
    expect(u.state).toBe('fallen');
    expect(hitUnit(u, 1)).toBe(false);
    expect(hitUnit(unit('foot', 0, 0), 1)).toBe(true);
  });

  it('a fallen unit is still there one substep before 1.5 s and pruned at 1.5 s; it never moves or strikes', () => {
    expect(WAR.units.fall + WAR.units.fade).toBe(1.5);
    const car = parked(0, 0, 0);
    const mid = hullMid(car);
    // Unit 0 stands 10 m beyond the stand-off, where a live unit would advance; unit 2 stands in reach, where a live
    // unit would strike.
    const units = [unit('foot', mid.x, mid.z + 14.95, 0), unit('foot', 0, 40, 1), unit('foot', mid.x, mid.z - 4.95, 2), unit('archer', 0, 30, 3)];
    hitUnit(units[0], 1);
    hitUnit(units[2], 1);
    hitUnit(units[3], 1);
    const at = { x: units[0].x, z: units[0].z };
    const out = freshOut();
    expect(liveCount(units)).toBe(1);
    for (let k = 0; k < 89; k++) stepUnits(units, car, H, out);
    prune(units);
    expect(units.map((u) => u.id)).toEqual([0, 1, 2, 3]);
    expect({ x: units[0].x, z: units[0].z }).toEqual(at);
    expect(out.damage).toBe(0);
    expect(out.arrows).toHaveLength(0); // a fallen archer in range makes no arrow
    stepUnits(units, car, H, out);
    prune(units);
    expect(units.map((u) => u.id)).toEqual([1]);
    expect(liveCount(units)).toBe(1);
    expect(liveCount([])).toBe(0);
  });
});

describe('buildGrid', () => {
  it('query returns exactly the units a brute-force radius check returns, over 200 random points', () => {
    const { units } = spawnWave(60, { x: 0, z: 0 }, 0.4, 11, 0, { foot: 1, archer: 1 });
    for (let i = 0; i < 10; i++) hitUnit(units[i * 5], 1);
    const grid = buildGrid(units);
    expect(grid.cell).toBe(4);
    let s = 12345;
    const rand = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
    const out: number[] = [];
    for (let i = 0; i < 200; i++) {
      const p = { x: (rand() - 0.5) * 40, z: (rand() - 0.5) * 40 };
      const r = rand() * 12;
      const got = [...grid.query(p, r, out)].sort((a, b) => a - b);
      const want = units.flatMap((u, k) => (u.state !== 'fallen' && dist(u, p) <= r ? [k] : []));
      expect(got).toEqual(want);
    }
    expect(buildGrid([]).query({ x: 0, z: 0 }, 100, out)).toEqual([]);
    expect(buildGrid(units, 2.5).cell).toBe(2.5);
  });

  it('a unit off the map (NaN or infinite) is never indexed and hides no good unit', () => {
    const units = [unit('foot', NaN, 0, 0), unit('foot', 1, 1, 1), unit('foot', Infinity, 2, 2), unit('foot', 3, -Infinity, 3), unit('foot', 2, NaN, 4)];
    const out: number[] = [];
    expect(buildGrid(units).query({ x: 1, z: 1 }, 1, out)).toEqual([1]);
    expect(buildGrid(units).query({ x: 0, z: 0 }, 1e9, out)).toEqual([1]);
  });

  it('units and query circles exactly on cell edges, negative edges included, at the default and another cell size', () => {
    for (const cell of [4, 2.5]) {
      const units: Unit[] = [];
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) units.push(unit('foot', i * cell, j * cell, units.length));
      units.push(unit('foot', -cell / 2, 2 * cell, units.length), unit('foot', 3 * cell, -cell - 1e-12, units.length + 1));
      const grid = buildGrid(units, cell);
      const out: number[] = [];
      for (const p of [{ x: 0, z: 0 }, { x: -cell, z: -2 * cell }, { x: cell, z: -cell }, { x: -cell / 2, z: cell }, { x: 2 * cell, z: -cell }]) {
        for (const r of [0, cell, 2 * cell, cell / 2, 1.5 * cell]) {
          const got = [...grid.query(p, r, out)].sort((a, b) => a - b);
          const want = units.flatMap((u, k) => (dist(u, p) <= r ? [k] : []));
          expect(got).toEqual(want);
        }
      }
    }
  });
});

describe('determinism', () => {
  it('over 600 frames, the same seed gives the same state', { timeout: 20_000 }, () => {
    const run = (seed: number) => {
      let { units, rng, nextId } = spawnWave(40, { x: 30, z: 10 }, Math.PI, seed, 0, { foot: 0.5, archer: 0.3, shield: 0.2 });
      const ring = spawnRing(10, { x: -10, z: 0 }, 9, 'archer', 1, nextId);
      units = units.concat(ring.units);
      const out = { arrows: [] as EnemyArrow[], damage: 0, rng };
      for (let k = 0; k < 600; k++) {
        stepUnits(units, circling(k * H, 15), H, out);
        if (k % 50 === 0) hitUnit(units[k % units.length], 1);
        prune(units);
      }
      return JSON.stringify({ units, out });
    };
    expect(run(21)).toBe(run(21));
    expect(run(21)).not.toBe(run(22));
  });
});

/** The smallest distance between two of `units`. */
function closestPair(units: readonly Unit[]): number {
  let best = Infinity;
  for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) best = Math.min(best, dist(units[i], units[j]));
  return best;
}

/** A mixed wave of 30 formed `d` m off the parked chariot's middle (and 3 m aside), facing it. */
function waveAt(car: ChariotState, d: number, seed: number): Unit[] {
  const m = hullMid(car);
  const from = { x: m.x + d, z: m.z + 3 };
  return spawnWave(30, from, yawOf({ x: m.x - from.x, z: m.z - from.z }), seed, 0, { foot: 6, shield: 2, archer: 2 }).units;
}

describe('a new wave strikes nothing before it can be seen (a-engine-1)', () => {
  it(`a wave formed in reach of the chariot neither strikes nor looses in its first SPAWN_COOL (${SPAWN_COOL} s), then does`, () => {
    expect(SPAWN_COOL).toBeGreaterThanOrEqual(0.5);
    const car = parked();
    const m = hullMid(car);
    const units = spawnWave(30, { x: m.x + 5, z: m.z }, Math.PI, 3, 0, { foot: 6, shield: 2, archer: 2 }).units;
    for (const u of units) expect(u.cool).toBe(SPAWN_COOL);
    const out = freshOut();
    for (let k = 1; k * H < SPAWN_COOL - EPS; k++) {
      stepUnits(units, car, H, out);
      expect(out.damage, `substep ${k}`).toBe(0);
      expect(out.arrows, `substep ${k}`).toHaveLength(0);
    }
    for (let k = 0; k < 3; k++) stepUnits(units, car, H, out);
    expect(out.damage).toBeGreaterThan(0);
    expect(out.arrows.length).toBeGreaterThan(0);
  });
});

describe('the spawn wait belongs to wave units, and it runs out while the unit walks (r1-2)', () => {
  it('held ring units start with no wait: they strike or loose the moment the chariot is in reach', () => {
    for (const kind of ['foot', 'shield', 'archer'] as const) {
      const { units } = spawnRing(12, { x: 0, z: 0 }, 9, kind, 1, 0);
      expect(units, kind).toHaveLength(12);
      for (const u of units) expect(u.cool, `${kind} ${u.id}`).toBe(0);
    }
  });

  it('a wave unit that walks 5 s or more to the chariot strikes on the substep it arrives in reach, not SPAWN_COOL later', () => {
    const car = parked();
    const m = hullMid(car);
    const { units } = spawnWave(1, { x: m.x + 22, z: m.z }, Math.PI, 3, 0, { foot: 1 }); // about 6 s of walking
    expect(units).toHaveLength(1);
    expect(units[0].cool).toBe(SPAWN_COOL);
    const out = freshOut();
    let arrived = -1;
    let struck = -1;
    for (let k = 1; k <= 20 * 60 && struck < 0; k++) {
      stepUnits(units, car, H, out);
      if (arrived < 0 && units[0].state === 'engage') arrived = k;
      if (out.damage > 0) struck = k;
    }
    // It walked: far longer than the wait it started with.
    expect(arrived * H).toBeGreaterThanOrEqual(5);
    expect(struck).toBe(arrived);
    expect(out.damage).toBe(WAR.units.foot.damage);
  });
});

describe('stepUnits: a wave keeps apart (b-3d-3, e-1)', () => {
  const cases = [[0, 0, 0], [10, -5, 1.2], [-20, 30, 2.5]].flatMap((c) => [8, 12, 16].map((d) => [...c, d] as const));
  it.each(cases)(`chariot parked at (%d, %d) yaw %d, a wave formed %d m off: after 5 s no two of its units are within 0.75 × SEPARATION (${SEPARATION} m), and after 10 s at least 24 stand in reach`, (x, z, yaw, d) => {
    const car = parked(x, z, yaw);
    for (const seed of [1, 7, 99]) {
      const units = waveAt(car, d, seed);
      const out = freshOut();
      for (let k = 0; k < 300; k++) stepUnits(units, car, H, out);
      expect(closestPair(units), `seed ${seed}`).toBeGreaterThanOrEqual(0.75 * SEPARATION);
      for (let k = 0; k < 300; k++) stepUnits(units, car, H, out);
      expect(closestPair(units), `seed ${seed}`).toBeGreaterThanOrEqual(0.75 * SEPARATION);
      // Spread along the hull, not pushed out of reach: the chariot-contact semantic holds.
      expect(units.filter((u) => u.state === 'engage').length, `seed ${seed}`).toBeGreaterThanOrEqual(24);
      expect(minGap(units, car)).toBeGreaterThanOrEqual(WAR.units.keepOff - 1e-6);
    }
  });

  it('two wave units on one spot part, and never further than the step allows in one substep', () => {
    const car = parked();
    const units = [unit('foot', 40, 0, 1), unit('foot', 40, 0, 2)];
    units[0].hold = null;
    stepUnits(units, car, H, freshOut());
    const d = dist(units[0], units[1]);
    expect(d).toBeGreaterThan(0);
    expect(d).toBeLessThanOrEqual(0.2 + 2 * WAR.units.foot.speed * H + 1e-9);
    for (let k = 0; k < 120; k++) stepUnits(units, car, H, freshOut());
    expect(dist(units[0], units[1])).toBeGreaterThanOrEqual(SEPARATION - 0.1);
  });

  it('held ring units stay exactly on their posts while a wave walks through the ring to the chariot', () => {
    const car = parked();
    const m = hullMid(car);
    const ring = spawnRing(16, m, 8, 'shield', 1, 100).units;
    const wave = spawnWave(30, { x: m.x + 14, z: m.z }, Math.PI, 5, 0, { foot: 1 }).units;
    const units = [...wave, ...ring];
    let closest = Infinity;
    for (let k = 0; k < 600; k++) {
      stepUnits(units, car, H, freshOut());
      for (const r of ring) {
        expect(r.x).toBe(r.hold!.x);
        expect(r.z).toBe(r.hold!.z);
        for (const w of wave) closest = Math.min(closest, dist(w, r));
      }
    }
    // The wave did come within the spacing of a held unit, so the posts were tested.
    expect(closest).toBeLessThan(SEPARATION);
    // And it steps out of them: after 10 s no wave unit stands within about 0.9 m of a guard (r1-2).
    for (const r of ring) for (const w of wave) expect(dist(w, r), `unit ${w.id} and guard ${r.id}`).toBeGreaterThanOrEqual(0.9 * SEPARATION);
  });
});

describe('units.ts source (a-engine-5)', () => {
  it('has no Math.hypot and no for...of over the hull circles: both allocated in the unit step', () => {
    const src = readFileSync(new URL('../src/lib/bowobharata-war/units.ts', import.meta.url), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    expect(src).not.toMatch(/Math\s*\.\s*hypot/);
    expect(src).toMatch(/Math\.sqrt/);
    // Nor a for...of over the hull circles inside the per-unit loop: its iterator was the rest of the garbage.
    expect(src).not.toMatch(/for\s*\(\s*const\s+\w+\s+of\s+circles\s*\)/);
  });
});

describe('NeighbourHash', () => {
  /** Every index on each bucket's chain, in chain order. */
  function chains(h: NeighbourHash): number[][] {
    const out: number[][] = [];
    for (let b = 0; b < h.head.length; b++) {
      const c: number[] = [];
      for (let j = h.head[b]; j !== -1; j = h.next[j]) c.push(j);
      if (c.length) out.push(c);
    }
    return out;
  }

  it('indexes each standing unit at a finite spot once, in its cell\'s bucket, in index order; a refill forgets the last', () => {
    const h = new NeighbourHash(1);
    const units: Unit[] = [];
    for (let i = 0; i < 150; i++) units.push(unit('foot', ((i * 37) % 23) - 11.5, ((i * 53) % 19) - 9.5, i));
    hitUnit(units[3], 99);
    units[4].x = Number.NaN;
    units[5].z = Infinity;
    h.fill(units);
    const all = chains(h);
    const seen = all.flat().sort((a, b) => a - b);
    expect(seen).toEqual(units.map((_, i) => i).filter((i) => i < 3 || i > 5));
    for (const c of all) {
      expect(c).toEqual([...c].sort((a, b) => a - b));
      for (const i of c) expect(h.bucket(Math.floor(units[i].x), Math.floor(units[i].z))).toBe(h.bucket(Math.floor(units[c[0]].x), Math.floor(units[c[0]].z)));
    }
    h.fill(units.slice(0, 2));
    expect(chains(h).flat().sort()).toEqual([0, 1]);
  });
});
