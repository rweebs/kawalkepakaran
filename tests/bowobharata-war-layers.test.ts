// The war's 3D layers (plan Task 8 on): the soldiers, the arrows and the archers' telegraphs drawn from the engine's
// state, with no DOM (a canvas stub), and the THREE names and jsm imports the war files use.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createContext } from '../src/lib/bowobharata/scene/effects';
import { createDetail } from '../src/lib/bowobharata/scene/materials';
import { gameQuality, qualityFor } from '../src/lib/bowobharata/scene/quality';
import { CLIP, getSoldierKit, soldierMesh, type SoldierKit } from '../src/lib/bowobharata/scene/soldiers';
import type { LoadedModels } from '../src/lib/bowobharata/scene/models';
import { PAVILION, groundHeight } from '../src/lib/bowobharata/stage-math';
import { forward } from '../src/lib/bowobharata-game/geom';
import { WAR } from '../src/lib/bowobharata-war/tuning';
import { ENEMY_ARROW_CAP, type EnemyArrow, type Unit, type UnitKind } from '../src/lib/bowobharata-war/units';
import type { Arrow } from '../src/lib/bowobharata-war/weapons';
import { initWar, type WarState } from '../src/lib/bowobharata-war/engine';
import type { SceneGame } from '../src/lib/bowobharata-war/world/types';
import { createUnits } from '../src/lib/bowobharata-war/world/units3d';
import { GANDIVA_CAP, TELEGRAPH, createArrows } from '../src/lib/bowobharata-war/world/projectiles3d';

// Every Matrix4 and Vector3 made through three's module is counted: a frame of a layer must make none.
const made = vi.hoisted(() => ({ matrix4: 0, vector3: 0 }));
vi.mock('three', async (importOriginal) => {
  const T = await importOriginal<typeof import('three')>();
  class Matrix4 extends T.Matrix4 {
    constructor(...a: ConstructorParameters<typeof T.Matrix4>) {
      super(...a);
      made.matrix4++;
    }
  }
  class Vector3 extends T.Vector3 {
    constructor(...a: ConstructorParameters<typeof T.Vector3>) {
      super(...a);
      made.vector3++;
    }
  }
  return { ...T, Matrix4, Vector3 };
});
// The baked soldier needs the real skinned model; here it is a stand-in kit, handed out as getSoldierKit would.
const baked = vi.hoisted(() => ({ kit: null as SoldierKit | null }));
vi.mock('../src/lib/bowobharata/scene/soldiers', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/lib/bowobharata/scene/soldiers')>();
  return { ...real, getSoldierKit: vi.fn(() => baked.kit), soldierMesh: vi.fn(real.soldierMesh) };
});

// No DOM under vitest: a canvas whose 2D context swallows every call, so the texture painters run without drawing.
function stubCanvas() {
  const g: unknown = new Proxy(function () {}, { get: () => g, apply: () => g, set: () => true });
  vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => g }) });
}

beforeEach(() => {
  stubCanvas();
  baked.kit = null;
  vi.mocked(getSoldierKit).mockClear();
});
afterEach(() => vi.unstubAllGlobals());

type FrameListener = (time: number, dt: number) => void;
type Disposable = { addEventListener(type: 'dispose', listener: () => void): void };

/** A promise the test settles when it chooses: the scene's one load of the models. */
function deferred<T>(): { promise: Promise<T>; resolve(v: T): void } {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => { resolve = r; });
  return { promise, resolve };
}

/** The war scene's game handle without a renderer, its models still loading. */
function fakeGame(): { game: SceneGame; models: ReturnType<typeof deferred<LoadedModels | null>> } {
  const quality = gameQuality(qualityFor(false, 1));
  const ctx = createContext(quality, new THREE.PerspectiveCamera(), createDetail(8));
  const frames = new Set<FrameListener>();
  const models = deferred<LoadedModels | null>();
  const game: SceneGame = {
    camera: new THREE.PerspectiveCamera(),
    root: new THREE.Group(),
    setPose: () => {},
    onFrame: (cb) => {
      frames.add(cb);
      return () => { frames.delete(cb); };
    },
    chariot: { root: new THREE.Group(), setMotion: () => {}, pulse: () => {} },
    quality,
    textures: { glow: ctx.glow, soft: ctx.soft, shaft: ctx.shaft },
    setTimeScale: () => {},
    setPixelRatio: () => {},
    refreshShadows: () => {},
    war: true,
    models: models.promise,
    uTime: ctx.uTime,
  };
  return { game, models };
}

/** A stand-in for the baked soldier: an unskinned body and a material of its own. */
function fakeKit(): SoldierKit & { disposed: number } {
  const kit = {
    bake: {} as SoldierKit['bake'],
    material: new THREE.MeshStandardMaterial(),
    geometry: new THREE.BoxGeometry(0.4, 1.8, 0.4),
    disposed: 0,
    dispose() { kit.disposed++; kit.material.dispose(); kit.geometry.dispose(); },
  };
  return kit;
}
const FAKE_MODELS = {} as LoadedModels;
/** Lets the models' promise callbacks run. */
const settle = () => new Promise<void>((r) => setTimeout(r, 0));

