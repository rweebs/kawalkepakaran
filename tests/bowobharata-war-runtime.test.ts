// The war runtime (plan Task 11) on a fake scene: each frame reads the input through the view on screen, steps the
// battle once, draws the layers and the chariot, points the camera, and reports the HUD and the events; it owns the
// scene's disposal. The scene's frame listeners run when the test says.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import type { KurukshetraScene } from '../src/lib/bowobharata/KurukshetraScene';
import { createContext } from '../src/lib/bowobharata/scene/effects';
import { createDetail } from '../src/lib/bowobharata/scene/materials';
import { gameQuality, qualityFor, type Quality } from '../src/lib/bowobharata/scene/quality';
import { groundHeight, type Pose } from '../src/lib/bowobharata/stage-math';
import { NO_INPUT } from '../src/lib/bowobharata-game/drive';
import { angleDiff, forward, yawOf } from '../src/lib/bowobharata-game/geom';
import { bump, projectNdc, stepChase } from '../src/lib/bowobharata-game/chase';
import { PIXEL_STEPS } from '../src/lib/bowobharata-game/world/perf';
import { botInput } from '../src/lib/bowobharata-war/bot';
import { initWar, stepWar, type WarEvent, type WarInput, type WarState } from '../src/lib/bowobharata-war/engine';
import { aimFromScreen, type WarView } from '../src/lib/bowobharata-war/input';
import { WAR } from '../src/lib/bowobharata-war/tuning';
import { createWarRuntime, type WarHud } from '../src/lib/bowobharata-war/world/runtime';

/** What the layers, the engine's step and the camera's bump were asked, in order; and which layer's sync throws. */
const spy = vi.hoisted(() => ({
  log: [] as string[],
  throwIn: null as string | null,
  made: {} as Record<string, number>,
  freed: {} as Record<string, number>,
}));

vi.mock('../src/lib/bowobharata-war/engine', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/lib/bowobharata-war/engine')>();
  return {
    ...real,
    stepWar: vi.fn((s: WarState, i: WarInput, dt: number) => {
      spy.log.push('step');
      return real.stepWar(s, i, dt);
    }),
  };
});
vi.mock('../src/lib/bowobharata-game/chase', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/lib/bowobharata-game/chase')>();
  return { ...real, bump: vi.fn(real.bump), stepChase: vi.fn(real.stepChase) };
});

/** A layer as made, its sync and dispose logged under `name`; its sync throws while spy.throwIn names it. */
const watched = vi.hoisted(() => (name: string, layer: { sync(s: never, t: number): void; dispose(): void }) => {
  spy.made[name] = (spy.made[name] ?? 0) + 1;
  return {
    sync(s: never, t: number) {
      spy.log.push(`sync:${name}`);
      if (spy.throwIn === name) throw new Error(`a planted fault in ${name}`);
      layer.sync(s, t);
    },
    dispose() {
      spy.freed[name] = (spy.freed[name] ?? 0) + 1;
      layer.dispose();
    },
  };
});
vi.mock('../src/lib/bowobharata-war/world/units3d', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/lib/bowobharata-war/world/units3d')>();
  return { ...real, createUnits: vi.fn((g: never, m: boolean) => watched('units', real.createUnits(g, m))) };
});
vi.mock('../src/lib/bowobharata-war/world/projectiles3d', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/lib/bowobharata-war/world/projectiles3d')>();
  return { ...real, createArrows: vi.fn((g: never, m: boolean) => watched('arrows', real.createArrows(g, m))) };
});
vi.mock('../src/lib/bowobharata-war/world/bosses3d', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/lib/bowobharata-war/world/bosses3d')>();
  return { ...real, createBosses: vi.fn((g: never) => watched('bosses', real.createBosses(g))) };
});
vi.mock('../src/lib/bowobharata-war/world/ultimates3d', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/lib/bowobharata-war/world/ultimates3d')>();
  return { ...real, createUltimates: vi.fn((g: never) => watched('ultimates', real.createUltimates(g))) };
});
vi.mock('../src/lib/bowobharata-game/world/ground3d', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/lib/bowobharata-game/world/ground3d')>();
  return { ...real, createGround: vi.fn((g: never, m: boolean) => watched('ground', real.createGround(g, m))) };
});

const LAYERS = ['units', 'arrows', 'bosses', 'ultimates', 'ground'] as const;

