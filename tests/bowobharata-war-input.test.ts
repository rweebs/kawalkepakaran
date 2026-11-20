// The war's input (plan Task 7): keys, mouse, touch and gamepad as one WarInput, and the aim cast from the screen.
// Pure and headless.
import { describe, it, expect } from 'vitest';
import { initChariot, type ChariotState } from '../src/lib/bowobharata-game/drive';
import { chaseView, initChase, type ChaseOpts } from '../src/lib/bowobharata-game/chase';
import { forward, rightOf, yawOf } from '../src/lib/bowobharata-game/geom';
import { CHASE } from '../src/lib/bowobharata-game/tuning';
import { KEYMAP, cruiseThrottle, gamepadInput, touchSteer } from '../src/lib/bowobharata-game/input';
import { PAVILION, groundHeight, type Pose } from '../src/lib/bowobharata/stage-math';
import { WAR } from '../src/lib/bowobharata-war/tuning';
import { bowPoint, lob, type Aim } from '../src/lib/bowobharata-war/weapons';
import {
  WAR_KEYS, aimFromScreen, padReticle, padWar, warInput, type PadLike, type WarTouch, type WarView,
} from '../src/lib/bowobharata-war/input';

const { speed: V, gravity: G } = WAR.gandiva;
const R = WAR.snap.range;
const OPTS: ChaseOpts = { aspect: 16 / 9, boosting: false, ground: groundHeight, tall: [] };

/** The settled chase view behind `car`, as the island hands it to the input. */
function viewOf(car: ChariotState, aspect = OPTS.aspect): WarView {
  const o = { ...OPTS, aspect };
  const { pose, fov } = chaseView(initChase(car, o), car, o);
  return { pose, fovDeg: fov, aspect, bow: bowPoint(car) };
}

/** Where the camera's centre ray (pos toward look) first meets the ground, marched in 1 cm steps. */
function centreGround(pose: Pose): { x: number; y: number; z: number } {
  const dx = pose.look.x - pose.pos.x;
  const dy = pose.look.y - pose.pos.y;
  const dz = pose.look.z - pose.pos.z;
  const l = Math.hypot(dx, dy, dz);
  for (let k = 0; k < 20000; k++) {
    const s = k * 0.01;
    const x = pose.pos.x + (dx / l) * s;
    const y = pose.pos.y + (dy / l) * s;
    const z = pose.pos.z + (dz / l) * s;
    if (y <= groundHeight(x, z)) return { x, y, z };
  }
  throw new Error('the centre ray never met the ground within 200 m');
}

/** Where an arrow from `from` along `aim` at Gandiva speed first comes down to the ground, stepped every 0.1 ms. */
function landing(from: { x: number; y: number; z: number }, aim: Aim): { x: number; y: number; z: number } {
  const f = forward(aim.yaw);
  const across = V * Math.cos(aim.pitch);
  const up = V * Math.sin(aim.pitch);
  for (let k = 1; k < 40000; k++) {
    const t = k * 1e-4;
    const x = from.x + f.x * across * t;
    const y = from.y + up * t - (G * t * t) / 2;
    const z = from.z + f.z * across * t;
    if (y <= groundHeight(x, z)) return { x, y, z };
  }
  throw new Error('the arrow never came down within 4 s');
}

type P3 = { x: number; y: number; z: number };

/**
 * An independent cast for the tests: the camera's basis built here from the look-at definition (forward toward look,
 * right = forward x up(+y), up' = right x forward), the ray through `ndc` at vertical FOV `fovDeg` and `aspect`, marched in
 * 1 cm steps against groundHeight up to 200 m and bisected. Where it meets no ground within 80 m of the bow (across the
 * ground), the ground 80 m from the bow along the ray's heading.
 */