const BASE: WarState = initWar('day10', 7, false);
function unit(id: number, kind: UnitKind, x: number, z: number, more: Partial<Unit> = {}): Unit {
  return { id, kind, x, z, yaw: 0, hp: 1, state: 'advance', t: 0, cool: 0, hold: null, ring: 0, ...more };
}
const withUnits = (units: Unit[]): WarState => ({ ...BASE, units, arrows: [], enemyArrows: [] });
const KINDS: readonly UnitKind[] = ['foot', 'archer', 'shield'];

function named<T extends THREE.Object3D>(root: THREE.Object3D, name: string): T {
  const o = root.getObjectByName(name);
  expect(o, name).toBeDefined();
  return o as T;
}
/** An instance's place, turn and size, from its float32 matrix. */
function partsOf(mesh: THREE.InstancedMesh, i: number): { at: THREE.Vector3; turn: THREE.Quaternion; size: THREE.Vector3 } {
  const m = new THREE.Matrix4();
  mesh.getMatrixAt(i, m);
  const at = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const size = new THREE.Vector3();
  m.decompose(at, turn, size);
  return { at, turn, size };
}
/** An instance's size, as the length of its matrix's first column (decompose reports 1 for a matrix of scale 0). */
function scaleOf(mesh: THREE.InstancedMesh, i: number): number {
  const e = mesh.instanceMatrix.array;
  return Math.hypot(e[i * 16], e[i * 16 + 1], e[i * 16 + 2]);
}
/** Degrees between an instance's own up and the world's up. */
function tiltOf(mesh: THREE.InstancedMesh, i: number): number {
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(partsOf(mesh, i).turn);
  return (Math.acos(Math.min(1, Math.max(-1, up.y))) * 180) / Math.PI;
}
/** Instances drawn with any size, out of every slot the mesh holds. */
function shown(mesh: THREE.InstancedMesh): number {
  let n = 0;
  for (let i = 0; i < mesh.instanceMatrix.count; i++) if (scaleOf(mesh, i) > 0) n++;
  return n;
}
/** Instance matrices are float32: a tenth of a millimetre covers their rounding anywhere on the field. */
const F32 = 1e-4;
const DT = 1 / 60;
/** The 2 Hz comfort bound: a full swing of opacity or scale takes at least a quarter second (a half cycle at 2 Hz). */
const STEP_2HZ = DT / 0.25;

/** What a layer made under root: every drawable's geometry, every instanced mesh and every material. */
function ownedBy(root: THREE.Object3D): Set<Disposable> {
  const owned = new Set<Disposable>();
  root.traverse((o) => {
    const geometry = (o as { geometry?: THREE.BufferGeometry }).geometry;
    if (geometry) owned.add(geometry);
    if ((o as THREE.InstancedMesh).isInstancedMesh) owned.add(o as THREE.InstancedMesh);
    const material = (o as { material?: THREE.Material | THREE.Material[] }).material;
    for (const mat of material ? (Array.isArray(material) ? material : [material]) : []) owned.add(mat);
  });
  return owned;
}
function expectFreed(owned: Set<Disposable>, dispose: () => void): void {
  const freed = new Set<unknown>();
  for (const r of owned) r.addEventListener('dispose', () => freed.add(r));
  dispose();
  for (const r of owned) expect(freed.has(r), (r as { type?: string }).type).toBe(true);
}

