// Gandiva, the aim snap, the Brahmastra and the Chakra (plan Task 4): pure, stepped headless.
import { describe, it, expect } from 'vitest';
import { initChariot, type ChariotState } from '../src/lib/bowobharata-game/drive';
import { hullMid } from '../src/lib/bowobharata-game/collide';
import { forward, yawOf } from '../src/lib/bowobharata-game/geom';
import { WAR } from '../src/lib/bowobharata-war/tuning';
import { PAVILION, groundHeight } from '../src/lib/bowobharata/stage-math';
import { buildGrid } from '../src/lib/bowobharata-war/grid';
import { spawnWave, type Unit, type UnitKind } from '../src/lib/bowobharata-war/units';
import {
  bowPoint, brahmastraHitsBoss, brahmastraTargets, chakraHitsBoss, chakraTargets, fireGandiva, lob, snapAim, stepArrows,
  ultimateOnBoss, type Aim, type Arrow, type Boss,
} from '../src/lib/bowobharata-war/weapons';

const H = 1 / 60;
const DEG = Math.PI / 180;
const { speed: V, gravity: G } = WAR.gandiva;

type Ev = { type: 'hit' | 'defeated'; unit: number } | { type: 'boss-hit'; dmg: number };

function unit(kind: UnitKind, x: number, z: number, id = 0, over: Partial<Unit> = {}): Unit {
  return { id, kind, x, z, yaw: 0, hp: WAR.units[kind].hp, state: 'engage', t: 0, cool: 0, hold: null, ring: 0, ...over };
}

/** fireGandiva for an aim known to be finite: the arrow it makes. */
function shoot(car: ChariotState, aim: Aim): Arrow {
  const a = fireGandiva(car, aim);
  if (!a) throw new Error('fireGandiva refused a finite aim');
  return a;
}

function onFoot(p: { x: number; z: number }, id: number, over: Partial<Unit> = {}): Unit {
  return unit('foot', p.x, p.z, id, over);
}

function boss(x: number, z: number, over: Partial<Boss> = {}): Boss {
  return { kind: 'bhishma', x, z, yaw: 0, speed: 0, y: 2.6, hp: 100, max: 100, r: 1.5, ...over };
}

/** A unit `d` m from `from` at `deg` off yaw `yaw` (+ toward the left of the heading, as yaw grows). */
function at(from: { x: number; z: number }, yaw: number, deg: number, d: number): { x: number; z: number } {
  const f = forward(yaw + deg * DEG);
  return { x: from.x + f.x * d, z: from.z + f.z * d };
}

/** Steps the arrows `n` substeps (or until none is left), rebuilding the grid each substep; `move` runs first. */
function fly(arrows: Arrow[], units: Unit[], b: Boss | null, vulnerable: boolean, n = 400, move?: () => void): Ev[] {
  const evs: Ev[] = [];
  for (let k = 0; k < n && arrows.length > 0; k++) {
    move?.();
    stepArrows(arrows, units, buildGrid(units), b, vulnerable, H, (e) => evs.push(e));
  }
  return evs;
}

/**
 * A chariot at yaw 0 on z = −60, far from the mound, whose bow point and the point `d` m ahead of it stand on ground of
 * the same height, with a flat shot's whole path at least 0.3 m clear of the terrain.
 */
function levelSpot(d = 40): ChariotState {
  let best: ChariotState | null = null;
  let bestDiff = Infinity;
  for (let x = -140; x <= -40; x += 0.01) {
    const car = initChariot(x, -60, 0);
    const b = bowPoint(car);
    const diff = Math.abs(groundHeight(b.x + d, b.z) - groundHeight(b.x, b.z));
    if (diff >= bestDiff) continue;
    let clear = true;
    for (let s = 0.5; s <= d && clear; s += 0.5) {
      const t = s / V;
      if (b.y - 0.5 * G * t * t - groundHeight(b.x + s, b.z) < 0.3) clear = false;
    }
    if (clear) {
      best = car;
      bestDiff = diff;
    }
  }
  if (!best || bestDiff > 1e-3) throw new Error('no level spot');
  return best;
}

