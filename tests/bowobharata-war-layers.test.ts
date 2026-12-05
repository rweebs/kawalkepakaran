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
import { initWar, stepWar, type DayId, type WarInput, type WarState } from '../src/lib/bowobharata-war/engine';
import type { Boss } from '../src/lib/bowobharata-war/weapons';
import { NO_INPUT } from '../src/lib/bowobharata-game/drive';
import { HULL } from '../src/lib/bowobharata-game/collide';
import type { SceneGame } from '../src/lib/bowobharata-war/world/types';
import { createUnits } from '../src/lib/bowobharata-war/world/units3d';
import { GANDIVA_CAP, TELEGRAPH, createArrows } from '../src/lib/bowobharata-war/world/projectiles3d';
import { WHEEL_SINK, createBosses } from '../src/lib/bowobharata-war/world/bosses3d';
import { FAN, LIGHT, RING, RING_TURN, createUltimates, shapeLight } from '../src/lib/bowobharata-war/world/ultimates3d';
import { elephantGeometry } from '../src/lib/bowobharata/scene/creatures';
import { WAR_DECK_ROUGHNESS, createChariot } from '../src/lib/bowobharata/scene/chariot';
import { bannedIn } from './bowobharata-war-banned';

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

  it('keeps Math.hypot out of the units layer: its per-frame post test allocates nothing', () => {
    // Math.hypot makes garbage on every call (the final review measured it in the unit step); atPost runs for every unit every frame.
    const code = readFileSync('src/lib/bowobharata-war/world/units3d.ts', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(code).not.toMatch(/Math\.hypot/);
  });

  it('a ring unit standing at its post is idle, one walking back to it runs, and an advancing wave unit still runs', async () => {
    const { game, models } = fakeGame();
    const layer = createUnits(game, false);
    baked.kit = fakeKit();
    models.resolve(FAKE_MODELS);
    await settle();
    // The engine reports every unit not in reach 'advance', the ring's guards at their anchors among them (units.ts).
    const units = [
      unit(1, 'foot', 82, -10, { hold: { x: 82, z: -10 } }),
      unit(2, 'foot', 84, -10.03, { hold: { x: 84, z: -10 } }),
      unit(3, 'foot', 86.4, -10, { hold: { x: 86, z: -10 } }),
      unit(4, 'foot', 88, -10),
      unit(5, 'shield', 90, -10, { hold: { x: 90, z: -10 } }),
      unit(6, 'shield', 92, -9, { hold: { x: 92, z: -10 } }),
    ];
    layer.sync(withUnits(units), 0);
    const clip = (k: UnitKind) => named<THREE.InstancedMesh>(game.root, `units-${k}`).geometry.getAttribute('aClip');
    const foot = clip('foot');
    const shield = clip('shield');
    expect([foot.getX(0), foot.getX(1), foot.getX(2), foot.getX(3)]).toEqual([CLIP.idle, CLIP.idle, CLIP.run, CLIP.run]);
    expect([shield.getX(0), shield.getX(1)]).toEqual([CLIP.idle, CLIP.run]);
    layer.dispose();
  });

  it('a held unit at its anchor that engages punches, and the post is a 0.05 m radius: 0.04 m off stands, 0.06 m and 0.1 m off run', async () => {
    const { game, models } = fakeGame();
    const layer = createUnits(game, false);
    baked.kit = fakeKit();
    models.resolve(FAKE_MODELS);
    await settle();
    const post = (id: number, x: number, dx: number, dz: number, more: Partial<Unit> = {}) => unit(id, 'foot', x + dx, -10 + dz, { hold: { x, z: -10 }, ...more });
    const units = [
      // Exactly on its anchor and in reach of the chariot: the engage wins over the post.
      post(1, 82, 0, 0, { state: 'engage' }),
      post(2, 84, 0, 0),
      post(3, 86, 0.04, 0),
      post(4, 88, 0.06, 0),
      post(5, 90, 0.1, 0),
      // The radius is a distance, not a per-axis bound: 0.04 m along each axis is 0.057 m off.
      post(6, 92, 0.04, -0.04),
      post(7, 94, 0, -0.04),
      post(8, 96, 0, 0.06),
      post(9, 98, 0.04, 0, { state: 'engage' }),
    ];
    layer.sync(withUnits(units), 0);
    const clip = named<THREE.InstancedMesh>(game.root, 'units-foot').geometry.getAttribute('aClip');
    expect(units.map((_, k) => clip.getX(k))).toEqual([CLIP.punch, CLIP.idle, CLIP.idle, CLIP.run, CLIP.run, CLIP.run, CLIP.idle, CLIP.run, CLIP.punch]);
    layer.dispose();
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

const BOSS_KINDS: readonly Boss['kind'][] = ['bhishma', 'jayadratha', 'karna'];
const DAY_OF: Record<Boss['kind'], DayId> = { bhishma: 'day10', jayadratha: 'day14', karna: 'day17' };
/** The day's opening state with no units, its boss changed by `boss` and the rest by `more`. */
function bossState(day: DayId, boss: Partial<Boss> = {}, more: Partial<WarState> = {}): WarState {
  const s = initWar(day, 7, false);
  return { ...s, units: [], ...more, boss: { ...s.boss, ...boss } };
}
const bossRoot = (game: SceneGame, kind: Boss['kind']) => named(game.root, `boss-${kind}`);
/** Every horse and elephant a boss has. */
function animalsOf(root: THREE.Object3D): THREE.Object3D[] {
  const out: THREE.Object3D[] = [];
  root.traverse((o) => { if (/^horse-\d$/.test(o.name) || o.name === 'elephant') out.push(o); });
  return out;
}
/** Where an object is, how it is turned and how big it is in the world, after the whole scene's matrices are brought up to date. */
function world(o: THREE.Object3D): { at: THREE.Vector3; turn: THREE.Quaternion; size: THREE.Vector3 } {
  let top = o;
  while (top.parent) top = top.parent;
  top.updateMatrixWorld(true);
  const at = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const size = new THREE.Vector3();
  o.matrixWorld.decompose(at, turn, size);
  return { at, turn, size };
}
/** Degrees between an object's own up and the world's up. */
function worldTilt(o: THREE.Object3D): number {
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(world(o).turn);
  return (Math.acos(Math.min(1, Math.max(-1, up.y))) * 180) / Math.PI;
}
/** What a boss's part stands on: a chariot's frame (laid on the slope under its wheels and team), else the boss's root. */
function mountOf(o: THREE.Object3D): THREE.Object3D {
  for (let p = o.parent; p; p = p.parent) if (p.name === 'chariot-frame' || p.name.startsWith('boss-')) return p;
  throw new Error(`${o.name} is on no boss`);
}
/** Degrees between an object's own up and the up of what it stands on (its chariot's frame, or the boss's root). */
function standTilt(o: THREE.Object3D): number {
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(world(o).turn);
  const base = new THREE.Vector3(0, 1, 0).applyQuaternion(world(mountOf(o)).turn);
  return (Math.acos(Math.min(1, Math.max(-1, up.dot(base)))) * 180) / Math.PI;
}
/** Shown on screen: it and every ancestor visible. */
function drawn(o: THREE.Object3D): boolean {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}
/** An object's own scale, 0 when it is hidden. */
const sizeOf = (o: THREE.Object3D) => (o.visible ? o.scale.x : 0);
const boxOf = (o: THREE.Object3D) => {
  world(o);
  return new THREE.Box3().setFromObject(o);
};

/** A wheel's hub height over the chariot's floor, and its rim's radius out to the tyre's outer edge, as the chariots build them (m). */
const HUB = 0.92;
const WHEEL_RIM = 0.9 + 0.07;
/** The howdah's floor top on the elephant (m), as creatures.ts builds it. */
const HOWDAH_TOP = 3.06;
/** How far an object stands above (or below) the ground under its own origin. */
function overGround(o: THREE.Object3D): number {
  const at = world(o).at;
  return at.y - groundHeight(at.x, at.z);
}
/** The lowest world y of an object's drawn vertices. */
function lowest(o: THREE.Object3D): number {
  world(o);
  return new THREE.Box3().setFromObject(o, true).min.y;
}
/** A unit vector of an object's own axis in the world. */
function axis(o: THREE.Object3D, x: number, y: number, z: number): THREE.Vector3 {
  return new THREE.Vector3(x, y, z).applyQuaternion(world(o).turn);
}

describe('bosses3d', () => {
  it('shows only the boss of the current day, the day switching within one scene, each where the engine has him', () => {
    const { game } = fakeGame();
    const layer = createBosses(game);
    for (const kind of BOSS_KINDS) expect(bossRoot(game, kind).visible, `${kind} before the first frame`).toBe(false);
    let time = 0;
    for (const day of ['day10', 'day17', 'day14', 'day10'] as const) {
      const s = bossState(day);
      layer.sync(s, (time += DT));
      for (const kind of BOSS_KINDS) expect(bossRoot(game, kind).visible, `${day}: ${kind}`).toBe(kind === s.boss.kind);
      const root = bossRoot(game, s.boss.kind);
      expect([root.position.x, root.position.y, root.position.z]).toEqual([
        expect.closeTo(s.boss.x, 6), expect.closeTo(groundHeight(s.boss.x, s.boss.z), 6), expect.closeTo(s.boss.z, 6),
      ]);
      // Each faces +x, turned to the boss's yaw.
      const ahead = new THREE.Vector3(1, 0, 0).applyQuaternion(world(root).turn);
      const f = forward(s.boss.yaw);
      expect(Math.hypot(ahead.x - f.x, ahead.y, ahead.z - f.z), day).toBeLessThan(1e-6);
    }
  });

  it('stands a boss on the pavilion mound on the ground under him', () => {
    const { game } = fakeGame();
    const layer = createBosses(game);
    for (const kind of BOSS_KINDS) {
      layer.sync(bossState(DAY_OF[kind], { x: PAVILION.x, z: PAVILION.z }), 0);
      expect(bossRoot(game, kind).position.y, kind).toBeCloseTo(groundHeight(PAVILION.x, PAVILION.z), 6);
    }
    expect(groundHeight(PAVILION.x, PAVILION.z)).toBeGreaterThan(3);
  });

  it('sinks Karna’s left wheel 0.35 m over 0.8 s from rule.wheelT and tilts only the chariot body; no other boss’s wheel sinks', () => {
    const { game } = fakeGame();
    const layer = createBosses(game);
    const karna = bossRoot(game, 'karna');
    const left = named(karna, 'wheel-left');
    const right = named(karna, 'wheel-right');
    const body = named(karna, 'chariot-body');
    const base = bossState('day17', { speed: 0, hp: 25 });
    const at = (wheelT: number, sunk = true): WarState => ({ ...base, rule: { ...base.rule, vulnerable: sunk, wheelT } });
    expect(WHEEL_SINK).toEqual({ depth: 0.35, time: 0.8 });

    layer.sync(at(0, false), 0);
    // Heights on the chariot's frame (the wheel's own place on it): the frame itself lies on the slope.
    const y0 = left.position.y;
    const r0 = right.position.y;
    expect(standTilt(body)).toBeLessThan(1e-4);
    // The frame that sinks it (wheelT 0) has not moved it yet.
    layer.sync(at(0), DT);
    expect(left.position.y).toBeCloseTo(y0, 6);
    let prev = y0;
    for (let k = 1; k <= 48; k++) {
      layer.sync(at(k * DT), (k + 1) * DT);
      const y = left.position.y;
      expect(y, `wheelT ${(k * DT).toFixed(3)}`).toBeLessThanOrEqual(prev + 1e-9);
      if (k < 47) expect(y0 - y, `wheelT ${(k * DT).toFixed(3)}`).toBeLessThan(0.35 - 1e-3);
      prev = y;
    }
    expect(y0 - left.position.y).toBeCloseTo(0.35, 6);
    expect(right.position.y).toBeCloseTo(r0, 6);
    // The body rolls onto the sunk side: about asin(0.35 / 2.16), 9.3°.
    expect(standTilt(body)).toBeCloseTo((Math.asin(0.35 / 2.16) * 180) / Math.PI, 3);
    // ...onto the left (its own -z): the body's up leans toward its left side.
    expect(axis(body, 0, 1, 0).dot(axis(named(karna, 'chariot-frame'), 0, 0, -1))).toBeCloseTo(0.35 / 2.16, 6);
    // A huge wheelT holds it at 0.35; it never sinks further.
    layer.sync(at(1e9), 2);
    expect(y0 - left.position.y).toBeCloseTo(0.35, 6);

    // Bhishma's chariot has wheels too; a rule open on his day sinks none of them.
    layer.sync({ ...bossState('day10'), rule: { vulnerable: false, wheelT: 0, volley: 0 } }, 3);
    const bhishma = bossRoot(game, 'bhishma');
    let time = 3;
    for (const wheelT of [0, 0.4, 0.8, 1e9]) {
      layer.sync({ ...bossState('day10'), rule: { vulnerable: true, wheelT, volley: 0 } }, (time += DT));
      for (const w of ['wheel-left', 'wheel-right']) expect(named(bhishma, w).position.y, `${w} wheelT ${wheelT}`).toBeCloseTo(HUB, 9);
      expect(standTilt(named(bhishma, 'chariot-body'))).toBeLessThan(1e-4);
    }
  });

  it('raises Karna’s wheel back over 0.8 s when the window closes with him standing', () => {
    const { game } = fakeGame();
    const layer = createBosses(game);
    const left = named(bossRoot(game, 'karna'), 'wheel-left');
    const base = bossState('day17', { speed: 0, hp: 25 });
    layer.sync({ ...base, rule: { ...base.rule, vulnerable: false, wheelT: 0 } }, 0);
    const y0 = left.position.y;
    layer.sync({ ...base, rule: { ...base.rule, vulnerable: true, wheelT: 5 } }, DT);
    expect(y0 - left.position.y).toBeCloseTo(0.35, 6);
    const closed = { ...base, boss: { ...base.boss, hp: 40, speed: 0 }, rule: { ...base.rule, vulnerable: false, wheelT: 0 } };
    layer.sync(closed, 2 * DT);
    expect(y0 - left.position.y).toBeGreaterThan(0.3);
    for (let k = 3; k <= 2 + 48; k++) layer.sync(closed, k * DT);
    expect(left.position.y).toBeCloseTo(y0, 6);
  });

  it('lays Bhishma back over 0.6 s onto a bed of arrows under him, then he and the bed shrink to 0 by 1.5 s, never faster than 2 Hz', () => {
    const { game } = fakeGame();
    const layer = createBosses(game);
    const root = bossRoot(game, 'bhishma');
    const rider = named(root, 'rider');
    const bed = named(root, 'arrow-bed');
    layer.sync(bossState('day10'), 10);
    expect([bed.visible, sizeOf(rider), standTilt(rider)]).toEqual([false, 1, expect.closeTo(0, 3)]);

    const down = bossState('day10', { hp: 0 });
    const fell = 10 + DT; // the first frame that sees hp 0
    layer.sync(down, fell);
    layer.sync(down, fell + 0.3);
    const midway = standTilt(rider);
    expect(midway).toBeGreaterThan(1);
    expect(midway).toBeLessThan(89);
    layer.sync(down, fell + 0.6);
    expect(standTilt(rider)).toBeCloseTo(90, 3);
    // Lying back: his own up points behind the chariot, away from its heading.
    expect(axis(rider, 0, 1, 0).dot(axis(mountOf(rider), 1, 0, 0))).toBeCloseTo(-1, 6);
    expect([sizeOf(rider), sizeOf(bed), bed.scale.y]).toEqual([1, 1, 1]);
    // The shafts stand under his back, none rising into him, and none on a horse.
    const him = boxOf(rider);
    const horses = animalsOf(root).map(boxOf);
    expect(bed.children.length).toBeGreaterThanOrEqual(12);
    for (const shaft of bed.children) {
      const b = boxOf(shaft);
      expect(b.max.y, 'top under his back').toBeLessThan(him.min.y);
      expect(b.max.y, 'top close under his back').toBeGreaterThan(him.min.y - 0.06);
      const mid = b.getCenter(new THREE.Vector3());
      expect(mid.x).toBeGreaterThan(him.min.x);
      expect(mid.x).toBeLessThan(him.max.x);
      expect(mid.z).toBeGreaterThan(him.min.z);
      expect(mid.z).toBeLessThan(him.max.z);
      for (const h of horses) expect(b.intersectsBox(h), 'an arrow on a horse').toBe(false);
    }
    layer.sync(down, fell + 1.5);
    expect([sizeOf(rider), sizeOf(bed)]).toEqual([0, 0]);

    // While both shrink, the bed stays under him: probed up each shaft from its foot, nothing of him lies on the shaft
    // itself at any frame, and at 1.0 s and 1.1 s every shaft with him above it is at most 0.20 m under him.
    const ray = new THREE.Raycaster();
    const foot = new THREE.Vector3();
    const tip = new THREE.Vector3();
    for (let k = 0; k <= 90; k++) {
      const e = k * DT;
      layer.sync(down, fell + e);
      if (!rider.visible) break;
      world(rider);
      let under = 0;
      for (const shaft of bed.children as THREE.Mesh[]) {
        const g = shaft.geometry;
        g.computeBoundingBox();
        foot.set(0, g.boundingBox!.min.y, 0).applyMatrix4(shaft.matrixWorld);
        tip.set(0, g.boundingBox!.max.y, 0).applyMatrix4(shaft.matrixWorld);
        const length = tip.distanceTo(foot);
        if (length < 1e-6) continue;
        ray.set(foot, tip.clone().sub(foot).normalize());
        const hits = ray.intersectObject(rider, true);
        if (hits.length > 0) expect(hits[0].distance, `a shaft through him at ${e.toFixed(3)} s`).toBeGreaterThan(length);
        if (Math.abs(e - 1.0) < DT / 2 || Math.abs(e - 1.1) < DT / 2) {
          if (hits.length === 0) continue;
          under++;
          expect(hits[0].distance - length, `gap at ${e.toFixed(3)} s`).toBeLessThanOrEqual(0.2);
        }
      }
      if (Math.abs(e - 1.0) < DT / 2 || Math.abs(e - 1.1) < DT / 2) expect(under, `shafts under him at ${e.toFixed(3)} s`).toBeGreaterThan(10);
    }

    // Frame by frame from the fall: each scale only falls once it has peaked, and no faster than 2 Hz allows.
    const g2 = fakeGame().game;
    const again = createBosses(g2);
    const r2 = named(bossRoot(g2, 'bhishma'), 'rider');
    const b2 = named(bossRoot(g2, 'bhishma'), 'arrow-bed');
    again.sync(bossState('day10'), 0);
    let prevRider = 1;
    let prevBed = 0;
    for (let k = 1; k <= 120; k++) {
      again.sync(down, k * DT);
      const r = sizeOf(r2);
      const b = b2.visible ? Math.min(b2.scale.x, b2.scale.y) : 0;
      expect(r, `frame ${k}`).toBeLessThanOrEqual(prevRider + 1e-9);
      expect(prevRider - r, `frame ${k}`).toBeLessThanOrEqual(STEP_2HZ + 1e-9);
      expect(Math.abs(b - prevBed), `bed frame ${k}`).toBeLessThanOrEqual(STEP_2HZ + 1e-9);
      prevRider = r;
      prevBed = b;
    }
    expect([prevRider, prevBed]).toEqual([0, 0]);
  });

  it('brings Karna and Jayadratha down and to scale 0 by 1.5 s, like a unit; their animals keep scale 1, and the elephant walks off', () => {
    for (const kind of ['karna', 'jayadratha'] as const) {
      const { game } = fakeGame();
      const layer = createBosses(game);
      const root = bossRoot(game, kind);
      const rider = named(root, 'rider');
      const s = bossState(DAY_OF[kind], { speed: 0 });
      layer.sync(s, 0);
      const down = { ...s, boss: { ...s.boss, hp: 0 } };
      layer.sync(down, 1);
      layer.sync(down, 1.3);
      expect(standTilt(rider), kind).toBeGreaterThan(1);
      layer.sync(down, 1.6);
      expect(standTilt(rider), kind).toBeCloseTo(90, 3);
      expect(sizeOf(rider), kind).toBe(1);
      layer.sync(down, 2.5);
      expect(sizeOf(rider), kind).toBe(0);
      for (const a of animalsOf(root)) {
        expect(world(a).size.toArray(), `${kind} ${a.name}`).toEqual([expect.closeTo(1, 9), expect.closeTo(1, 9), expect.closeTo(1, 9)]);
        expect(drawn(a), `${kind} ${a.name}`).toBe(true);
      }
    }
    // Jayadratha's elephant turns round and walks away, upright and whole.
    const { game } = fakeGame();
    const layer = createBosses(game);
    const s = bossState('day14');
    layer.sync(s, 0);
    const elephant = named(bossRoot(game, 'jayadratha'), 'elephant');
    const from = world(elephant).at.clone();
    layer.sync({ ...s, boss: { ...s.boss, hp: 0 } }, 1);
    layer.sync({ ...s, boss: { ...s.boss, hp: 0 } }, 11);
    const now = world(elephant);
    expect(Math.hypot(now.at.x - from.x, now.at.z - from.z)).toBeGreaterThan(5);
    const ahead = new THREE.Vector3(1, 0, 0).applyQuaternion(now.turn);
    const f = forward(s.boss.yaw);
    expect(ahead.x * f.x + ahead.z * f.z).toBeCloseTo(-1, 6);
    expect(now.at.y).toBeCloseTo(groundHeight(now.at.x, now.at.z), 6);
  });

  it('keeps every horse and elephant at scale 1, upright, shown and on its own ground through each defeat and the wheel sink', () => {
    for (const kind of BOSS_KINDS) {
      const { game } = fakeGame();
      const layer = createBosses(game);
      const root = bossRoot(game, kind);
      const animals = animalsOf(root);
      expect(animals.length, kind).toBe(kind === 'jayadratha' ? 1 : 4);
      const s = bossState(DAY_OF[kind], { speed: 0, hp: 20 });
      const check = (label: string) => {
        for (const a of animals) {
          const w = world(a);
          expect(w.size.toArray(), `${kind} ${a.name} ${label}`).toEqual([expect.closeTo(1, 9), expect.closeTo(1, 9), expect.closeTo(1, 9)]);
          expect(worldTilt(a), `${kind} ${a.name} ${label}`).toBeLessThan(1e-4);
          expect(drawn(a), `${kind} ${a.name} ${label}`).toBe(true);
          expect(Math.abs(overGround(a)), `${kind} ${a.name} ${label}: on its own ground`).toBeLessThan(1e-6);
        }
      };
      let time = 0;
      // The wheel sink (it sinks only Karna's), then the defeat and well past it.
      for (let k = 0; k <= 60; k++) {
        layer.sync({ ...s, rule: { ...s.rule, vulnerable: true, wheelT: k * DT } }, (time += DT));
        check(`sink ${k}`);
      }
      const down = { ...s, boss: { ...s.boss, hp: 0 }, rule: { ...s.rule, vulnerable: true, wheelT: 1 } };
      for (let k = 0; k <= 240; k++) {
        layer.sync(down, (time += DT));
        check(`defeat ${k}`);
      }
    }
  });

  it('after a retry Karna’s left wheel is level at once, and the elephant stands in its standing material', () => {
    const { game } = fakeGame();
    const layer = createBosses(game);
    const s = bossState('day17', { speed: 0, hp: 25 }, { t: 30 });
    layer.sync(s, 0);
    layer.sync({ ...s, rule: { ...s.rule, vulnerable: true, wheelT: 5 } }, 1);
    const left = named(bossRoot(game, 'karna'), 'wheel-left');
    expect(left.position.y).toBeCloseTo(HUB - 0.35, 6);
    layer.sync({ ...s, t: 0, rule: { ...s.rule, vulnerable: false, wheelT: 0 } }, 1 + DT);
    expect(left.position.y).toBeCloseTo(HUB, 6);

    const j = bossState('day14', {}, { t: 30 });
    layer.sync(j, 2);
    const elephant = named<THREE.Mesh>(bossRoot(game, 'jayadratha'), 'elephant');
    const standing = elephant.material;
    layer.sync({ ...j, boss: { ...j.boss, hp: 0 } }, 3);
    layer.sync({ ...j, boss: { ...j.boss, hp: 0 } }, 8);
    expect(elephant.material).not.toBe(standing);
    layer.sync({ ...j, t: 0 }, 8 + DT);
    expect(elephant.material).toBe(standing);
  });

  it('pins the falls: Bhishma and Karna back, Jayadratha forward, lifted out of the howdah; Jayadratha seated on its floor', () => {
    for (const kind of BOSS_KINDS) {
      const { game } = fakeGame();
      const layer = createBosses(game);
      const root = bossRoot(game, kind);
      const rider = named(root, 'rider');
      const s = bossState(DAY_OF[kind], { speed: 0 });
      layer.sync(s, 0);
      if (kind === 'jayadratha') expect(world(rider).at.y - root.position.y, 'seated on the howdah floor').toBeCloseTo(HOWDAH_TOP, 6);
      layer.sync({ ...s, boss: { ...s.boss, hp: 0 } }, 1);
      layer.sync({ ...s, boss: { ...s.boss, hp: 0 } }, 1.6);
      // His own up against the way his mount faces now: -1 lying back, +1 slumped forward.
      const facing = axis(mountOf(rider), 1, 0, 0).dot(axis(rider, 0, 1, 0));
      expect(facing, kind).toBeCloseTo(kind === 'jayadratha' ? 1 : -1, 6);
    }
    // Jayadratha's slump keeps every part of him at or over the howdah floor less 0.05 m, frame by frame.
    const { game } = fakeGame();
    const layer = createBosses(game);
    const root = bossRoot(game, 'jayadratha');
    const rider = named(root, 'rider');
    const s = bossState('day14');
    layer.sync(s, 0);
    const down = { ...s, boss: { ...s.boss, hp: 0 } };
    for (let k = 0; k <= 90; k++) {
      layer.sync(down, 1 + k * DT);
      if (!rider.visible) break;
      expect(lowest(rider), `${(k * DT).toFixed(3)} s`).toBeGreaterThanOrEqual(root.position.y + HOWDAH_TOP - 0.05);
    }
  });

  it('walks the elephant away from where it faced: a 2 s turn, unsnapped, then 1.6 m/s for 20 s', () => {
    const { game } = fakeGame();
    const layer = createBosses(game);
    const s = bossState('day14');
    const root = bossRoot(game, 'jayadratha');
    layer.sync(s, 0);
    const down = { ...s, boss: { ...s.boss, hp: 0 } };
    const turned = () => Math.abs(turnOf(s.boss.yaw, root.rotation.y));
    layer.sync(down, 10);
    layer.sync(down, 11);
    expect(turned(), 'a turn not done by 1 s').toBeLessThan(Math.PI - 0.1);
    expect(turned()).toBeGreaterThan(0.1);
    layer.sync(down, 12);
    expect(turned()).toBeCloseTo(Math.PI, 6);
    const away = forward(s.boss.yaw + Math.PI);
    for (const [e, metres] of [[2, 0], [7, 8], [22, 32], [40, 32]] as const) {
      layer.sync(down, 10 + e);
      expect([root.position.x, root.position.z], `${e} s`).toEqual([
        expect.closeTo(s.boss.x + away.x * metres, 6), expect.closeTo(s.boss.z + away.z * metres, 6),
      ]);
    }
  });

  it('lays Karna’s chariot frame on the pavilion mound’s slope: each wheel on its axle and on the ground, the yoke on the team, the team on its own ground', () => {
    const { game } = fakeGame();
    const layer = createBosses(game);
    const root = bossRoot(game, 'karna');
    const frame = named(root, 'chariot-frame');
    const body = named(root, 'chariot-body');
    // The frame carries the wheels, the pole, the yoke and the body (the rider and the axle with it); the horses stay on the root.
    for (const n of ['wheel-left', 'wheel-right', 'pole', 'yoke', 'chariot-body']) expect(named(root, n).parent, n).toBe(frame);
    expect(named(root, 'rider').parent).toBe(body.children[0]);
    for (const a of animalsOf(root)) expect(a.parent, a.name).toBe(root);
    const axle = body.children[0].children.find((o) => (o as THREE.Mesh).geometry?.type === 'CylinderGeometry' && Math.abs(o.position.y - HUB) < 1e-9)!;
    expect(axle, 'the axle').toBeDefined();
    let worst = { axle: 0, ground: 0, yoke: 0, oldWheel: 0, oldYoke: 0 };
    // Around the mound at its steepest (8 m from the pavilion) and either side of it, at every heading.
    for (const r of [6.5, 8, 9.5]) for (let a = 0; a < 12; a++) for (let k = 0; k < 8; k++) {
      const x = PAVILION.x + r * Math.cos((a * Math.PI) / 6);
      const z = PAVILION.z + r * Math.sin((a * Math.PI) / 6);
      const yaw = (k * Math.PI) / 4;
      layer.sync(bossState('day17', { x, z, yaw, speed: 0 }), 0);
      const up = axis(frame, 0, 1, 0);
      const along = axis(axle, 0, 0, 1); // its geometry is turned to lie along its own z
      const centre = world(axle).at;
      for (const w of ['wheel-left', 'wheel-right']) {
        const hub = world(named(root, w)).at;
        // On the axle: the hub on the axle's line, within the axle's length.
        const off = hub.clone().sub(centre);
        const across = off.clone().sub(along.clone().multiplyScalar(off.dot(along)));
        worst.axle = Math.max(worst.axle, across.length());
        expect(Math.abs(off.dot(along)), `${w} within the axle`).toBeLessThan(1.15);
        // On the ground as on level ground: the tyre's lowest point (under the hub, in the frame's plane) sits HUB - WHEEL_RIM
        // (-0.05 m, the tyre pressed into the ground) from the ground there.
        const rim = hub.clone().sub(up.clone().multiplyScalar(WHEEL_RIM));
        worst.ground = Math.max(worst.ground, Math.abs(rim.y - groundHeight(rim.x, rim.z) - (HUB - WHEEL_RIM)));
        worst.oldWheel = Math.max(worst.oldWheel, Math.abs(groundHeight(hub.x, hub.z) - root.position.y));
      }
      // The yoke rides 1.62 m over the frame's floor; the team stands on its own ground: the team's feet, seen from the frame,
      // lie on its floor (their mean height there), so the yoke meets the horses as it does on level ground.
      let feet = 0;
      let oldFeet = 0;
      for (const h of animalsOf(root)) {
        feet += frame.worldToLocal(world(h).at.clone()).y;
        oldFeet += h.position.y;
      }
      worst.yoke = Math.max(worst.yoke, Math.abs(feet / 4));
      worst.oldYoke = Math.max(worst.oldYoke, Math.abs(oldFeet / 4));
      for (const h of animalsOf(root)) expect(Math.abs(overGround(h)), `${h.name} on its own ground`).toBeLessThan(1e-6);
    }
    expect(worst.axle, 'a hub off its axle').toBeLessThan(1e-6);
    expect(worst.ground, 'a wheel off the ground').toBeLessThan(0.05);
    expect(worst.yoke, 'the yoke off the team').toBeLessThan(0.05);
    // What the old seam would have shown here (each wheel and the team on its own ground, the rest at the root's height).
    expect(worst.oldWheel, 'the mound is steep there').toBeGreaterThan(0.6);
    expect(worst.oldYoke, 'the mound is steep there').toBeGreaterThan(1.5);
    // On level ground at the fixed posts the frame lies as the ground does: within 2° of level, the team within 0.12 m of the root.
    for (const kind of ['bhishma', 'jayadratha'] as const) {
      layer.sync(bossState(DAY_OF[kind]), 0);
      for (const a of animalsOf(bossRoot(game, kind))) expect(Math.abs(a.position.y), `${kind} ${a.name}`).toBeLessThan(0.12);
    }
    expect(worldTilt(named(bossRoot(game, 'bhishma'), 'chariot-frame'))).toBeLessThan(2);
  });

  it('pins the bosses’ looks the brief names: Bhishma’s white banner, hair and beard; Karna’s gold sun-disc banner', () => {
    const { game } = fakeGame();
    createBosses(game);
    /** A material's colour as sRGB channels, 0 to 1. */
    const rgb = (o: THREE.Object3D) => {
      const h = ((o as THREE.Mesh).material as THREE.MeshStandardMaterial).color.getHex();
      return [(h >> 16) & 255, (h >> 8) & 255, h & 255].map((v) => v / 255);
    };
    const white = (o: THREE.Object3D) => Math.min(...rgb(o));
    const bhishma = bossRoot(game, 'bhishma');
    for (const n of ['banner', 'hair', 'beard']) expect(white(named(bhishma, n)), n).toBeGreaterThan(0.85);
    const sun = named(bossRoot(game, 'karna'), 'sun-banner');
    const [r, g, b] = rgb(sun.children[0]);
    expect(r).toBeGreaterThan(0.8);
    expect(r).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(b + 0.2);
  });

  it('a retry after a defeat shows the boss at full size at once and restarts the fall; so does the battle clock run back', () => {
    for (const kind of BOSS_KINDS) {
      const { game } = fakeGame();
      const layer = createBosses(game);
      const root = bossRoot(game, kind);
      const rider = named(root, 'rider');
      const s = bossState(DAY_OF[kind], { speed: 0 }, { t: 30 });
      const down = { ...s, boss: { ...s.boss, hp: 0 } };
      layer.sync(s, 0);
      layer.sync(down, 1);
      layer.sync(down, 3);
      expect(sizeOf(rider), kind).toBe(0);
      // hp above 0 again, the battle clock running on: full size at once, and a fall after it starts from its own first frame.
      layer.sync({ ...s, t: 31 }, 3 + DT);
      expect([sizeOf(rider), standTilt(rider) < 1e-4], kind).toEqual([1, true]);
      layer.sync({ ...down, t: 32 }, 4);
      layer.sync({ ...down, t: 33 }, 4.3);
      expect(standTilt(rider), kind).toBeGreaterThan(1);
      expect(standTilt(rider), kind).toBeLessThan(89);
      layer.sync({ ...down, t: 34 }, 6);
      expect(sizeOf(rider), kind).toBe(0);
      // The retry: hp above 0 again, the battle clock back at 0.
      layer.sync({ ...s, t: 0 }, 6 + DT);
      expect([sizeOf(rider), standTilt(rider) < 1e-4, drawn(rider)], kind).toEqual([1, true, true]);
      expect(root.position.x).toBeCloseTo(s.boss.x, 6);
      if (kind === 'bhishma') expect(named(root, 'arrow-bed').visible).toBe(false);
      // Defeated again: the fall starts over from this frame.
      layer.sync({ ...down, t: 5 }, 10);
      layer.sync({ ...down, t: 5 }, 10.3);
      const midway = standTilt(rider);
      expect(midway, kind).toBeGreaterThan(1);
      expect(midway, kind).toBeLessThan(89);
      expect(sizeOf(rider), kind).toBe(1);
      // A new battle whose boss is already down (the battle clock run back): full size at once, the fall started afresh.
      layer.sync({ ...down, t: 6 }, 13);
      expect(sizeOf(rider), kind).toBe(0);
      layer.sync({ ...down, t: 1 }, 13 + DT);
      expect([sizeOf(rider), standTilt(rider) < 1e-4], kind).toEqual([1, true]);
    }
  });

  it('dispose removes its group and frees every geometry and material it made, once; twice is safe', () => {
    const { game } = fakeGame();
    const layer = createBosses(game);
    layer.sync(bossState('day14'), 0);
    // The elephant's standing material is swapped out for the walking one at the fall: it is still the layer's to free.
    const standing = named<THREE.Mesh>(bossRoot(game, 'jayadratha'), 'elephant').material as THREE.Material;
    layer.sync(bossState('day14', { hp: 0 }), 1);
    layer.sync(bossState('day14', { hp: 0 }), 4);
    const group = named(game.root, 'war-bosses');
    const owned = ownedBy(group).add(standing);
    expect(owned.size).toBeGreaterThan(20);
    expectFreed(owned, () => layer.dispose());
    expect(game.root.children).not.toContain(group);
    expect(() => layer.dispose()).not.toThrow();
  });

  it('cuts the howdah’s own archer from the elephant, so Jayadratha rides it alone', () => {
    const { game } = fakeGame();
    createBosses(game);
    const elephant = named<THREE.Mesh>(bossRoot(game, 'jayadratha'), 'elephant');
    const raw = elephantGeometry('#7b1b26', '#c9a24a');
    // Exactly the archer's 136 triangles go: a change in the shared elephant's layout changes this count.
    expect(raw.index!.count / 3 - elephant.geometry.index!.count / 3).toBe(136);
    raw.dispose();
    // Nothing of the elephant stands wholly over y 3.4 in the howdah (its walls and rail end lower; the banner pole is outside).
    const p = elephant.geometry.getAttribute('position');
    const index = elephant.geometry.index!;
    const high = (i: number) => p.getY(i) > 3.4 && Math.abs(p.getX(i)) < 0.5 && Math.abs(p.getZ(i)) < 0.4;
    let left = 0;
    for (let t = 0; t < index.count; t += 3) if (high(index.getX(t)) && high(index.getX(t + 1)) && high(index.getX(t + 2))) left++;
    expect(left).toBe(0);
  });
});

/** Krishna's group on the game's chariot, with a prabha that has a material of its own (the chariot's update owns it). */
function withPrabha(game: SceneGame): { krishna: THREE.Group; prabha: THREE.Group; prabhaMat: THREE.MeshBasicMaterial } {
  const krishna = new THREE.Group();
  krishna.name = 'krishna';
  const prabha = new THREE.Group();
  prabha.name = 'prabha';
  prabha.position.set(-0.1, 1.75, 0);
  const prabhaMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6 });
  prabha.add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 4, 16), prabhaMat));
  krishna.add(prabha);
  game.chariot.root.add(krishna);
  return { krishna, prabha, prabhaMat };
}
const IDLE: WarInput = { drive: NO_INPUT, aim: null, fire: false, brahmastra: false, chakra: false, snap: false };
const lit = (b: number, c: number, over: Partial<WarState['brahmastra']> = {}): WarState => {
  const s = bossState('day10');
  return { ...s, brahmastra: { ...s.brahmastra, light: b, ...over }, chakra: { ...s.chakra, light: c } };
};
/** The signed turn from a to b, within ±π. */
const turnOf = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