describe('units3d', () => {
  it('makes one instanced mesh per kind, each sized to the cap for the device', () => {
    for (const mobile of [false, true]) {
      const { game } = fakeGame();
      createUnits(game, mobile);
      const cap = mobile ? WAR.units.cap.mobile : WAR.units.cap.desktop;
      for (const k of KINDS) expect(named<THREE.InstancedMesh>(game.root, `units-${k}`).instanceMatrix.count, k).toBe(cap);
    }
  });

  it('draws as many instances as the state has live units; unused instances are hidden at scale 0', () => {
    const { game } = fakeGame();
    const layer = createUnits(game, false);
    const meshes = KINDS.map((k) => named<THREE.InstancedMesh>(game.root, `units-${k}`));
    const thirty = Array.from({ length: 30 }, (_, i) => unit(i, KINDS[i % 3], -20 + i, 10 - i));
    layer.sync(withUnits(thirty), 0);
    expect(meshes.reduce((n, m) => n + m.count, 0)).toBe(30);
    expect(meshes.reduce((n, m) => n + shown(m), 0)).toBe(30);
    // Fewer the next frame: the slots let go are hidden again.
    layer.sync(withUnits(thirty.slice(0, 5)), DT);
    expect(meshes.reduce((n, m) => n + shown(m), 0)).toBe(5);
    expect(meshes.map((m) => m.count)).toEqual([2, 2, 1]);
    // None: nothing drawn, every mesh hidden.
    layer.sync(withUnits([]), 2 * DT);
    expect(meshes.map((m) => [m.count, m.visible, shown(m)])).toEqual([[0, false, 0], [0, false, 0], [0, false, 0]]);
  });

  it('draws at most the cap of a kind and never writes past its buffer', () => {
    const { game } = fakeGame();
    const layer = createUnits(game, true);
    const cap = WAR.units.cap.mobile;
    const foot = named<THREE.InstancedMesh>(game.root, 'units-foot');
    const at = (n: number) => Array.from({ length: n }, (_, i) => unit(i, 'foot', i % 40, Math.floor(i / 40)));
    layer.sync(withUnits(at(cap)), 0);
    expect([foot.count, shown(foot)]).toEqual([cap, cap]);
    layer.sync(withUnits(at(cap + 50)), DT);
    expect([foot.count, shown(foot), foot.instanceMatrix.array.length]).toEqual([cap, cap, cap * 16]);
  });

  it('stands each unit on the ground under it, the pavilion mound included, facing its yaw', () => {
    const { game } = fakeGame();
    const layer = createUnits(game, false);
    const foot = named<THREE.InstancedMesh>(game.root, 'units-foot');
    layer.sync(withUnits([unit(1, 'foot', PAVILION.x, PAVILION.z, { yaw: 0.7 }), unit(2, 'foot', -50, 30)]), 0);
    expect(groundHeight(PAVILION.x, PAVILION.z)).toBeGreaterThan(3);
    const mound = partsOf(foot, 0);
    expect(mound.at.y).toBeCloseTo(groundHeight(PAVILION.x, PAVILION.z), 4);
    expect([mound.at.x, mound.at.z]).toEqual([expect.closeTo(PAVILION.x, 4), expect.closeTo(PAVILION.z, 4)]);
    // The soldier faces +x: its own +x turns to forward(yaw).
    const ahead = new THREE.Vector3(1, 0, 0).applyQuaternion(mound.turn);
    const f = forward(0.7);
    expect(Math.hypot(ahead.x - f.x, ahead.y, ahead.z - f.z)).toBeLessThan(F32);
    expect(Math.abs(partsOf(foot, 1).at.y - groundHeight(-50, 30))).toBeLessThan(F32);
  });

  it('tips a fallen unit 90° over 0.6 s, sinks it 0.8 m and scales it to 0 by 1.5 s, never faster than 2 Hz allows', () => {
    const { game } = fakeGame();
    const layer = createUnits(game, false);
    const foot = named<THREE.InstancedMesh>(game.root, 'units-foot');
    const fallenAt = (t: number) => withUnits([unit(4, 'foot', 30, -20, { yaw: 1.1, state: 'fallen', hp: 0, t })]);
    const ground = groundHeight(30, -20);

    layer.sync(fallenAt(0.3), 0);
    // Between upright and flat, by more than a float32 matrix's rounding of either (well under a degree).
    const midway = tiltOf(foot, 0);
    expect(midway).toBeGreaterThan(1);
    expect(midway).toBeLessThan(89);
    layer.sync(fallenAt(WAR.units.fall), DT);
    expect(tiltOf(foot, 0)).toBeCloseTo(90, 2);
    expect(scaleOf(foot, 0)).toBeCloseTo(1, 4);
    layer.sync(fallenAt(1.49), 2 * DT);
    expect(partsOf(foot, 0).at.y).toBeLessThan(ground - 0.79);
    expect(partsOf(foot, 0).at.y).toBeGreaterThan(ground - 0.8 - F32);
    layer.sync(fallenAt(WAR.units.fall + WAR.units.fade), 3 * DT);
    expect([foot.count, scaleOf(foot, 0)]).toEqual([0, 0]);

    // Every step of 1/60 s from the fall to well past the fade: the scale only falls, and no faster than 2 Hz allows.
    let prev = 1;
    for (let k = 0; k <= 120; k++) {
      layer.sync(fallenAt(k * DT), k * DT);
      const now = foot.count === 1 ? scaleOf(foot, 0) : 0;
      expect(now, `t ${(k * DT).toFixed(3)}`).toBeLessThanOrEqual(prev + F32);
      expect(prev - now, `t ${(k * DT).toFixed(3)}`).toBeLessThanOrEqual(STEP_2HZ + F32);
      prev = now;
    }
    expect(prev).toBe(0);
  });

  it('dresses the units in the baked soldier once the models arrive: run while advancing, punch while engaging, archers idle', async () => {
    const { game, models } = fakeGame();
    const layer = createUnits(game, false);
    const procedural = named<THREE.InstancedMesh>(game.root, 'units-foot');
    const freed: string[] = [];
    procedural.geometry.addEventListener('dispose', () => freed.push('geometry'));
    (procedural.material as THREE.Material).addEventListener('dispose', () => freed.push('material'));
    const units = [
      unit(1, 'foot', 0, 0), unit(2, 'foot', 2, 0, { state: 'engage' }),
      unit(3, 'archer', 4, 0), unit(4, 'archer', 6, 0, { state: 'engage' }),
      unit(5, 'shield', 8, 0, { state: 'engage' }), unit(6, 'shield', 10, 0),
    ];
    layer.sync(withUnits(units), 0);
    const kit = fakeKit();
    baked.kit = kit;
    models.resolve(FAKE_MODELS);
    await settle();
    expect(getSoldierKit).toHaveBeenCalledWith(FAKE_MODELS, game.uTime);
    expect(freed).toContain('geometry');
    expect(freed).toContain('material');
    layer.sync(withUnits(units), DT);
    const clips = KINDS.map((k) => {
      const mesh = named<THREE.InstancedMesh>(game.root, `units-${k}`);
      expect(mesh).not.toBe(procedural);
      expect(mesh.material).toBe(kit.material);
      expect(mesh.instanceMatrix.count).toBe(WAR.units.cap.desktop);
      const clip = mesh.geometry.getAttribute('aClip');
      return [clip.getX(0), clip.getX(1)];
    });
    expect(clips).toEqual([[CLIP.run, CLIP.punch], [CLIP.idle, CLIP.idle], [CLIP.punch, CLIP.run]]);
    expect(KINDS.reduce((n, k) => n + shown(named<THREE.InstancedMesh>(game.root, `units-${k}`)), 0)).toBe(6);
    layer.dispose();
    expect(kit.disposed).toBe(1);
  });

  it('keeps the procedural soldier when there are no models, and makes nothing when disposed before they arrive', async () => {
    const none = fakeGame();
    createUnits(none.game, false);
    const before = named(none.game.root, 'units-foot');
    none.models.resolve(null);
    await settle();
    expect(named(none.game.root, 'units-foot')).toBe(before);
    expect(getSoldierKit).not.toHaveBeenCalled();

    const early = fakeGame();
    const layer = createUnits(early.game, false);
    layer.dispose();
    layer.dispose();
    baked.kit = fakeKit();
    early.models.resolve(FAKE_MODELS);
    await settle();
    expect(getSoldierKit).not.toHaveBeenCalled();
    expect(early.game.root.children).toEqual([]);
  });

  it('dispose removes its group and frees every geometry and material it made, once: procedural or baked', async () => {
    for (const dressed of [false, true]) {
      const { game, models } = fakeGame();
      const layer = createUnits(game, false);
      const kit = fakeKit();
      if (dressed) {
        baked.kit = kit;
        models.resolve(FAKE_MODELS);
        await settle();
      }
      layer.sync(withUnits([unit(1, 'foot', 0, 0), unit(2, 'archer', 3, 3), unit(3, 'shield', 5, 5, { state: 'fallen', t: 1 })]), 0);
      const group = named(game.root, 'war-units');
      const owned = ownedBy(group);
      // A geometry and an instanced mesh per kind and one material: the scene's limb material, or the kit's.
      expect(owned.size, dressed ? 'baked' : 'procedural').toBe(3 + 3 + 1);
      expect(owned.has(kit.material)).toBe(dressed);
      expectFreed(owned, () => layer.dispose());
      expect(kit.disposed).toBe(dressed ? 1 : 0);
      expect(game.root.children).not.toContain(group);
      expect(() => layer.dispose()).not.toThrow();
      expect(kit.disposed).toBe(dressed ? 1 : 0);
    }
  });

  it('tints each kind Kaurava dark red and bronze, procedural and baked alike', async () => {
    const want: Record<UnitKind, string> = { foot: '7b1b26', archer: 'a8743a', shield: '5c2a1c' };
    const { game, models } = fakeGame();
    const layer = createUnits(game, false);
    const units = KINDS.map((k, i) => unit(i, k, i * 2, 0));
    const tints = () => KINDS.map((k) => {
      const mesh = named<THREE.InstancedMesh>(game.root, `units-${k}`);
      const c = new THREE.Color();
      mesh.getColorAt(0, c);
      return c.getHexString();
    });
    layer.sync(withUnits(units), 0);
    expect(tints()).toEqual(KINDS.map((k) => want[k]));
    baked.kit = fakeKit();
    models.resolve(FAKE_MODELS);
    await settle();
    layer.sync(withUnits(units), DT);
    expect(tints()).toEqual(KINDS.map((k) => want[k]));
    // Red over green and over blue in every kind: dark red, and bronze.
    for (const hex of Object.values(want)) {
      const c = new THREE.Color(`#${hex}`);
      expect(c.r).toBeGreaterThan(c.g);
      expect(c.r).toBeGreaterThan(c.b);
    }
  });

  it('keeps the procedural ranks drawing when the baked soldier cannot be made, frees what was built, and rejects nothing', async () => {
    const rejected: unknown[] = [];
    const onRejection = (e: unknown) => rejected.push(e);
    process.on('unhandledRejection', onRejection);
    try {
      // The kit cannot be made; then it can, but the second of the three meshes cannot.
      for (const fails of ['kit', 'mesh'] as const) {
        const { game, models } = fakeGame();
        const layer = createUnits(game, false);
        const before = KINDS.map((k) => named(game.root, `units-${k}`));
        const freed: THREE.BufferGeometry[] = [];
        let kit: (SoldierKit & { disposed: number }) | null = null;
        if (fails === 'kit') vi.mocked(getSoldierKit).mockImplementationOnce(() => { throw new Error('no kit'); });
        else {
          kit = fakeKit();
          baked.kit = kit;
          const real = vi.mocked(soldierMesh).getMockImplementation()!;
          vi.mocked(soldierMesh)
            .mockImplementationOnce((...a) => {
              const mesh = real(...a);
              mesh.geometry.addEventListener('dispose', () => freed.push(mesh.geometry));
              return mesh;
            })
            .mockImplementationOnce(() => { throw new Error('no mesh'); });
        }
        models.resolve(FAKE_MODELS);
        await settle();
        expect(KINDS.map((k) => named(game.root, `units-${k}`)), fails).toEqual(before);
        expect(freed, fails).toHaveLength(fails === 'mesh' ? 1 : 0);
        layer.sync(withUnits([unit(1, 'foot', 0, 0)]), 0);
        expect(named<THREE.InstancedMesh>(game.root, 'units-foot').count).toBe(1);
        layer.dispose();
        // The kit fetched for the failed swap is still the layer's: dispose frees it (once).
        if (fails === 'mesh') expect(kit!.disposed).toBe(1);
      }
    } finally {
      process.off('unhandledRejection', onRejection);
    }
    expect(rejected).toEqual([]);
  });
});