// No DOM under vitest: a canvas whose 2D context swallows every call, so the texture painters run without drawing.
function stubCanvas() {
  const g: unknown = new Proxy(function () {}, { get: () => g, apply: () => g, set: () => true });
  vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => g }) });
}

beforeEach(() => {
  stubCanvas();
  spy.log.length = 0;
  spy.throwIn = null;
  spy.made = {};
  spy.freed = {};
  vi.mocked(bump).mockClear();
  vi.mocked(stepChase).mockClear();
  vi.mocked(stepWar).mockClear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

type FrameListener = (time: number, dt: number) => void;
type ReadInput = (view: WarView, dt: number) => WarInput;

const DESKTOP = gameQuality(qualityFor(false, 2));
const IDLE: WarInput = { drive: NO_INPUT, aim: null, fire: false, brahmastra: false, chakra: false, snap: false };
const H = 1 / 60;

/** The war scene as the runtime sees it, without a renderer. */
function fakeScene(quality: Quality) {
  const ctx = createContext(quality, new THREE.PerspectiveCamera(), createDetail(8));
  const listeners = new Set<FrameListener>();
  const poses: (Pose | null)[] = [];
  const setAim = vi.fn<(yaw: number) => void>();
  const game = {
    camera: new THREE.PerspectiveCamera(),
    root: new THREE.Group(),
    setPose: vi.fn((p: Pose | null) => {
      poses.push(p);
    }),
    onFrame: vi.fn((cb: FrameListener) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    }),
    chariot: { root: new THREE.Group(), setMotion: vi.fn(), pulse: vi.fn(), setAim },
    quality,
    textures: { glow: ctx.glow, soft: ctx.soft, shaft: ctx.shaft },
    setTimeScale: vi.fn<(k: number) => void>(),
    setPixelRatio: vi.fn<(r: number) => void>(),
    refreshShadows: vi.fn(),
    war: true,
    models: Promise.resolve(null),
    uTime: ctx.uTime,
  };
  const scene: KurukshetraScene = { setProgress: vi.fn(), resize: vi.fn(), setPaused: vi.fn(), dispose: vi.fn(), game };
  return { scene, game, listeners, poses, setAim };
}

interface HarnessOpts {
  input?: (rt: ReturnType<typeof createWarRuntime>) => ReadInput;
  reducedMotion?: boolean;
  aspect?: () => number;
}

function harness(o: HarnessOpts = {}) {
  const fake = fakeScene(DESKTOP);
  let ms = 0;
  let time = 0;
  let count = 0;
  const hudFrames: number[] = [];
  const huds: WarHud[] = [];
  const events: WarEvent[] = [];
  const eventFrames: number[] = [];
  const views: WarView[] = [];
  const dts: number[] = [];
  const onHud = vi.fn((h: WarHud) => {
    hudFrames.push(count);
    huds.push(h);
  });
  const onEvents = vi.fn((e: readonly WarEvent[]) => {
    events.push(...e);
    eventFrames.push(count);
  });
  const onError = vi.fn();
  const onSlow = vi.fn();
  let read: ReadInput = () => IDLE;
  const rt = createWarRuntime(fake.scene, {
    mobile: false,
    reducedMotion: o.reducedMotion ?? false,
    aspect: o.aspect ?? (() => 16 / 9),
    readInput: (view, dt) => {
      // A copy: the runtime may reuse its view object.
      views.push({ ...view, pose: { pos: { ...view.pose.pos }, look: { ...view.pose.look } }, bow: { ...view.bow } });
      dts.push(dt);
      return read(view, dt);
    },
    onHud,
    onEvents,
    onError,
    onSlow,
    now: () => ms,
  });
  if (o.input) read = o.input(rt);
  const frame = (dt = H, realMs = dt * 1000) => {
    ms += realMs;
    time += dt;
    count++;
    for (const cb of [...fake.listeners]) cb(time, dt);
  };
  const frames = (n: number, dt?: number, realMs?: number) => {
    for (let k = 0; k < n; k++) frame(dt, realMs);
  };
  return { ...fake, rt, onHud, hudFrames, huds, onEvents, events, eventFrames, onError, onSlow, views, dts, frame, frames, frameCount: () => count };
}

const CHARGE = { accuracy: 1, useUltimates: false, steer: 'charge' } as const;
const bot = (rt: ReturnType<typeof createWarRuntime>, o: Parameters<typeof botInput>[1] = CHARGE): ReadInput => () => botInput(rt.state()!, o);

describe('createWarRuntime', () => {
  it('start(day10, 1) sends the HUD within the first frame', () => {
    const h = harness();
    h.rt.start('day10', 1);
    h.frame();
    expect(h.onHud).toHaveBeenCalledTimes(1);
    expect(h.hudFrames).toEqual([1]);
  });

  it('20 s of the bot charging on day 10 defeats a unit', () => {
    const h = harness({ input: bot });
    h.rt.start('day10', 1);
    h.frames(20 * 60);
    expect(h.events.some((e) => e.type === 'defeated')).toBe(true);
    expect(h.huds.at(-1)!.defeated).toBe(h.rt.state()!.defeated);
    expect(h.rt.state()!.defeated).toBeGreaterThan(0);
  });

  it('refreshes the shadows once, with the layers already in the root', () => {
    const fake = fakeScene(DESKTOP);
    let children = -1;
    fake.game.refreshShadows.mockImplementation(() => {
      children = fake.game.root.children.length;
    });
    createWarRuntime(fake.scene, { mobile: false, reducedMotion: false, aspect: () => 1.5, readInput: () => IDLE, onHud() {}, onEvents() {}, onError() {}, onSlow() {} });
    expect(fake.game.refreshShadows).toHaveBeenCalledTimes(1);
    expect(children).toBe(fake.game.root.children.length);
    expect(children).toBeGreaterThanOrEqual(LAYERS.length);
  });

  it('syncs every layer once before the battle first steps', () => {
    const h = harness();
    h.rt.start('day10', 1);
    h.frame();
    const first = spy.log.indexOf('step');
    expect(first).toBeGreaterThan(0);
    expect([...spy.log.slice(0, first)].sort()).toEqual(LAYERS.map((n) => `sync:${n}`).sort());
    // Then the frame's own draw, after the step.
    expect([...spy.log.slice(first + 1)].sort()).toEqual(LAYERS.map((n) => `sync:${n}`).sort());
    // A retry syncs them again before its first step.
    spy.log.length = 0;
    h.rt.retry();
    h.frame();
    expect(spy.log.indexOf('step')).toBe(LAYERS.length);
  });

  it('pause(true) stops the battle clock and the HUD; pause(false) runs them again', () => {
    const h = harness({ input: bot });
    h.rt.start('day10', 1);
    h.frames(30);
    h.rt.pause(true);
    const t = h.rt.state()!.t;
    const huds = h.onHud.mock.calls.length;
    h.frames(60);
    expect(h.rt.state()!.t).toBe(t);
    expect(h.onHud.mock.calls.length).toBe(huds);
    h.rt.pause(false);
    h.frames(30);
    expect(h.rt.state()!.t).toBeGreaterThan(t);
    expect(h.onHud.mock.calls.length).toBeGreaterThan(huds);
  });

  it('retry restarts the day with the same seed: the same state, and the same battle played the same way', () => {
    const h = harness({ input: bot });
    h.rt.start('day10', 7);
    h.frames(5 * 60);
    const first = structuredClone(h.rt.state()!);
    h.rt.retry();
    expect(h.rt.state()).toEqual(initWar('day10', 7, false));
    h.frames(5 * 60);
    expect(h.rt.state()).toEqual(first);
  });

  it('keeps its layers across a retry and a start of another day', () => {
    const h = harness({ input: bot });
    h.rt.start('day10', 1);
    h.frames(60);
    const kids = h.game.root.children.length;
    h.rt.retry();
    h.frames(60);
    h.rt.start('day14', 2);
    h.frames(60);
    expect(h.rt.state()!.day).toBe('day14');
    for (const n of LAYERS) {
      expect(spy.made[n], n).toBe(1);
      expect(spy.freed[n] ?? 0, n).toBe(0);
    }
    expect(h.game.root.children.length).toBe(kids);
  });

  it('dispose removes every layer object from the root, stops listening and disposes the scene last, once', () => {
    const h = harness({ input: bot });
    // The fake root starts empty: all it holds is the runtime's layers.
    expect(h.game.root.children.length).toBeGreaterThanOrEqual(LAYERS.length);
    h.rt.start('day10', 1);
    h.frames(60);
    let atDispose: { kids: number; listeners: number; freed: number } | null = null;
    vi.mocked(h.scene.dispose).mockImplementation(() => {
      atDispose = { kids: h.game.root.children.length, listeners: h.listeners.size, freed: Object.keys(spy.freed).length };
    });
    h.rt.dispose();
    expect(atDispose).toEqual({ kids: 0, listeners: 0, freed: LAYERS.length });
    expect(h.game.root.children.length).toBe(0);
    expect(h.scene.dispose).toHaveBeenCalledTimes(1);
    expect(h.rt.state()).toBeNull();
    // Idempotent: nothing is freed twice, and the scene is disposed once.
    h.rt.dispose();
    expect(h.scene.dispose).toHaveBeenCalledTimes(1);
    for (const n of LAYERS) expect(spy.freed[n], n).toBe(1);
    // No frame listener survives, and later calls do nothing.
    h.rt.start('day10', 1);
    h.frames(5);
    expect(h.rt.state()).toBeNull();
  });

  it('an error in a layer sync calls onError once and stops the frames; dispose still cleans up', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const h = harness({ input: bot });
    h.rt.start('day10', 1);
    h.frames(10);
    spy.throwIn = 'bosses';
    h.frames(10);
    expect(h.onError).toHaveBeenCalledTimes(1);
    expect(err).toHaveBeenCalledTimes(1);
    expect(h.listeners.size).toBe(0);
    const steps = vi.mocked(stepWar).mock.calls.length;
    const t = h.rt.state()!.t;
    spy.throwIn = null;
    // The scene calls no listener it no longer holds, but a stray call of the old one must do nothing either.
    const old = vi.mocked(h.game.onFrame).mock.calls[0][0];
    old(99, H);
    expect(vi.mocked(stepWar).mock.calls.length).toBe(steps);
    expect(h.rt.state()!.t).toBe(t);
    h.rt.dispose();
    expect(h.game.root.children.length).toBe(0);
    expect(h.scene.dispose).toHaveBeenCalledTimes(1);
    for (const n of LAYERS) expect(spy.freed[n], n).toBe(1);
  });

  it('turns Arjuna within ±π, even as the chariot circles past a full turn', () => {
    const h = harness({ input: (rt) => bot(rt, { accuracy: 1, useUltimates: false, steer: 'circle' }) });
    h.rt.start('day10', 3);
    let most = 0;
    for (let k = 0; k < 40 * 60; k++) {
      h.frame();
      most = Math.max(most, Math.abs(h.rt.state()!.car.yaw));
    }
    // The chariot's yaw is never wrapped, so it has run past ±π.
    expect(most).toBeGreaterThan(Math.PI);
    expect(h.setAim).toHaveBeenCalled();
    for (const [yaw] of h.setAim.mock.calls) expect(Math.abs(yaw)).toBeLessThanOrEqual(Math.PI);
    const s = h.rt.state()!;
    expect(h.setAim.mock.calls.at(-1)![0]).toBeCloseTo(angleDiff(s.aim.yaw, s.car.yaw), 12);
  });

  it('sets the camera FOV, and rebuilds its projection, only when it moves by more than 0.05°', () => {
    let aspect = 16 / 9;
    const h = harness({ aspect: () => aspect });
    const rebuild = vi.spyOn(h.game.camera, 'updateProjectionMatrix');
    h.rt.start('day10', 1);
    h.frames(60);
    expect(rebuild).toHaveBeenCalledTimes(1);
    const fov = h.game.camera.fov;
    // A portrait screen widens the vertical FOV a little at a time: each tiny step under 0.05° leaves it.
    aspect = 0.5;
    h.frame();
    expect(rebuild).toHaveBeenCalledTimes(2);
    expect(h.game.camera.fov).toBeGreaterThan(fov + 0.05);
    h.frames(30);
    expect(rebuild).toHaveBeenCalledTimes(2);
  });

  /** Karna's volleys at a chariot that stands still: hits come. */
  function struck(reducedMotion: boolean) {
    const h = harness({ reducedMotion });
    h.rt.start('day17', 5);
    h.frames(15 * 60);
    return h;
  }

  it('shakes the camera on a hit on the chariot, at 7 m/s, and never under reduced motion', () => {
    const h = struck(false);
    const hits = h.events.filter((e) => e.type === 'player-hit').length;
    expect(hits).toBeGreaterThan(0);
    expect(vi.mocked(bump).mock.calls.length).toBeGreaterThan(0);
    expect(vi.mocked(bump).mock.calls.length).toBeLessThanOrEqual(hits);
    for (const [, impact] of vi.mocked(bump).mock.calls) expect(impact).toBe(7);
    const shaken = h.poses.slice();
    vi.mocked(bump).mockClear();
    const calm = struck(true);
    expect(calm.events.filter((e) => e.type === 'player-hit').length).toBe(hits);
    expect(bump).not.toHaveBeenCalled();
    // The shake is seen: the shaken camera leaves the calm one's path after the first hit, and the calm one never shakes.
    const gap = shaken.map((p, k) => Math.hypot(p!.pos.x - calm.poses[k]!.pos.x, p!.pos.y - calm.poses[k]!.pos.y, p!.pos.z - calm.poses[k]!.pos.z));
    expect(Math.max(...gap)).toBeGreaterThan(0.01);
    // And it trembles on the battle's clock, not as one fixed offset: the offset swings to both sides.
    const dx = shaken.map((p, k) => p!.pos.x - calm.poses[k]!.pos.x);
    expect(Math.max(...dx)).toBeGreaterThan(0.005);
    expect(Math.min(...dx)).toBeLessThan(-0.005);
  });

  it('no bump without a hit on the chariot', () => {
    const h = harness({ input: bot });
    h.rt.start('day10', 1);
    h.frames(10 * 60);
    expect(h.events.some((e) => e.type === 'player-hit')).toBe(false);
    expect(bump).not.toHaveBeenCalled();
  });

  it('sends the HUD at least 0.1 s apart, the first on the first frame', () => {
    const h = harness({ input: bot });
    h.rt.start('day10', 1);
    h.frames(3 * 60);
    expect(h.hudFrames[0]).toBe(1);
    for (let k = 1; k < h.hudFrames.length; k++) expect(h.hudFrames[k] - h.hudFrames[k - 1]).toBeGreaterThanOrEqual(6);
    expect(h.hudFrames.length).toBeGreaterThanOrEqual(25);
    // A retry sends one on its first frame.
    const n = h.frameCount();
    h.rt.retry();
    h.frame();
    expect(h.hudFrames.at(-1)).toBe(n + 1);
  });

  it('the HUD follows the state: hp, the Brahmastra, the Chakra, the boss, the sun and the defeated', () => {
    const d10 = harness();
    d10.rt.start('day10', 1);
    d10.frame();
    expect(d10.huds[0]).toEqual({
      hp: WAR.player.hp, hpMax: WAR.player.hp, brahmastra: 0, brahmastraReady: false, chakra: 'ready', boss: 1, vulnerable: false, sun: null, defeated: 0,
    });
    const d17 = harness();
    d17.rt.start('day17', 1);
    d17.frame();
    expect(d17.huds[0].chakra).toBe('off');
    expect(d17.huds[0].sun).toBeNull();
    const d14 = harness();
    d14.rt.start('day14', 1);
    d14.frames(61);
    const s14 = d14.rt.state()!;
    expect(d14.huds.at(-1)!.sun).toBeCloseTo(s14.sun! / 240, 9);
    expect(d14.huds.at(-1)!.sun).toBeLessThan(1);
    // The Chakra: winding while it winds up, used after.
    let press = true;
    const c = harness({ input: () => () => ({ ...IDLE, chakra: press }) });
    c.rt.start('day10', 1);
    c.frame();
    press = false;
    c.frames(12);
    expect(c.huds.at(-1)!.chakra).toBe('winding');
    c.frames(Math.ceil(WAR.chakra.windup * 60) + 12);
    expect(c.huds.at(-1)!.chakra).toBe('used');
    // The Brahmastra's charge and readiness, the boss's hp and the defeated, from the state.
    const s = c.rt.state()!;
    s.brahmastra.charge = WAR.brahmastra.full;
    s.boss.hp = s.boss.max / 4;
    s.hp = 37;
    c.frames(12);
    expect(c.huds.at(-1)).toMatchObject({ brahmastra: 1, brahmastraReady: true, boss: 0.25, hp: 37, defeated: s.defeated });
  });

  it('a retry while a light is up eases it out over at least 0.6 s, never snapping it off', () => {
    let press = true;
    const h = harness({ input: () => () => ({ ...IDLE, chakra: press }) });
    h.rt.start('day10', 1);
    h.frame();
    press = false;
    h.frames(70);
    const ring = h.game.root.getObjectByName('chakra-ring') as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
    let last = ring.material.opacity;
    expect(last).toBeGreaterThan(0.9);
    h.rt.retry();
    let frames = 0;
    while (ring.material.opacity > 0 && frames < 200) {
      h.frame();
      frames++;
      const now = ring.material.opacity;
      expect(last - now).toBeLessThanOrEqual(H / 0.6 + 1e-9);
      last = now;
    }
    expect(frames).toBeGreaterThanOrEqual(0.6 * 60);
    expect(ring.material.opacity).toBe(0);
  });

  it('never hands the camera, the input or the chariot a step longer than 0.05 s', () => {
    const h = harness({ input: bot });
    h.rt.start('day10', 1);
    h.frames(20, 0.2);
    expect(h.dts.every((d) => d > 0 && d <= 0.05)).toBe(true);
    for (const [, , dt] of vi.mocked(stepChase).mock.calls) expect(dt).toBeLessThanOrEqual(0.05);
    for (const [, , dt] of vi.mocked(stepWar).mock.calls) expect(dt).toBeLessThanOrEqual(0.05);
  });

  it('sends events only when a frame has some', () => {
    const h = harness({ input: bot });
    h.rt.start('day10', 1);
    h.frames(10 * 60);
    expect(h.onEvents.mock.calls.length).toBeGreaterThan(0);
    for (const [e] of h.onEvents.mock.calls) expect(e.length).toBeGreaterThan(0);
  });

  it('a device slow at every pixel ratio steps down and is reported once', () => {
    const h = harness();
    h.rt.start('day10', 1);
    // Frames at the scene's cap, 80 ms apart on the clock, past the start's hold, the steps and a 5 s stretch.
    h.frames(PIXEL_STEPS.length * 90 + 120, 0.05, 80);
    expect(h.game.setPixelRatio.mock.calls.map((c) => c[0])).toEqual(PIXEL_STEPS.filter((r) => r < DESKTOP.pixelRatio));
    expect(h.onSlow).toHaveBeenCalledTimes(1);
  });

  describe('the aim reaches across the field from the camera it is cast through', () => {
    /** Where `p` is on screen in `view`, and the aim cast back through it. */
    function sight(view: WarView, p: { x: number; y: number; z: number }) {
      const ndc = projectNdc(view.pose, view.fovDeg, view.aspect, p);
      return { ndc, aim: aimFromScreen(ndc, view) };
    }
    const reach = (view: WarView, s: WarState) => {
      // The camera rides above the bow, never under or in it.
      expect(view.pose.pos.y).toBeGreaterThan(view.bow.y + 1);
      const f = forward(s.car.yaw);
      const ux = s.car.x + f.x * 150;
      const uz = s.car.z + f.z * 150;
      const targets = [
        { x: ux, y: groundHeight(ux, uz) + 1, z: uz },
        { x: s.boss.x, y: groundHeight(s.boss.x, s.boss.z) + s.boss.y, z: s.boss.z },
      ];
      for (const p of targets) {
        const { ndc, aim } = sight(view, p);
        expect(ndc.z).toBeGreaterThan(0);
        expect(Math.abs(ndc.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(ndc.y)).toBeLessThanOrEqual(1);
        // The cast aims along the line to it, within a fraction of the snap's cone.
        const want = yawOf({ x: p.x - view.bow.x, z: p.z - view.bow.z });
        expect(Math.abs(angleDiff(aim.yaw, want))).toBeLessThan((WAR.snap.coneDeg * Math.PI) / 180 / 4);
      }
    };

    it('at rest on day 10', () => {
      const h = harness();
      h.rt.start('day10', 1);
      h.frames(30);
      reach(h.views.at(-1)!, h.rt.state()!);
    });

    it('at speed on day 10', () => {
      const h = harness({ input: () => () => ({ ...IDLE, drive: { ...NO_INPUT, throttle: 1 } }) });
      h.rt.start('day10', 1);
      h.frames(150);
      const s = h.rt.state()!;
      expect(Math.hypot(s.car.vx, s.car.vz)).toBeGreaterThan(10);
      reach(h.views.at(-1)!, s);
    });

    it('hands readInput the view on screen: the last pose set, its aspect and the bow', () => {
      const h = harness();
      h.rt.start('day10', 1);
      h.frames(10);
      const v = h.views.at(-1)!;
      expect(v.pose).toEqual(h.poses.at(-2));
      expect(v.aspect).toBeCloseTo(16 / 9, 12);
      const s = h.rt.state()!;
      // The bow of the car this frame read its input on, before its step: the chariot is at rest here.
      expect(v.bow.y).toBeCloseTo(groundHeight(v.bow.x, v.bow.z) + WAR.gandiva.from.up, 9);
      expect(Math.hypot(v.bow.x - s.car.x, v.bow.z - s.car.z)).toBeCloseTo(Math.abs(WAR.gandiva.from.ahead), 6);
    });
  });
});