describe('ultimates3d', () => {
  it('shapes a light into what is seen: 0 at 0, rising with it, slow off dark, and LIGHT.peak (well under 1) at 1', () => {
    // The peak keeps the additive glow from saturating to a flat white; the power keeps half the brightness off the first frames.
    expect(LIGHT.peak).toBeGreaterThanOrEqual(0.35);
    expect(LIGHT.peak).toBeLessThanOrEqual(0.5);
    expect(LIGHT.power).toBeGreaterThanOrEqual(2);
    expect(LIGHT.power).toBeLessThanOrEqual(3);
    expect([shapeLight(0), shapeLight(1)]).toEqual([0, LIGHT.peak]);
    expect([shapeLight(-1), shapeLight(Number.NaN), shapeLight(2)]).toEqual([0, 0, LIGHT.peak]);
    let prev = 0;
    for (let k = 1; k <= 1000; k++) {
      const now = shapeLight(k / 1000);
      expect(now, `light ${k / 1000}`).toBeGreaterThan(prev);
      expect(now).toBeLessThanOrEqual(LIGHT.peak);
      prev = now;
    }
    // A tenth of the light gives at most a fiftieth of the peak; half of it at most a quarter (a straight copy gives a tenth and a half).
    expect(shapeLight(0.1)).toBeLessThanOrEqual(LIGHT.peak / 50);
    expect(shapeLight(0.5)).toBeLessThanOrEqual(LIGHT.peak / 4);
    // Its steepest step for the engine's fastest light step (1/36 per 1/60 s) stays inside the same bound on opacity.
    for (let k = 0; k < 36; k++) expect(shapeLight((k + 1) / 36) - shapeLight(k / 36)).toBeLessThanOrEqual(1 / 36);
  });

  it('draws brahmastra-light, chakra-ring and chakra-glow at the state’s light values shaped, and none of them while dark', () => {
    const { game } = fakeGame();
    const { krishna } = withPrabha(game);
    const layer = createUltimates(game);
    const fan = named<THREE.Mesh>(game.root, 'brahmastra-light');
    const ring = named<THREE.Mesh>(game.root, 'chakra-ring');
    const glow = named<THREE.Sprite>(krishna, 'chakra-glow');
    const opacity = (o: THREE.Mesh | THREE.Sprite) => (o.material as THREE.Material).opacity;
    for (const [b, c] of [[0.37, 0.62], [1, 1], [0.013, 0.5]]) {
      layer.sync(lit(b, c), 0);
      expect([opacity(fan), opacity(ring), opacity(glow)]).toEqual([shapeLight(b), shapeLight(c), shapeLight(c)]);
      expect([fan.visible, ring.visible, glow.visible]).toEqual([true, true, true]);
    }
    // Never above the peak, and below the light itself wherever it is lit.
    layer.sync(lit(1, 1), 0);
    for (const o of [fan, ring, glow]) expect(opacity(o), o.name).toBe(LIGHT.peak);
    layer.sync(lit(0.37, 0.62), 0);
    expect(opacity(fan)).toBeLessThan(0.37 * LIGHT.peak);
    expect(opacity(ring)).toBeLessThan(0.62 * LIGHT.peak);
    layer.sync(lit(0, 0), DT);
    expect([fan.visible, ring.visible, glow.visible]).toEqual([false, false, false]);
    expect([opacity(fan), opacity(ring), opacity(glow)]).toEqual([0, 0, 0]);
    // Each glows: additive, so its colour times its opacity is its light.
    for (const o of [fan, ring, glow]) expect((o.material as THREE.Material).blending, o.name).toBe(THREE.AdditiveBlending);
  });

  it('the engine eases each light from 0 to 1 over at least 0.6 s: no substep moves it more than 1/36', () => {
    const H = 1 / 60;
    for (const which of ['brahmastra', 'chakra'] as const) {
      const s = initWar('day10', 7, false);
      s.units.length = 0;
      s.brahmastra.charge = WAR.brahmastra.full;
      const light = () => s[which].light;
      const seen = [light()];
      stepWar(s, { ...IDLE, [which]: true }, H);
      seen.push(light());
      // Up to its peak and back down to 0, well within 600 substeps.
      for (let k = 0; k < 600 && (seen.length < 3 || light() > 0); k++) {
        stepWar(s, IDLE, H);
        seen.push(light());
      }
      expect(Math.max(...seen), which).toBe(1);
      expect(light(), which).toBe(0);
      for (let k = 1; k < seen.length; k++) expect(Math.abs(seen[k] - seen[k - 1]), `${which} substep ${k}`).toBeLessThanOrEqual(H / 0.6 + 1e-12);
    }
  });

  it('spreads the Brahmastra’s fan from the chariot toward the yaw it fired along, and rings the chariot’s middle at radius 22', () => {
    const { game } = fakeGame();
    const layer = createUltimates(game);
    const fan = named<THREE.Mesh>(game.root, 'brahmastra-light');
    const ring = named<THREE.Mesh>(game.root, 'chakra-ring');
    const s = lit(1, 1, { x: PAVILION.x, z: PAVILION.z, yaw: 0.9 });
    // The car placed so its hull's middle is on the pavilion too.
    s.car = { ...s.car, x: PAVILION.x - Math.cos(2.1) * HULL.offsets[1], z: PAVILION.z + Math.sin(2.1) * HULL.offsets[1], yaw: 2.1 };
    layer.sync(s, 0);
    // The fan's point is on the chariot, not where the Brahmastra fired (the pavilion here, 1.6 m ahead of the car).
    expect(Math.hypot(s.car.x - PAVILION.x, s.car.z - PAVILION.z)).toBeGreaterThan(1);
    expect([fan.position.x, fan.position.z]).toEqual([expect.closeTo(s.car.x, 6), expect.closeTo(s.car.z, 6)]);
    expect(fan.position.y).toBeCloseTo(groundHeight(s.car.x, s.car.z) + FAN.lift, 6);
    expect(ring.position.y).toBeCloseTo(groundHeight(PAVILION.x, PAVILION.z) + RING.lift, 6);
    // The fan's middle lies along the yaw: the far middle of its box, turned by the mesh, is ahead.
    fan.geometry.computeBoundingBox();
    const box = fan.geometry.boundingBox!;
    const half = (WAR.brahmastra.arcDeg / 2) * (Math.PI / 180);
    expect(Math.abs(box.max.x - WAR.brahmastra.range)).toBeLessThan(1e-4);
    expect(Math.abs(box.max.z - WAR.brahmastra.range * Math.sin(half))).toBeLessThan(1e-4);
    expect(box.max.z).toBeCloseTo(-box.min.z, 6);
    const ahead = new THREE.Vector3(1, 0, 0).applyQuaternion(world(fan).turn);
    const f = forward(0.9);
    expect(Math.hypot(ahead.x - f.x, ahead.y, ahead.z - f.z)).toBeLessThan(1e-6);
    // The chariot drives on and turns while the light is up: the fan's point goes with it, its yaw stays the fired one.
    const on = { ...s, car: { ...s.car, x: s.car.x + 12, z: s.car.z - 5, yaw: 0.2 } };
    layer.sync(on, 0.75);
    expect([fan.position.x, fan.position.z]).toEqual([expect.closeTo(on.car.x, 6), expect.closeTo(on.car.z, 6)]);
    expect(fan.position.y).toBeCloseTo(groundHeight(on.car.x, on.car.z) + FAN.lift, 6);
    expect(fan.rotation.y).toBe(0.9);
    layer.sync(s, 0.75);
    // The ring: round the hull's middle, at the Chakra's radius.
    expect([ring.position.x, ring.position.z]).toEqual([expect.closeTo(PAVILION.x, 6), expect.closeTo(PAVILION.z, 6)]);
    // From the ring's own vertices: the torus's inner edge is the radius less its tube, the teeth's tips the radius plus a tooth.
    const p = ring.geometry.getAttribute('position');
    let inner = Infinity;
    let outer = 0;
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getZ(i));
      inner = Math.min(inner, r);
      outer = Math.max(outer, r);
    }
    expect(Math.abs(inner + RING.tube - WAR.chakra.radius)).toBeLessThan(1e-3);
    expect(Math.abs(outer - WAR.chakra.radius - RING.tooth)).toBeLessThan(1e-3);
    ring.geometry.computeBoundingBox();
    const rb = ring.geometry.boundingBox!;
    expect(rb.max.y - rb.min.y).toBeLessThan(1);
  });

  it('the fan’s own colours are its light: brightest in its middle row, black at its point, its far edge and both sides', () => {
    const { game } = fakeGame();
    createUltimates(game);
    const fan = named<THREE.Mesh>(game.root, 'brahmastra-light');
    expect((fan.material as THREE.MeshBasicMaterial).vertexColors).toBe(true);
    const p = fan.geometry.getAttribute('position');
    const col = fan.geometry.getAttribute('color');
    expect(col?.count).toBe(p.count);
    const half = (WAR.brahmastra.arcDeg / 2) * (Math.PI / 180);
    let far = 0;
    let point = 0;
    let sides = 0;
    // The brightness along the middle of the arc, keyed by the distance from the point (m, rounded to 0.1).
    const middle = new Map<number, number>();
    for (let i = 0; i < p.count; i++) {
      const [r, g, b] = [col.getX(i), col.getY(i), col.getZ(i)];
      expect(r, `vertex ${i} grey`).toBe(g);
      expect(g, `vertex ${i} grey`).toBe(b);
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThanOrEqual(1);
      const dist = Math.hypot(p.getX(i), p.getZ(i));
      const angle = Math.abs(Math.atan2(p.getZ(i), p.getX(i)));
      if (Math.abs(dist - WAR.brahmastra.range) < 1e-3) {
        far++;
        expect(r, `far vertex ${i}`).toBeLessThan(1e-6);
      }
      // The point end: where the chariot stands, and what a camera that has caught the fan up looks through.
      if (Math.abs(dist - FAN.inner) < 1e-3) {
        point++;
        expect(r, `point vertex ${i}`).toBeLessThan(1e-6);
      }
      if (Math.abs(angle - half) < 1e-4) {
        sides++;
        expect(r, `side vertex ${i}`).toBeLessThan(1e-6);
      }
      if (Math.abs(p.getZ(i)) < 1e-3) middle.set(Math.round(dist * 10) / 10, r);
    }
    expect(far).toBeGreaterThan(20);
    expect(point).toBeGreaterThan(20);
    expect(sides).toBeGreaterThan(4);
    // Seven rows from the point to the far edge: a half sine, its top in the fourth, halfway out.
    const rows = [...middle.entries()].sort((x, y) => x[0] - y[0]);
    const mid = (FAN.inner + WAR.brahmastra.range) / 2;
    expect(rows.map(([d]) => d)).toEqual([0, 1, 2, 3, 4, 5, 6].map((k) => Math.round((FAN.inner + ((WAR.brahmastra.range - FAN.inner) * k) / 6) * 10) / 10));
    const want = [0, 0.5, Math.sqrt(3) / 2, 1, Math.sqrt(3) / 2, 0.5, 0];
    rows.forEach(([d, v], k) => expect(v, `row at ${d} m`).toBeCloseTo(want[k], 6));
    // The brightest vertex of all is that middle row's, in the middle of the arc.
    let best = -1;
    let bestAt = -1;
    for (let i = 0; i < p.count; i++) if (col.getX(i) > best) { best = col.getX(i); bestAt = i; }
    expect(best).toBeCloseTo(1, 6);
    expect(Math.hypot(p.getX(bestAt), p.getZ(bestAt))).toBeCloseTo(mid, 3);
    expect(Math.abs(p.getZ(bestAt))).toBeLessThan(1e-3);
  });

  it('the ring’s teeth pass any point at most twice a second', () => {
    const { game } = fakeGame();
    const layer = createUltimates(game);
    const ring = named<THREE.Mesh>(game.root, 'chakra-ring');
    // The teeth counted from the geometry: the distinct angles of the tips, the vertices farthest out.
    const p = ring.geometry.getAttribute('position');
    let outer = 0;
    for (let i = 0; i < p.count; i++) outer = Math.max(outer, Math.hypot(p.getX(i), p.getZ(i)));
    const tips = new Set<number>();
    for (let i = 0; i < p.count; i++) {
      if (Math.hypot(p.getX(i), p.getZ(i)) > outer - 1e-3) tips.add(Math.round((Math.atan2(p.getZ(i), p.getX(i)) * 180) / Math.PI + 360) % 360);
    }
    expect(tips.size).toBeGreaterThan(2);
    expect(tips.size * RING_TURN).toBeLessThanOrEqual(2);
    // And at the turn the layer really makes between two syncs, not the constant it names.
    layer.sync(lit(0, 1), 0);
    const from = ring.rotation.y;
    layer.sync(lit(0, 1), 0.1);
    expect(tips.size * (Math.abs(turnOf(from, ring.rotation.y)) / (2 * Math.PI) / 0.1)).toBeLessThanOrEqual(2 + 1e-6);
  });

  it('turns the ring no faster than 0.5 rev/s, however the frames fall', () => {
    expect(RING_TURN).toBeLessThanOrEqual(0.5);
    const { game } = fakeGame();
    const layer = createUltimates(game);
    const ring = named<THREE.Mesh>(game.root, 'chakra-ring');
    const s = lit(0, 1);
    let time = 0;
    layer.sync(s, time);
    let total = 0;
    // Steady frames, then long ones, a jump back in scene time, and a tab back from the background.
    const steps = [...Array(60).fill(DT), ...Array(10).fill(0.3), -50, DT, 30, DT];
    for (const dt of steps) {
      const before = ring.rotation.y;
      const was = time;
      time += dt;
      layer.sync(s, time);
      const turned = Math.abs(turnOf(before, ring.rotation.y));
      expect(turned, `dt ${dt}`).toBeLessThanOrEqual(0.5 * 2 * Math.PI * Math.max(0, time - was) + 1e-9);
      total += turned;
    }
    expect(total).toBeGreaterThan(1);
    // A tab back after 30 s turns the ring by one clamped step (0.1 s) at most, never by the whole gap.
    const before = ring.rotation.y;
    layer.sync(s, (time += 30));
    expect(Math.abs(turnOf(before, ring.rotation.y))).toBeLessThanOrEqual(0.5 * 2 * Math.PI * 0.1 + 1e-9);
  });

  it('sets chakra-glow beside the prabha in Krishna’s group, never writes the prabha, and dispose removes the glow', () => {
    const { game } = fakeGame();
    const { krishna, prabha, prabhaMat } = withPrabha(game);
    const layer = createUltimates(game);
    const glow = named<THREE.Sprite>(krishna, 'chakra-glow');
    expect(glow.parent).toBe(krishna);
    expect(glow.position.toArray()).toEqual(prabha.position.toArray());
    expect(glow.material.map).toBe(game.textures.glow);
    for (let k = 0; k <= 30; k++) layer.sync(lit(0, k / 30), k * DT);
    expect(glow.material.opacity).toBe(LIGHT.peak);
    expect([prabhaMat.opacity, prabha.children.length]).toEqual([0.6, 1]);
    const freed: string[] = [];
    glow.material.addEventListener('dispose', () => freed.push('glow'));
    layer.dispose();
    expect(krishna.getObjectByName('chakra-glow')).toBeUndefined();
    expect(freed).toEqual(['glow']);
    expect(krishna.getObjectByName('prabha')).toBe(prabha);
    expect(() => layer.dispose()).not.toThrow();
    expect(freed).toEqual(['glow']);
  });

  it('draws no glow, and throws nothing, when Krishna’s group has no prabha or there is no Krishna', () => {
    for (const setup of ['no prabha', 'no krishna'] as const) {
      const { game } = fakeGame();
      if (setup === 'no prabha') {
        const k = new THREE.Group();
        k.name = 'krishna';
        game.chariot.root.add(k);
      }
      const layer = createUltimates(game);
      expect(game.chariot.root.getObjectByName('chakra-glow'), setup).toBeUndefined();
      expect(() => layer.sync(lit(0.5, 0.5), 0)).not.toThrow();
      layer.dispose();
    }
  });

  it('dispose removes its group and frees every geometry and material it made', () => {
    const { game } = fakeGame();
    withPrabha(game);
    const layer = createUltimates(game);
    layer.sync(lit(0.5, 0.5), 0);
    const group = named(game.root, 'war-ultimates');
    const owned = ownedBy(group);
    expect(owned.size).toBe(4); // the fan's and the ring's geometry and material
    expectFreed(owned, () => layer.dispose());
    expect(game.root.children).not.toContain(group);
    expect(() => layer.dispose()).not.toThrow();
  });
});