describe('units3d: a new unit grows in', () => {
  const scaleNow = (game: SceneGame, kind: UnitKind = 'foot', i = 0) => {
    const mesh = named<THREE.InstancedMesh>(game.root, `units-${kind}`);
    return i < mesh.count ? scaleOf(mesh, i) : 0;
  };

  it('stands full at once on the first frame; one seen later grows over 0.5 s, never faster than 2 Hz allows', () => {
    const { game } = fakeGame();
    const layer = createUnits(game, false);
    const first = unit(1, 'archer', 0, 0);
    const late = unit(2, 'foot', 5, 5);
    layer.sync(withUnits([first]), 10);
    expect(scaleNow(game, 'archer')).toBeCloseTo(1, 6);
    layer.sync(withUnits([first]), 10 + DT);
    expect(scaleNow(game)).toBe(0);
    let prev = 0;
    for (let k = 2; k <= 2 + 30; k++) {
      layer.sync(withUnits([first, late]), 10 + k * DT);
      const now = scaleNow(game);
      expect(now, `frame ${k}`).toBeGreaterThanOrEqual(prev);
      expect(now - prev, `frame ${k}`).toBeLessThanOrEqual(STEP_2HZ + F32);
      if (k < 32) expect(now, `frame ${k}`).toBeLessThan(1);
      prev = now;
    }
    // First drawn at frame 2, so full 30 frames (0.5 s) later, and only then.
    expect(prev).toBe(1);
    layer.sync(withUnits([first, late]), 10 + 33 * DT);
    expect(scaleNow(game)).toBe(1);
    expect(scaleNow(game, 'archer')).toBeCloseTo(1, 6);
  });

  it('stands an id that is not a table index at full size, and a table that doubles keeps what stood and what eased', () => {
    const { game } = fakeGame();
    const layer = createUnits(game, false);
    const first = unit(5, 'foot', 0, 0);
    layer.sync(withUnits([first]), 10);
    const eased = unit(6, 'foot', 3, 3);
    layer.sync(withUnits([first, eased]), 10 + DT);
    const odd = [1e9, -1, NaN, 2.5, 65536].map((id, i) => unit(id, 'foot', 8 + i, 8));
    expect(() => layer.sync(withUnits([first, eased, ...odd]), 10 + 2 * DT)).not.toThrow();
    layer.sync(withUnits([first, eased, ...odd]), 10 + 3 * DT);
    odd.forEach((_, i) => expect(scaleNow(game, 'foot', 2 + i), `odd id ${i}`).toBe(1));
    expect(scaleNow(game, 'foot', 0)).toBe(1);
    // An id past the table's length (1024) doubles it: what stood stays full, what was easing keeps rising.
    const before = scaleNow(game, 'foot', 1);
    expect(before).toBeGreaterThan(0);
    expect(before).toBeLessThan(1);
    const late = unit(1500, 'foot', 20, 20);
    layer.sync(withUnits([first, eased, late]), 10 + 4 * DT);
    expect(scaleNow(game, 'foot', 0)).toBe(1);
    expect(scaleNow(game, 'foot', 1)).toBeGreaterThan(before);
  });

  it('rejects nothing when the models promise rejects, and keeps the procedural ranks', async () => {
    const rejected: unknown[] = [];
    const onRejection = (e: unknown) => rejected.push(e);
    process.on('unhandledRejection', onRejection);
    try {
      const { game } = fakeGame();
      Object.assign(game, { models: Promise.reject(new Error('lost')) });
      const layer = createUnits(game, false);
      await settle();
      layer.sync(withUnits([unit(1, 'foot', 0, 0)]), 0);
      expect(named<THREE.InstancedMesh>(game.root, 'units-foot').count).toBe(1);
      layer.dispose();
    } finally {
      process.off('unhandledRejection', onRejection);
    }
    expect(rejected).toEqual([]);
  });

  it('treats scene time run back, or the battle clock restarted, as a new battle: what stands then is full, later ids grow anew', () => {
    const { game } = fakeGame();
    const layer = createUnits(game, false);
    const a = unit(1, 'foot', 0, 0);
    layer.sync({ ...withUnits([]), t: 3 }, 5);
    layer.sync({ ...withUnits([a]), t: 3 + DT }, 5 + DT);
    expect(scaleNow(game)).toBe(0);
    // Scene time goes backwards: the unit present is there from the start.
    layer.sync({ ...withUnits([a]), t: 3 + 2 * DT }, 1);
    expect(scaleNow(game)).toBeCloseTo(1, 6);

    // A retry: the battle clock starts over while the scene's runs on; the new battle's ids repeat the old ones.
    const b = unit(2, 'foot', 0, 0);
    layer.sync({ ...withUnits([a, b]), t: 4 }, 2);
    layer.sync({ ...withUnits([a, b]), t: 4.2 }, 2.2);
    expect(scaleNow(game, 'foot', 1)).toBeGreaterThan(0);
    layer.sync({ ...withUnits([a]), t: 0 }, 3);
    expect(scaleNow(game)).toBeCloseTo(1, 6);
    layer.sync({ ...withUnits([a, b]), t: DT }, 3 + DT);
    expect(scaleNow(game, 'foot', 1)).toBe(0);
  });

  it('never grows a unit after it falls while still growing; it shrinks to 0 by the end of its fade', () => {
    const { game } = fakeGame();
    const layer = createUnits(game, false);
    const keep = unit(1, 'shield', 0, 0);
    const u = unit(2, 'foot', 4, 4);
    layer.sync(withUnits([keep]), 0);
    for (let k = 1; k <= 12; k++) layer.sync(withUnits([keep, u]), k * DT); // 11 frames of growth: about 0.18 s
    const atFall = scaleNow(game);
    expect(atFall).toBeGreaterThan(0);
    expect(atFall).toBeLessThan(0.5);
    let prev = atFall;
    for (let k = 1; k <= 100; k++) {
      const fallen = { ...u, state: 'fallen' as const, hp: 0, t: k * DT };
      layer.sync(withUnits([keep, fallen]), (12 + k) * DT);
      const now = scaleNow(game);
      expect(now, `fallen frame ${k}`).toBeLessThanOrEqual(prev + F32);
      expect(prev - now, `fallen frame ${k}`).toBeLessThanOrEqual(STEP_2HZ + F32);
      prev = now;
    }
    expect(prev).toBe(0);
  });
});