function castGround(pose: Pose, fovDeg: number, aspect: number, ndc: { x: number; y: number }, bow: P3): P3 {
  const norm = (v: P3): P3 => {
    const l = Math.hypot(v.x, v.y, v.z);
    return { x: v.x / l, y: v.y / l, z: v.z / l };
  };
  const f = norm({ x: pose.look.x - pose.pos.x, y: pose.look.y - pose.pos.y, z: pose.look.z - pose.pos.z });
  const right = norm({ x: -f.z, y: 0, z: f.x });
  const up = { x: right.y * f.z - right.z * f.y, y: right.z * f.x - right.x * f.z, z: right.x * f.y - right.y * f.x };
  const t = Math.tan((fovDeg * Math.PI) / 360);
  const d = norm({
    x: f.x + right.x * ndc.x * t * aspect + up.x * ndc.y * t,
    y: f.y + right.y * ndc.x * t * aspect + up.y * ndc.y * t,
    z: f.z + right.z * ndc.x * t * aspect + up.z * ndc.y * t,
  });
  const at = (s: number): P3 => ({ x: pose.pos.x + d.x * s, y: pose.pos.y + d.y * s, z: pose.pos.z + d.z * s });
  const under = (s: number) => {
    const p = at(s);
    return p.y <= groundHeight(p.x, p.z);
  };
  for (let k = 1; k <= 20000; k++) {
    if (!under(k * 0.01)) continue;
    let lo = (k - 1) * 0.01;
    let hi = k * 0.01;
    for (let b = 0; b < 30; b++) {
      const mid = (lo + hi) / 2;
      if (under(mid)) hi = mid;
      else lo = mid;
    }
    const p = at(hi);
    if (Math.hypot(p.x - bow.x, p.z - bow.z) <= R) return p;
    break;
  }
  const h = Math.hypot(d.x, d.z);
  const x = bow.x + (d.x / h) * R;
  const z = bow.z + (d.z / h) * R;
  return { x, y: groundHeight(x, z), z };
}

/** The nearest an arrow from `from` along `aim` at Gandiva speed comes to `p` in its first 3 s, sampled every 0.1 ms. */
function passes(from: P3, aim: Aim, p: P3): number {
  const f = forward(aim.yaw);
  const across = V * Math.cos(aim.pitch);
  const up = V * Math.sin(aim.pitch);
  let best = Infinity;
  for (let k = 0; k <= 30000; k++) {
    const t = k * 1e-4;
    const x = from.x + f.x * across * t;
    const y = from.y + up * t - (G * t * t) / 2;
    const z = from.z + f.z * across * t;
    best = Math.min(best, Math.hypot(x - p.x, y - p.y, z - p.z));
  }
  return best;
}

const dist3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

const finiteAim = (a: Aim) => Number.isFinite(a.yaw) && Number.isFinite(a.pitch);

const CARS: readonly ChariotState[] = [
  initChariot(0, 0, 0),
  initChariot(-30, 20, 1.1),
  initChariot(40, -25, -2.4),
  // Facing the pavilion's mound from 14 m: the centre ray meets its flank.
  initChariot(PAVILION.x - 14, PAVILION.z, 0),
  // On the mound's far side, looking down its slope.
  initChariot(PAVILION.x + 6, PAVILION.z, 0),
];

