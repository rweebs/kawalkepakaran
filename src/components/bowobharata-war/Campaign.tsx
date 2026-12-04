// The war's campaign screen: the dice prologue, then the eighteen days on one strip. A day opens once the day before it is
// cleared (campaign.ts's isOpen); day 18 stands for the three battles this release does not play, named from the copy.
import type { Locale } from '../../i18n';
import { DAYS, isOpen, type WarSave } from '../../lib/bowobharata-war/campaign';
import { WAR_COPY } from '../../lib/bowobharata-war/copy';

interface Props {
  locale: Locale;
  save: WarSave;
  /** False when the browser has no WebGL: the strip still works, and the note says the battles cannot be shown. */
  webgl: boolean;
  onPrologue(): void;
  onDay(n: number): void;
}

export function Campaign({ locale, save, webgl, onPrologue, onDay }: Props) {
  const c = WAR_COPY[locale];
  return (
    <section className="bw-screen bw-campaign" aria-labelledby="bw-campaign-title">
      <h2 id="bw-campaign-title" className="bw-title" tabIndex={-1} data-focus-heading="">{c.menu.campaign}</h2>
      {!webgl && <p className="bw-note" role="note">{c.noWebgl}</p>}
      <ol className="bw-strip">
        <li className="bw-strip__entry bw-strip__entry--prologue" data-prologue="">
          <button type="button" className="btn bw-strip__open" onClick={onPrologue}>
            {c.menu.prologue}
            {save.cleared >= 0 && <span className="bw-strip__done" aria-hidden="true" />}
          </button>
        </li>
        {DAYS.map((d) => {
          const title = c.dayCards[d.n]?.title ?? '';
          const label = `${c.menu.day} ${d.n}`;
          if (d.kind === 'coming') {
            return (
              <li key={d.n} className="bw-strip__entry bw-strip__entry--coming" data-day={d.n} data-coming="">
                <div className="bw-strip__coming">
                  <span className="bw-strip__n">{label}</span>
                  <span className="bw-strip__name">{title}</span>
                  <span className="bw-strip__tag">{c.menu.coming}</span>
                  <ul className="bw-strip__later">
                    {c.comingBattles.map((b) => <li key={b}>{b}</li>)}
                  </ul>
                </div>
              </li>
            );
          }
          const open = isOpen(save, d.n);
          const best = d.kind === 'battle' ? save.best[d.battle] : undefined;
          return (
            <li key={d.n} className={`bw-strip__entry bw-strip__entry--${d.kind}`} data-day={d.n} {...(open ? {} : { 'data-locked': '' })}>
              <button type="button" className="btn bw-strip__open" disabled={!open} onClick={() => onDay(d.n)}>
                <span className="bw-strip__n">{label}</span>
                <span className="bw-strip__name">{title}</span>
                {!open && <span className="bw-strip__tag">{c.menu.locked}</span>}
                {best !== undefined && <span className="bw-strip__best">{c.results.best}: {best}</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
