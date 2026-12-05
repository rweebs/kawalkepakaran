// BOWOBHARATA war mode, the island: Kurukshetra's eighteen days from the epic. The campaign strip, the dice prologue, the
// told days as still cards, and the three played days (10, 14 and 17), where Krishna drives and Arjuna aims. This file
// owns the save, the screens and the input; the battle scene and its runtime (lib/bowobharata-war/world/runtime.ts) are
// loaded on demand, each battle on a canvas of its own. The HUD and every word are DOM; the canvas holds no text. Nobody
// is shown struck: a defeated figure falls and is gone, and the HUD carries no star, radar or five-part meter.
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { Locale } from '../i18n';
import type { KurukshetraScene } from '../lib/bowobharata/KurukshetraScene';
import { speedOf } from '../lib/bowobharata-game/drive';
import { KEYMAP } from '../lib/bowobharata-game/input';
import { DAYS, SAVE_KEY, clear, freshSave, isOpen, parseSave, type WarSave } from '../lib/bowobharata-war/campaign';
import { WAR_COPY } from '../lib/bowobharata-war/copy';
import { scoreOf, type DayId, type WarEvent, type WarInput } from '../lib/bowobharata-war/engine';
import { WAR_KEYS, padReticle, warInput, type WarTouch, type WarView } from '../lib/bowobharata-war/input';
import { WAR } from '../lib/bowobharata-war/tuning';
import type { WarHud, WarRuntime } from '../lib/bowobharata-war/world/runtime';
import { Campaign } from './bowobharata-war/Campaign';
import { BOSS_OF, BattleIntro, DayCard, type BattleDay } from './bowobharata-war/DayCard';
import { DicePrologue } from './bowobharata-war/DicePrologue';
import { Hud, Reticle } from './bowobharata-war/Hud';
import { Pause } from './bowobharata-war/Pause';
import { Results, type Outcome } from './bowobharata-war/Results';
import { useStageLanding } from './bowobharata-war/stageLanding';
import { TouchControls } from './bowobharata-war/TouchControls';
import '../styles/bowobharata-war.css';

type View =
  | { s: 'campaign' }
  | { s: 'prologue' }
  | { s: 'card'; n: number }
  | { s: 'intro'; n: BattleDay }
  /** `key` is the battle's own (a new canvas and seed each time); `lost` once its context is lost or it failed to start. */
  | { s: 'battle'; n: BattleDay; key: number; lost: boolean };

/** What the device offers, read once. `touch` is only where the touch mode starts: the fingers and the mouse switch it. */
interface Env { reduced: boolean; mobile: boolean; touch: boolean }

/** The keys the battle takes from the page, so Space and the arrows do not scroll it. */
const PAGE_KEYS: ReadonlySet<string> = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
/** The keys that play (drive, dodge, fire, the two great weapons): one of them takes the player out of the touch mode.
 * Shift (Laju), the other modifiers, Tab, Escape and the media keys do not. */
const PLAY_KEYS: ReadonlySet<string> = new Set([
  ...KEYMAP.throttle, ...KEYMAP.brake, ...KEYMAP.left, ...KEYMAP.right, ...KEYMAP.drift,
  ...WAR_KEYS.fire.filter((k) => k !== 'Mouse0'), ...WAR_KEYS.brahmastra, ...WAR_KEYS.chakra,
]);
const CENTRE = { x: 0, y: 0 } as const;
/**
 * How long a tap's or a click's shot waits for the bow, in battle seconds: the reload and a margin. The engine steps in
 * whole 1/60 s substeps and keeps no input of a frame that runs none (any display faster than 60 Hz), and it refuses a shot
 * inside the reload, so a lifted finger or a press is held (latched) until the engine reports the shot, never longer.
 */
const LATCH_S = WAR.gandiva.reload + 0.1;
const DEFAULT_ASPECT = 16 / 9;

function readEnv(): Env {
  const q = (m: string) => {
    try {
      return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(m).matches;
    } catch {
      return false;
    }
  };
  return { reduced: q('(prefers-reduced-motion: reduce)'), mobile: q('(max-width: 700px), (pointer: coarse)'), touch: q('(pointer: coarse)') };
}