describe('aimFromScreen', () => {
  it("an arrow from the bow aimed at the screen's centre lands where the camera's centre ray meets the ground", () => {
    for (const car of CARS) {
      const view = viewOf(car);
      const want = centreGround(view.pose);
      const aim = aimFromScreen({ x: 0, y: 0 }, view);
      // The brief asks for 1 m; the cast and the lob are both exact to centimetres.
      expect(dist3(landing(view.bow, aim), want), `car at ${car.x}, ${car.z}`).toBeLessThan(0.1);
    }
  });

  it('off the centre, at a wide and a tall screen, the arrow passes where an independently cast ray meets the ground', () => {
    const points = [{ x: 0.6, y: -0.3 }, { x: -0.6, y: -0.3 }, { x: 0.8, y: 0.2 }, { x: -0.9, y: -0.8 }];
    for (const aspect of [16 / 9, 0.5]) {
      for (const car of CARS) {
        const view = viewOf(car, aspect);
        for (const ndc of points) {
          const want = castGround(view.pose, view.fovDeg, aspect, ndc, view.bow);
          const miss = passes(view.bow, aimFromScreen(ndc, view), want);
          expect(miss, `aspect ${aspect}, car at ${car.x}, ${car.z}, ndc ${ndc.x}, ${ndc.y}`).toBeLessThan(0.1);
        }
      }
    }
  });

  it('rays grazing the crest of the pavilion mound meet it as an independent fine cast does', () => {
    // Level rays along the mound's line through its centre; find the crest's height on that line in 1 cm steps.
    const z = PAVILION.z;
    let crest = -Infinity;
    for (let k = 0; k <= 2000; k++) crest = Math.max(crest, groundHeight(PAVILION.x - 10 + k * 0.01, z));
    const bow = { x: PAVILION.x - 20, y: groundHeight(PAVILION.x - 20, z) + 2.65, z };
    let hits = 0;
    // Rays 37.5 mm to 7.5 mm under the crest (the shallowest runs 0.9 m inside the mound) and 2.5 to 12.5 mm over it,
    // 5 mm apart. The one 2.5 mm under is left out: it runs inside for 0.34 m, less than the cast's 0.5 m step. The
    // camera stands off the 0.5 m grid's alignment with the crest, so no march sample lands on it by chance.
    for (let k = -7; k <= 3; k++) {
      const y = crest + (k - 0.5) * 0.005;
      if (k === 0) continue;
      const pose = { pos: { x: PAVILION.x - 27.3, y, z }, look: { x: PAVILION.x + 75, y, z } };
      const want = castGround(pose, 55, 1.5, { x: 0, y: 0 }, bow);
      if (Math.hypot(want.x - bow.x, want.z - bow.z) < R - 1) hits++;
      const miss = passes(bow, aimFromScreen({ x: 0, y: 0 }, { pose, fovDeg: 55, aspect: 1.5, bow }), want);
      expect(miss, `ray ${(k - 0.5) * 5} mm off the crest`).toBeLessThan(0.05);
    }
    // Both sides of the crest are tried: some rays clip the mound, the others clear it to the 80 m fallback.
    expect(hits).toBeGreaterThan(0);
    expect(hits).toBe(7);
  });

  it('right of centre turns the aim right of the heading, left of centre left', () => {
    for (const car of CARS) {
      const view = viewOf(car);
      const r = rightOf(car.yaw);
      const side = (a: Aim) => {
        const f = forward(a.yaw);
        return f.x * r.x + f.z * r.z;
      };
      expect(Math.abs(side(aimFromScreen({ x: 0, y: 0 }, view)))).toBeLessThan(0.02);
      expect(side(aimFromScreen({ x: 0.5, y: 0 }, view))).toBeGreaterThan(0.2);
      expect(side(aimFromScreen({ x: -0.5, y: 0 }, view))).toBeLessThan(-0.2);
    }
  });

  it('lower on the screen lands nearer the chariot, higher lands further', () => {
    const car = CARS[0];
    const view = viewOf(car);
    const reach = (y: number) => {
      const p = landing(view.bow, aimFromScreen({ x: 0, y }, view));
      return Math.hypot(p.x - view.bow.x, p.z - view.bow.z);
    };
    expect(reach(-0.3)).toBeLessThan(reach(0));
    expect(reach(0)).toBeLessThan(reach(0.1));
  });

  it('a ray that meets no ground within 80 m of the bow aims at the ground 80 m out along its yaw', () => {
    const bow = { x: 5, y: groundHeight(5, 0) + 2.65, z: 0 };
    const at80 = (yaw: number) => {
      const f = forward(yaw);
      const x = bow.x + f.x * R;
      const z = bow.z + f.z * R;
      return lob(bow, { x, y: groundHeight(x, z), z });
    };
    const cases: { pose: Pose; yaw: number }[] = [
      // Pointing up into the sky, off the axes.
      { pose: { pos: { x: 0, y: 5, z: 0 }, look: { x: 3, y: 9, z: -4 } }, yaw: yawOf({ x: 3, z: -4 }) },
      // Nearly level: it would meet the rolling ground only a kilometre out.
      { pose: { pos: { x: 0, y: 2.5, z: 0 }, look: { x: 100, y: 2.4, z: 0 } }, yaw: 0 },
      // From a camera 5 m to the bow's side: it meets the ground about 85 m out, which is over 80 m from the bow.
      { pose: { pos: { x: 5, y: 5, z: -5 }, look: { x: 90, y: 0, z: -5 } }, yaw: 0 },
    ];
    for (const { pose, yaw } of cases) {
      const aim = aimFromScreen({ x: 0, y: 0 }, { pose, fovDeg: 55, aspect: 1.5, bow });
      const want = at80(yaw);
      expect(aim.yaw).toBeCloseTo(want.yaw, 9);
      expect(aim.pitch).toBeCloseTo(want.pitch, 9);
    }
  });

  it('a camera looking straight down aims at the ground under it; one under the ground at the ground under itself', () => {
    const bow = { x: 3, y: groundHeight(3, 2) + 2.65, z: 2 };
    for (const pose of [
      { pos: { x: -4, y: 9, z: 6 }, look: { x: -4, y: 0, z: 6 } },
      { pos: { x: -4, y: -9, z: 6 }, look: { x: 20, y: -9, z: 1 } },
    ]) {
      const aim = aimFromScreen({ x: 0, y: 0 }, { pose, fovDeg: 55, aspect: 1.5, bow });
      const want = lob(bow, { x: -4, y: groundHeight(-4, 6), z: 6 });
      expect(aim.yaw).toBeCloseTo(want.yaw, 6);
      expect(aim.pitch).toBeCloseTo(want.pitch, 6);
    }
  });

  it('a camera or bow that is not finite, or a camera that looks nowhere, aims level along yaw 0', () => {
    const good = viewOf(CARS[0]);
    const nowhere = { ...good, pose: { pos: good.pose.pos, look: { ...good.pose.pos } } };
    for (const view of [
      nowhere,
      { ...good, pose: { pos: { ...good.pose.pos, x: NaN }, look: good.pose.look } },
      { ...good, pose: { pos: good.pose.pos, look: { ...good.pose.look, y: Infinity } } },
      { ...good, bow: { ...good.bow, z: -Infinity } },
    ]) {
      expect(aimFromScreen({ x: 0.2, y: -0.1 }, view)).toEqual({ yaw: 0, pitch: 0 });
    }
  });

  it('reads an ndc off the screen at its edge and one not finite as the centre; a bad aspect as square, a bad FOV as the chase FOV', () => {
    const view = viewOf(CARS[1]);
    const same = (a: Aim, b: Aim) => {
      expect(a.yaw).toBeCloseTo(b.yaw, 9);
      expect(a.pitch).toBeCloseTo(b.pitch, 9);
    };
    same(aimFromScreen({ x: 3, y: -1e9 }, view), aimFromScreen({ x: 1, y: -1 }, view));
    same(aimFromScreen({ x: NaN, y: Infinity }, view), aimFromScreen({ x: 0, y: 0 }, view));
    same(aimFromScreen({ x: -Infinity, y: 0.4 }, view), aimFromScreen({ x: 0, y: 0.4 }, view));
    const sq = aimFromScreen({ x: 0.6, y: -0.3 }, { ...view, aspect: 1 });
    for (const aspect of [0, -2, NaN, Infinity]) same(aimFromScreen({ x: 0.6, y: -0.3 }, { ...view, aspect }), sq);
    const chase = aimFromScreen({ x: 0.6, y: -0.3 }, { ...view, fovDeg: CHASE.fov });
    for (const fovDeg of [NaN, Infinity, -Infinity]) same(aimFromScreen({ x: 0.6, y: -0.3 }, { ...view, fovDeg }), chase);
    same(aimFromScreen({ x: 0.6, y: -0.3 }, { ...view, fovDeg: 360 }), aimFromScreen({ x: 0.6, y: -0.3 }, { ...view, fovDeg: 179 }));
  });

  it('the chase view above the horizon falls back to 80 m out, so the arrow lands 80 m from the bow', () => {
    const car = CARS[0];
    const view = viewOf(car);
    const p = landing(view.bow, aimFromScreen({ x: 0, y: 1 }, view));
    expect(Math.hypot(p.x - view.bow.x, p.z - view.bow.z)).toBeCloseTo(R, 0);
  });

  it('gives finite numbers for any input', () => {
    const car = CARS[0];
    const good = viewOf(car);
    const bad = [NaN, Infinity, -Infinity, 0, 1e308, -1e308];
    const ndcs = [
      { x: 0, y: 0 }, { x: 1, y: 1 }, { x: -1, y: -1 }, { x: 1, y: -1 }, { x: -1, y: 1 },
      ...bad.flatMap((v) => [{ x: v, y: 0 }, { x: 0, y: v }, { x: v, y: v }]),
    ];
    const views: WarView[] = [
      good,
      ...bad.map((aspect) => ({ ...good, aspect })),
      ...bad.map((fovDeg) => ({ ...good, fovDeg })),
      ...[180, 360, -55].map((fovDeg) => ({ ...good, fovDeg })),
      // The widest FOV on the widest screen: the ray's sideways reach overflows.
      { ...good, fovDeg: 179, aspect: 1e308 },
      // The look equals the position.
      { ...good, pose: { pos: good.pose.pos, look: { ...good.pose.pos } } },
      // Straight down and straight up.
      { ...good, pose: { pos: { x: 0, y: 6, z: 0 }, look: { x: 0, y: 0, z: 0 } } },
      { ...good, pose: { pos: { x: 0, y: 6, z: 0 }, look: { x: 0, y: 20, z: 0 } } },
      // Under the ground.
      { ...good, pose: { pos: { x: 0, y: -10, z: 0 }, look: { x: 10, y: -10, z: 0 } } },
      // The bow at the ground point the ray meets.
      { ...good, bow: centreGround(good.pose) },
      ...bad.map((v) => ({ ...good, pose: { pos: { ...good.pose.pos, x: v }, look: good.pose.look } })),
      ...bad.map((v) => ({ ...good, pose: { pos: good.pose.pos, look: { ...good.pose.look, y: v } } })),
      ...bad.map((v) => ({ ...good, bow: { ...good.bow, z: v } })),
    ];
    for (const view of views) {
      for (const ndc of ndcs) {
        const a = aimFromScreen(ndc, view);
        expect(finiteAim(a), JSON.stringify({ ndc, view, a })).toBe(true);
      }
    }
  });
});

