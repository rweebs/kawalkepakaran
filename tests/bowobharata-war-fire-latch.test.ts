import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import type { Root } from 'react-dom/client';
import { SAVE_KEY } from '../src/lib/bowobharata-war/campaign';
import { WAR_COPY } from '../src/lib/bowobharata-war/copy';
import { initWar, stepWar, type WarEvent, type WarInput, type WarState } from '../src/lib/bowobharata-war/engine';
import { fakePage, type FakeElement, type FakePage } from './bowobharata-game-dom';

// a-engine-2, NEW-1 and e-8: no tap or click is lost, and none is made up. The island is mounted on the small document of
// bowobharata-game-dom.ts with the real engine behind a faithful stand-in of the runtime: each frame it asks the island's
// readInput, steps stepWar by the frame's seconds and hands the events to onEvents, as runtime.ts's play() does. The frames
// run at 1/120 s, where every other frame runs no 1/60 s substep and so throws its input away.

const fx = vi.hoisted(() => ({
  createScene: (() => { throw new Error('unset'); }) as (...a: unknown[]) => unknown,
  createWarRuntime: (() => { throw new Error('unset'); }) as (...a: unknown[]) => unknown,
}));
vi.mock('../src/lib/bowobharata/KurukshetraScene', () => ({ createScene: (...a: unknown[]) => fx.createScene(...a) }));
vi.mock('../src/lib/bowobharata-war/world/runtime', () => ({ createWarRuntime: (...a: unknown[]) => fx.createWarRuntime(...a) }));

import BowobharataWar from '../src/components/BowobharataWar';

interface Opts { readInput(view: unknown, dt: number): WarInput; onEvents(e: readonly WarEvent[]): void }
/** The runtime's frame body without the drawing: the input, the battle, the events. */
interface Rig { state: WarState; paused: boolean; shots: number; opts: Opts; retry(): void }

const C = WAR_COPY.en;
const HZ120 = 1 / 120;
const VIEW = { pose: { pos: { x: 0, y: 6, z: 0 }, look: { x: 10, y: 0, z: 0 } }, fovDeg: 55, aspect: 2, bow: { x: 0, y: 2, z: 0 } };
const store = new Map<string, string>();

let page: FakePage;
let createRoot: typeof import('react-dom/client').createRoot;
let root: Root | null = null;
let rig: Rig | null;

function install() {
  rig = null;
  fx.createScene = () => ({ dispose: vi.fn(), resize: vi.fn() });
  fx.createWarRuntime = (_scene, o) => {
    const opts = o as Opts;
    const r: Rig = {
      state: initWar('day10', 1, false), paused: false, shots: 0, opts,
      retry: () => { r.state = initWar('day10', 1, false); r.paused = false; },
    };
    rig = r;
    return {
      start: (day: 'day10', seed: number) => { r.state = initWar(day, seed, false); },
      pause: (p: boolean) => { r.paused = p; },
      retry: () => r.retry(),
      state: () => r.state,
      dispose: vi.fn(),
    };
  };
}

/** `n` frames of `dt` s each, as the runtime runs them; returns the shots they fired. */
async function frames(n: number, dt = HZ120): Promise<number> {
  const r = rig!;
  let shots = 0;
  await act(async () => {
    for (let i = 0; i < n; i++) {
      if (r.paused) continue;
      const ev = stepWar(r.state, r.opts.readInput(VIEW, dt), dt);
      shots += ev.filter((e) => e.type === 'shot').length;
      if (ev.length > 0) r.opts.onEvents(ev);
    }
  });
  r.shots += shots;
  return shots;
}