describe('bowPoint and fireGandiva', () => {
  it('the bow stands WAR.gandiva.from on the chariot, over the ground, and the arrow leaves it at Gandiva speed', () => {
    const car = initChariot(PAVILION.x - 3, PAVILION.z, 0.4);
    const b = bowPoint(car);
    const f = forward(car.yaw);
    expect(b.x).toBeCloseTo(car.x + f.x * WAR.gandiva.from.ahead, 12);
    expect(b.z).toBeCloseTo(car.z + f.z * WAR.gandiva.from.ahead, 12);
    expect(b.y).toBeCloseTo(groundHeight(b.x, b.z) + WAR.gandiva.from.up, 12);
    const aim: Aim = { yaw: 1.1, pitch: 0.2 };
    const a = shoot(car, aim);
    expect([a.x, a.y, a.z]).toEqual([b.x, b.y, b.z]);
    expect(Math.hypot(a.vx, a.vy, a.vz)).toBeCloseTo(V, 9);
    expect(Math.atan2(a.vy, Math.hypot(a.vx, a.vz))).toBeCloseTo(0.2, 12);
    expect(yawOf({ x: a.vx, z: a.vz })).toBeCloseTo(1.1, 12);
    expect(a.life).toBe(WAR.gandiva.life);
  });

  it('refuses an aim with a non-finite yaw or pitch: no arrow', () => {
    const car = initChariot(0, 0, 0);
    for (const aim of [{ yaw: NaN, pitch: 0 }, { yaw: 0, pitch: NaN }, { yaw: Infinity, pitch: 0 }, { yaw: 0, pitch: -Infinity }]) {
      expect(fireGandiva(car, aim)).toBeNull();
    }
    expect(fireGandiva(car, { yaw: 0, pitch: 0 })).not.toBeNull();
  });
});

