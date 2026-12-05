import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { GAME_WARRIORS_PER_SIDE, gameQuality, qualityFor, type Quality } from '../src/lib/bowobharata/scene/quality';
import { createDetail } from '../src/lib/bowobharata/scene/materials';
import { createEnvironment, type EnvironmentPart } from '../src/lib/bowobharata/scene/environment';
import { createBattleEffects, createContext, type Part } from '../src/lib/bowobharata/scene/effects';
import { ARJUNA_ARMS, createChariot, type ChariotPart } from '../src/lib/bowobharata/scene/chariot';
import { formation, groundHeight } from '../src/lib/bowobharata/stage-math';

// No DOM under vitest: a canvas whose 2D context swallows every call, so the texture painters run without drawing.
function stubCanvas() {
  const g: unknown = new Proxy(function () {}, { get: () => g, apply: () => g, set: () => true });
  vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => g }) });
}

/** A context as the scene builds it: the ground's normal map repeats in proportion to the terrain's size. */
const contextFor = (quality: Quality) => createContext(quality, new THREE.PerspectiveCamera(), createDetail(8, (90 * quality.terrainSize) / 260));
const pageContext = () => contextFor(qualityFor(false, 1));
const gameContext = () => contextFor(gameQuality(qualityFor(false, 1)));

beforeEach(stubCanvas);
afterEach(() => vi.unstubAllGlobals());

describe('game quality', () => {
  it('calms a phone: 700 a side, no skirmish, arrows, rocks or post effects, on the 720 m terrain', () => {
    expect(gameQuality(qualityFor(true, 3))).toMatchObject({
      warriorsPerSide: 700, skirmishPairs: 0, arrows: 0, rocks: 0, ao: false, dof: false, bloom: false, shadows: false,
      pixelRatio: 1.25, terrainSize: 720, terrainSegments: 128,
    });
  });
  it('keeps a desktop’s bloom, shadows and pixel ratio, with 1024 a side and 256 terrain segments', () => {
    expect(gameQuality(qualityFor(false, 2))).toMatchObject({ warriorsPerSide: 1024, bloom: true, shadows: true, pixelRatio: 1.5, terrainSegments: 256 });
    expect(gameQuality(qualityFor(false, 2, 4)).warriorsPerSide).toBe(1024);
    expect(GAME_WARRIORS_PER_SIDE).toBe(1024);
  });
  it('has no battle layer to fill', () => {
    for (const q of [qualityFor(true, 3), qualityFor(false, 2), qualityFor(false, 2, 4)]) {
      expect(gameQuality(q)).toMatchObject({ skirmishPairs: 0, realFighters: 0, cavalry: 0, elephants: 0, arrows: 0, rocks: 0 });
    }
  });
  it('leaves every page tier on the 260 m terrain', () => {
    for (const q of [qualityFor(true, 3), qualityFor(false, 2), qualityFor(false, 2, 4)]) expect(q.terrainSize).toBe(260);
  });
  it('does not mutate its input', () => {
    const page = qualityFor(false, 2);
    const before = { ...page };
    gameQuality(page);
    expect(page).toEqual(before);
  });
});

describe('ground detail', () => {
  it('repeats the ground’s normal map 90 times by default, and as often as asked', () => {
    expect(createDetail(8).terrain.repeat.x).toBe(90);
    expect(createDetail(8, 249.23).terrain.repeat.x).toBe(249.23);
    expect(createDetail(8, 249.23).terrain.repeat.y).toBe(249.23);
  });
  it('leaves the other surfaces alone', () => {
    const d = createDetail(8, 249.23);
    expect([d.cloth.repeat.x, d.wood.repeat.y, d.metal.repeat.x]).toEqual([3, 6, 2]);
  });
});