async function flush() {
  await act(async () => {
    for (let i = 0; i < 5; i++) await new Promise<void>((res) => setImmediate(res));
  });
}
async function press(host: FakeElement, label: string) {
  const b = host.querySelectorAll('button').find((x) => x.textContent === label) ?? null;
  expect(b, label).not.toBeNull();
  await act(async () => b!.click());
  await flush();
}
async function toBattle(): Promise<FakeElement> {
  store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 9, best: {} }));
  const host = page.doc.createElement('div');
  page.doc.body.appendChild(host);
  root = createRoot(host as unknown as HTMLElement);
  await act(async () => root!.render(createElement(BowobharataWar, { locale: 'en' })));
  await flush();
  await act(async () => host.querySelector('li[data-day="10"] button')!.click());
  await flush();
  await press(host, C.menu.continue);
  host.querySelector('.bw-field')!.rect = { top: 0, left: 0, width: 200, height: 100 };
  expect(rig).not.toBeNull();
  return host;
}
function send(target: FakeElement | FakePage['doc'] | FakePage['win'], type: string, extra: Record<string, unknown> = {}) {
  page.doc.dispatch(target as FakeElement, type, { pointerId: 3, clientX: 150, clientY: 50, button: 0, ...extra });
}
/** A finger's tap on the aim zone: down and up between two frames. */
async function tap(host: FakeElement, end: 'pointerup' | 'pointercancel' | 'lostpointercapture' = 'pointerup', pointerId = 3) {
  const aim = host.querySelector('.bw-touch__aim')!;
  await act(async () => {
    send(aim, 'pointerdown', { pointerType: 'touch', pointerId });
    send(aim, end, { pointerType: 'touch', pointerId });
  });
}
/** A mouse click on the field: press and release between two frames. */
async function click(host: FakeElement) {
  await act(async () => {
    send(host.querySelector('.bw-field')!, 'pointerdown', { pointerType: 'mouse' });
    send(page.win, 'pointerup', { pointerType: 'mouse' });
  });
}
async function touchMode(host: FakeElement) {
  await act(async () => send(page.doc.body, 'pointerdown', { pointerType: 'touch', pointerId: 9 }));
  expect(host.querySelector('.bw-touch')).not.toBeNull();
}
/** Frames until the bow is ready again, so the next tap is not inside the reload. */
const reloaded = () => frames(60);

