// The war's touch controls, over the stage: the left thumb steers (with Laju and Dodge beside it), a finger on the right
// half aims and looses an arrow as it lifts, and two buttons hold the Brahmastra and the Chakra. The pointer table writes
// one WarTouch that the island reads each frame; nothing here renders per frame.
import { useEffect, useMemo, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { Locale } from '../../i18n';
import { WAR_COPY } from '../../lib/bowobharata-war/copy';
import type { WarTouch } from '../../lib/bowobharata-war/input';

export type WarControl = 'steer' | 'aim' | 'laju' | 'dodge' | 'brahmastra' | 'chakra';
type Point = { x: number; y: number };
type Button = Exclude<WarControl, 'steer' | 'aim'>;
/** The WarTouch switch each button holds. */
const FIELD = { laju: 'boost', dodge: 'drift', brahmastra: 'brahmastra', chakra: 'chakra' } as const satisfies Record<Button, keyof WarTouch>;

/**
 * The fingers on the controls, one per control, written into `t`. The steer finger's travel is in px from where it landed;
 * the aim finger's point is in ndc. When the aim finger lifts, `fire` is set (the island holds it until the engine reports
 * the shot) and the aim stays where the finger was, so the shot and the reticle stay there too.
 */
export function warPointers(t: WarTouch) {
  const held = new Map<number, WarControl>();
  let steerFrom = 0;
  const taken = (c: WarControl) => [...held.values()].includes(c);
  return {
    /** A finger lands on `c`; false when the finger or the control is already held. */
    down(c: WarControl, id: number, at?: Point): boolean {
      if (held.has(id) || taken(c)) return false;
      held.set(id, c);
      if (c === 'steer') {
        steerFrom = at?.x ?? 0;
        t.steerDx = 0;
      } else if (c === 'aim') {
        if (at) t.aimNdc = { x: at.x, y: at.y };
      } else t[FIELD[c]] = true;
      return true;
    },
    move(id: number, at: Point): void {
      const c = held.get(id);
      if (c === 'steer') t.steerDx = at.x - steerFrom;
      else if (c === 'aim') t.aimNdc = { x: at.x, y: at.y };
    },
    /**
     * A finger lifts (`fire` true) or is taken away (`fire` false: a pointercancel or a lost capture, the system took the
     * finger), so only a real lift looses the aim finger's arrow; false when it held nothing.
     */
    up(id: number, fire = true): boolean {
      const c = held.get(id);
      if (c === undefined) return false;
      held.delete(id);
      if (c === 'steer') t.steerDx = null;
      else if (c === 'aim') t.fire ||= fire;
      else t[FIELD[c]] = false;
      return true;
    },
    /** Every finger let go at once (the page lost focus), firing nothing. */
    clear(): void {
      held.clear();
      Object.assign(t, { steerDx: null, fire: false, brahmastra: false, chakra: false, boost: false, drift: false });
    },
  };
}

const clamp1 = (v: number) => Math.min(1, Math.max(-1, v));

interface Props {
  locale: Locale;
  touch: WarTouch;
  /** The stage's box on screen, which the aim's ndc is taken in. */
  area(): DOMRect | null;
}

export function TouchControls({ locale, touch, area }: Props) {
  const c = WAR_COPY[locale].hud;
  const table = useMemo(() => warPointers(touch), [touch]);
  const [lit, setLit] = useState<Partial<Record<WarControl, true>>>({});

  useEffect(() => {
    const letGoAll = () => {
      table.clear();
      setLit({});
    };
    const onVisibility = () => { if (document.hidden) letGoAll(); };
    window.addEventListener('blur', letGoAll);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', letGoAll);
      document.removeEventListener('visibilitychange', onVisibility);
      table.clear();
    };
  }, [table]);

  const ndc = (e: ReactPointerEvent<HTMLElement>): Point | undefined => {
    const r = area();
    if (!r || !(r.width > 0 && r.height > 0)) return undefined;
    return { x: clamp1(((e.clientX - r.left) / r.width) * 2 - 1), y: clamp1(1 - ((e.clientY - r.top) / r.height) * 2) };
  };
  const pointOf = (k: WarControl, e: ReactPointerEvent<HTMLElement>) => (k === 'aim' ? ndc(e) : { x: e.clientX, y: e.clientY });

  const hold = (k: WarControl) => {
    const release = (fire: boolean) => (e: ReactPointerEvent<HTMLElement>) => {
      if (!table.up(e.pointerId, fire)) return;
      setLit(({ [k]: _gone, ...rest }) => rest);
    };
    const letGo = release(true);
    const takenAway = release(false);
    return {
      onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
        // A mouse on a zone is the player leaving the touch mode (the island's call), never a finger.
        if (e.pointerType === 'mouse') return;
        e.preventDefault();
        if (!table.down(k, e.pointerId, pointOf(k, e))) return;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a pointer that is already gone */ }
        setLit((l) => ({ ...l, [k]: true }));
      },
      onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
        if (e.pointerType === 'mouse') return;
        const at = pointOf(k, e);
        if (at) table.move(e.pointerId, at);
      },
      onPointerUp: letGo,
      onPointerCancel: takenAway,
      onLostPointerCapture: takenAway,
      onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(),
    };
  };
  const held = (k: WarControl) => (lit[k] ? { 'data-held': '' } : {});
  const button = (k: Button, label: string) => (
    <button type="button" className={`bw-touch__btn bw-touch__btn--${k}`} aria-label={label} {...held(k)} {...hold(k)}>
      {label}
    </button>
  );

  return (
    <div className="bw-touch">
      <div className="bw-touch__steer" role="group" aria-label={c.steer} {...held('steer')} {...hold('steer')} />
      <div className="bw-touch__aim" aria-hidden="true" {...hold('aim')} />
      {button('laju', c.laju)}
      {button('dodge', c.dodge)}
      {button('brahmastra', c.brahmastra)}
      {button('chakra', c.chakra)}
    </div>
  );
}
