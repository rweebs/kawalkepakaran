// The war's HUD, in the DOM over the canvas: the chariot's endurance, the Brahmastra's charge ring, the Chakra's state, the
// boss's bar with a calm "open" marker while his guard is down, and the sun on the day it sets. Every gauge is one stroke
// whose length eases (the CSS transition), so nothing jumps or flashes. The reticle is apart: the island moves it every
// frame through its ref, never through React state.
import { memo, type Ref } from 'react';
import type { Locale } from '../../i18n';
import { WAR_COPY } from '../../lib/bowobharata-war/copy';
import type { WarHud } from '../../lib/bowobharata-war/world/runtime';

const unit = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
/** The stroke's offset for a fraction filled: the part of its 100 units left empty, to a tenth. */
const offsetOf = (f: number) => Math.round((1 - unit(f)) * 1000) / 10;

/** A straight gauge: its track and its fill. */
function Bar({ name, frac }: { name: string; frac: number }) {
  return (
    <svg className="bw-hud__bar" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <line className="bw-hud__track" x1="0" y1="3" x2="100" y2="3" />
      <line className="bw-hud__fill" data-bar={name} x1="0" y1="3" x2="100" y2="3" pathLength={100} strokeDasharray="100 100" strokeDashoffset={offsetOf(frac)} />
    </svg>
  );
}

export const Hud = memo(function Hud({ locale, hud }: { locale: Locale; hud: WarHud }) {
  const c = WAR_COPY[locale].hud;
  const hpFrac = hud.hpMax > 0 ? hud.hp / hud.hpMax : 0;
  return (
    <div className="bw-hud">
      <div className="bw-hud__hp" data-hud="hp" role="meter" aria-label={c.hp} aria-valuemin={0} aria-valuemax={hud.hpMax} aria-valuenow={Math.round(hud.hp)}>
        <span className="bw-hud__name">{c.hp}</span>
        <Bar name="hp" frac={hpFrac} />
      </div>
      <div className="bw-hud__brahmastra" data-hud="brahmastra" {...(hud.brahmastraReady ? { 'data-ready': '' } : {})}
        role="meter" aria-label={c.brahmastra} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(unit(hud.brahmastra) * 100)}>
        <svg className="bw-hud__ring" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
          <circle className="bw-hud__track" cx="20" cy="20" r="16" />
          <circle className="bw-hud__fill" data-ring="brahmastra" cx="20" cy="20" r="16" pathLength={100} strokeDasharray="100 100" strokeDashoffset={offsetOf(hud.brahmastra)} />
        </svg>
        <span className="bw-hud__name">{c.brahmastra}</span>
      </div>
      <div className="bw-hud__chakra" data-hud="chakra" data-chakra={hud.chakra}>
        <span className="bw-hud__name">{c.chakra}</span>
        <span className="bw-hud__state">{c.chakraStates[hud.chakra]}</span>
      </div>
      {hud.boss !== null && (
        <div className="bw-hud__boss" data-hud="boss" role="meter" aria-label={c.boss} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(unit(hud.boss) * 100)}>
          <span className="bw-hud__name">{c.boss}</span>
          <Bar name="boss" frac={hud.boss} />
          {hud.vulnerable && <span className="bw-hud__open">{c.bossOpen}</span>}
        </div>
      )}
      {hud.sun !== null && (
        <div className="bw-hud__sun" data-hud="sun" role="meter" aria-label={c.sun} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(unit(hud.sun) * 100)}>
          <svg className="bw-hud__arc" viewBox="0 0 44 24" aria-hidden="true" focusable="false">
            <path className="bw-hud__track" d="M4 22 A18 18 0 0 1 40 22" />
            <path className="bw-hud__fill" data-bar="sun" d="M4 22 A18 18 0 0 1 40 22" pathLength={100} strokeDasharray="100 100" strokeDashoffset={offsetOf(hud.sun)} />
          </svg>
          <span className="bw-hud__name">{c.sun}</span>
        </div>
      )}
    </div>
  );
});

/** The aim's mark: a layer the size of the stage, which the island translates by the aim's ndc (half its size per unit). */
export function Reticle({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div className="bw-reticle" ref={ref} hidden aria-hidden="true">
      <span className="bw-reticle__mark" />
    </div>
  );
}