describe('padReticle', () => {
  const at = (x: number, y: number) => [0, 0, x, y];

  it('holds inside the 0.15 dead zone, up to its edge', () => {
    const prev = { x: 0.3, y: -0.2 };
    for (const axes of [at(0, 0), at(0.1, -0.1), at(0.15, 0), at(0, -0.15), at(0.1, 0.1)]) {
      expect(padReticle(axes, prev, 0.05)).toEqual(prev);
    }
    const past = padReticle(at(0.2, 0), prev, 0.05);
    expect(past.x).toBeGreaterThan(prev.x);
  });

  it('moves at most 1.25 ndc/s, and at that rate at full tilt, the stick up moving it up', () => {
    const dt = 0.04;
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-0.7, 0.7], [0.5, 0], [1, -1]]) {
      const p = padReticle(at(x, y), { x: 0, y: 0 }, dt);
      const moved = Math.hypot(p.x, p.y);
      expect(moved).toBeLessThanOrEqual(1.25 * dt + 1e-12);
      if (Math.hypot(x, y) >= 1) expect(moved).toBeCloseTo(1.25 * dt, 12);
      expect(Math.sign(p.x)).toBe(Math.sign(x));
      // Pads read the stick pushed up as a negative axis 3; the reticle's ndc y grows upward.
      expect(Math.sign(p.y) + 0).toBe(-Math.sign(y) + 0);
    }
    const half = padReticle(at(0.575, 0), { x: 0, y: 0 }, 0.04);
    expect(half.x).toBeCloseTo(0.625 * 0.04, 12);
  });

  it('stays within ±1, however long it is held or the frame lasts', () => {
    let p = { x: 0.9, y: -0.9 };
    for (let k = 0; k < 200; k++) p = padReticle(at(1, 1), p, 0.05);
    expect(p).toEqual({ x: 1, y: -1 });
    expect(padReticle(at(-1, -1), { x: -0.99, y: 0.99 }, 5)).toEqual({ x: -1, y: 1 });
    expect(padReticle(at(0, 0), { x: 3, y: -7 }, 0.05)).toEqual({ x: 1, y: -1 });
  });

  it('a long frame (a tab back from the background) moves it no further than a 0.05 s frame', () => {
    for (const [x, y] of [[1, 0], [-0.6, 0.8], [0.3, -0.3]]) {
      const capped = padReticle(at(x, y), { x: 0.1, y: -0.2 }, 0.05);
      for (const dt of [0.06, 1, 30]) expect(padReticle(at(x, y), { x: 0.1, y: -0.2 }, dt)).toEqual(capped);
    }
  });

  it('gives finite numbers for any input, and missing axes hold', () => {
    expect(padReticle([0, 0], { x: 0.2, y: 0.4 }, 0.05)).toEqual({ x: 0.2, y: 0.4 });
    const bad = [NaN, Infinity, -Infinity, 1e308];
    for (const v of bad) {
      for (const p of [
        padReticle(at(v, 0), { x: 0, y: 0 }, 0.05),
        padReticle(at(v, v), { x: 0, y: 0 }, 0.05),
        padReticle(at(1, 0), { x: v, y: v }, 0.05),
        padReticle(at(1, 1), { x: 0, y: 0 }, v),
        padReticle(at(1, 0), { x: 0, y: 0 }, v),
        padReticle(at(1, 1), { x: 0, y: 0 }, -v),
      ]) {
        expect(Number.isFinite(p.x) && Number.isFinite(p.y), JSON.stringify(p)).toBe(true);
        expect(Math.abs(p.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(p.y)).toBeLessThanOrEqual(1);
      }
    }
    // A step that is not a positive time does not move it.
    expect(padReticle(at(1, 1), { x: 0.1, y: 0.1 }, NaN)).toEqual({ x: 0.1, y: 0.1 });
    expect(padReticle(at(1, 1), { x: 0.1, y: 0.1 }, -1)).toEqual({ x: 0.1, y: 0.1 });
  });
});