describe('the environment', () => {
  const environment = (ctx: ReturnType<typeof contextFor>, opts?: { game?: boolean }) =>
    createEnvironment(new THREE.Scene(), new THREE.PerspectiveCamera(), ctx, opts);
  const terrainSize = (env: EnvironmentPart) => {
    const terrain = env.object.getObjectByName('terrain');
    expect(terrain).toBeDefined();
    return new THREE.Box3().setFromObject(terrain!).getSize(new THREE.Vector3());
  };
  const hasDebris = (env: EnvironmentPart) => env.object.children.some((c) => c.name === 'debris');

  it('lays the 720 m terrain in the game, with no debris on it', () => {
    const env = environment(gameContext(), { game: true });
    const size = terrainSize(env);
    expect(Math.abs(size.x - 720)).toBeLessThanOrEqual(0.01);
    expect(Math.abs(size.z - 720)).toBeLessThanOrEqual(0.01);
    expect(hasDebris(env)).toBe(false);
    expect(env.object.getObjectByName('debris')).toBeUndefined();
    expect(() => env.update(1, 0.5)).not.toThrow();
  });
  it('keeps the page’s 260 m terrain and its debris', () => {
    for (const env of [environment(pageContext()), environment(pageContext(), { game: false })]) {
      const size = terrainSize(env);
      expect(Math.abs(size.x - 260)).toBeLessThanOrEqual(0.01);
      expect(Math.abs(size.z - 260)).toBeLessThanOrEqual(0.01);
      expect(hasDebris(env)).toBe(true);
    }
  });
});

describe('the battle effects', () => {
  const dharma = formation(128, 'dharma', 5);
  const adharma = formation(128, 'adharma', 5);
  const flashes = (part: Part) => {
    let n = 0;
    part.object.traverse((o) => { if (o.name === 'clash-flash') n++; });
    return n;
  };

  it('build and run in the game without the clash flashes', () => {
    let part: Part | undefined;
    expect(() => {
      part = createBattleEffects(gameContext(), dharma, adharma, groundHeight, { flashes: false });
      for (let t = 0; t <= 6; t += 0.25) part.update(t, t / 6);
    }).not.toThrow();
    expect(part!.object.getObjectByName('clash-flash')).toBeUndefined();
    expect(flashes(part!)).toBe(0);
  });
  it('keep the page’s eight flashes', () => {
    expect(flashes(createBattleEffects(pageContext(), dharma, adharma, groundHeight, { flashes: true }))).toBe(8);
    expect(flashes(createBattleEffects(pageContext(), dharma, adharma, groundHeight))).toBe(8);
  });
});

