// The prologue: the dice game of Hastinapura in its hall. Eight rounds, each with its stake; the player throws and loses
// every one (dice.ts rigs them), then the lost line shows in a still card, then the exile. The court's side is never
// named. Without WebGL there is no hall: the same lines come as still cards, one press each.
import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../../i18n';
import { WAR_COPY } from '../../lib/bowobharata-war/copy';
import { DICE_ROUNDS, riggedThrow } from '../../lib/bowobharata-war/dice';
import type { DiceHall } from '../../lib/bowobharata-war/world/dice-hall';

/** The prologue's dice: rounds 0, 1 and 5 throw high (10, 9 and 10 against 12, 10 and 12), so the game feels close. */
export const PROLOGUE_SEED = 18;

/**
 * One round in the hall: its stake token dims, then its rigged dice are thrown. Resolves true once they land, or false
 * when the prologue's session ended meanwhile (the hall's dispose settles a throw under way), so the caller's next steps
 * never run on a prologue that has gone.
 */
export async function throwRound(hall: Pick<DiceHall, 'setStake' | 'throw'>, round: number, session: { cancelled: boolean }): Promise<boolean> {
  hall.setStake(round);
  await hall.throw(riggedThrow(round, PROLOGUE_SEED));
  return !session.cancelled;
}

/**
 * The hall's module, loaded once and shared: a strict-mode remount asks for it again while the first load is under way.
 * Keep it shared: under vitest two concurrent import() calls of one mocked module resolve the second to the real module.
 */
let hallModule: Promise<typeof import('../../lib/bowobharata-war/world/dice-hall')> | null = null;
function loadHall() {
  hallModule ??= import('../../lib/bowobharata-war/world/dice-hall').catch((err: unknown) => {
    hallModule = null;
    throw err;
  });
  return hallModule;
}

interface Props {
  locale: Locale;
  webgl: boolean;
  /** The dice settle at once, and the cards come in without a fade (the CSS). */
  reducedMotion: boolean;
  mobile: boolean;
  /** The exile was read: the prologue is cleared. */
  onDone(): void;
  onCampaign(): void;
}

/** The steps after the eight rounds: the lost card, then the exile. */
const LOST = DICE_ROUNDS;
const EXILE = DICE_ROUNDS + 1;

export function DicePrologue({ locale, webgl, reducedMotion, mobile, onDone, onCampaign }: Props) {
  const c = WAR_COPY[locale];
  /** 0 to 7: the round to throw; then LOST and EXILE. */
  const [step, setStep] = useState(0);
  const [still, setStill] = useState(!webgl);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);
  const hallRef = useRef<DiceHall | null>(null);
  const session = useRef({ cancelled: false });
  /** A throw is under way: a second press is ignored until it lands. */
  const busy = useRef(false);
  /** The still card's line, which takes the focus when the card comes. */
  const cardRef = useRef<HTMLParagraphElement>(null);

  // The hall draws on a canvas of its own, made here and removed after its dispose (which loses its context for good).
  useEffect(() => {
    const host = hostRef.current;
    if (still || !host) return;
    const s = { cancelled: false };
    session.current = s;
    const canvas = document.createElement('canvas');
    canvas.className = 'bw-canvas';
    host.appendChild(canvas);
    let hall: DiceHall | undefined;
    const fit = () => {
      const r = canvas.getBoundingClientRect();
      hall?.resize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)));
    };
    const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    (async () => {
      try {
        const { createDiceHall } = await loadHall();
        if (s.cancelled) return;
        hall = createDiceHall(canvas, { mobile, reducedMotion });
        hallRef.current = hall;
        if (sizes) sizes.observe(canvas);
        else window.addEventListener('resize', fit);
        setReady(true);
      } catch {
        if (!s.cancelled) setStill(true);
      }
    })();
    return () => {
      s.cancelled = true;
      sizes?.disconnect();
      window.removeEventListener('resize', fit);
      hall?.dispose();
      hallRef.current = null;
      busy.current = false;
      canvas.parentNode?.removeChild(canvas);
    };
  }, [still, mobile, reducedMotion]);

  const phase = step < DICE_ROUNDS ? 'rounds' : step === LOST ? 'lost' : 'exile';
  useEffect(() => {
    if (phase !== 'rounds') cardRef.current?.focus({ preventScroll: true });
  }, [phase]);

  const onThrow = async () => {
    if (busy.current || step >= DICE_ROUNDS) return;
    const round = step;
    if (still) {
      setStep(round + 1);
      return;
    }
    const hall = hallRef.current;
    if (!hall) return;
    busy.current = true;
    setPending(true);
    if (!(await throwRound(hall, round, session.current))) return;
    busy.current = false;
    setPending(false);
    setStep(round + 1);
  };

  return (
    <section className="bw-screen bw-prologue" aria-labelledby="bw-prologue-title" data-phase={phase}>
      <h2 id="bw-prologue-title" tabIndex={-1} data-focus-heading="">{c.menu.prologue}</h2>
      {!still && <div className="bw-hall" ref={hostRef} />}
      <ol className="bw-stakes" aria-hidden="true">
        {Array.from({ length: DICE_ROUNDS }, (_, i) => (
          <li key={i} className="bw-stakes__step" data-stake-step="" {...(i < step ? { 'data-lost': '' } : i === step ? { 'data-now': '' } : {})} />
        ))}
      </ol>
      {phase === 'rounds' && (
        <>
          <p className="bw-stake" aria-live="polite">{c.diceStakes[step]}</p>
          <div className="bw-actions">
            {/* aria-disabled, not disabled: the button keeps the focus through each throw; the busy ref ignores the presses. */}
            <button type="button" className="btn btn-primary" onClick={onThrow} aria-disabled={!still && (!ready || pending)}>
              {still ? c.menu.continue : c.menu.throw}
            </button>
            <button type="button" className="btn" onClick={onCampaign}>{c.pause.campaign}</button>
          </div>
        </>
      )}
      {phase === 'lost' && (
        <div className="bw-still" key="lost">
          <p tabIndex={-1} ref={cardRef}>{c.diceLost}</p>
          <button type="button" className="btn btn-primary" onClick={() => setStep(EXILE)}>{c.menu.continue}</button>
        </div>
      )}
      {phase === 'exile' && (
        <div className="bw-still" key="exile">
          <p tabIndex={-1} ref={cardRef}>{c.exile}</p>
          <button type="button" className="btn btn-primary" onClick={onDone}>{c.menu.continue}</button>
        </div>
      )}
    </section>
  );
}
