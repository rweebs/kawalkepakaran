// The war's still cards: a told day of the campaign (its drawing, title and two lines, then the next day), and the intro of
// a played day (its two lines and its boss's, with the controls). The drawing is shapes only: no text, no image file.
import type { Locale } from '../../i18n';
import { WAR_COPY } from '../../lib/bowobharata-war/copy';

/** The days that are played, and the boss each one ends with. */
export const BOSS_OF = { 10: 'bhishma', 14: 'jayadratha', 17: 'karna' } as const;
export type BattleDay = keyof typeof BOSS_OF;

/**
 * A day's drawing: the field at the hour the day's story turns, the sun lower each day, and the two hosts' banners. The
 * same shapes for every day, placed by `n`, so no two neighbouring days look alike.
 */
export function DayArt({ n }: { n: number }) {
  const sunX = 18 + ((n - 1) * 124) / 17;
  const sunY = 22 + ((n - 1) % 6) * 3;
  const left = 2 + (n % 3);
  const right = 2 + ((n + 1) % 4);
  return (
    <svg className="bw-art" data-day-art="" viewBox="0 0 160 90" aria-hidden="true" focusable="false">
      <rect className="bw-art__sky" x="0" y="0" width="160" height="90" />
      <circle className="bw-art__sun" cx={sunX} cy={sunY} r="9" />
      <path className="bw-art__far" d={`M0 62 Q40 ${52 + (n % 5)} 80 60 T160 ${56 + (n % 4)} V90 H0 Z`} />
      <path className="bw-art__field" d="M0 70 Q80 64 160 70 V90 H0 Z" />
      {Array.from({ length: left }, (_, i) => (
        <path key={`l${i}`} className="bw-art__banner bw-art__banner--near" d={`M${14 + i * 12} 74 V58 l8 3 -8 3`} />
      ))}
      {Array.from({ length: right }, (_, i) => (
        <path key={`r${i}`} className="bw-art__banner bw-art__banner--far" d={`M${146 - i * 12} 74 V58 l-8 3 8 3`} />
      ))}
    </svg>
  );
}

export function DayCard({ locale, n, onNext, onCampaign }: { locale: Locale; n: number; onNext(): void; onCampaign(): void }) {
  const c = WAR_COPY[locale];
  const card = c.dayCards[n];
  return (
    <section className="bw-screen bw-card" aria-labelledby="bw-card-title">
      <DayArt n={n} />
      <p className="bw-kicker">{c.menu.day} {n}</p>
      <h2 id="bw-card-title" className="bw-card__title" tabIndex={-1} data-focus-heading="">{card.title}</h2>
      {card.lines.map((l) => <p key={l}>{l}</p>)}
      <div className="bw-actions">
        <button type="button" className="btn btn-primary" onClick={onNext}>{c.menu.nextDay}</button>
        <button type="button" className="btn" onClick={onCampaign}>{c.pause.campaign}</button>
      </div>
    </section>
  );
}

export function BattleIntro({ locale, n, touch, onFight, onCampaign }: {
  locale: Locale; n: BattleDay; touch: boolean; onFight(): void; onCampaign(): void;
}) {
  const c = WAR_COPY[locale];
  const boss = c.bosses[BOSS_OF[n]];
  return (
    <section className="bw-screen bw-card bw-intro" aria-labelledby="bw-intro-title">
      <DayArt n={n} />
      <p className="bw-kicker">{c.menu.day} {n}</p>
      <h2 id="bw-intro-title" className="bw-card__title" tabIndex={-1} data-focus-heading="">{c.dayCards[n].title}</h2>
      {c.battleIntros[n].map((l) => <p key={l}>{l}</p>)}
      <blockquote className="bw-boss-lines">
        {boss.intro.map((l) => <p key={l}>{l}</p>)}
      </blockquote>
      <ul className="bw-hints">
        {(touch ? [c.hints.touch] : [c.hints.keys, c.hints.pad]).map((h) => <li key={h}>{h}</li>)}
      </ul>
      <div className="bw-actions">
        <button type="button" className="btn btn-primary" onClick={onFight}>{c.menu.continue}</button>
        <button type="button" className="btn" onClick={onCampaign}>{c.pause.campaign}</button>
      </div>
    </section>
  );
}