describe('stepArrows: flight', () => {
  it('an arrow fired level hits a unit 40 m ahead about 1.1 m up; one fired 20° off misses', () => {
    const car = levelSpot();
    const b = bowPoint(car);
    const u = unit('foot', b.x + 40, b.z, 7);
    const arrows = [shoot(car, { yaw: 0, pitch: 0 })];
    let lastY = NaN;
    const evs = fly(arrows, [u], null, false, 400, () => { if (arrows.length) lastY = arrows[0].y; });
    expect(evs).toEqual([{ type: 'defeated', unit: 7 }]);
    expect(arrows).toHaveLength(0);
    expect(u.state).toBe('fallen');
    // About 1.05 m up at the unit; the arrow's last sampled point lies at most one substep plus 0.5 m short of it.
    const t = 40 / V;
    const at40 = b.y - groundHeight(b.x, b.z) - 0.5 * G * t * t;
    expect(at40).toBeCloseTo(1.05, 1);
    expect(lastY - groundHeight(u.x, u.z)).toBeGreaterThan(at40);
    expect(lastY - groundHeight(u.x, u.z)).toBeLessThan(at40 + 0.15);

    const v = unit('foot', b.x + 40, b.z, 8);
    const off = [shoot(car, { yaw: 20 * DEG, pitch: 0 })];
    expect(fly(off, [v], null, false)).toEqual([]);
    expect(v.state).toBe('engage');
  });

  it('a flat arrow drops ½·g·t² by 40 m out (1.6 m), and ends in the substep where it meets the ground', () => {
    const car = levelSpot();
    const b = bowPoint(car);
    const arrows = [shoot(car, { yaw: 0, pitch: 0 })];
    const a = arrows[0];
    let prev = { x: a.x, y: a.y };
    let k = 0;
    while (a.x - b.x < 40) {
      prev = { x: a.x, y: a.y };
      fly(arrows, [], null, false, 1);
      k++;
      expect(arrows).toHaveLength(1);
    }
    const y40 = prev.y + ((a.y - prev.y) * (b.x + 40 - prev.x)) / (a.x - prev.x);
    const t = 40 / V;
    expect(0.5 * G * t * t).toBeCloseTo(1.6, 1);
    expect(Math.abs(b.y - y40 - 0.5 * G * t * t)).toBeLessThan(0.01);

    // The ground substep, found independently from the closed-form path.
    let land = k;
    for (;;) {
      land++;
      const s = land * H;
      const x = b.x + V * s;
      if (b.y - 0.5 * G * s * s <= groundHeight(x, b.z)) break;
    }
    fly(arrows, [], null, false, land - 1 - k);
    expect(arrows).toHaveLength(1);
    fly(arrows, [], null, false, 1);
    expect(arrows).toHaveLength(0);
  });

  it('a dt of 0 or NaN changes nothing', () => {
    const car = initChariot(-80, -60, 0);
    const arrows = [shoot(car, { yaw: 0, pitch: 0 })];
    const before = { ...arrows[0] };
    const evs: Ev[] = [];
    for (const dt of [0, NaN, -1]) stepArrows(arrows, [], buildGrid([]), null, true, dt, (e) => evs.push(e));
    expect(arrows).toEqual([before]);
    expect(evs).toEqual([]);
  });

  it('one huge step is cut at the end of the arrow\'s life: a unit beyond its reach is not hit', () => {
    // 200 m on the lob takes about 2.9 s, past the 2.5 s life; a single 5 s step would otherwise sweep 350 m.
    const car = initChariot(-120, -60, 0);
    const b = bowPoint(car);
    const u = unit('foot', b.x + 200, b.z, 3);
    const aim = lob(b, { x: u.x, y: groundHeight(u.x, u.z) + 1, z: u.z });
    expect(200 / (V * Math.cos(aim.pitch))).toBeGreaterThan(WAR.gandiva.life);
    const arrows = [shoot(car, aim)];
    const evs: Ev[] = [];
    stepArrows(arrows, [u], buildGrid([u]), null, false, 5, (e) => evs.push(e));
    expect(evs).toEqual([]);
    expect(arrows).toHaveLength(0);
    expect(u.state).toBe('engage');
    // Control: the same unit at 150 m, inside the arrow's reach, is hit by one 5 s step.
    const near = unit('foot', b.x + 150, b.z, 4);
    const close = [shoot(car, lob(b, { x: near.x, y: groundHeight(near.x, near.z) + 1, z: near.z }))];
    stepArrows(close, [near], buildGrid([near]), null, false, 5, (e) => evs.push(e));
    expect(evs).toEqual([{ type: 'defeated', unit: 4 }]);
  });

  it('an arrow ends after its 2.5 s life', () => {
    const car = initChariot(-80, -60, 0);
    const arrows = [shoot(car, { yaw: 0, pitch: 80 * DEG })];
    const steps = Math.round(WAR.gandiva.life / H);
    fly(arrows, [], null, false, steps - 1);
    expect(arrows).toHaveLength(1);
    fly(arrows, [], null, false, 1);
    expect(arrows).toHaveLength(0);
  });

  it('a hit is swept: a unit 0.45 m off the path is hit, 0.55 m off is not, and over its head (1.8 m) it is missed', () => {
    const car = levelSpot();
    const b = bowPoint(car);
    for (const [dz, hit] of [[0.45, true], [-0.45, true], [0.55, false]] as const) {
      // Between substep ends: an arrow that moves about 1.17 m a substep is never sampled at the unit.
      const u = unit('foot', b.x + 20.6, b.z + dz, 1);
      expect(fly([shoot(car, { yaw: 0, pitch: 0 })], [u], null, false).length).toBe(hit ? 1 : 0);
    }
    // A shot that passes 2.2 m over the unit's ground at the closest approach flies on.
    const u = unit('foot', b.x + 20, b.z, 1);
    const t = 20 / V;
    const rise = groundHeight(u.x, u.z) + 2.2 - (b.y - 0.5 * G * t * t);
    const over = [shoot(car, { yaw: 0, pitch: Math.atan2(rise, 20) })];
    expect(fly(over, [u], null, false)).toEqual([]);
  });

  it('a shield-bearer takes 1 a hit: hit until its last hit point, then defeated; a fallen unit is passed by', () => {
    const car = levelSpot();
    const b = bowPoint(car);
    const s = unit('shield', b.x + 30, b.z, 4);
    const n = WAR.units.shield.hp;
    expect(n).toBeGreaterThan(1);
    const evs: Ev[] = [];
    for (let i = 0; i < n + 1; i++) evs.push(...fly([shoot(car, { yaw: 0, pitch: 0 })], [s], null, false));
    expect(evs).toEqual([...Array.from({ length: n - 1 }, () => ({ type: 'hit', unit: 4 })), { type: 'defeated', unit: 4 }]);
  });

  it('an arrow ends on its first hit: the nearer of two units in line, even when one substep reaches both', () => {
    const car = levelSpot();
    const b = bowPoint(car);
    const units = [unit('foot', b.x + 30, b.z, 1), unit('foot', b.x + 20, b.z, 2)];
    expect(fly([shoot(car, { yaw: 0, pitch: 0 })], units, null, false)).toEqual([{ type: 'defeated', unit: 2 }]);
    expect(units[0].state).toBe('engage');
    // Substep 18 runs from 19.83 m to 21.0 m: both units lie within 0.5 m of it and of no earlier one. The farther
    // comes first in the array, so the grid lists it first.
    const step = V * H;
    expect(17 * step + 0.5).toBeLessThan(20.4);
    expect(18 * step).toBeGreaterThan(20.9);
    const pair = [unit('foot', b.x + 20.9, b.z, 3), unit('foot', b.x + 20.4, b.z, 4)];
    expect(fly([shoot(car, { yaw: 0, pitch: 0 })], pair, null, false)).toEqual([{ type: 'defeated', unit: 4 }]);
    expect(pair[0].state).toBe('engage');
  });
});