/** A pad with these buttons held (pressed, value 1) and these axes. */
function pad(held: readonly number[] = [], axes: readonly number[] = [0, 0, 0, 0]): PadLike {
  return { axes, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: held.includes(i), value: held.includes(i) ? 1 : 0 })) };
}

const VIEW = viewOf(CARS[0]);
const STILL = { steer: 0 };
const DT = 1 / 60;

describe('padWar and the pad in warInput', () => {
  it('maps RT (7) to fire, LB (4) to the Brahmastra and RB (5) to the Chakra, and nothing else', () => {
    const none = { fire: false, brahmastra: false, chakra: false };
    expect(padWar(pad([7]).buttons)).toEqual({ ...none, fire: true });
    expect(padWar(pad([4]).buttons)).toEqual({ ...none, brahmastra: true });
    expect(padWar(pad([5]).buttons)).toEqual({ ...none, chakra: true });
    expect(padWar(pad([0, 1, 2, 3, 6, 8, 9]).buttons)).toEqual(none);
    expect(padWar([])).toEqual(none);
  });

  it('with only RT held it fires and does not throttle; with only A held it throttles', () => {
    const rt = warInput({ pad: pad([7]) }, VIEW, STILL, DT, 0);
    expect(rt.fire).toBe(true);
    expect(rt.drive.throttle).toBe(0);
    const a = warInput({ pad: pad([0]) }, VIEW, STILL, DT, 0);
    expect(a.fire).toBe(false);
    expect(a.drive.throttle).toBe(1);
    expect(a.drive.boost).toBe(false);
  });

  it("drives on A's value, brakes on LT (6), takes Laju on X (2) and dodges on Y (3), steering as gamepadInput", () => {
    const half: PadLike = { axes: [0.6], buttons: [{ pressed: true, value: 0.5 }] };
    const r = warInput({ pad: half }, VIEW, STILL, DT, 0);
    expect(r.drive.throttle).toBe(0.5);
    expect(r.drive.steer).toBe(gamepadInput(half).drive.steer);
    expect(r.drive.steer).toBeGreaterThan(0);
    expect(warInput({ pad: pad([6]) }, VIEW, STILL, DT, 0).drive.brake).toBe(1);
    const x = warInput({ pad: pad([2]) }, VIEW, STILL, DT, 0).drive;
    expect([x.boost, x.drift]).toEqual([true, false]);
    const y = warInput({ pad: pad([3]) }, VIEW, STILL, DT, 0).drive;
    expect([y.boost, y.drift]).toEqual([false, true]);
    const r2 = warInput({ pad: pad([4, 5]) }, VIEW, STILL, DT, 0);
    expect([r2.brahmastra, r2.chakra]).toEqual([true, true]);
  });

  it('a stick at the dead zone edge does not steer', () => {
    expect(warInput({ pad: pad([], [0.15, 0, 0, 0]) }, VIEW, STILL, DT, 0).drive.steer).toBe(0);
    expect(warInput({ pad: pad([], [-0.3, 0, 0, 0]) }, VIEW, STILL, DT, 0).drive.steer).toBeLessThan(0);
  });
});