/** The stored save, or a fresh one when there is none, it is corrupt, or storage refuses. */
function readSave(): WarSave {
  try {
    return parseSave(globalThis.localStorage?.getItem(SAVE_KEY) ?? null);
  } catch {
    return freshSave();
  }
}
/**
 * This visit's save over the stored one: the larger `cleared` and each larger best. Another tab (the ID and EN pages share
 * the key) may have gone further since this one read it; storage that refuses leaves this visit's own progress.
 */
function latest(mine: WarSave): WarSave {
  let s = clear(readSave(), mine.cleared);
  for (const [day, score] of Object.entries(mine.best)) s = clear(s, mine.cleared, score, day as DayId);
  return s;
}
function writeSave(s: WarSave): void {
  try {
    globalThis.localStorage?.setItem(SAVE_KEY, JSON.stringify(s));
  } catch { /* storage refused: the save lives on for this visit only */ }
}

/** The battle a day plays, from the strip. */
const battleOf = (n: number): DayId | undefined => {
  const d = DAYS[n - 1];
  return d?.kind === 'battle' ? d.battle : undefined;
};

/** The first connected gamepad, or null. */
function firstGamepad(): Gamepad | null {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return null;
    for (const p of Array.from(navigator.getGamepads() ?? [])) if (p && p.connected !== false) return p;
  } catch { /* a browser that refuses */ }
  return null;
}

/** Whether a key went to a text field of the page, which the game leaves alone. */
function typing(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
}

/** The point in `el`'s box as ndc, or null for a box with no size. */
function ndcIn(el: HTMLElement | null, x: number, y: number): { x: number; y: number } | null {
  const r = el?.getBoundingClientRect();
  if (!r || !(r.width > 0 && r.height > 0)) return null;
  return { x: ((x - r.left) / r.width) * 2 - 1, y: 1 - ((y - r.top) / r.height) * 2 };
}

/** What the runtime's callbacks and the window's listeners read: this render's state and handlers. */
interface Live {
  playing: boolean;
  paused: boolean;
  setPause(p: boolean): void;
  /** The pad's Start (button 9): a press toggles the pause, once per press. */
  padStart(pad: Gamepad | null): void;
  readInput(view: WarView, dt: number, rt: WarRuntime | undefined): WarInput;
  onEvents(events: readonly WarEvent[], rt: WarRuntime | undefined): void;
}