describe('stepArrows: the boss', () => {
  const shotAt = (car: ChariotState, bs: Boss, up: number) => {
    const b = bowPoint(car);
    return shoot(car, lob(b, { x: bs.x, y: groundHeight(bs.x, bs.z) + up, z: bs.z }));
  };

  it('hits the rider for 1 only when vulnerable; otherwise ends there and the boss keeps its hp', () => {
    const car = initChariot(-80, -60, 0);
    const bs = boss(-50, -60, { hp: 40 });
    const behind = unit('foot', -45, -60, 9);
    const arrows = [shotAt(car, bs, bs.y)];
    expect(fly(arrows, [behind], bs, false)).toEqual([]);
    expect(arrows).toHaveLength(0);
    expect(bs.hp).toBe(40);
    expect(behind.state).toBe('engage');

    expect(fly([shotAt(car, bs, bs.y)], [behind], bs, true)).toEqual([{ type: 'boss-hit', dmg: 1 }]);
    expect(bs.hp).toBe(39);
    expect(behind.state).toBe('engage');
  });

  it('an arrow below the rider flies on past the animals', () => {
    const car = initChariot(-80, -60, 0);
    const bs = boss(-50, -60);
    const behind = unit('foot', -45, -60, 9);
    // 1.0 m under the rider's band: through the horses, to the unit behind.
    expect(fly([shotAt(car, bs, bs.y - 0.9 - 1.0)], [behind], bs, true)).toEqual([{ type: 'defeated', unit: 9 }]);
    expect(bs.hp).toBe(100);
  });

  it('the rider is found over the ground under the boss: a boss on the mound', () => {
    const car = initChariot(PAVILION.x - 40, PAVILION.z, 0);
    const bs = boss(PAVILION.x, PAVILION.z);
    expect(fly([shotAt(car, bs, bs.y)], [], bs, true)).toEqual([{ type: 'boss-hit', dmg: 1 }]);
  });

  it('a defeated boss (hp ≤ 0) stops no arrow', () => {
    const car = initChariot(-80, -60, 0);
    // A low rider, so a shot at the unit's centre behind passes through the rider's band.
    const shot = () => {
      const b = bowPoint(car);
      return shoot(car, lob(b, { x: -45, y: groundHeight(-45, -60) + 1, z: -60 }));
    };
    const live = boss(-50, -60, { hp: 5, y: 1 });
    expect(fly([shot()], [unit('foot', -45, -60, 9)], live, true)).toEqual([{ type: 'boss-hit', dmg: 1 }]);
    const bs = boss(-50, -60, { hp: 0, y: 1 });
    const behind = unit('foot', -45, -60, 9);
    expect(fly([shot()], [behind], bs, true)).toEqual([{ type: 'defeated', unit: 9 }]);
    expect(bs.hp).toBe(0);
  });
});