describe('the keys', () => {
  it('Mouse0 or J fires, Q the Brahmastra, R the Chakra; Escape is not a war key', () => {
    expect(WAR_KEYS).toEqual({ fire: ['Mouse0', 'KeyJ'], brahmastra: ['KeyQ'], chakra: ['KeyR'] });
    expect(Object.values(WAR_KEYS).flat()).not.toContain('Escape');
    const by = (code: string) => warInput({ keys: new Set([code]) }, VIEW, STILL, DT, 0);
    expect(by('Mouse0').fire).toBe(true);
    expect(by('KeyJ').fire).toBe(true);
    expect([by('KeyQ').brahmastra, by('KeyQ').fire, by('KeyQ').chakra]).toEqual([true, false, false]);
    expect([by('KeyR').chakra, by('KeyR').fire, by('KeyR').brahmastra]).toEqual([true, false, false]);
    for (const code of ['Escape', 'KeyP', 'KeyK', 'Enter', 'KeyE']) {
      const r = by(code);
      expect([r.fire, r.brahmastra, r.chakra, r.drive.throttle, r.drive.steer], code).toEqual([false, false, false, 0, 0]);
    }
  });

  it("WASD and the arrows drive as in the case game, and KEYMAP's Space and Shift still dodge and take Laju", () => {
    for (const code of KEYMAP.throttle) expect(warInput({ keys: new Set([code]) }, VIEW, STILL, DT, 0).drive.throttle).toBe(1);
    for (const code of KEYMAP.brake) expect(warInput({ keys: new Set([code]) }, VIEW, STILL, DT, 0).drive.brake).toBe(1);
    for (const code of KEYMAP.right) expect(warInput({ keys: new Set([code]) }, VIEW, STILL, DT, 0).drive.steer).toBeGreaterThan(0);
    for (const code of KEYMAP.left) expect(warInput({ keys: new Set([code]) }, VIEW, STILL, DT, 0).drive.steer).toBeLessThan(0);
    expect(warInput({ keys: new Set(['Space']) }, VIEW, STILL, DT, 0).drive.drift).toBe(true);
    for (const code of KEYMAP.boost) expect(warInput({ keys: new Set([code]) }, VIEW, STILL, DT, 0).drive.boost).toBe(true);
    // The steer ramps from the frame before, as the case game's.
    const held = warInput({ keys: new Set(['KeyD']) }, VIEW, { steer: 0.5 }, DT, 0).drive.steer;
    expect(held).toBeGreaterThan(0.5);
    expect(held).toBeLessThan(1);
  });

  it('merging keys and pad fires when either fires', () => {
    expect(warInput({ keys: new Set(['KeyJ']), pad: pad() }, VIEW, STILL, DT, 0).fire).toBe(true);
    expect(warInput({ keys: new Set(), pad: pad([7]) }, VIEW, STILL, DT, 0).fire).toBe(true);
    expect(warInput({ keys: new Set(), pad: pad() }, VIEW, STILL, DT, 0).fire).toBe(false);
    // Simultaneous keys and pad: the larger throttle and steer win, and a brake from either cuts the throttle.
    const both = warInput({ keys: new Set(['KeyA']), pad: pad([0], [0.4, 0, 0, 0]) }, VIEW, STILL, DT, 0);
    expect(both.drive.throttle).toBe(1);
    expect(both.drive.steer).toBe(gamepadInput(pad([], [0.4])).drive.steer);
    expect(warInput({ keys: new Set(['KeyS']), pad: pad([0]) }, VIEW, STILL, DT, 0).drive.throttle).toBe(0);
  });
});

