// The end of a battle, over the field that keeps running behind it: won (the boss's last lines, the score and the best),
// or the chariot forced from the field, or the sun down first. Won goes on to the next day; any result can be tried again.
import type { Locale } from '../../i18n';
import { WAR_COPY } from '../../lib/bowobharata-war/copy';
import type { BOSS_OF } from './DayCard';
import { usePanelKeys } from './panelKeys';

export type Outcome =
  | { kind: 'won'; score: number; best: number; boss: (typeof BOSS_OF)[keyof typeof BOSS_OF] }
  | { kind: 'fallen' }
  | { kind: 'sunset' };

interface Props { locale: Locale; outcome: Outcome; onRetry(): void; onContinue(): void; onCampaign(): void }

export function Results({ locale, outcome, onRetry, onContinue, onCampaign }: Props) {
  const c = WAR_COPY[locale];
  const r = c.results;
  // The primary button takes the focus as the panel opens; no Space or Enter held from the battle presses a button.
  const { primary, keys } = usePanelKeys();
  if (outcome.kind === 'won') {
    return (
      <section className="bw-screen bw-panel bw-results" aria-labelledby="bw-results-title" data-outcome="won">
        <h2 id="bw-results-title">{r.won}</h2>
        {c.bosses[outcome.boss].defeat.map((l) => <p key={l}>{l}</p>)}
        <dl className="bw-score">
          <div><dt>{r.score}</dt><dd>{outcome.score}</dd></div>
          <div><dt>{r.best}</dt><dd>{outcome.best}</dd></div>
        </dl>
        <div className="bw-actions">
          <button type="button" className="btn btn-primary" ref={primary} onClick={onContinue} {...keys}>{c.menu.continue}</button>
          <button type="button" className="btn" onClick={onRetry} {...keys}>{c.menu.retry}</button>
        </div>
      </section>
    );
  }
  return (
    <section className="bw-screen bw-panel bw-results" aria-labelledby="bw-results-title" data-outcome={outcome.kind}>
      <h2 id="bw-results-title">{outcome.kind === 'fallen' ? r.fallen : r.sunset}</h2>
      <div className="bw-actions">
        <button type="button" className="btn btn-primary" ref={primary} onClick={onRetry} {...keys}>{c.menu.retry}</button>
        <button type="button" className="btn" onClick={onCampaign} {...keys}>{c.pause.campaign}</button>
      </div>
    </section>
  );
}