describe('lob', () => {
  it('lands a Gandiva arrow within 0.05 m of its target at 20, 50 and 80 m, on the low arc', () => {
    const car = initChariot(-30, 20, 0.3);
    const b = bowPoint(car);
    for (const d of [20, 50, 80]) {
      const p = at(b, 0.3 - 0.5, 0, d);
      const to = { x: p.x, y: groundHeight(p.x, p.z) + 1, z: p.z };
      const aim = lob(b, to);
      expect(aim.pitch).toBeLessThan(Math.PI / 4);
      const a = shoot(car, aim);
      // The arrow's height where it has flown d m, from its path sampled each substep.
      let px = a.x;
      let pz = a.z;
      let py = a.y;
      const arrows = [a];
      while (Math.hypot(a.x - b.x, a.z - b.z) < d) {
        px = a.x;
        pz = a.z;
        py = a.y;
        fly(arrows, [], null, false, 1);
      }
      const d0 = Math.hypot(px - b.x, pz - b.z);
      const d1 = Math.hypot(a.x - b.x, a.z - b.z);
      const k = (d - d0) / (d1 - d0);
      const x = px + (a.x - px) * k;
      const z = pz + (a.z - pz) * k;
      const y = py + (a.y - py) * k;
      expect(Math.hypot(x - to.x, y - to.y, z - to.z)).toBeLessThan(0.05);
    }
  });

  it('aims 45° toward a target out of reach', () => {
    const b = { x: 0, y: 2, z: 0 };
    const far = lob(b, { x: 600, y: 0, z: -600 });
    expect(far.pitch).toBe(Math.PI / 4);
    expect(far.yaw).toBeCloseTo(Math.PI / 4, 12);
    expect(lob(b, { x: 20, y: 400, z: 0 }).pitch).toBe(Math.PI / 4);
  });
});

