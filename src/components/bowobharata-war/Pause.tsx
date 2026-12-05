// The war's pause panel, over the held battle: back to the field, or back to the day list.
import type { Locale } from '../../i18n';
import { WAR_COPY } from '../../lib/bowobharata-war/copy';
import { usePanelKeys } from './panelKeys';

export function Pause({ locale, onResume, onCampaign }: { locale: Locale; onResume(): void; onCampaign(): void }) {
  const p = WAR_COPY[locale].pause;
  // Resume takes the focus as the panel opens; no Space or Enter held from the battle presses a button.
  const { primary, keys } = usePanelKeys();
  return (
    <section className="bw-screen bw-panel" role="dialog" aria-labelledby="bw-pause-title">
      <h2 id="bw-pause-title">{p.title}</h2>
      <div className="bw-actions">
        <button type="button" className="btn btn-primary" ref={primary} onClick={onResume} {...keys}>{p.resume}</button>
        <button type="button" className="btn" onClick={onCampaign} {...keys}>{p.campaign}</button>
      </div>
    </section>
  );
}