const NO_FINGERS: WarTouch = { steerDx: null, aimNdc: null, fire: false, brahmastra: false, chakra: false, boost: false, drift: false };

describe('touch in warInput', () => {
  it('a touch-only input snaps, steers by touchSteer and throttles at the cruise', () => {
    const r = warInput({ touch: { ...NO_FINGERS, steerDx: 30 } }, VIEW, STILL, DT, 4);
    expect(r.snap).toBe(true);
    expect(r.drive.steer).toBe(touchSteer(30));
    expect(r.drive.throttle).toBe(cruiseThrottle(4));
    expect(r.drive.throttle).toBeGreaterThan(0);
    expect(warInput({ touch: NO_FINGERS }, VIEW, STILL, DT, 4).snap).toBe(true);
    expect(warInput({ keys: new Set(), pad: pad() }, VIEW, STILL, DT, 4).snap).toBe(false);
  });

  it('Laju and Dodge set drive.boost and drive.drift; the buttons fire', () => {
    const r = warInput({ touch: { ...NO_FINGERS, boost: true, drift: true } }, VIEW, STILL, DT, 0);
    expect([r.drive.boost, r.drive.drift]).toEqual([true, true]);
    const f = warInput({ touch: { ...NO_FINGERS, fire: true, brahmastra: true, chakra: true } }, VIEW, STILL, DT, 0);
    expect([f.fire, f.brahmastra, f.chakra]).toEqual([true, true, true]);
  });

  it('aims through aimNdc, before the reticle', () => {
    const ndc = { x: 0.3, y: -0.2 };
    const r = warInput({ touch: { ...NO_FINGERS, aimNdc: ndc }, reticle: { x: -0.5, y: 0 } }, VIEW, STILL, DT, 0);
    expect(r.aim).toEqual(aimFromScreen(ndc, VIEW));
  });
});