describe('snapAim', () => {
  const car = initChariot(-80, -60, 0.2);
  const from = bowPoint(car);
  const aim: Aim = { yaw: 0.2, pitch: 0 };
  const centre = (u: { x: number; z: number }) => ({ x: u.x, y: groundHeight(u.x, u.z) + 1, z: u.z });

  it('picks the nearest target inside the cone (11°), ignoring one at 13° and one at 81 m', () => {
    const c = WAR.snap.coneDeg;
    const inside = at(from, 0.2, -(c - 1), 40);
    const units = [
      onFoot(at(from, 0.2, c + 1, 20), 1),
      onFoot(at(from, 0.2, 0, WAR.snap.range + 1), 2),
      unit('foot', inside.x, inside.z, 3),
      onFoot(at(from, 0.2, 2, 60), 4),
    ];
    expect(snapAim(from, aim, units, null)).toEqual(lob(from, centre(inside)));
    expect(snapAim(from, aim, [units[0], units[1]], null)).toEqual(aim);
    expect(snapAim(from, aim, [], null)).toEqual(aim);
  });

  it('skips fallen units and defeated bosses; a nearer live boss is aimed at its rider', () => {
    const near = at(from, 0.2, 3, 25);
    const units = [unit('foot', near.x, near.z, 1, { state: 'fallen' }), onFoot(at(from, 0.2, -3, 50), 2)];
    const bp = at(from, 0.2, 5, 35);
    const bs = boss(bp.x, bp.z);
    expect(snapAim(from, aim, units, bs)).toEqual(lob(from, { x: bs.x, y: groundHeight(bs.x, bs.z) + bs.y, z: bs.z }));
    expect(snapAim(from, aim, units, { ...bs, hp: 0 })).toEqual(lob(from, centre(units[1])));
    expect(snapAim(from, aim, [units[0]], null)).toEqual(aim);
  });

  it('honours its cone and range arguments; a NaN aim snaps to nothing', () => {
    const p = at(from, 0.2, 20, 100);
    const units = [unit('foot', p.x, p.z, 1)];
    expect(snapAim(from, aim, units, null)).toEqual(aim);
    expect(snapAim(from, aim, units, null, 21, 101)).toEqual(lob(from, centre(p)));
    const nan = { yaw: NaN, pitch: 0 };
    expect(snapAim(from, nan, units, null, 180, 200)).toBe(nan);
  });

  it('a snapped shot hits a standing unit 80 m out: held (advance, hold set) or engaged', () => {
    for (const over of [{ state: 'advance', hold: null }, { state: 'engage' }] as const) {
      const p = at(from, 0.2, 4, WAR.snap.range);
      const u = unit('foot', p.x, p.z, 5, { yaw: yawOf({ x: from.x - p.x, z: from.z - p.z }) + Math.PI / 2, ...over });
      if (over.state === 'advance') u.hold = { x: p.x, z: p.z };
      const s = snapAim(from, aim, [u], null);
      expect(s).not.toEqual(aim);
      expect(fly([shoot(car, s)], [u], null, false)).toEqual([{ type: 'defeated', unit: 5 }]);
    }
  });

  it('leads a wave unit crossing at 2.4 m/s 60 m out, and the snapped shot hits it', () => {
    const p = at(from, 0.2, -6, 60);
    const yaw = 0.2 + Math.PI / 2;
    const u = unit('foot', p.x, p.z, 6, { state: 'advance', yaw });
    expect(WAR.units.foot.speed).toBe(2.4);
    const s = snapAim(from, aim, [u], null);
    const f = forward(yaw);
    const move = () => {
      u.x += f.x * WAR.units.foot.speed * H;
      u.z += f.z * WAR.units.foot.speed * H;
    };
    expect(fly([shoot(car, s)], [u], null, false, 400, move)).toEqual([{ type: 'defeated', unit: 6 }]);
  });

  it('leads a boss moving at boss.speed along its yaw: crossing 50 m out, and running away 75 m out', () => {
    // Running away, the lead lengthens the flight, which lengthens the lead: the snap re-times it until it settles.
    for (const [deg, d, yaw] of [[2, 50, 0.2 - Math.PI / 2], [0, 75, 0.2]] as const) {
      const p = at(from, 0.2, deg, d);
      const bs = boss(p.x, p.z, { kind: 'karna', speed: 9, yaw, y: 2.2, r: 1.2 });
      const s = snapAim(from, aim, [], bs);
      const f = forward(bs.yaw);
      const move = () => {
        bs.x += f.x * bs.speed * H;
        bs.z += f.z * bs.speed * H;
      };
      const start = { x: bs.x, z: bs.z };
      expect(fly([shoot(car, s)], [], bs, true, 400, move)).toEqual([{ type: 'boss-hit', dmg: 1 }]);
      // The lead is exact, not just inside the hit band: flown past (no boss to stop it), the arrow passes within
      // 0.05 m of the moving rider's centre.
      Object.assign(bs, start);
      const a = shoot(car, s);
      let miss = Infinity;
      fly([a], [], null, false, 200, () => {
        const ax = a.x;
        const ay = a.y;
        const az = a.z;
        const bx = bs.x;
        const bz = bs.z;
        move();
        // The arrow's next point, from its closed-form step; 20 samples across the substep.
        const nx = ax + a.vx * H;
        const ny = ay + a.vy * H - 0.5 * G * H * H;
        const nz = az + a.vz * H;
        for (let j = 0; j <= 20; j++) {
          const k = j / 20;
          const px = bx + (bs.x - bx) * k;
          const pz = bz + (bs.z - bz) * k;
          const py = groundHeight(px, pz) + bs.y;
          miss = Math.min(miss, Math.hypot(ax + (nx - ax) * k - px, ay + (ny - ay) * k - py, az + (nz - az) * k - pz));
        }
      });
      expect(miss).toBeLessThan(0.05);
    }
  });
});

