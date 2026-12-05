// Drives the war's scene from the engine, inside the scene's own frame loop: it reads the player's input through the view
// on screen, steps the battle once, draws the war's layers and the chariot from the new state, turns Arjuna to his aim,
// points the chase camera, and reports the HUD and the battle's events to the island. It also watches the frame rate: the
// pixel ratio steps down on a slow device. The engine stays pure (the runtime only feeds it), and nothing here draws text:
// names, titles and lines belong to the island's screens. The layers are made once and outlive a retry or another day.
import type { KurukshetraScene } from '../../bowobharata/KurukshetraScene';
import { groundHeight } from '../../bowobharata/stage-math';
import { NO_TALL, bump, chaseView, initChase, stepChase, type ChaseCam, type ChaseOpts } from '../../bowobharata-game/chase';
import type { ChariotState } from '../../bowobharata-game/drive';
import { angleDiff } from '../../bowobharata-game/geom';
import { bindChariot } from '../../bowobharata-game/world/chariot-bind';
import { createGround } from '../../bowobharata-game/world/ground3d';
import { watchFrames } from '../../bowobharata-game/world/perf';
import { DAY_RULES } from '../days';
import { initWar, stepWar, type DayId, type WarEvent, type WarInput, type WarState } from '../engine';
import type { WarView } from '../input';
import { WAR } from '../tuning';
import { bowPoint } from '../weapons';
import { createBosses } from './bosses3d';
import { createArrows } from './projectiles3d';
import type { SceneGame, WarLayer } from './types';
import { createUltimates } from './ultimates3d';
import { createUnits } from './units3d';

export interface WarHud {
  hp: number;
  hpMax: number;
  /** The Brahmastra's charge, 0 to 1. */
  brahmastra: number;
  brahmastraReady: boolean;
  /** 'off' on a day without the Chakra (day 17). */
  chakra: 'ready' | 'winding' | 'used' | 'off';
  /** The boss's hp, 0 to 1. */
  boss: number | null;
  vulnerable: boolean;
  /** The daylight left, 1 to 0, on a day with a sunset (day 14); null on the others. */
  sun: number | null;
  defeated: number;
}

export interface WarRuntimeOpts {
  mobile: boolean;
  /** No camera shake. */
  reducedMotion: boolean;
  /** The canvas's width over its height, read each frame. */
  aspect(): number;
  /** The player's input for this frame, cast through the view on screen; `dt` is the frame's seconds, at most 0.05. */
  readInput(view: WarView, dt: number): WarInput;
  /** The HUD's snapshot while a battle runs, at least 0.1 s apart; a start or a retry sends one on its first frame. */
  onHud(h: WarHud): void;
  /** A frame's events, when there are any. */
  onEvents(e: readonly WarEvent[]): void;
  /** Called once, on the first error in a frame: the runtime has stopped listening to the scene. */
  onError(): void;
  /** Called once, when the device stays slow at the lowest pixel ratio. */
  onSlow(): void;
  /** The real clock (ms) that times the frames for the pixel ratio; performance.now by default. */
  now?(): number;
}

export interface WarRuntime {
  /** A day's battle from its start: the layers stay, and the next frame draws them before the battle's first step. */
  start(day: DayId, seed: number): void;
  /** Holds the battle, the camera and the HUD where they are, and the scene with them; a start or a retry runs again. */
  pause(p: boolean): void;
  /** The day again from its start, with the same seed. */
  retry(): void;
  state(): WarState | null;
  /** Frees the layers and disposes the scene, last; once. */
  dispose(): void;
}

/** The case game's ground detail (the grass round the chariot and its wheel dust): its sync reads only the car. */
interface WheelGround {
  sync(s: { car: ChariotState }, time: number): void;
  dispose(): void;
}

/** Seconds between HUD snapshots, at least (a hair under, so float sums of the frames' dt still reach it). */
const HUD_EVERY = 0.1;
/** The longest frame step: the scene's own cap, kept here so no step past it reaches the camera, the input or the chariot. */
const DT_MAX = 0.05;
/** A hit on the chariot shakes the camera as a contact at this speed (m/s), over CHASE.shakeMinImpact. */
const HIT_SHAKE = 7;
const DEFAULT_ASPECT = 16 / 9;