/** An enemy arrow at (x, y, z) moving along v, with `tele` s of telegraph left. */
function enemy(x: number, y: number, z: number, tele = 0, v: [number, number, number] = [20, 4, 0]): EnemyArrow {
  return { x, y, z, vx: v[0], vy: v[1], vz: v[2], life: 2, tele, dmg: 5 };
}
function gandiva(x: number, y: number, z: number, v: [number, number, number] = [60, -5, 10]): Arrow {
  return { x, y, z, vx: v[0], vy: v[1], vz: v[2], life: 1 };
}
const withArrows = (arrows: Arrow[], enemyArrows: EnemyArrow[]): WarState => ({ ...BASE, units: [], arrows, enemyArrows });

describe('projectiles3d', () => {
  it('sizes gandiva-arrows to 120 and enemy-arrows to the engine’s cap, and draws at most that many', () => {
    const { game } = fakeGame();
    const layer = createArrows(game, false);
    const ours = named<THREE.InstancedMesh>(game.root, 'gandiva-arrows');
    const theirs = named<THREE.InstancedMesh>(game.root, 'enemy-arrows');
    const rings = named<THREE.InstancedMesh>(game.root, 'archer-telegraphs');
    expect(GANDIVA_CAP).toBe(120);
    expect([ours.instanceMatrix.count, theirs.instanceMatrix.count, rings.instanceMatrix.count]).toEqual([120, ENEMY_ARROW_CAP, ENEMY_ARROW_CAP]);
    layer.sync(withArrows([], []), 0);
    expect([ours.count, ours.visible, theirs.count, theirs.visible, rings.count, rings.visible]).toEqual([0, false, 0, false, 0, false]);
    const many = (n: number) => Array.from({ length: n }, (_, i) => enemy(i, 3, 0, i % 2));
    layer.sync(withArrows(Array.from({ length: 130 }, (_, i) => gandiva(i, 5, 0)), many(ENEMY_ARROW_CAP + 20)), DT);
    expect([ours.count, theirs.count]).toEqual([120, ENEMY_ARROW_CAP]);
    expect(rings.count).toBeLessThanOrEqual(ENEMY_ARROW_CAP);
  });

  it('draws each arrow where it is, pointing along its flight, even one exactly at the ground', () => {
    const { game } = fakeGame();
    const layer = createArrows(game, false);
    const ours = named<THREE.InstancedMesh>(game.root, 'gandiva-arrows');
    const theirs = named<THREE.InstancedMesh>(game.root, 'enemy-arrows');
    const g = groundHeight(12, -8);
    layer.sync(withArrows([gandiva(12, g, -8, [30, -20, 5])], [enemy(-40, 9, 60, 0, [-10, -3, 12])]), 0);
    for (const [mesh, a] of [[ours, { x: 12, y: g, z: -8, v: [30, -20, 5] }], [theirs, { x: -40, y: 9, z: 60, v: [-10, -3, 12] }]] as const) {
      const { at, turn } = partsOf(mesh, 0);
      expect(at.distanceTo(new THREE.Vector3(a.x, a.y, a.z))).toBeLessThan(F32);
      // The shapes point along their own +y.
      const along = new THREE.Vector3(0, 1, 0).applyQuaternion(turn);
      const dir = new THREE.Vector3(...a.v).normalize();
      expect(along.distanceTo(dir)).toBeLessThan(F32);
    }
  });

  it('keeps a telegraphing arrow at its bow and draws an amber ring on the ground under it', () => {
    const { game } = fakeGame();
    const layer = createArrows(game, false);
    const theirs = named<THREE.InstancedMesh>(game.root, 'enemy-arrows');
    const rings = named<THREE.InstancedMesh>(game.root, 'archer-telegraphs');
    const a = enemy(PAVILION.x, groundHeight(PAVILION.x, PAVILION.z) + 1.4, PAVILION.z, 1);
    for (let k = 0; k < 30; k++) {
      a.tele = 1 - k * DT;
      layer.sync(withArrows([], [a]), k * DT);
    }
    expect(partsOf(theirs, 0).at.distanceTo(new THREE.Vector3(a.x, a.y, a.z))).toBeLessThan(F32);
    expect(rings.count).toBe(1);
    const ring = partsOf(rings, 0).at;
    expect([ring.x, ring.z]).toEqual([expect.closeTo(a.x, 4), expect.closeTo(a.z, 4)]);
    expect(ring.y - groundHeight(a.x, a.z)).toBeCloseTo(TELEGRAPH.lift, 4);
    expect(new THREE.Color(TELEGRAPH.color).getHexString()).toBe(new THREE.Color('#ffb84a').getHexString());
    expect((rings.material as THREE.MeshBasicMaterial).color.getHexString()).toBe('ffb84a');
  });

  it('eases each telegraph ring in and out over 0.25 s, never faster, one that starts and ends within a frame included', () => {
    const { game } = fakeGame();
    const layer = createArrows(game, false);
    const rings = named<THREE.InstancedMesh>(game.root, 'archer-telegraphs');
    const level = () => (rings.count > 0 ? rings.instanceColor!.getX(0) : 0);
    expect(TELEGRAPH.ease).toBe(0.25);

    // An archer's 1 s telegraph, then flight, then gone: the ring's level per 1/60 s frame.
    const a = enemy(10, 3, 10, WAR.units.archer.telegraph);
    const levels: number[] = [];
    for (let k = 0; k <= 120; k++) {
      const t = k * DT;
      a.tele = Math.max(0, WAR.units.archer.telegraph - t);
      layer.sync(withArrows([], k < 90 ? [a] : []), t);
      levels.push(level());
    }
    for (let k = 1; k < levels.length; k++) expect(Math.abs(levels[k] - levels[k - 1]), `frame ${k}`).toBeLessThanOrEqual(STEP_2HZ + F32);
    expect(levels[Math.round(0.3 / DT)]).toBe(1);
    expect(Math.max(...levels)).toBe(1);
    // Out over 0.25 s from the loose at 1 s, at the place it was.
    expect(levels[Math.round(1.3 / DT)]).toBe(0);
    expect(rings.count).toBe(0);

    // A telegraph seen for one frame: a ring barely begun, eased back out.
    const b = enemy(-10, 3, -10, 0.01);
    const t0 = 121 * DT;
    layer.sync(withArrows([], [b]), t0);
    const once = level();
    expect(once).toBeGreaterThan(0);
    expect(once).toBeLessThanOrEqual(STEP_2HZ + F32);
    b.tele = 0;
    let prev = once;
    for (let k = 1; k <= 30; k++) {
      layer.sync(withArrows([], [b]), t0 + k * DT);
      expect(prev - level()).toBeLessThanOrEqual(STEP_2HZ + F32);
      prev = level();
    }
    expect(rings.count).toBe(0);
  });

  it('dispose removes its group and frees every geometry and material it made', () => {
    const { game } = fakeGame();
    const layer = createArrows(game, true);
    layer.sync(withArrows([gandiva(0, 4, 0)], [enemy(3, 3, 3, 0.5)]), 0);
    const group = named(game.root, 'war-arrows');
    const owned = ownedBy(group);
    expect(owned.size).toBe(9); // a geometry, a material and an instanced mesh for each of the three
    expectFreed(owned, () => layer.dispose());
    expect(game.root.children).not.toContain(group);
    expect(() => layer.dispose()).not.toThrow();
  });
});