describe('the Brahmastra and the Chakra on units', () => {
  it('brahmastraTargets: ±34° and 59 m in; ±36° and 61 m out; fallen units out', () => {
    const car = initChariot(10, -20, 2.0);
    const aimYaw = -0.6;
    const half = WAR.brahmastra.arcDeg / 2;
    const R = WAR.brahmastra.range;
    const c = { x: car.x, z: car.z };
    const spots = [
      [half - 1, R - 1], [-(half - 1), R - 1], [0, R - 1], [0, 2],
      [half + 1, 30], [-(half + 1), 30], [0, R + 1], [180, 10],
      // Near the range edge, all excluded: outside the cone at range − 1 m, in the cone but beyond range at range + 1 m.
      [half + 1, R - 1], [-(half + 1), R - 1], [half - 1, R + 1], [-(half - 1), R + 1],
    ] as const;
    const units = spots.map(([deg, d], i) => {
      const p = at(c, aimYaw, deg, d);
      return unit('foot', p.x, p.z, i);
    });
    const fallen = at(c, aimYaw, 0, 20);
    units.push(unit('foot', fallen.x, fallen.z, 99, { state: 'fallen' }));
    expect(brahmastraTargets(car, aimYaw, units)).toEqual([0, 1, 2, 3]);
    expect(brahmastraTargets(car, aimYaw, [])).toEqual([]);
  });

  it('chakraTargets: every unit within WAR.chakra.radius of the hull middle, all round', () => {
    const car = initChariot(-5, 30, 1.0);
    const m = hullMid(car);
    const R = WAR.chakra.radius;
    const units: Unit[] = [];
    for (let k = 0; k < 8; k++) {
      const yaw = (k * Math.PI) / 4;
      const fin = at(m, yaw, 0, R - 1);
      const fout = at(m, yaw, 0, R + 1);
      units.push(unit('foot', fin.x, fin.z, 2 * k), unit('foot', fout.x, fout.z, 2 * k + 1));
    }
    units.push(unit('foot', m.x, m.z, 50, { state: 'fallen' }));
    expect(chakraTargets(car, units)).toEqual([0, 2, 4, 6, 8, 10, 12, 14]);
  });
});

