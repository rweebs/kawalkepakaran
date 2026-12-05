// The keys of a panel that opens over a running battle (Results, Pause). Its primary button takes the focus when it
// appears, without scrolling the page. Fire is Space, so a player often still holds it then: the browser sends that
// key's repeats to the new button and clicks it on the release, and the panel would close unseen. So a Space or Enter
// presses a panel button only when its keydown began on that button: a repeat keydown is refused, and a key-up whose
// keydown began elsewhere (or before the button had the focus) is refused. A mouse, a finger or a fresh key still press it.
import { useEffect, useRef, type FocusEvent, type KeyboardEvent, type RefObject } from 'react';

/** 'Space' or 'Enter' for the two keys that press a focused button, null for any other key. */
function pressKey(e: KeyboardEvent): 'Space' | 'Enter' | null {
  if (e.key === 'Enter') return 'Enter';
  if (e.key === ' ' || e.code === 'Space') return 'Space';
  return null;
}

export interface PanelKeys {
  onKeyDown(e: KeyboardEvent<HTMLButtonElement>): void;
  onKeyUp(e: KeyboardEvent<HTMLButtonElement>): void;
  onBlur(e: FocusEvent<HTMLButtonElement>): void;
}

/** The panel's primary button (focused once, on mount, with no scroll) and the key guard every button of the panel spreads. */
export function usePanelKeys(): { primary: RefObject<HTMLButtonElement | null>; keys: PanelKeys } {
  const primary = useRef<HTMLButtonElement | null>(null);
  /** The key whose fresh keydown began on a button of this panel, and that button, until its key-up or a blur. */
  const began = useRef<{ key: 'Space' | 'Enter'; on: EventTarget } | null>(null);
  useEffect(() => {
    primary.current?.focus({ preventScroll: true });
  }, []);
  const keys = useRef<PanelKeys>({
    onKeyDown(e) {
      const k = pressKey(e);
      if (!k) return;
      if (e.repeat) {
        e.preventDefault();
        return;
      }
      began.current = { key: k, on: e.currentTarget };
    },
    onKeyUp(e) {
      const k = pressKey(e);
      if (!k) return;
      const b = began.current;
      began.current = null;
      if (!b || b.key !== k || b.on !== e.currentTarget) e.preventDefault();
    },
    onBlur() {
      began.current = null;
    },
  }).current;
  return { primary, keys };
}