describe('the shot latch, at 120 frames a second against the real engine', () => {
  beforeAll(async () => {
    page = fakePage({ reduced: false });
    page.install();
    ({ createRoot } = await import('react-dom/client'));
    await Promise.all([import('../src/lib/bowobharata/KurukshetraScene'), import('../src/lib/bowobharata-war/world/runtime')]);
  });
  beforeEach(() => {
    store.clear();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, String(v)); },
      removeItem: (k: string) => store.delete(k),
    });
    vi.stubGlobal('WebGLRenderingContext', class {});
    install();
  });
  afterEach(async () => {
    if (root) await act(async () => root!.unmount());
    root = null;
    for (const c of [...page.doc.body.childNodes]) page.doc.body.removeChild(c);
    page.doc.activeElement = page.doc.body;
    vi.unstubAllGlobals();
  });

  it('a one-frame touch pulse fires exactly one arrow, on either frame parity and inside the reload', async () => {
    const host = await toBattle();
    await touchMode(host);
    // Ten taps, each one frame apart in phase from the last (half land on a frame with no substep).
    for (let i = 0; i < 10; i++) {
      await frames(i % 2);
      await tap(host);
      expect(await frames(60), `tap ${i}`).toBe(1);
    }
    // A tap right after a shot, inside the 0.35 s reload, waits for the bow and fires once.
    await tap(host);
    expect(await frames(2)).toBe(1);
    await tap(host);
    expect(await frames(60)).toBe(1);
  });

  it('taps every 0.375 s (45 frames, so their phase alternates) all fire; taps faster than the reload fire at its rate', async () => {
    const host = await toBattle();
    await touchMode(host);
    let shots = 0;
    for (let i = 0; i < 20; i++) {
      await tap(host);
      shots += await frames(45);
    }
    expect(shots).toBe(20);
    // Every 0.3 s for 6 s: the bow fires no faster than once per 0.35 s, and every shot it can fire is fired.
    await reloaded();
    shots = 0;
    for (let i = 0; i < 20; i++) {
      await tap(host);
      shots += await frames(36);
    }
    expect(shots).toBeGreaterThanOrEqual(17);
  });

  it('a one-frame mouse press and release fires exactly one arrow, on either frame parity', async () => {
    const host = await toBattle();
    for (let i = 0; i < 6; i++) {
      await frames(i % 2);
      await click(host);
      expect(await frames(60), `click ${i}`).toBe(1);
    }
  });

  it('a held button fires at the reload rate, as a held J does: the latch adds no shot', async () => {
    const host = await toBattle();
    await act(async () => send(host.querySelector('.bw-field')!, 'pointerdown', { pointerType: 'mouse' }));
    const held = await frames(240);
    await act(async () => send(page.win, 'pointerup', { pointerType: 'mouse' }));
    expect(await frames(60)).toBe(0);
    await act(async () => { page.doc.dispatch(page.win as unknown as FakeElement, 'keydown', { code: 'KeyJ', key: 'j', repeat: false }); });
    const j = await frames(240);
    await act(async () => { page.doc.dispatch(page.win as unknown as FakeElement, 'keyup', { code: 'KeyJ', key: 'j' }); });
    expect(held).toBe(j);
    // 2 s at one shot per 0.35 s (rounded to whole substeps).
    expect(held).toBeGreaterThanOrEqual(5);
    expect(held).toBeLessThanOrEqual(6);
  });

  it('a cancelled or lost aim touch (the system took the finger) fires nothing', async () => {
    const host = await toBattle();
    await touchMode(host);
    await tap(host, 'pointercancel');
    expect(await frames(60)).toBe(0);
    await tap(host, 'lostpointercapture');
    expect(await frames(60)).toBe(0);
    // The taken finger let go of the aim zone: another finger takes it, and its lift fires.
    await tap(host, 'pointerup', 4);
    expect(await frames(60)).toBe(1);
  });

  it('a pause or a retry lets go of a pending shot; so does a new fight', async () => {
    const host = await toBattle();
    // A click inside the reload is pending; the pause drops it, and the resume fires nothing.
    await click(host);
    expect(await frames(2)).toBe(1);
    await click(host);
    await act(async () => { page.doc.dispatch(page.win as unknown as FakeElement, 'keydown', { code: 'Escape', key: 'Escape', repeat: false }); });
    await flush();
    await press(host, C.pause.resume);
    expect(await frames(60)).toBe(0);
    // The same before a result's Retry.
    await reloaded();
    await click(host);
    expect(await frames(2)).toBe(1);
    await click(host);
    await act(async () => rig!.opts.onEvents([{ type: 'lost', reason: 'fallen' }]));
    await flush();
    await press(host, C.menu.retry);
    expect(await frames(60)).toBe(0);
    // And before a new fight: from a result out to the day list (no pause on the way) and in again.
    await reloaded();
    await click(host);
    expect(await frames(2)).toBe(1);
    await click(host);
    await act(async () => rig!.opts.onEvents([{ type: 'lost', reason: 'fallen' }]));
    await flush();
    await press(host, C.pause.campaign);
    await act(async () => host.querySelector('li[data-day="10"] button')!.click());
    await flush();
    await press(host, C.menu.continue);
    expect(await frames(60)).toBe(0);
  });

  it('a latch that cannot fire (the battle decided) is dropped after the reload, so no shot comes late', async () => {
    const host = await toBattle();
    await click(host);
    expect(await frames(2)).toBe(1);
    await click(host);
    // The engine refuses every shot once the outcome is decided; 0.6 s later the latch is gone.
    const outcome = rig!.state.outcome;
    rig!.state.outcome = 'lost';
    await frames(72);
    rig!.state.outcome = outcome;
    expect(await frames(60)).toBe(0);
  });
});