describe('a frame allocates nothing', () => {
  it('100 syncs of the baked units and the arrows, units appearing among them, make no Matrix4 and no Vector3', async () => {
    const { game, models } = fakeGame();
    const units = createUnits(game, false);
    baked.kit = fakeKit();
    models.resolve(FAKE_MODELS);
    await settle();
    expect(named<THREE.InstancedMesh>(game.root, 'units-foot').geometry.getAttribute('aClip')).toBeDefined();
    const arrows = createArrows(game, false);
    const live = Array.from({ length: 60 }, (_, i) =>
      unit(i, KINDS[i % 3], i - 30, 20 - i, i % 5 === 0 ? { state: 'fallen', t: 0 } : i % 4 === 0 ? { state: 'engage' } : {}));
    const flying = Array.from({ length: 20 }, (_, i) => gandiva(i, 4, -i));
    const theirs = Array.from({ length: 40 }, (_, i) => enemy(-i, 3, i, i % 2 ? 1 : 0));
    const coming = Array.from({ length: 10 }, (_, i) => unit(100 + i, KINDS[i % 3], 40 + i, -10));
    const s: WarState = { ...BASE, units: live, arrows: flying, enemyArrows: theirs };
    units.sync(s, 0);
    arrows.sync(s, 0);
    made.matrix4 = 0;
    made.vector3 = 0;
    for (let k = 1; k <= 100; k++) {
      for (const u of live) if (u.state === 'fallen') u.t += DT;
      for (const a of theirs) a.tele = Math.max(0, a.tele - DT);
      if (k % 10 === 0) live.push(coming[k / 10 - 1]);
      units.sync(s, k * DT);
      arrows.sync(s, k * DT);
    }
    expect(made).toEqual({ matrix4: 0, vector3: 0 });
    expect(live).toHaveLength(70);
  });
});