describe('warInput', () => {
  it('missing parts read as no input', () => {
    const none = {
      drive: { throttle: 0, brake: 0, steer: 0, drift: false, boost: false },
      aim: null, fire: false, brahmastra: false, chakra: false, snap: false,
    };
    expect(warInput({}, VIEW, STILL, DT, 0)).toEqual(none);
    expect(warInput({ keys: undefined, pad: undefined, touch: undefined, reticle: null }, VIEW, { steer: 0.7 }, DT, 3)).toEqual(none);
    expect(warInput({ pad: { axes: [], buttons: [] } }, VIEW, STILL, DT, 0)).toEqual(none);
  });

  it('aims through the reticle (mouse or pad)', () => {
    const reticle = { x: -0.4, y: 0.1 };
    expect(warInput({ reticle }, VIEW, STILL, DT, 0).aim).toEqual(aimFromScreen(reticle, VIEW));
  });

  it('gives finite numbers for any input', () => {
    const bad = [NaN, Infinity, -Infinity];
    for (const v of bad) {
      const r = warInput(
        {
          keys: new Set(['KeyD', 'KeyW']),
          pad: { axes: [v, v, v, v], buttons: [{ pressed: true, value: v }, { pressed: false, value: v }] },
          touch: { ...NO_FINGERS, steerDx: v, aimNdc: { x: v, y: v } },
          reticle: { x: v, y: v },
        },
        { ...VIEW, aspect: v, fovDeg: v },
        { steer: v },
        v,
        v,
      );
      const nums = [r.drive.throttle, r.drive.brake, r.drive.steer, r.aim?.yaw, r.aim?.pitch];
      expect(nums.every((n) => Number.isFinite(n)), JSON.stringify(r)).toBe(true);
    }
  });
});