describe('bosses and ultimates: names and sources', () => {
  it('no object name and no source string in these files holds a banned word', () => {
    const { game } = fakeGame();
    withPrabha(game);
    createBosses(game);
    createUltimates(game);
    const names: string[] = [];
    game.root.traverse((o) => { if (o.name) names.push(o.name); });
    game.chariot.root.traverse((o) => { if (o.name) names.push(o.name); });
    expect(names).toEqual(expect.arrayContaining(['boss-bhishma', 'boss-jayadratha', 'boss-karna', 'vijaya', 'brahmastra-light', 'chakra-ring', 'chakra-glow']));
    for (const n of names) expect(bannedIn(n), n).toEqual([]);
    for (const f of ['src/lib/bowobharata-war/world/bosses3d.ts', 'src/lib/bowobharata-war/world/ultimates3d.ts']) {
      expect(bannedIn(readFileSync(f, 'utf8')), f).toEqual([]);
    }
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

  it('100 syncs of the bosses and the ultimates, through a wheel sink, a defeat, a day switch and the lights, make no Matrix4 and no Vector3', () => {
    const { game } = fakeGame();
    withPrabha(game);
    const bosses = createBosses(game);
    const ultimates = createUltimates(game);
    const states = (['day17', 'day14', 'day10'] as const).map((d) => bossState(d, { speed: d === 'day17' ? 9 : 0 }));
    for (const s of states) {
      bosses.sync(s, 0);
      ultimates.sync(s, 0);
    }
    made.matrix4 = 0;
    made.vector3 = 0;
    for (let k = 1; k <= 100; k++) {
      const s = states[Math.min(2, Math.floor(k / 40))];
      s.t += DT;
      if (k === 10) { s.boss.speed = 0; s.rule.vulnerable = true; }
      if (s.rule.vulnerable) s.rule.wheelT += DT;
      if (k % 40 === 20) s.boss.hp = 0;
      s.brahmastra.light = Math.min(1, s.brahmastra.light + DT / 0.8);
      s.chakra.light = Math.min(1, s.chakra.light + DT / 0.8);
      bosses.sync(s, k * DT);
      ultimates.sync(s, k * DT);
    }
    expect(made).toEqual({ matrix4: 0, vector3: 0 });
  });
});

describe('the war’s three allow-list', () => {
  // The THREE names and three/examples/jsm imports the war files use so far; tests/bowobharata-game-layers.test.ts
  // ("three allow-list (all of src)") bounds them to the 74 and 11 already in src. Task 10 added the dice hall's.
  const WAR_THREE = new Set([
    'AdditiveBlending', 'BoxGeometry', 'BufferAttribute', 'BufferGeometry', 'Color', 'ConeGeometry', 'CylinderGeometry', 'DoubleSide', 'Euler', 'Group',
    'InstancedBufferAttribute', 'InstancedMesh', 'Material', 'Matrix4', 'Mesh', 'MeshBasicMaterial', 'MeshStandardMaterial', 'Object3D', 'PlaneGeometry',
    'Quaternion', 'SphereGeometry', 'TorusGeometry', 'Vector3',
    // Task 10, the dice hall: its own renderer, scene, camera, dusk fog and lamps.
    'Fog', 'HemisphereLight', 'PerspectiveCamera', 'PointLight', 'Scene', 'WebGLRenderer',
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
    expect(FILES).toContain('src/lib/bowobharata-war/world/bosses3d.ts');
    expect(FILES).toContain('src/lib/bowobharata-war/world/ultimates3d.ts');
    expect(FILES).toContain('src/lib/bowobharata-war/world/dice-hall.ts');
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

describe('the war chariot’s deck plate', () => {
  /** The gold plate on the deck of a chariot made as the scene makes it. */
  function plateOf(opts: { drivable?: boolean; war?: boolean }): THREE.Mesh {
    const ctx = createContext(gameQuality(qualityFor(false, 1)), new THREE.PerspectiveCamera(), createDetail(8));
    return named<THREE.Mesh>(createChariot(ctx, opts).object, 'deck-plate');
  }
  const std = (m: THREE.Mesh) => m.material as THREE.MeshStandardMaterial;

  it('is the hammered gold made rough (0.7) on its own material in the war, so the fill light’s mirror angle does not glint it into noise', () => {
    const war = plateOf({ drivable: true, war: true });
    const rail = (war.parent!.children as THREE.Mesh[]).find((o) => o !== war && o.isMesh && std(o).metalness === std(war).metalness && std(o).color.equals(std(war).color))!;
    expect(WAR_DECK_ROUGHNESS).toBe(0.7);
    expect(std(war).roughness).toBe(0.7);
    // Its own material: the rails, shield and wheels keep the gold's 0.28, its colour, metal and hammered normal map are the gold's.
    expect(std(war)).not.toBe(std(rail));
    expect(std(rail).roughness).toBe(0.28);
    expect([std(war).color.getHex(), std(war).metalness, std(war).normalMap]).toEqual([std(rail).color.getHex(), std(rail).metalness, std(rail).normalMap]);
    expect(std(war).normalMap).not.toBeNull();
  });

  it('is unchanged on the case game’s chariot and the page’s: the shared gold at 0.28', () => {
    for (const opts of [{ drivable: true }, {}]) expect(std(plateOf(opts)).roughness, JSON.stringify(opts)).toBe(0.28);
  });
});
