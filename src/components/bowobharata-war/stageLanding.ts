// A battle that starts or is tried again brings its stage up under the site's sticky nav (the stage's scroll margin), so
// the HUD, the Pause button and the whole steer zone are in view: the field takes every touch (touch-action: none), so a
// player could not drag the page there from the stage. Instant, so reduced motion is respected. Not on the page's first
// render, not on a resume (the stage takes the focus there without a scroll), and not on any other screen.
// The nav's height differs with the width (one row or two, about 69 to 105 px), so it is measured into --bw-nav-h on the
// island's root, on mount and on every resize: the scroll margin and the landscape stage's height read it.
import { useEffect, useRef, type RefObject } from 'react';

/** The options the stage is scrolled with. */
export const STAGE_LANDING: ScrollIntoViewOptions = { block: 'start', inline: 'nearest', behavior: 'auto' };

/** Returns `land()`: the next commit scrolls the stage in, once. Call it where a battle starts or is retried. */
export function useStageLanding(stage: RefObject<HTMLElement | null>, root: RefObject<HTMLElement | null>): () => void {
  const due = useRef(false);
  useEffect(() => {
    const measure = () => {
      const nav = document.querySelector('.nav');
      const h = Math.ceil(nav?.getBoundingClientRect().height ?? 0);
      if (h > 0) root.current?.style.setProperty('--bw-nav-h', `${h}px`);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
    // The root is the island's own element, there from the first commit to the unmount.
  }, []);
  // No dependencies: it runs after every commit and does nothing unless a landing is due.
  useEffect(() => {
    if (!due.current) return;
    due.current = false;
    stage.current?.scrollIntoView(STAGE_LANDING);
  });
  return () => {
    due.current = true;
  };
}