describe('the war’s three allow-list', () => {
  // The THREE names and three/examples/jsm imports the war files use so far; tests/bowobharata-game-layers.test.ts
  // ("three allow-list (all of src)") bounds them to the 74 and 11 already in src. Tasks 9 and 10 add theirs.
  const WAR_THREE = new Set([
    'AdditiveBlending', 'BufferAttribute', 'BufferGeometry', 'Color', 'ConeGeometry', 'CylinderGeometry', 'Euler', 'Group', 'InstancedBufferAttribute',
    'InstancedMesh', 'Matrix4', 'MeshBasicMaterial', 'Quaternion', 'TorusGeometry', 'Vector3',
  ]);
  const WAR_JSM = new Set(['three/examples/jsm/utils/BufferGeometryUtils.js']);
  const walk = (p: string): string[] => {
    if (!existsSync(p)) return [];
    if (!statSync(p).isDirectory()) return [p];
    return readdirSync(p).flatMap((n) => walk(join(p, n)));
  };
  const FILES = ['src/lib/bowobharata-war', 'src/components/BowobharataWar.tsx', 'src/components/bowobharata-war']
    .flatMap(walk)
    .filter((f) => /\.tsx?$/.test(f));
  const read = (f: string) => readFileSync(f, 'utf8');

  it('walks the war files, the world among them', () => {
    expect(FILES).toContain('src/lib/bowobharata-war/world/units3d.ts');
    expect(FILES).toContain('src/lib/bowobharata-war/world/projectiles3d.ts');
  });

  it('every THREE name a war file uses is pinned, and every pinned name is used', () => {
    const used = new Set<string>();
    for (const f of FILES) {
      const src = read(f);
      for (const m of src.matchAll(/\bTHREE\.([A-Za-z_$][\w$]*)/g)) used.add(m[1]);
      for (const m of src.matchAll(/import\s+(type\s+)?\{([^}]*)\}\s*from\s*['"]three['"]/g)) {
        if (m[1]) continue;
        for (const spec of m[2].split(',').map((s) => s.trim()).filter(Boolean)) {
          if (!spec.startsWith('type ')) used.add(spec.split(/\s+as\s+/)[0]);
        }
      }
    }
    expect([...used].filter((n) => !WAR_THREE.has(n)).sort()).toEqual([]);
    expect([...WAR_THREE].filter((n) => !used.has(n)).sort()).toEqual([]);
  });

  it('every jsm specifier a war file uses is pinned, every pinned one is used, and three is otherwise imported whole', () => {
    const used = new Set<string>();
    const stray: string[] = [];
    for (const f of FILES) {
      const src = read(f);
      for (const m of src.matchAll(/three\/examples\/jsm\/[^'"`\s]+/g)) used.add(m[0]);
      for (const m of src.matchAll(/(?:from\s*|import\s*\(\s*)['"](three(?:\/[^'"]*)?)['"]/g)) {
        if (m[1] !== 'three' && !WAR_JSM.has(m[1])) stray.push(`${f}: ${m[1]}`);
      }
    }
    expect(stray).toEqual([]);
    expect([...used].filter((s) => !WAR_JSM.has(s))).toEqual([]);
    expect([...WAR_JSM].filter((s) => !used.has(s))).toEqual([]);
  });
});