describe('the ultimates on a boss', () => {
  it('ultimateOnBoss never raises a boss: at hp −2, 0, 0.5 or 1 the hp is unchanged', () => {
    for (const hp of [-2, 0, 0.5, 1]) {
      for (const f of [0.25, 0.35, 1, 5]) expect(ultimateOnBoss(boss(0, 0, { hp, max: 30 }), f)).toBe(hp);
    }
  });

  it('ultimateOnBoss takes fraction × max, and never leaves the boss below 1', () => {
    expect(ultimateOnBoss(boss(0, 0, { hp: 100, max: 100 }), 0.35)).toBeCloseTo(65, 12);
    expect(ultimateOnBoss(boss(0, 0, { hp: 30, max: 100 }), 0.35)).toBe(1);
    expect(ultimateOnBoss(boss(0, 0, { hp: 30, max: 30 }), 0.35)).toBeCloseTo(19.5, 12);
    expect(ultimateOnBoss(boss(0, 0, { hp: 40, max: 100 }), NaN)).toBe(40);
    // Just above 1 (day 14's 10.5 hp reaches 1.5 by arrows): the ultimate still takes it to exactly 1.
    for (const hp of [1.0000001, 1.2, 1.5]) for (const f of [0.25, 0.35, 1, 5]) expect(ultimateOnBoss(boss(0, 0, { hp, max: 30 }), f)).toBe(1);
    expect(ultimateOnBoss(boss(0, 0, { hp: 40, max: 100 }), -1)).toBe(40);
  });

  it('Review Focus 1: no ultimate, alone or repeated, finishes a boss', () => {
    for (const max of [30, 100]) {
      for (const hp0 of [1, 2, 10, max]) {
        for (const f of [0.25, 0.35, 1, 5]) {
          const bs = boss(0, 0, { hp: hp0, max });
          for (let i = 0; i < 6; i++) {
            bs.hp = ultimateOnBoss(bs, f);
            expect(bs.hp).toBeGreaterThanOrEqual(1);
          }
          expect(bs.hp).toBe(1);
        }
      }
    }
  });

  it('brahmastraHitsBoss: the centre at 34° and range + r − 1 m is in; at 36°, or range + r + 1 m, out', () => {
    const car = initChariot(10, -20, 2.0);
    const aimYaw = 0.9;
    const half = WAR.brahmastra.arcDeg / 2;
    const c = { x: car.x, z: car.z };
    const r = 4;
    const R = WAR.brahmastra.range + r;
    const on = (deg: number, d: number) => {
      const p = at(c, aimYaw, deg, d);
      return brahmastraHitsBoss(car, aimYaw, boss(p.x, p.z, { r }));
    };
    expect(on(half - 1, R - 1)).toBe(true);
    expect(on(-(half - 1), R - 1)).toBe(true);
    expect(on(half + 1, R - 1)).toBe(false);
    expect(on(-(half + 1), 20)).toBe(false);
    expect(on(0, R + 1)).toBe(false);
  });

  it('chakraHitsBoss: the centre within WAR.chakra.radius + r − 1 m of the hull middle is in, + 1 m out, all round', () => {
    const car = initChariot(-5, 30, 1.0);
    const m = hullMid(car);
    const r = 4;
    const R = WAR.chakra.radius + r;
    for (let k = 0; k < 8; k++) {
      const yaw = (k * Math.PI) / 4;
      const pin = at(m, yaw, 0, R - 1);
      const pout = at(m, yaw, 0, R + 1);
      expect(chakraHitsBoss(car, boss(pin.x, pin.z, { r }))).toBe(true);
      expect(chakraHitsBoss(car, boss(pout.x, pout.z, { r }))).toBe(false);
    }
  });
});

describe('determinism', () => {
  it('the same wave, shots and steps give the same events and arrows', { timeout: 20_000 }, () => {
    const run = () => {
      const car = initChariot(-20, 0, 0);
      const { units } = spawnWave(60, { x: 40, z: 0 }, Math.PI, 11, 0, { foot: 0.6, archer: 0.2, shield: 0.2 });
      const bs = boss(60, 4);
      const arrows: Arrow[] = [];
      const evs: Ev[] = [];
      for (let k = 0; k < 240; k++) {
        if (k % 12 === 0) {
          const aim = snapAim(bowPoint(car), { yaw: ((k % 5) - 2) * 3 * DEG, pitch: 0 }, units, bs);
          arrows.push(shoot(car, aim));
        }
        stepArrows(arrows, units, buildGrid(units), bs, k > 120, H, (e) => evs.push(e));
      }
      return { evs, arrows, units, hp: bs.hp };
    };
    const a = run();
    expect(a.evs.length).toBeGreaterThan(5);
    expect(run()).toEqual(a);
  });
});
