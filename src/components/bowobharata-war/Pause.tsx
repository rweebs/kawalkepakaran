// The war's pause panel, over the held battle: back to the field, or back to the day list.
import type { Locale } from '../../i18n';
import { WAR_COPY } from '../../lib/bowobharata-war/copy';

export function Pause({ locale, onResume, onCampaign }: { locale: Locale; onResume(): void; onCampaign(): void }) {
  const p = WAR_COPY[locale].pause;
  return (
    <section className="bw-screen bw-panel" role="dialog" aria-modal="true" aria-labelledby="bw-pause-title">
      <h2 id="bw-pause-title">{p.title}</h2>
      <div className="bw-actions">
        <button type="button" className="btn btn-primary" onClick={onResume} autoFocus>{p.resume}</button>
        <button type="button" className="btn" onClick={onCampaign}>{p.campaign}</button>
      </div>
    </section>
  );
}