export default function BowobharataWar({ locale }: { locale: Locale }) {
  const c = WAR_COPY[locale];
  const [env] = useState(readEnv);
  const [webgl, setWebgl] = useState(() => 'WebGLRenderingContext' in globalThis);
  const [save, setSave] = useState(readSave);
  const [view, setView] = useState<View>({ s: 'campaign' });
  const [hud, setHud] = useState<WarHud | null>(null);
  const [paused, setPaused] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [touch] = useState<WarTouch>(() => ({ steerDx: null, aimNdc: null, fire: false, brahmastra: false, chakra: false, boost: false, drift: false }));
  /** Whether the player plays by touch: state for the screens, and a ref the frame and the pointer stream read. */
  const [touchMode, setTouchMode] = useState(env.touch);
  const touchOn = useRef(env.touch);

  const fieldRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const runtimeRef = useRef<WarRuntime | null>(null);
  const keys = useRef(new Set<string>());
  /** The mouse's or the pad's reticle, in ndc; null until either points. */
  const aim = useRef<{ x: number; y: number } | null>(null);
  const steer = useRef(0);
  const plays = useRef(0);
  const padHeld = useRef(false);
  /** The left mouse button's press, latched until the engine reports the shot (a click inside one frame is held only here). */
  const pressed = useRef(false);
  /** How long the shot latch (the finger's lift or the mouse's press) has waited, in battle seconds. */
  const latchAge = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  /** A battle's start and a retry bring the stage up under the nav. */
  const land = useStageLanding(stageRef, rootRef);

  /** Into or out of the touch mode; state changes only on the switch. Leaving it lets go of every finger's input. */
  const switchTouch = (on: boolean) => {
    if (touchOn.current === on) return;
    touchOn.current = on;
    if (!on) Object.assign(touch, { steerDx: null, aimNdc: null, fire: false, brahmastra: false, chakra: false, boost: false, drift: false });
    setTouchMode(on);
  };

  /** Clears day `n` over the freshest save (see latest) and writes it; returns the save written. */
  const commit = (n: number, score?: number, day?: DayId): WarSave => {
    const next = clear(latest(save), n, score, day);
    writeSave(next);
    setSave(next);
    return next;
  };
  /** Lets go of a pending shot: the finger's lift and the mouse's press. */
  const unlatch = () => {
    touch.fire = false;
    pressed.current = false;
    latchAge.current = 0;
  };
  /** Every way out of a battle (and between the still screens) comes here: the pause belongs to the battle that is gone. */
  const leave = (v: View) => {
    setPaused(false);
    setView(v);
  };
  const toCampaign = () => leave({ s: 'campaign' });
  /** To day `n`'s screen; a day that `s` (the save just written, else this render's) has not opened goes nowhere. */
  const toDay = (n: number, s: WarSave = save) => {
    const d = DAYS[n - 1];
    if (!d || d.kind === 'coming') leave({ s: 'campaign' });
    else if (!isOpen(s, n)) return;
    else if (d.kind === 'card') leave({ s: 'card', n });
    else leave({ s: 'intro', n: n as BattleDay });
  };
  const fight = (n: BattleDay) => {
    plays.current += 1;
    setHud(null);
    setOutcome(null);
    aim.current = null;
    touch.aimNdc = null;
    steer.current = 0;
    unlatch();
    land();
    setView({ s: 'battle', n, key: plays.current, lost: false });
  };

  const live = useRef<Live>(null!);
  live.current = {
    playing: view.s === 'battle' && !view.lost && webgl && outcome === null,
    paused,
    setPause: (p) => {
      const runtime = runtimeRef.current;
      if (!runtime) return;
      runtime.pause(p);
      keys.current.clear();
      unlatch();
      setPaused(p);
      // A resume by the button, Escape or the pad's Start lands on the stage, not on the page's body.
      if (!p) stageRef.current?.focus({ preventScroll: true });
    },
    padStart: (pad) => {
      const down = pad?.buttons[9]?.pressed === true;
      const press = down && !padHeld.current;
      padHeld.current = down;
      if (press && live.current.playing) live.current.setPause(!live.current.paused);
    },
    readInput: (v: WarView, dt: number, rt: WarRuntime | undefined) => {
      const pad = firstGamepad();
      live.current.padStart(pad);
      if (pad) {
        const from = aim.current ?? CENTRE;
        const next = padReticle(pad.axes, from, dt);
        if (aim.current || next.x !== from.x || next.y !== from.y) aim.current = next;
      }
      const st = rt?.state();
      const input = warInput(
        { keys: keys.current, pad: pad ?? undefined, touch: touchOn.current ? touch : undefined, reticle: aim.current },
        v,
        { steer: steer.current },
        dt,
        st ? speedOf(st.car) : 0,
      );
      steer.current = input.drive.steer;
      // The latch holds until onEvents sees the shot; one that waits past the reload is dropped, so no shot comes late.
      const fire = input.fire || pressed.current;
      if (touch.fire || pressed.current) {
        latchAge.current += dt;
        if (latchAge.current > LATCH_S) unlatch();
      }
      // The reticle at the point the aim was cast through, every frame, straight on the element.
      const at = (touchOn.current ? touch.aimNdc : null) ?? aim.current;
      const el = reticleRef.current;
      if (el) {
        el.hidden = at === null;
        if (at) el.style.transform = `translate(${at.x * 50}%, ${-at.y * 50}%)`;
      }
      return fire === input.fire ? input : { ...input, fire };
    },
    onEvents: (events, rt) => {
      if (events.some((e) => e.type === 'shot')) unlatch();
      if (view.s !== 'battle' || outcome !== null) return;
      for (const e of events) {
        if (e.type === 'lost') {
          setOutcome({ kind: e.reason });
          return;
        }
        if (e.type !== 'won') continue;
        const day = battleOf(view.n);
        const st = rt?.state();
        const score = st ? scoreOf(st) : e.score;
        const next = commit(view.n, score, day);
        setOutcome({ kind: 'won', score, best: (day && next.best[day]) ?? score, boss: BOSS_OF[view.n] });
        return;
      }
    },
  };

  // The keyboard and the mouse button, held while a battle plays; Escape pauses it and resumes it.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const l = live.current;
      // A key with Meta, Ctrl or Alt is the browser's or the system's (Meta+A, Alt+ArrowLeft): it neither plays nor is held back.
      if (!l.playing || typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        if (!e.repeat) l.setPause(!l.paused);
        return;
      }
      if (l.paused) return;
      if (PAGE_KEYS.has(e.code)) e.preventDefault();
      keys.current.add(e.code);
      if (PLAY_KEYS.has(e.code)) switchTouch(false);
    };
    // The touch mode follows the pointer the player uses: a finger turns it on, the mouse turns it off.
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && e.type === 'pointerdown') switchTouch(true);
      else if (e.pointerType === 'mouse') switchTouch(false);
    };
    const onKeyUp = (e: KeyboardEvent) => keys.current.delete(e.code);
    const onPointerUp = (e: PointerEvent) => { if (e.button === 0) keys.current.delete('Mouse0'); };
    const release = () => {
      keys.current.clear();
      pressed.current = false;
    };
    const onVisibility = () => {
      release();
      const l = live.current;
      if (document.hidden && l.playing && !l.paused) l.setPause(true);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('pointermove', onPointer);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('pointermove', onPointer);
    };
    // The handlers read the island through refs (live, touchOn) and its setters, which never change.
  }, []);

  // While paused the runtime reads no input, so the pad's Start is polled here, once a frame, until the resume.
  const padPoll = paused && live.current.playing && typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function';
  useEffect(() => {
    if (!padPoll) return;
    let raf = 0;
    const poll = () => {
      live.current.padStart(firstGamepad());
      raf = window.requestAnimationFrame(poll);
    };
    raf = window.requestAnimationFrame(poll);
    return () => window.cancelAnimationFrame(raf);
  }, [padPoll]);

  // Focus follows a new screen to its heading (Results and Pause focus their first button); the first screen takes none.
  const screenKey = view.s === 'battle' ? `battle-${view.key}-${view.lost}-${webgl}` : view.s === 'card' || view.s === 'intro' ? `${view.s}-${view.n}` : view.s;
  const shown = useRef(screenKey);
  useEffect(() => {
    if (shown.current === screenKey) return;
    shown.current = screenKey;
    rootRef.current?.querySelector<HTMLElement>('[data-focus-heading]')?.focus({ preventScroll: true });
  }, [screenKey]);

  // A battle's scene and runtime, on a canvas made for it and removed after; they live until the battle is left or lost.
  const runKey = view.s === 'battle' && !view.lost && webgl ? view.key : null;
  useEffect(() => {
    const host = fieldRef.current;
    const battle = view.s === 'battle' ? view : null;
    const day = battle ? battleOf(battle.n) : undefined;
    if (runKey === null || !host || !battle || !day) return;
    let disposed = false;
    let scene: KurukshetraScene | undefined;
    let runtime: WarRuntime | undefined;
    const canvas = document.createElement('canvas');
    canvas.className = 'bw-canvas';
    host.appendChild(canvas);
    let aspect = DEFAULT_ASPECT;
    const fit = () => {
      const r = canvas.getBoundingClientRect();
      scene?.resize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)));
    };
    const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    const lose = () => {
      if (!disposed) setView((v) => (v.s === 'battle' && v.key === runKey ? { ...v, lost: true } : v));
    };
    (async () => {
      try {
        const [{ createScene }, { createWarRuntime }] = await Promise.all([
          import('../lib/bowobharata/KurukshetraScene'),
          import('../lib/bowobharata-war/world/runtime'),
        ]);
        if (disposed) return;
        try {
          scene = createScene({ canvas, reducedMotion: false, mobile: env.mobile, onLost: lose, game: true, war: true });
        } catch {
          setWebgl(false);
          return;
        }
        runtime = createWarRuntime(scene, {
          mobile: env.mobile,
          reducedMotion: env.reduced,
          aspect: () => {
            const a = canvas.clientWidth / canvas.clientHeight;
            if (Number.isFinite(a) && a > 0) aspect = a;
            return aspect;
          },
          readInput: (v, dt) => live.current.readInput(v, dt, runtime),
          onHud: (h) => setHud(h),
          onEvents: (e) => live.current.onEvents(e, runtime),
          onError: lose,
          // The runtime already steps the pixel ratio down; this release asks the player nothing more.
          onSlow: () => {},
        });
        runtimeRef.current = runtime;
        fit();
        if (sizes) sizes.observe(canvas);
        else window.addEventListener('resize', fit);
        runtime.start(day, 1009 * battle.n + runKey);
      } catch (err) {
        console.error('BOWOBHARATA: the war battle could not start.', err);
        lose();
      }
    })();
    return () => {
      disposed = true;
      sizes?.disconnect();
      window.removeEventListener('resize', fit);
      runtime?.dispose();
      if (!runtime) scene?.dispose();
      runtimeRef.current = null;
      keys.current.clear();
      canvas.parentNode?.removeChild(canvas);
    };
    // The battle's key alone restarts it: its day and seed come with the key.
  }, [runKey]);

  const onFieldMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const at = ndcIn(fieldRef.current, e.clientX, e.clientY);
    if (at) aim.current = at;
  };
  const onFieldDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !live.current.playing || paused) return;
    onFieldMove(e);
    keys.current.add('Mouse0');
    pressed.current = true;
    latchAge.current = 0;
  };

  let screen;
  if (view.s === 'campaign') {
    screen = <Campaign locale={locale} save={save} webgl={webgl} onPrologue={() => setView({ s: 'prologue' })} onDay={toDay} />;
  } else if (view.s === 'prologue') {
    screen = (
      <DicePrologue
        locale={locale}
        webgl={webgl}
        reducedMotion={env.reduced}
        mobile={env.mobile}
        onDone={() => {
          commit(0);
          toCampaign();
        }}
        onCampaign={toCampaign}
      />
    );
  } else if (view.s === 'card') {
    const n = view.n;
    screen = (
      <DayCard
        key={n}
        locale={locale}
        n={n}
        onNext={() => {
          toDay(n + 1, commit(n));
        }}
        onCampaign={toCampaign}
      />
    );
  } else if (view.s === 'intro') {
    screen = <BattleIntro key={view.n} locale={locale} n={view.n} touch={touchMode} onFight={() => fight(view.n)} onCampaign={toCampaign} />;
  } else if (!webgl || view.lost) {
    const n = view.n;
    screen = (
      <section className="bw-screen bw-panel" aria-labelledby="bw-fallback-title">
        <h2 id="bw-fallback-title" tabIndex={-1} data-focus-heading="">{c.menu.day} {n}: {c.dayCards[n].title}</h2>
        {/* A lost context is no browser that cannot: entering the day again makes a new scene. */}
        <p>{webgl ? c.lostContext : c.noWebgl}</p>
        <div className="bw-actions">
          {/* Without WebGL the day cannot be played, so its story moves on as a card's does (no score); a lost context can be tried again. */}
          {!webgl && (
            <button type="button" className="btn btn-primary" onClick={() => toDay(n + 1, commit(n))}>{c.menu.nextDay}</button>
          )}
          <button type="button" className="btn" onClick={toCampaign}>{c.pause.campaign}</button>
        </div>
      </section>
    );
  } else {
    const n = view.n;
    screen = (
      <div className="bw-stage" key={view.key} ref={stageRef} tabIndex={-1} data-input={touchMode ? 'touch' : 'mouse'} {...(paused ? { 'data-paused': '' } : {})}>
        <div className="bw-field" ref={fieldRef} onPointerMove={onFieldMove} onPointerDown={onFieldDown} onContextMenu={(e) => e.preventDefault()} />
        {hud && <Hud locale={locale} hud={hud} />}
        <Reticle ref={reticleRef} />
        {touchMode && !paused && !outcome && <TouchControls locale={locale} touch={touch} area={() => fieldRef.current?.getBoundingClientRect() ?? null} />}
        {!paused && !outcome && (
          <button type="button" className="bw-pausebtn" onClick={() => live.current.setPause(true)}>{c.hud.pause}</button>
        )}
        {paused && !outcome && (
          <Pause
            locale={locale}
            onResume={() => live.current.setPause(false)}
            onCampaign={toCampaign}
          />
        )}
        {outcome && (
          <Results
            locale={locale}
            outcome={outcome}
            onRetry={() => {
              runtimeRef.current?.retry();
              unlatch();
              land();
              setPaused(false);
              setOutcome(null);
            }}
            onContinue={() => toDay(n + 1)}
            onCampaign={toCampaign}
          />
        )}
      </div>
    );
  }

  return (
    <div className="bw-war" data-screen={view.s} ref={rootRef}>
      {screen}
    </div>
  );
}