function gameOf(scene: KurukshetraScene): SceneGame {
  if (!scene.game) throw new Error('createWarRuntime: the scene was made without game mode');
  if (!scene.game.war) throw new Error('createWarRuntime: the scene was not made for the war');
  return scene.game;
}

/** Whether a frame's events hold a hit on the chariot. */
function struck(events: readonly WarEvent[]): boolean {
  for (const e of events) if (e.type === 'player-hit') return true;
  return false;
}

const unitRange = (v: number) => Math.min(1, Math.max(0, v));

/** The HUD's snapshot of the state: one object, nothing else made. */
function hudOf(s: WarState): WarHud {
  const b = s.brahmastra;
  const c = s.chakra;
  const daylight = DAY_RULES[s.day].sun;
  return {
    hp: Math.max(0, s.hp),
    hpMax: WAR.player.hp,
    brahmastra: unitRange(b.charge / WAR.brahmastra.full),
    // The engine's own test for the release.
    brahmastraReady: !b.used && b.charge >= WAR.brahmastra.full - 1e-9,
    chakra: !c.available ? 'off' : c.windup !== null ? 'winding' : c.used ? 'used' : 'ready',
    boss: s.boss.max > 0 ? unitRange(s.boss.hp / s.boss.max) : null,
    vulnerable: s.rule.vulnerable,
    sun: s.sun !== null && daylight ? unitRange(s.sun / daylight) : null,
    defeated: s.defeated,
  };
}