describe('the war option of the scene (source)', () => {
  const main = readFileSync('src/lib/bowobharata/KurukshetraScene.ts', 'utf8');
  const count = (s: string) => main.split(s).length - 1;
  const handleFrom = main.indexOf('game: game ? {');
  const handle = main.slice(handleFrom, main.indexOf('} : undefined,', handleFrom));
  const disposeFrom = main.indexOf('dispose() {');
  const dispose = main.slice(disposeFrom, main.indexOf('\n    },', disposeFrom));

  it('declares war on SceneInit and on the game handle, with the models promise and the clock', () => {
    expect(main).toMatch(/interface SceneInit \{[^}]*game\?: true;?[^}]*war\?: true/);
    expect(main).toContain('war?: boolean;');
    expect(main).toContain('models?: Promise<LoadedModels | null>;');
    expect(main).toContain('uTime?: { value: number };');
  });
  it('leaves the still ranks out under war, and builds the war chariot beside the case game’s', () => {
    expect(main).toContain('...(war ? [] : [createArmies(ctx, dharma, adharma, { still: !!game })])');
    expect(count('createArmies(')).toBe(1);
    expect(main).toContain('war ? createChariot(ctx, { drivable: true, war: true }) : createChariot(ctx, { drivable: !!game })');
    expect(count('createChariot(')).toBe(2);
  });
  it('keeps the one models promise, whose then still returns on no models or a disposed scene', () => {
    expect(count('loadModels()')).toBe(1);
    const m = main.match(/const (\w+) = loadModels\(\);\s*void \1\.then\(\(models\) => \{\s*if \(!models \|\| disposed\) return;/);
    expect(m).not.toBeNull();
    // The handle always says whether it is the war's, and hands over that promise and the clock only under war.
    expect(handleFrom).toBeGreaterThan(-1);
    expect(handle).toContain('war: !!war,');
    expect(handle).toContain(`...(war ? { models: ${m![1]}, uTime: ctx.uTime } : {})`);
    expect(handle.match(/\bmodels:/g)).toHaveLength(1);
    expect(handle.match(/\buTime:/g)).toHaveLength(1);
  });
  it('disposes as a game scene does: one forced context loss, no war guard', () => {
    expect(disposeFrom).toBeGreaterThan(-1);
    expect(dispose).toContain('if (game) renderer.forceContextLoss();');
    expect(count('forceContextLoss(')).toBe(1);
    expect(dispose).not.toMatch(/\bwar\b/);
  });
});

describe('the war chariot', () => {
  const FRAME = 1 / 60;
  const atOrigin = (part: ChariotPart) => { part.object.position.set(0, 0, 0); part.object.updateMatrixWorld(true); return part; };
  const war = () => atOrigin(createChariot(gameContext(), { drivable: true, war: true }));
  const named = (part: ChariotPart, name: string) => {
    const o = part.object.getObjectByName(name);
    expect(o, name).toBeDefined();
    return o!;
  };

  it('has Arjuna aim, his bow held in his left hand, and Krishna on the reins', () => {
    const part = war();
    const arjuna = named(part, 'arjuna');
    const bow = arjuna.getObjectByName('arjuna-bow');
    expect(bow).toBeDefined();
    expect(bow!.type).toBe('Group');
    // The left hand stands at the aim pose's left wrist, and the bow is held there.
    const hand = named(part, 'arjuna-hand-left');
    const wrist = new THREE.Vector3(...ARJUNA_ARMS.aim.left[2]);
    expect(hand.position.distanceTo(wrist)).toBeLessThan(1e-9);
    expect(named(part, 'arjuna-hand-right').position.distanceTo(new THREE.Vector3(...ARJUNA_ARMS.aim.right[2]))).toBeLessThan(1e-9);
    const grip = arjuna.worldToLocal(bow!.getWorldPosition(new THREE.Vector3()));
    expect(grip.distanceTo(wrist)).toBeLessThan(1e-6);
    // Krishna keeps both hands on the reins, as in the case game.
    const reins = (named(part, 'reins') as THREE.LineSegments).geometry.getAttribute('position');
    for (let i = 0; i < reins.count; i += 2) expect(reins.getY(i)).toBeCloseTo(1.3 + 1.12, 6);
  });
  it('turns Arjuna to the aim, clamped to ±1.75 rad and never faster than 6 rad/s', () => {
    const part = war();
    const arjuna = named(part, 'arjuna');
    expect(part.rig!.setAim).toBeTypeOf('function');
    part.update(0, 0);
    part.rig!.setAim!(3);
    let t = 0;
    let before = arjuna.rotation.y;
    for (let i = 0; i < 60; i++) {
      t += FRAME;
      part.update(t, 0);
      expect(Math.abs(arjuna.rotation.y - before), `${t}`).toBeLessThanOrEqual(6 * FRAME + 1e-9);
      before = arjuna.rotation.y;
    }
    expect(arjuna.rotation.y).toBeCloseTo(1.75, 9);
    // The other way, over 0.1 s steps: the chariot caps a step's dt at 0.05 s, so at most 0.3 rad a step, and it settles on the clamp.
    part.rig!.setAim!(-3);
    for (let i = 0; i < 12; i++) {
      t += 0.1;
      part.update(t, 0);
      expect(Math.abs(arjuna.rotation.y - before), `${t}`).toBeLessThanOrEqual(6 * 0.05 + 1e-9);
      before = arjuna.rotation.y;
    }
    expect(arjuna.rotation.y).toBeCloseTo(-1.75, 9);
    // One 5 s step (a tab back from the background) turns him no further than a 0.05 s step does.
    part.rig!.setAim!(1.75);
    before = arjuna.rotation.y;
    t += 5;
    part.update(t, 0);
    expect(Math.abs(arjuna.rotation.y - before)).toBeLessThanOrEqual(6 * 0.05 + 1e-9);
    expect(Math.abs(arjuna.rotation.y - before)).toBeGreaterThan(0);
    // A yaw that is not a finite number aims straight ahead.
    part.rig!.setAim!(Number.NaN);
    for (let i = 0; i < 60; i++) { t += FRAME; part.update(t, 0); }
    expect(arjuna.rotation.y).toBeCloseTo(0, 9);
  });
  it('leaves the case game’s chariot as it was: no bow, no setAim', () => {
    const part = atOrigin(createChariot(gameContext(), { drivable: true }));
    expect(part.object.getObjectByName('arjuna-bow')).toBeUndefined();
    expect(part.rig!.setAim).toBeUndefined();
    expect(named(part, 'arjuna-hand-left').position.distanceTo(new THREE.Vector3(...ARJUNA_ARMS.lowered.left[2]))).toBeLessThan(1e-9);
  });
});