export function createWarRuntime(scene: KurukshetraScene, o: WarRuntimeOpts): WarRuntime {
  const game = gameOf(scene);
  const now = o.now ?? (() => performance.now());
  const layers: WarLayer[] = [createUnits(game, o.mobile), createArrows(game, o.mobile), createBosses(game), createUltimates(game)];
  const ground: WheelGround = createGround(game, o.mobile);
  const chariot = bindChariot(game.chariot);
  game.refreshShadows();
  // The scene shades what it holds when its models arrive, before the soldiers' layer swaps in their baked meshes; this
  // callback, registered after the layers', shades those too.
  void game.models?.then((m) => {
    if (m && !disposed) game.refreshShadows();
  }, () => {});
  const watch = watchFrames(game.quality.pixelRatio, {
    setPixelRatio: (r) => game.setPixelRatio(r),
    slow: () => o.onSlow(),
  });

  /** The chase camera's options, filled in each frame: the war has no tall things to shorten the boom on. */
  const chase: ChaseOpts = { aspect: DEFAULT_ASPECT, boosting: false, ground: groundHeight, tall: NO_TALL };
  /** The view on screen, which the next frame's input is cast through: filled in each frame, never remade. */
  const view: WarView = { pose: { pos: { x: 0, y: 0, z: 0 }, look: { x: 1, y: 0, z: 0 } }, fovDeg: 55, aspect: DEFAULT_ASPECT, bow: { x: 0, y: 0, z: 0 } };
  let current: WarState | null = null;
  let seed = 0;
  let cam: ChaseCam | null = null;
  /** A battle not yet drawn: its first frame syncs the layers and sets the camera before the battle steps. */
  let fresh = false;
  let paused = false;
  let sinceHud = Infinity;
  let failed = false;
  let disposed = false;

  function aspectNow(): number {
    const a = o.aspect();
    return Number.isFinite(a) && a > 0 ? a : DEFAULT_ASPECT;
  }

  /** The camera's FOV, set (and its projection rebuilt) only when it moves by more than 0.05°. */
  function setFov(fov: number): void {
    const camera = game.camera;
    if (Math.abs(camera.fov - fov) > 0.05) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }

  function syncLayers(s: WarState, time: number): void {
    for (const l of layers) l.sync(s, time);
    ground.sync(s, time);
  }

  /** The camera's view of the state now: set on the scene, and kept as the view the next input is cast through. */
  function show(c: ChaseCam, s: WarState, aspect: number): void {
    const v = chaseView(c, s.car, chase, s.t);
    view.pose = v.pose;
    view.fovDeg = v.fov;
    view.aspect = aspect;
    view.bow = bowPoint(s.car);
    game.setPose(v.pose);
    setFov(v.fov);
  }

  /** Steps 1–6: one frame of the battle, from the input to the events. `h` is the frame's seconds, at most DT_MAX. */
  function play(s: WarState, time: number, h: number): void {
    const aspect = aspectNow();
    chase.aspect = aspect;
    if (fresh || !cam) {
      // The battle's frame 0: the layers take its state (and see a new battle) before anything moves.
      fresh = false;
      syncLayers(s, time);
      chase.boosting = false;
      cam = initChase(s.car, chase);
      show(cam, s, aspect);
    }
    // 1–2. The input through the view on screen, then the battle.
    const input = o.readInput(view, h);
    if (disposed) return;
    const events = stepWar(s, input, h);
    // 3–4. The layers on the scene's clock, the chariot (no slow motion: world time is real time), and Arjuna's turn on
    // the deck, relative to the chariot, whose yaw is never wrapped.
    syncLayers(s, time);
    chariot.sync(s.car, h, h);
    game.chariot.setAim?.(angleDiff(s.aim.yaw, s.car.yaw));
    // 5. The camera, shaken by a hit on the chariot unless motion is reduced; the shake runs on the battle's clock.
    // Laju widens the camera while the chariot surges, not while the key is held and the drive refuses it.
    chase.boosting = s.car.boostT > 0;
    cam = stepChase(cam, s.car, h, chase);
    if (!o.reducedMotion && struck(events)) cam = bump(cam, HIT_SHAKE);
    show(cam, s, aspect);
    // 6. The HUD, at most every 0.1 s; the events.
    sinceHud += h;
    if (sinceHud >= HUD_EVERY - 1e-9) {
      sinceHud = 0;
      o.onHud(hudOf(s));
    }
    if (events.length > 0 && !disposed) o.onEvents(events);
  }

  /** The frame body, run by the scene before it draws. `dt` is real seconds, which the scene caps at 0.05. */
  function frame(time: number, dt: number): void {
    if (failed || disposed) return;
    try {
      const h = Number.isFinite(dt) && dt > 0 ? Math.min(dt, DT_MAX) : 0;
      if (current && !paused) play(current, time, h);
      // 7. The frame rate, last: the scene's dt; the real clock only when that dt hit its cap.
      if (!disposed) watch.frame(dt, now());
    } catch (err) {
      fail(err);
    }
  }

  const stopFrames = game.onFrame(frame);

  /** The first error: the frame body stops listening, the error is logged once and the island is told. */
  function fail(err: unknown): void {
    if (failed) return;
    failed = true;
    stopFrames();
    console.error('BOWOBHARATA: the war runtime stopped on an error in a frame.', err);
    o.onError();
  }

  /**
   * A battle from its start. A Brahmastra or Chakra light still up from the last battle is carried into the new state, so
   * the engine eases it out over its own 0.8 s instead of the layers snapping it off in one frame (the lights only show).
   */
  function begin(day: DayId, from: number): void {
    const next = initWar(day, from, o.mobile);
    const b = current?.brahmastra;
    if (b && b.light > 0) Object.assign(next.brahmastra, { light: b.light, x: b.x, z: b.z, yaw: b.yaw });
    if (current && current.chakra.light > 0) next.chakra.light = current.chakra.light;
    current = next;
    seed = from;
    fresh = true;
    paused = false;
    scene.setPaused(false);
    sinceHud = Infinity;
    // The battle's first second is not timed: the shaders of what it shows compile then.
    watch.hold();
  }

  return {
    start(day, from) {
      if (disposed) return;
      begin(day, from);
    },
    pause(p) {
      if (disposed) return;
      paused = p;
      scene.setPaused(p);
    },
    retry() {
      if (disposed || !current) return;
      begin(current.day, seed);
    },
    state: () => current,
    dispose() {
      if (disposed) return;
      disposed = true;
      stopFrames();
      current = null;
      try {
        for (const l of layers) l.dispose();
        ground.dispose();
        game.setPose(null);
      } finally {
        scene.dispose();
      }
    },
  };
}
