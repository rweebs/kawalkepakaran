import { afterEach, beforeAll, beforeEach, describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { Profiler, StrictMode, act, type ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import type { Root } from 'react-dom/client';
import { WAR_COPY } from '../src/lib/bowobharata-war/copy';
import { DAYS, SAVE_KEY } from '../src/lib/bowobharata-war/campaign';
import { riggedThrow, DICE_ROUNDS } from '../src/lib/bowobharata-war/dice';
import { scoreOf, type WarState } from '../src/lib/bowobharata-war/engine';
import type { WarTouch } from '../src/lib/bowobharata-war/input';
import type { WarHud } from '../src/lib/bowobharata-war/world/runtime';
import { bannedIn } from './bowobharata-war-banned';
import { fakePage, type FakeElement, type FakePage } from './bowobharata-game-dom';

// The war island and its screens: their static markup (renderToString), and the island mounted with react-dom/client on
// the small document of bowobharata-game-dom.ts, with the scene, the runtime and the dice hall replaced by fakes that
// record what the island asks of them.

const fx = vi.hoisted(() => ({
  createScene: (() => { throw new Error('unset'); }) as (...a: unknown[]) => unknown,
  createWarRuntime: (() => { throw new Error('unset'); }) as (...a: unknown[]) => unknown,
  createDiceHall: (() => { throw new Error('unset'); }) as (...a: unknown[]) => unknown,
}));
vi.mock('../src/lib/bowobharata/KurukshetraScene', () => ({ createScene: (...a: unknown[]) => fx.createScene(...a) }));
vi.mock('../src/lib/bowobharata-war/world/runtime', () => ({ createWarRuntime: (...a: unknown[]) => fx.createWarRuntime(...a) }));
vi.mock('../src/lib/bowobharata-war/world/dice-hall', () => ({ createDiceHall: (...a: unknown[]) => fx.createDiceHall(...a) }));

import BowobharataWar from '../src/components/BowobharataWar';
import { Campaign } from '../src/components/bowobharata-war/Campaign';
import { BattleIntro, DayCard } from '../src/components/bowobharata-war/DayCard';
import { DicePrologue, PROLOGUE_SEED, throwRound } from '../src/components/bowobharata-war/DicePrologue';
import { Hud, Reticle } from '../src/components/bowobharata-war/Hud';
import { Pause } from '../src/components/bowobharata-war/Pause';
import { Results } from '../src/components/bowobharata-war/Results';
import { TouchControls, warPointers } from '../src/components/bowobharata-war/TouchControls';

const LOCALES = ['id', 'en'] as const;
const noop = () => {};
const ISLAND = 'src/components/BowobharataWar.tsx';
const PROLOGUE = 'src/components/bowobharata-war/DicePrologue.tsx';
const CSS = readFileSync('src/styles/bowobharata-war.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
/** The court's side of the dice game, which no markup names. */
const COURT = /duryodhana|dushasana|duhsasana|dursasana|kaurava|kurawa|dhritarashtra|destarastra|gandhari|karna|shakuni|sengkuni|sakuni|sangkuni/i;

/** `src` as code: comments blanked (newlines kept), strings and template literals read as such. */
function codeOf(src: string): string {
  let out = '';
  let i = 0;
  const blank = (t: string) => t.replace(/[^\n]/g, ' ');
  while (i < src.length) {
    const c = src[i];
    const d = src[i + 1];
    if (c === '/' && d === '/') {
      const end = src.indexOf('\n', i);
      const to = end === -1 ? src.length : end;
      out += blank(src.slice(i, to));
      i = to;
    } else if (c === '/' && d === '*') {
      const end = src.indexOf('*/', i + 2);
      const to = end === -1 ? src.length : end + 2;
      out += blank(src.slice(i, to));
      i = to;
    } else if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < src.length && src[j] !== c) j += src[j] === '\\' ? 2 : 1;
      out += src.slice(i, j + 1);
      i = j + 1;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}
const code = (f: string) => codeOf(readFileSync(f, 'utf8'));

/** The bodies of every `return () => { ... }` in `src`, braces balanced. */
function cleanups(src: string): string[] {
  const out: string[] = [];
  for (const m of src.matchAll(/return \(\) => \{/g)) {
    let depth = 0;
    const from = m.index! + m[0].length - 1;
    for (let j = from; j < src.length; j++) {
      if (src[j] === '{') depth++;
      else if (src[j] === '}' && --depth === 0) {
        out.push(src.slice(from + 1, j));
        break;
      }
    }
  }
  return out;
}

/** The body of the first `name(...) => {` or `name: (...) => {` arrow in `src`, braces balanced. */
function arrowBody(src: string, name: string): string {
  const m = new RegExp(`${name}:\\s*\\([^)]*\\)\\s*=>\\s*\\{`).exec(src);
  if (!m) return '';
  let depth = 0;
  const from = m.index + m[0].length - 1;
  for (let j = from; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}' && --depth === 0) return src.slice(from + 1, j);
  }
  return '';
}

/** The opening tag of the strip's entry for day `n`. */
const dayTag = (html: string, n: number) => html.match(new RegExp(`<li[^>]*data-day="${n}"[^>]*>`))?.[0] ?? '';

const store = new Map<string, string>();
function stubStorage(o: { throws?: boolean } = {}) {
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => {
      if (o.throws) throw new Error('denied');
      return store.get(k) ?? null;
    },
    setItem: (k: string, v: string) => {
      if (o.throws) throw new Error('denied');
      store.set(k, String(v));
    },
    removeItem: (k: string) => store.delete(k),
  });
}
const saved = () => JSON.parse(store.get(SAVE_KEY) ?? 'null') as { v: 1; cleared: number; best: Record<string, number> } | null;

const noTouch = (): WarTouch => ({ steerDx: null, aimNdc: null, fire: false, brahmastra: false, chakra: false, boost: false, drift: false });
const HUD: WarHud = { hp: 60, hpMax: 100, brahmastra: 0.25, brahmastraReady: false, chakra: 'winding', boss: 0.5, vulnerable: false, sun: null, defeated: 3 };

// ----- the static markup -----

describe('the campaign screen', () => {
  beforeEach(() => {
    store.clear();
    stubStorage();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('renders the prologue and 18 day entries; day 1 opens with the prologue, day 10 is locked on a fresh save and open after day 9', () => {
    const fresh = renderToString(<Campaign locale="id" save={{ v: 1, cleared: -1, best: {} }} webgl onPrologue={noop} onDay={noop} />);
    expect(fresh.match(/data-prologue/g)).toHaveLength(1);
    expect(fresh.match(/<li[^>]*data-day="/g)).toHaveLength(18);
    expect(fresh).not.toMatch(/<li[^>]*data-prologue[^>]*data-locked/);
    expect(dayTag(fresh, 1)).toContain('data-locked');
    expect(dayTag(fresh, 10)).toContain('data-locked');
    const prologue = renderToString(<Campaign locale="id" save={{ v: 1, cleared: 0, best: {} }} webgl onPrologue={noop} onDay={noop} />);
    expect(dayTag(prologue, 1)).not.toContain('data-locked');
    expect(dayTag(prologue, 2)).toContain('data-locked');
    const nine = renderToString(<Campaign locale="id" save={{ v: 1, cleared: 9, best: {} }} webgl onPrologue={noop} onDay={noop} />);
    expect(dayTag(nine, 10)).not.toContain('data-locked');
    expect(dayTag(nine, 11)).toContain('data-locked');
    // The lock itself is the button's disabled attribute: data-locked only styles the entry.
    const dayButton = (html: string, n: number) => html.match(new RegExp(`<li[^>]*data-day="${n}"[^>]*>\\s*<button[^>]*>`))?.[0] ?? '';
    expect(dayButton(fresh, 10)).toMatch(/\sdisabled=""/);
    expect(dayButton(prologue, 2)).toMatch(/\sdisabled=""/);
    expect(dayButton(nine, 11)).toMatch(/\sdisabled=""/);
    expect(dayButton(nine, 10)).not.toContain('disabled');
    expect(dayButton(prologue, 1)).not.toContain('disabled');
  });

  for (const locale of LOCALES) {
    it(`${locale}: day 18 shows the coming copy and its three battles`, () => {
      const c = WAR_COPY[locale];
      const html = renderToString(<Campaign locale={locale} save={{ v: 1, cleared: 17, best: {} }} webgl onPrologue={noop} onDay={noop} />);
      expect(dayTag(html, 18)).toContain('data-coming');
      expect(html).toContain(esc(c.menu.coming));
      for (const line of c.comingBattles) expect(html).toContain(esc(line));
    });
  }

  it('the island renders the ID and EN copy, each its own', () => {
    const id = renderToString(<BowobharataWar locale="id" />);
    const en = renderToString(<BowobharataWar locale="en" />);
    for (const [html, own, other] of [[id, WAR_COPY.id, WAR_COPY.en], [en, WAR_COPY.en, WAR_COPY.id]] as const) {
      expect(html).toContain(esc(own.menu.campaign));
      expect(html).toContain(esc(own.menu.prologue));
      expect(html).not.toContain(esc(other.menu.campaign));
      expect(html).not.toContain(esc(other.menu.prologue));
    }
  });

  it('a corrupt save, or storage that throws, renders the fresh campaign; {v:1, cleared:9} renders day 10 open', () => {
    store.set(SAVE_KEY, '{not json');
    let html = renderToString(<BowobharataWar locale="id" />);
    expect(html).toContain('data-prologue');
    expect(dayTag(html, 1)).toContain('data-locked');
    expect(dayTag(html, 10)).toContain('data-locked');
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 9, best: {} }));
    html = renderToString(<BowobharataWar locale="id" />);
    expect(dayTag(html, 10)).not.toContain('data-locked');
    stubStorage({ throws: true });
    html = renderToString(<BowobharataWar locale="id" />);
    expect(html).toContain('data-prologue');
    expect(dayTag(html, 1)).toContain('data-locked');
    expect(dayTag(html, 10)).toContain('data-locked');
  });
});

describe('the screens hold no banned word and no h1', () => {
  for (const locale of LOCALES) {
    it(`${locale}: every screen is clean`, () => {
      const screens = [
        renderToString(<Campaign locale={locale} save={{ v: 1, cleared: 17, best: { day10: 120 } }} webgl={false} onPrologue={noop} onDay={noop} />),
        ...DAYS.filter((d) => d.kind === 'card').map((d) => renderToString(<DayCard locale={locale} n={d.n} onNext={noop} onCampaign={noop} />)),
        ...([10, 14, 17] as const).map((n) => renderToString(<BattleIntro locale={locale} n={n} touch={false} onFight={noop} onCampaign={noop} />)),
        renderToString(<DicePrologue locale={locale} webgl={false} reducedMotion={false} mobile={false} onDone={noop} onCampaign={noop} />),
        renderToString(<Pause locale={locale} onResume={noop} onCampaign={noop} />),
        renderToString(<Results locale={locale} outcome={{ kind: 'won', score: 900, best: 900, boss: 'karna' }} onRetry={noop} onContinue={noop} onCampaign={noop} />),
        renderToString(<Results locale={locale} outcome={{ kind: 'fallen' }} onRetry={noop} onContinue={noop} onCampaign={noop} />),
        renderToString(<Results locale={locale} outcome={{ kind: 'sunset' }} onRetry={noop} onContinue={noop} onCampaign={noop} />),
        renderToString(<Hud locale={locale} hud={{ ...HUD, vulnerable: true, sun: 0.4 }} />),
        renderToString(<TouchControls locale={locale} touch={noTouch()} area={() => null} />),
      ];
      for (const html of screens) {
        expect(bannedIn(html)).toEqual([]);
        expect(html).not.toMatch(/<h1/);
      }
    });
  }
});

describe('the HUD', () => {
  it('reads as no GTA meter: no star, no radar, no five segments in one meter', () => {
    for (const locale of LOCALES) {
      const html = renderToString(<Hud locale={locale} hud={{ ...HUD, vulnerable: true, sun: 0.4 }} />);
      expect(html).not.toMatch(/star/i);
      expect(html).not.toMatch(/radar/i);
      expect(html).not.toMatch(/seg/i);
      // Every gauge is one continuous stroke over its track: no drawing holds five shapes or more.
      const svgs = [...html.matchAll(/<svg[\s\S]*?<\/svg>/g)].map((m) => m[0]);
      expect(svgs.length).toBeGreaterThan(0);
      for (const s of svgs) expect(s.match(/<(rect|line|circle|path|polygon|ellipse)\b/g)?.length ?? 0).toBeLessThan(5);
    }
  });

  it('maps the WarHud fields: hp, charge, chakra state, boss bar and its open marker, the sun only with a sun', () => {
    const c = WAR_COPY.en.hud;
    const html = renderToString(<Hud locale="en" hud={HUD} />);
    expect(html).toMatch(/data-hud="hp"[^>]*aria-valuenow="60"/);
    expect(html).toMatch(/data-bar="hp"[^>]*stroke-dashoffset="40"/);
    expect(html).toMatch(/data-ring="brahmastra"[^>]*stroke-dashoffset="75"/);
    expect(html).toMatch(/data-chakra="winding"/);
    expect(html).toContain(esc(c.chakraStates.winding));
    expect(html).toMatch(/data-bar="boss"[^>]*stroke-dashoffset="50"/);
    expect(html).not.toContain(esc(c.bossOpen));
    expect(html).not.toContain('data-hud="sun"');
    const open = renderToString(<Hud locale="en" hud={{ ...HUD, vulnerable: true, brahmastra: 1, brahmastraReady: true, chakra: 'off' }} />);
    expect(open).toContain(esc(c.bossOpen));
    expect(open).toMatch(/data-ring="brahmastra"[^>]*stroke-dashoffset="0"/);
    expect(open).toMatch(/data-hud="brahmastra"[^>]*data-ready/);
    expect(open).toContain(esc(c.chakraStates.off));
    const sun = renderToString(<Hud locale="en" hud={{ ...HUD, sun: 0.3 }} />);
    expect(sun).toMatch(/data-hud="sun"[^>]*aria-valuenow="30"/);
    const noBoss = renderToString(<Hud locale="en" hud={{ ...HUD, boss: null }} />);
    expect(noBoss).not.toContain('data-bar="boss"');
  });

  it('c-island-6: no live region in the HUD; its gauge drawings and the reticle are hidden from assistive tech', () => {
    for (const locale of LOCALES) {
      const html = renderToString(<Hud locale={locale} hud={{ ...HUD, vulnerable: true, sun: 0.4 }} />);
      expect(html).not.toMatch(/aria-live|role="(alert|status|log)"/);
      const svgs = html.match(/<svg[^>]*>/g) ?? [];
      expect(svgs.length).toBeGreaterThanOrEqual(3);
      for (const svg of svgs) expect(svg).toContain('aria-hidden="true"');
    }
    expect(renderToString(<Reticle ref={null} />)).toMatch(/^<div class="bw-reticle"[^>]*aria-hidden="true"/);
    expect(renderToString(<TouchControls locale="en" touch={noTouch()} area={() => null} />)).toMatch(/<div class="bw-touch__aim" aria-hidden="true"/);
  });

  it('eases the bars over at least 0.4 s', () => {
    const bar = CSS.match(/\.bw-hud__fill\s*\{([^}]*)\}/)?.[1] ?? '';
    const t = bar.match(/transition:\s*stroke-dashoffset\s+([\d.]+)s/);
    expect(t).not.toBeNull();
    expect(Number(t![1])).toBeGreaterThanOrEqual(0.4);
  });
});

describe('the touch controls', () => {
  for (const locale of LOCALES) {
    it(`${locale}: the steer zone and the Laju, Dodge, Brahmastra and Chakra buttons carry the copy's labels`, () => {
      const h = WAR_COPY[locale].hud;
      const html = renderToString(<TouchControls locale={locale} touch={noTouch()} area={() => null} />);
      expect(html).toMatch(new RegExp(`class="bw-touch__steer"[^>]*aria-label="${esc(h.steer)}"|aria-label="${esc(h.steer)}"[^>]*class="bw-touch__steer"`));
      for (const label of [h.laju, h.dodge, h.brahmastra, h.chakra]) expect(html).toMatch(new RegExp(`<button[^>]*aria-label="${esc(label)}"`));
    });
  }

  it('each touch button is at least 56 px both ways', () => {
    const body = CSS.match(/\.bw-touch__btn\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(Number(body.match(/min-width:\s*(\d+)px/)?.[1] ?? 0)).toBeGreaterThanOrEqual(56);
    expect(Number(body.match(/min-height:\s*(\d+)px/)?.[1] ?? 0)).toBeGreaterThanOrEqual(56);
  });

  it('the pointer table fills WarTouch: steer travel, the buttons, and an aim that stays at the lift point and fires once', () => {
    const t: WarTouch = { steerDx: null, aimNdc: null, fire: false, brahmastra: false, chakra: false, boost: false, drift: false };
    const p = warPointers(t);
    p.down('steer', 1, { x: 100, y: 0 });
    p.move(1, { x: 130, y: 0 });
    expect(t.steerDx).toBe(30);
    p.down('laju', 2);
    p.down('dodge', 3);
    p.down('brahmastra', 4);
    p.down('chakra', 5);
    expect([t.boost, t.drift, t.brahmastra, t.chakra]).toEqual([true, true, true, true]);
    p.down('aim', 6, { x: 0.2, y: -0.1 });
    expect(t.aimNdc).toEqual({ x: 0.2, y: -0.1 });
    expect(t.fire).toBe(false);
    p.move(6, { x: 0.5, y: 0.4 });
    p.up(6);
    expect(t.aimNdc).toEqual({ x: 0.5, y: 0.4 });
    expect(t.fire).toBe(true);
    for (const id of [1, 2, 3, 4, 5]) p.up(id);
    expect([t.steerDx, t.boost, t.drift, t.brahmastra, t.chakra]).toEqual([null, false, false, false, false]);
    expect(t.aimNdc).toEqual({ x: 0.5, y: 0.4 });
    // A second finger on a held control does not take it over; a pointer the table never saw changes nothing.
    p.down('laju', 7);
    p.down('laju', 8);
    p.up(8);
    expect(t.boost).toBe(true);
    p.up(99);
    expect(t.boost).toBe(true);
  });

  it('e-8: a finger taken away (pointercancel, lost capture) lets go of the aim without firing; a real lift fires', () => {
    const t: WarTouch = { steerDx: null, aimNdc: null, fire: false, brahmastra: false, chakra: false, boost: false, drift: false };
    const p = warPointers(t);
    p.down('aim', 1, { x: 0.1, y: 0.1 });
    expect(p.up(1, false)).toBe(true);
    expect(t.fire).toBe(false);
    expect(p.down('aim', 2, { x: 0.2, y: 0.2 })).toBe(true);
    p.up(2);
    expect(t.fire).toBe(true);
    // A cancel after a lift does not take back the lift's pending shot.
    p.down('aim', 3, { x: 0.3, y: 0.3 });
    p.up(3, false);
    expect(t.fire).toBe(true);
  });
});

describe('the day cards', () => {
  for (const locale of LOCALES) {
    it(`${locale}: every card day has one [data-day-art] with no text, its title, its two lines and the next day`, () => {
      const c = WAR_COPY[locale];
      for (const d of DAYS.filter((d) => d.kind === 'card')) {
        const html = renderToString(<DayCard locale={locale} n={d.n} onNext={noop} onCampaign={noop} />);
        expect(html.match(/data-day-art/g), `day ${d.n}`).toHaveLength(1);
        const art = html.match(/<svg[^>]*data-day-art[^>]*>([\s\S]*?)<\/svg>/)?.[1];
        expect(art, `day ${d.n}`).toBeDefined();
        expect(art!.replace(/<[^>]*>/g, '').trim(), `day ${d.n}`).toBe('');
        expect(art).not.toMatch(/<(text|title|desc|image|foreignObject)/);
        expect(html).toContain(esc(c.dayCards[d.n].title));
        for (const l of c.dayCards[d.n].lines) expect(html).toContain(esc(l));
        expect(html).toContain(esc(c.menu.nextDay));
      }
    });
  }
});

describe('the prologue and the pause panel', () => {
  for (const locale of LOCALES) {
    it(`${locale}: the prologue shows 8 stake steps and its first stake, and names nobody of the court`, () => {
      const html = renderToString(<DicePrologue locale={locale} webgl reducedMotion={false} mobile={false} onDone={noop} onCampaign={noop} />);
      expect(html.match(/data-stake-step/g)).toHaveLength(DICE_ROUNDS);
      expect(html).toContain(esc(WAR_COPY[locale].diceStakes[0]));
      expect(html).not.toMatch(COURT);
    });

    it(`${locale}: the pause panel renders its resume and campaign buttons from the copy`, () => {
      const p = WAR_COPY[locale].pause;
      const html = renderToString(<Pause locale={locale} onResume={noop} onCampaign={noop} />);
      expect(html).toContain(esc(p.title));
      expect(html).toMatch(new RegExp(`<button[^>]*>${esc(p.resume)}</button>`));
      expect(html).toMatch(new RegExp(`<button[^>]*>${esc(p.campaign)}</button>`));
    });
  }

  it('the prologue seed is a constant, and one of its rounds is a near thing', () => {
    const high = Array.from({ length: DICE_ROUNDS }, (_, r) => riggedThrow(r, PROLOGUE_SEED)).filter((t) => t.player[0] + t.player[1] >= 9);
    expect(high.length).toBeGreaterThan(0);
    expect(code(PROLOGUE)).toMatch(/export const PROLOGUE_SEED = \d+;/);
  });
});

describe('the island source', () => {
  const island = code(ISLAND);
  const prologue = code(PROLOGUE);

  it('frees what it made in effect cleanups: the runtime, the scene only without a runtime, the hall', () => {
    expect(cleanups(island).some((b) => b.includes('runtime?.dispose()'))).toBe(true);
    expect(cleanups(island).some((b) => b.includes('if (!runtime) scene?.dispose()'))).toBe(true);
    expect(cleanups(prologue).some((b) => b.includes('hall?.dispose()'))).toBe(true);
    expect(island).toMatch(/let scene: [^;]*;\s*let runtime: [^;]*;/);
  });

  it('creates the battle scene with reducedMotion: false, as a game and war scene', () => {
    expect(island).toMatch(/createScene\(\{[^}]*reducedMotion: false[^}]*game: true, war: true \}\)/);
  });

  it('the pause goes through the runtime alone', () => {
    expect(island).toMatch(/runtime\??\.pause\(/);
    expect(island).not.toMatch(/\.setPaused\(/);
  });

  it('moves the reticle from readInput through a ref, never through state', () => {
    const body = arrowBody(island, 'readInput');
    expect(body).toContain('reticleRef.current');
    expect(body).toMatch(/\.style\.transform = /);
    expect(body).not.toMatch(/\bset[A-Z]\w*\(/);
  });

  it('reads no clock and imports from i18n only its Locale type, and nothing of the case screens', () => {
    const files = [
      ISLAND,
      ...['Campaign', 'DayCard', 'DicePrologue', 'Hud', 'Pause', 'Results', 'TouchControls'].map((n) => `src/components/bowobharata-war/${n}.tsx`),
      ...['panelKeys', 'stageLanding'].map((n) => `src/components/bowobharata-war/${n}.ts`),
    ];
    for (const f of files) {
      const src = code(f);
      expect(src.match(/Date\.now|performance\.now|new Date|setInterval|setTimeout|Math\.random/g) ?? [], f).toEqual([]);
      for (const m of src.matchAll(/import\s+(type\s+)?[^;]*?from\s+'([^']+)'/g)) {
        if (m[2].includes('i18n')) expect(m[1], f).toBe('type ');
        expect(m[2], f).not.toMatch(/^\.\.?\/bowobharata-game|BowobharataGame|\.(png|jpe?g|webp|svg|avif)$/);
      }
    }
    expect(code(ISLAND)).toContain("import '../styles/bowobharata-war.css';");
  });
});

// ----- the island mounted -----

let page: FakePage;
const media = { reduced: false };
let createRoot: typeof import('react-dom/client').createRoot;
let root: Root | null = null;

type Opts = {
  mobile: boolean;
  reducedMotion: boolean;
  readInput(view: unknown, dt: number): { aim: unknown };
  onHud(h: WarHud): void;
  onEvents(e: unknown[]): void;
  aspect(): number;
  onError(): void;
};
interface FakeRuntime { start: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn>; retry: ReturnType<typeof vi.fn>; state: () => unknown; dispose: ReturnType<typeof vi.fn> }
let scenes: { init: { canvas: unknown; reducedMotion: boolean; onLost(): void; war: boolean }; dispose: ReturnType<typeof vi.fn> }[];
let runtimes: { rt: FakeRuntime; opts: Opts }[];
let halls: { canvas: unknown; o: { reducedMotion: boolean }; hall: Record<string, ReturnType<typeof vi.fn>>; land(): void }[];
let warState: Partial<WarState> | null;

function installFakes(o: { hallAuto?: boolean } = {}) {
  scenes = [];
  runtimes = [];
  halls = [];
  fx.createScene = (init) => {
    const s = { init: init as (typeof scenes)[number]['init'], dispose: vi.fn(), resize: vi.fn(), setPaused: vi.fn() };
    scenes.push(s);
    return s;
  };
  fx.createWarRuntime = (_scene, opts) => {
    const rt: FakeRuntime = { start: vi.fn(), pause: vi.fn(), retry: vi.fn(), state: () => warState, dispose: vi.fn() };
    runtimes.push({ rt, opts: opts as Opts });
    return rt;
  };
  fx.createDiceHall = (canvas, ho) => {
    let resolve: (() => void) | null = null;
    const hall = {
      throw: vi.fn(() => new Promise<void>((r) => { resolve = r; if (o.hallAuto) r(); })),
      setStake: vi.fn(),
      resize: vi.fn(),
      // As the real hall: its dispose settles a throw under way.
      dispose: vi.fn(() => { resolve?.(); }),
    };
    halls.push({ canvas, o: ho as { reducedMotion: boolean }, hall, land: () => resolve?.() });
    return hall;
  };
}

async function flush() {
  await act(async () => {
    for (let i = 0; i < 5; i++) await new Promise<void>((r) => setImmediate(r));
  });
}
async function mount(el: ReactElement): Promise<FakeElement> {
  const host = page.doc.createElement('div');
  page.doc.body.appendChild(host);
  root = createRoot(host as unknown as HTMLElement);
  await act(async () => root!.render(el));
  await flush();
  return host;
}
const buttonOf = (host: FakeElement, text: string) => host.querySelectorAll('button').find((b) => b.textContent === text || b.textContent?.includes(text)) ?? null;
async function press(host: FakeElement, text: string) {
  const b = buttonOf(host, text);
  expect(b, `a button "${text}"`).not.toBeNull();
  await act(async () => b!.click());
  await flush();
}
async function pressDay(host: FakeElement, n: number) {
  const b = host.querySelector(`li[data-day="${n}"] button`);
  expect(b, `day ${n}'s button`).not.toBeNull();
  await act(async () => b!.click());
  await flush();
}
async function key(code: string) {
  await act(async () => { page.doc.dispatch(page.win as unknown as FakeElement, 'keydown', { code, key: code, repeat: false }); });
  await flush();
}
/** From the campaign to day 10's battle, on a save that has cleared day 9. */
async function toBattle(locale: 'id' | 'en' = 'en') {
  store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 9, best: {} }));
  const host = await mount(<BowobharataWar locale={locale} />);
  await pressDay(host, 10);
  await press(host, WAR_COPY[locale].menu.continue);
  return host;
}
const text = (host: FakeElement) => host.textContent ?? '';

describe('the island, mounted', () => {
  beforeAll(async () => {
    page = fakePage(media);
    page.install();
    ({ createRoot } = await import('react-dom/client'));
    // The island's import() calls then resolve from the module cache, within flush().
    await Promise.all([
      import('../src/lib/bowobharata/KurukshetraScene'),
      import('../src/lib/bowobharata-war/world/runtime'),
      import('../src/lib/bowobharata-war/world/dice-hall'),
    ]);
  });
  beforeEach(() => {
    store.clear();
    stubStorage();
    vi.stubGlobal('WebGLRenderingContext', class {});
    media.reduced = false;
    warState = { outcome: 'play', hp: 70, defeated: 4, car: { yaw: 0, vx: 0, vz: 0 } as WarState['car'] };
    installFakes();
  });
  afterEach(async () => {
    if (root) await act(async () => root!.unmount());
    root = null;
    for (const c of [...page.doc.body.childNodes]) page.doc.body.removeChild(c);
    page.doc.activeElement = page.doc.body;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('starts the battle on its own canvas, as a war scene, and a second battle gets a new canvas', async () => {
    const host = await toBattle();
    expect(scenes).toHaveLength(1);
    expect(scenes[0].init).toMatchObject({ reducedMotion: false, war: true });
    expect(runtimes[0].rt.start).toHaveBeenCalledWith('day10', expect.any(Number));
    expect(host.querySelectorAll('canvas')).toHaveLength(1);
    await key('Escape');
    await press(host, WAR_COPY.en.pause.campaign);
    expect(runtimes[0].rt.dispose).toHaveBeenCalledTimes(1);
    expect(scenes[0].dispose).not.toHaveBeenCalled();
    expect(host.querySelectorAll('canvas')).toHaveLength(0);
    await pressDay(host, 10);
    await press(host, WAR_COPY.en.menu.continue);
    expect(scenes).toHaveLength(2);
    expect(scenes[1].init.canvas).not.toBe(scenes[0].init.canvas);
    // Each battle has a seed of its own.
    expect(runtimes[1].rt.start.mock.calls[0][1]).not.toBe(runtimes[0].rt.start.mock.calls[0][1]);
    expect(host.querySelectorAll('canvas')).toHaveLength(1);
  });

  it('Escape opens the pause panel and pauses the runtime; resume lets it go', async () => {
    const host = await toBattle();
    const rt = runtimes[0].rt;
    expect(text(host)).not.toContain(WAR_COPY.en.pause.title);
    await key('Escape');
    expect(rt.pause).toHaveBeenLastCalledWith(true);
    expect(text(host)).toContain(WAR_COPY.en.pause.title);
    await press(host, WAR_COPY.en.pause.resume);
    expect(rt.pause).toHaveBeenLastCalledWith(false);
    expect(text(host)).not.toContain(WAR_COPY.en.pause.title);
    expect(scenes[0].dispose).not.toHaveBeenCalled();
  });

  it('a won battle shows the score and the best, and saves the day with its battle', async () => {
    const host = await toBattle();
    const { opts } = runtimes[0];
    warState = { ...warState, outcome: 'won', hp: 55, defeated: 9 };
    const score = scoreOf(warState as WarState);
    // The event carries another number: the panel and the save show scoreOf(state).
    await act(async () => opts.onEvents([{ type: 'hit', unit: 1 }, { type: 'won', score: score + 7 }]));
    expect(text(host)).toContain(WAR_COPY.en.results.won);
    expect(text(host)).toContain(String(score));
    expect(text(host)).not.toContain(String(score + 7));
    expect(saved()).toEqual({ v: 1, cleared: 10, best: { day10: score } });
    expect(runtimes[0].rt.dispose).not.toHaveBeenCalled();
    await press(host, WAR_COPY.en.menu.continue);
    expect(runtimes[0].rt.dispose).toHaveBeenCalledTimes(1);
    expect(text(host)).toContain(WAR_COPY.en.dayCards[11].title);
  });

  it('a fallen battle offers the retry, which goes through the runtime', async () => {
    const host = await toBattle();
    const { rt, opts } = runtimes[0];
    await act(async () => opts.onEvents([{ type: 'lost', reason: 'fallen' }]));
    expect(text(host)).toContain(WAR_COPY.en.results.fallen);
    expect(saved()).toEqual({ v: 1, cleared: 9, best: {} });
    await press(host, WAR_COPY.en.menu.retry);
    expect(rt.retry).toHaveBeenCalledTimes(1);
    expect(text(host)).not.toContain(WAR_COPY.en.results.fallen);
    await act(async () => opts.onEvents([{ type: 'lost', reason: 'sunset' }]));
    expect(text(host)).toContain(WAR_COPY.en.results.sunset);
  });

  for (const locale of LOCALES) {
    it(`U8 ${locale}: a lost context disposes the runtime and shows its own line (not the no-WebGL one) with the way back`, async () => {
      const c = WAR_COPY[locale];
      const host = await toBattle(locale);
      await act(async () => scenes[0].init.onLost());
      await flush();
      expect(runtimes[0].rt.dispose).toHaveBeenCalledTimes(1);
      expect(text(host)).toContain(c.lostContext);
      expect(text(host)).not.toContain(c.noWebgl);
      expect(host.querySelectorAll('canvas')).toHaveLength(0);
      expect(buttonOf(host, c.menu.nextDay)).toBeNull();
      await press(host, c.pause.campaign);
      expect(host.querySelector('li[data-day="10"]')).not.toBeNull();
    });
  }

  it('a runtime that throws still frees its scene, once', async () => {
    fx.createWarRuntime = () => { throw new Error('no'); };
    const host = await toBattle();
    expect(scenes[0].dispose).toHaveBeenCalledTimes(1);
    expect(text(host)).toContain(WAR_COPY.en.lostContext);
  });

  it('a scene that throws, or no WebGL at all, shows the fallback copy', async () => {
    fx.createScene = () => { throw new Error('no webgl'); };
    let host = await toBattle();
    expect(text(host)).toContain(WAR_COPY.en.noWebgl);
    await act(async () => root!.unmount());
    root = null;
    vi.unstubAllGlobals();
    stubStorage();
    installFakes();
    host = await toBattle();
    expect(scenes).toHaveLength(0);
    expect(text(host)).toContain(WAR_COPY.en.noWebgl);
  });

  it('readInput moves the reticle to the mouse and casts the aim through it', async () => {
    const host = await toBattle();
    const field = host.querySelector('.bw-field')!;
    field.rect = { top: 0, left: 0, width: 200, height: 100 };
    await act(async () => { page.doc.dispatch(field, 'pointermove', { clientX: 150, clientY: 25, pointerType: 'mouse' }); });
    const reticle = host.querySelector('.bw-reticle')!;
    expect(reticle.style.transform).toBeUndefined();
    const view = { pose: { pos: { x: 0, y: 6, z: 0 }, look: { x: 10, y: 0, z: 0 } }, fovDeg: 55, aspect: 2, bow: { x: 0, y: 2, z: 0 } };
    const input = runtimes[0].opts.readInput(view, 0.016);
    expect(reticle.style.transform).toBe('translate(25%, -25%)');
    expect(input.aim).not.toBeNull();
  });

  it('aspect() reads the canvas and keeps the last good value for an empty or hidden canvas', async () => {
    await toBattle();
    const canvas = scenes[0].init.canvas as FakeElement & { clientWidth?: number; clientHeight?: number };
    canvas.clientWidth = 300;
    canvas.clientHeight = 100;
    expect(runtimes[0].opts.aspect()).toBe(3);
    canvas.clientHeight = 0;
    expect(runtimes[0].opts.aspect()).toBe(3);
  });

  it('a card day writes its clear and goes on to the next day', async () => {
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 0, best: {} }));
    const host = await mount(<BowobharataWar locale="id" />);
    await pressDay(host, 1);
    await press(host, WAR_COPY.id.menu.nextDay);
    expect(saved()?.cleared).toBe(1);
    expect(text(host)).toContain(WAR_COPY.id.dayCards[2].title);
  });

  it('the prologue: each round stakes then throws the rigged dice; after the eighth, the lost card, then the exile and the save', async () => {
    installFakes({ hallAuto: true });
    const host = await mount(<BowobharataWar locale="en" />);
    await press(host, WAR_COPY.en.menu.prologue);
    const { hall } = halls[0];
    for (let r = 0; r < DICE_ROUNDS; r++) {
      expect(text(host)).toContain(WAR_COPY.en.diceStakes[r]);
      await press(host, WAR_COPY.en.menu.throw);
    }
    expect(hall.setStake.mock.calls.map((c) => c[0])).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(hall.throw.mock.calls.map((c) => c[0])).toEqual(Array.from({ length: DICE_ROUNDS }, (_, r) => riggedThrow(r, PROLOGUE_SEED)));
    expect(text(host)).toContain(WAR_COPY.en.diceLost);
    expect(text(host)).not.toMatch(COURT);
    await press(host, WAR_COPY.en.menu.continue);
    expect(text(host)).toContain(WAR_COPY.en.exile);
    await press(host, WAR_COPY.en.menu.continue);
    expect(hall.dispose).toHaveBeenCalledTimes(1);
    expect(saved()?.cleared).toBe(0);
    expect(host.querySelector('li[data-day="1"]')).not.toBeNull();
  });

  it('without WebGL the prologue is a still sequence of the 8 stakes, the lost line and the exile, with no hall', async () => {
    vi.unstubAllGlobals();
    stubStorage();
    const host = await mount(<BowobharataWar locale="id" />);
    await press(host, WAR_COPY.id.menu.prologue);
    const seen: string[] = [];
    for (let r = 0; r < DICE_ROUNDS; r++) {
      seen.push(WAR_COPY.id.diceStakes.find((s) => text(host).includes(s)) ?? '');
      await press(host, WAR_COPY.id.menu.continue);
    }
    expect(seen).toEqual(WAR_COPY.id.diceStakes);
    expect(text(host)).toContain(WAR_COPY.id.diceLost);
    // Each still card takes the focus to its line, so it is read out where the eye goes.
    expect(page.doc.activeElement?.textContent).toBe(WAR_COPY.id.diceLost);
    await press(host, WAR_COPY.id.menu.continue);
    expect(text(host)).toContain(WAR_COPY.id.exile);
    expect(page.doc.activeElement?.textContent).toBe(WAR_COPY.id.exile);
    expect(halls).toHaveLength(0);
    expect(host.querySelectorAll('canvas')).toHaveLength(0);
  });

  it('a Throw pressed while a throw is pending is ignored', async () => {
    const host = await mount(<BowobharataWar locale="en" />);
    await press(host, WAR_COPY.en.menu.prologue);
    const { hall, land } = halls[0];
    const b = buttonOf(host, WAR_COPY.en.menu.throw)!;
    expect(b.getAttribute('aria-disabled')).toBe('false');
    await act(async () => { b.click(); b.click(); });
    // The pending button keeps its focus: aria-disabled, never disabled.
    expect(b.hasAttribute('disabled')).toBe(false);
    expect(b.getAttribute('aria-disabled')).toBe('true');
    await press(host, WAR_COPY.en.menu.throw);
    expect(hall.throw).toHaveBeenCalledTimes(1);
    expect(hall.setStake).toHaveBeenCalledTimes(1);
    await act(async () => land());
    await flush();
    expect(text(host)).toContain(WAR_COPY.en.diceStakes[1]);
    await press(host, WAR_COPY.en.menu.throw);
    expect(hall.throw).toHaveBeenCalledTimes(2);
  });

  it('under reduced motion the hall is made with reducedMotion: true', async () => {
    media.reduced = true;
    const host = await mount(<BowobharataWar locale="en" />);
    await press(host, WAR_COPY.en.menu.prologue);
    expect(halls[0].o.reducedMotion).toBe(true);
  });

  it('unmounting mid-throw disposes the hall, and the throw lands on a cancelled session', async () => {
    const host = await mount(<BowobharataWar locale="en" />);
    await press(host, WAR_COPY.en.menu.prologue);
    await press(host, WAR_COPY.en.menu.throw);
    await act(async () => root!.unmount());
    root = null;
    expect(halls[0].hall.dispose).toHaveBeenCalledTimes(1);
    expect(host.querySelectorAll('canvas')).toHaveLength(0);
    // The guard itself: a session cancelled before the throw lands reports it, so nothing after the await runs.
    let land = noop;
    const hall = { setStake: vi.fn(), throw: vi.fn(() => new Promise<void>((r) => { land = r; })) };
    const session = { cancelled: false };
    const going = throwRound(hall, 2, session);
    expect(hall.setStake).toHaveBeenCalledWith(2);
    expect(hall.throw).toHaveBeenCalledWith(riggedThrow(2, PROLOGUE_SEED));
    session.cancelled = true;
    land();
    expect(await going).toBe(false);
    const live = { cancelled: false };
    const hall2 = { setStake: vi.fn(), throw: vi.fn(() => Promise.resolve()) };
    expect(await throwRound(hall2, 0, live)).toBe(true);
  });

  it('a strict-mode double mount of the prologue keeps one hall, on the one canvas left in the page', async () => {
    const host = await mount(<StrictMode><BowobharataWar locale="en" /></StrictMode>);
    // The effects' second run in strict mode is no new screen: the page's first screen still takes no focus.
    expect(page.doc.activeElement === page.doc.body).toBe(true);
    await press(host, WAR_COPY.en.menu.prologue);
    const live = halls.filter((h) => h.hall.dispose.mock.calls.length === 0);
    expect(live).toHaveLength(1);
    expect(new Set(halls.map((h) => h.canvas)).size).toBe(halls.length);
    const canvases = host.querySelectorAll('canvas');
    expect(canvases).toHaveLength(1);
    expect(canvases[0]).toBe(live[0].canvas);
    await press(host, WAR_COPY.en.menu.throw);
    expect(live[0].hall.throw).toHaveBeenCalledTimes(1);
  });

  // ----- fix round 1 -----

  /** A frame's input, as the runtime asks for it. */
  const VIEW = { pose: { pos: { x: 0, y: 6, z: 0 }, look: { x: 10, y: 0, z: 0 } }, fovDeg: 55, aspect: 2, bow: { x: 0, y: 2, z: 0 } };
  const frame = () => runtimes[0].opts.readInput(VIEW, 0.016) as unknown as { drive: { throttle: number }; aim: unknown; fire: boolean; snap: boolean };
  async function pointer(target: FakeElement | FakePage['doc'], type: string, pointerType: string, x = 0, y = 0) {
    await act(async () => { page.doc.dispatch(target as FakeElement, type, { pointerType, pointerId: 7, clientX: x, clientY: y, button: 0 }); });
  }
  async function keyUp(code: string) {
    await act(async () => { page.doc.dispatch(page.win as unknown as FakeElement, 'keyup', { code, key: code }); });
  }
  const reticleOf = (host: FakeElement) => host.querySelector('.bw-reticle')!;
  /** The field 200 x 100 at the origin, so (150, 25) is ndc (0.5, 0.5) and (50, 75) is (-0.5, -0.5). */
  const sizeField = (host: FakeElement) => { host.querySelector('.bw-field')!.rect = { top: 0, left: 0, width: 200, height: 100 }; };

  it('F1: a touch-screen laptop starts with the mouse: no cruise, no snap, the mouse reticle, no touch controls', async () => {
    vi.stubGlobal('navigator', { maxTouchPoints: 10 });
    const host = await toBattle();
    sizeField(host);
    expect(host.querySelector('.bw-touch')).toBeNull();
    const idle = frame();
    expect(idle.drive.throttle).toBe(0);
    expect(idle.snap).toBe(false);
    await pointer(host.querySelector('.bw-field')!, 'pointermove', 'mouse', 50, 75);
    frame();
    expect(reticleOf(host).style.transform).toBe('translate(-25%, 25%)');
  });

  it('F1: a finger turns the touch mode on, the mouse turns it off and lets go of the finger\'s aim', async () => {
    const host = await toBattle();
    sizeField(host);
    await pointer(host.querySelector('.bw-field')!, 'pointermove', 'mouse', 50, 75);
    await pointer(host.querySelector('.bw-field')!, 'pointerdown', 'touch', 150, 25);
    expect(host.querySelector('.bw-touch')).not.toBeNull();
    expect(host.querySelector('.bw-stage')!.getAttribute('data-input')).toBe('touch');
    expect(frame().snap).toBe(true);
    await pointer(host.querySelector('.bw-touch__aim')!, 'pointerdown', 'touch', 150, 25);
    frame();
    expect(reticleOf(host).style.transform).toBe('translate(25%, -25%)');
    await pointer(page.doc.body, 'pointermove', 'mouse', 50, 75);
    expect(host.querySelector('.bw-touch')).toBeNull();
    expect(frame().snap).toBe(false);
    expect(reticleOf(host).style.transform).toBe('translate(-25%, 25%)');
    // Back to a finger: its old aim was let go on the way out, so the reticle stays with the mouse.
    await pointer(page.doc.body, 'pointerdown', 'touch');
    expect(frame().snap).toBe(true);
    expect(reticleOf(host).style.transform).toBe('translate(-25%, 25%)');
  });

  it('F1: a play keydown leaves the touch mode', async () => {
    const host = await toBattle();
    await pointer(page.doc.body, 'pointerdown', 'touch');
    expect(host.querySelector('.bw-touch')).not.toBeNull();
    await key('KeyW');
    expect(host.querySelector('.bw-touch')).toBeNull();
    expect(frame().snap).toBe(false);
  });

  it('F1: TouchControls takes no mouse press on its zones or buttons', async () => {
    const t = noTouch();
    const host = await mount(<TouchControls locale="en" touch={t} area={() => ({ top: 0, left: 0, width: 200, height: 100 }) as DOMRect} />);
    await pointer(host.querySelector('.bw-touch__aim')!, 'pointerdown', 'mouse', 150, 25);
    await pointer(host.querySelector('.bw-touch__aim')!, 'pointermove', 'mouse', 160, 25);
    await pointer(host.querySelector('.bw-touch__btn--laju')!, 'pointerdown', 'mouse');
    await pointer(host.querySelector('.bw-touch__steer')!, 'pointerdown', 'mouse', 40, 80);
    expect(t).toEqual(noTouch());
    await pointer(host.querySelector('.bw-touch__btn--laju')!, 'pointerdown', 'touch');
    expect(t.boost).toBe(true);
    // A mouse sliding over the zone a finger holds does not move that finger's aim.
    await pointer(host.querySelector('.bw-touch__btn--laju')!, 'pointerup', 'touch');
    await pointer(host.querySelector('.bw-touch__aim')!, 'pointerdown', 'touch', 150, 25);
    await pointer(host.querySelector('.bw-touch__aim')!, 'pointermove', 'mouse', 50, 75);
    expect(t.aimNdc).toEqual({ x: 0.5, y: 0.5 });
  });

  it('F1: a stream of mouse moves does not render the island again', async () => {
    let commits = 0;
    // Every render of the island reads its copy once; a render that React then throws away still counts here.
    let reads = 0;
    const en = WAR_COPY.en;
    Object.defineProperty(WAR_COPY, 'en', { configurable: true, enumerable: true, get: () => { reads++; return en; } });
    try {
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 9, best: {} }));
    const host = await mount(<Profiler id="war" onRender={() => { commits++; }}><BowobharataWar locale="en" /></Profiler>);
    await pressDay(host, 10);
    await press(host, WAR_COPY.en.menu.continue);
    await act(async () => runtimes[0].opts.onHud(HUD));
    await pointer(page.doc.body, 'pointermove', 'mouse', 1, 1);
    const before = commits;
    const readsBefore = reads;
    for (let i = 0; i < 12; i++) await pointer(page.doc.body, 'pointermove', 'mouse', 10 + i, 10);
    for (let i = 0; i < 3; i++) await pointer(page.doc.body, 'pointerdown', 'mouse', 10, 10);
    expect(commits).toBe(before);
    expect(reads).toBe(readsBefore);
    } finally {
      Object.defineProperty(WAR_COPY, 'en', { configurable: true, enumerable: true, writable: true, value: en });
    }
  });

  for (const locale of LOCALES) {
    it(`F2 ${locale}: the live battle has a Pause button from the copy; it pauses through the runtime; none while paused or on a result`, async () => {
      const host = await toBattle(locale);
      const c = WAR_COPY[locale];
      const btn = () => host.querySelector('button.bw-pausebtn');
      expect(btn()?.textContent).toBe(c.hud.pause);
      await act(async () => btn()!.click());
      expect(runtimes[0].rt.pause).toHaveBeenLastCalledWith(true);
      expect(text(host)).toContain(c.pause.title);
      expect(btn()).toBeNull();
      await press(host, c.pause.resume);
      expect(btn()).not.toBeNull();
      await act(async () => runtimes[0].opts.onEvents([{ type: 'lost', reason: 'fallen' }]));
      expect(btn()).toBeNull();
    });
  }

  it('F2: the pad\'s Start pauses and resumes, once per press, and its poll stops on the resume and on unmount', async () => {
    const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
    const pad = { connected: true, axes: [0, 0, 0, 0], buttons };
    vi.stubGlobal('navigator', { getGamepads: () => [pad] });
    const raf = vi.spyOn(page.win as unknown as { requestAnimationFrame(f: () => void): number }, 'requestAnimationFrame');
    const caf = vi.spyOn(page.win as unknown as { cancelAnimationFrame(i: number): void }, 'cancelAnimationFrame');
    const wait = () => act(async () => { await new Promise((r) => setTimeout(r, 60)); });
    const host = await toBattle();
    const rt = runtimes[0].rt;
    buttons[9] = { pressed: true, value: 1 };
    await act(async () => { frame(); frame(); frame(); });
    expect(rt.pause.mock.calls).toEqual([[true]]);
    expect(text(host)).toContain(WAR_COPY.en.pause.title);
    await wait();
    expect(rt.pause.mock.calls).toEqual([[true]]);
    buttons[9] = { pressed: false, value: 0 };
    await wait();
    buttons[9] = { pressed: true, value: 1 };
    await wait();
    expect(rt.pause.mock.calls).toEqual([[true], [false]]);
    expect(caf).toHaveBeenCalled();
    const polls = raf.mock.calls.length;
    await wait();
    expect(raf.mock.calls.length).toBe(polls);
    // Paused again by the button, then left by unmounting: the poll stops.
    buttons[9] = { pressed: false, value: 0 };
    await act(async () => host.querySelector('button.bw-pausebtn')!.click());
    await wait();
    expect(raf.mock.calls.length).toBeGreaterThan(polls);
    const cafs = caf.mock.calls.length;
    await act(async () => root!.unmount());
    root = null;
    expect(caf.mock.calls.length).toBeGreaterThan(cafs);
    const after = raf.mock.calls.length;
    await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
    expect(raf.mock.calls.length).toBe(after);
  });

  for (const locale of LOCALES) {
    it(`F3 ${locale}: without WebGL a battle day's panel moves on to the next day, with no score`, async () => {
      vi.unstubAllGlobals();
      stubStorage();
      const c = WAR_COPY[locale];
      store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 9, best: {} }));
      let host = await mount(<BowobharataWar locale={locale} />);
      await pressDay(host, 10);
      await press(host, c.menu.continue);
      expect(text(host)).toContain(c.noWebgl);
      expect(buttonOf(host, c.pause.campaign)).not.toBeNull();
      await press(host, c.menu.nextDay);
      expect(saved()).toEqual({ v: 1, cleared: 10, best: {} });
      expect(text(host)).toContain(c.dayCards[11].title);
      await act(async () => root!.unmount());
      store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 16, best: {} }));
      host = await mount(<BowobharataWar locale={locale} />);
      await pressDay(host, 17);
      await press(host, c.menu.continue);
      await press(host, c.menu.nextDay);
      expect(saved()).toEqual({ v: 1, cleared: 17, best: {} });
      expect(host.querySelector('li[data-day="1"]')).not.toBeNull();
    });
  }

  it('F5: the pause panel claims no modality', () => {
    for (const locale of LOCALES) expect(renderToString(<Pause locale={locale} onResume={noop} onCampaign={noop} />)).not.toContain('aria-modal');
  });

  it('F5: the first screen takes no focus; a new screen focuses its heading; after Resume the stage holds it', async () => {
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 9, best: {} }));
    const host = await mount(<BowobharataWar locale="en" />);
    expect(page.doc.activeElement === page.doc.body).toBe(true);
    await pressDay(host, 10);
    expect(page.doc.activeElement === host.querySelector('h2[id="bw-intro-title"]')).toBe(true);
    await press(host, WAR_COPY.en.menu.continue);
    await key('Escape');
    await press(host, WAR_COPY.en.pause.resume);
    expect(page.doc.activeElement === host.querySelector('.bw-stage')).toBe(true);
  });

  it('g1-1: leaving before the chunks arrive makes no scene, or frees what it made', async () => {
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 9, best: {} }));
    const host = await mount(<BowobharataWar locale="en" />);
    await pressDay(host, 10);
    const go = buttonOf(host, WAR_COPY.en.menu.continue)!;
    act(() => { go.click(); });
    act(() => root!.unmount());
    root = null;
    await flush();
    expect(scenes).toHaveLength(0);
    expect(runtimes).toHaveLength(0);
  });

  it('g1-1: a hidden tab pauses the battle; after unmount no listener of the island is left', async () => {
    const host = await toBattle();
    page.doc.hidden = true;
    try {
      await act(async () => { page.doc.dispatch(page.doc, 'visibilitychange'); });
    } finally {
      page.doc.hidden = false;
    }
    expect(runtimes[0].rt.pause).toHaveBeenLastCalledWith(true);
    expect(text(host)).toContain(WAR_COPY.en.pause.title);
    await act(async () => root!.unmount());
    root = null;
    const left = (n: { listeners: Map<string, unknown[]> }, types: string[]) => types.filter((t) => (n.listeners.get(t) ?? []).length > 0);
    expect(left(page.win as unknown as { listeners: Map<string, unknown[]> }, ['keydown', 'keyup', 'pointerup', 'blur', 'resize'])).toEqual([]);
    expect(left(page.doc, ['visibilitychange', 'pointerdown', 'pointermove'])).toEqual([]);
  });

  it('g1-1: a left battle\'s runtime is let go: a pause before the next one loads reaches nothing', async () => {
    const host = await toBattle();
    const first = runtimes[0].rt;
    await key('Escape');
    await press(host, WAR_COPY.en.pause.campaign);
    await pressDay(host, 10);
    const go = buttonOf(host, WAR_COPY.en.menu.continue)!;
    act(() => { go.click(); });
    act(() => { page.doc.dispatch(page.win as unknown as FakeElement, 'keydown', { code: 'Escape', key: 'Escape', repeat: false }); });
    await flush();
    expect(first.pause.mock.calls).toEqual([[true]]);
    expect(code(ISLAND)).toMatch(/className="bw-stage" key=\{view\.key\}/);
  });

  it('g1-2: a result holds the Escape; a new fight shows no old result; day 17 won goes on to the campaign', async () => {
    let host = await toBattle();
    const rt = runtimes[0].rt;
    warState = { ...warState, outcome: 'won' };
    await act(async () => runtimes[0].opts.onEvents([{ type: 'won', score: 1 }]));
    await key('Escape');
    expect(rt.pause).not.toHaveBeenCalled();
    expect(text(host)).not.toContain(WAR_COPY.en.pause.title);
    await press(host, WAR_COPY.en.menu.continue);
    await press(host, WAR_COPY.en.pause.campaign);
    await pressDay(host, 10);
    await press(host, WAR_COPY.en.menu.continue);
    expect(text(host)).not.toContain(WAR_COPY.en.results.won);
    await act(async () => root!.unmount());
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 16, best: {} }));
    host = await mount(<BowobharataWar locale="en" />);
    await pressDay(host, 17);
    await press(host, WAR_COPY.en.menu.continue);
    await act(async () => runtimes.at(-1)!.opts.onEvents([{ type: 'won', score: 1 }]));
    await press(host, WAR_COPY.en.menu.continue);
    expect(host.querySelector('li[data-day="1"]')).not.toBeNull();
  });

  it('g1-2 / g2-3 / a-engine-2: a finger\'s shot is held until the engine reports it, then let go; keyup, blur and the pause let go of held keys', async () => {
    const host = await toBattle();
    sizeField(host);
    await pointer(page.doc.body, 'pointerdown', 'touch');
    const aim = host.querySelector('.bw-touch__aim')!;
    await pointer(aim, 'pointerdown', 'touch', 150, 25);
    await pointer(aim, 'pointerup', 'touch', 150, 25);
    // A frame with no substep (or one inside the reload) fires nothing in the engine: the lift stays latched.
    expect(frame().fire).toBe(true);
    expect(frame().fire).toBe(true);
    await act(async () => runtimes[0].opts.onEvents([{ type: 'shot' }]));
    expect(frame().fire).toBe(false);
    await key('KeyW');
    expect(frame().drive.throttle).toBeGreaterThan(0);
    await keyUp('KeyW');
    expect(frame().drive.throttle).toBe(0);
    await key('KeyW');
    await act(async () => { page.doc.dispatch(page.win as unknown as FakeElement, 'blur'); });
    expect(frame().drive.throttle).toBe(0);
    await key('KeyW');
    await key('Escape');
    await key('Escape');
    expect(frame().drive.throttle).toBe(0);
  });

  // ----- fix round 2 -----

  /** A pad whose Start (button 9) the test presses; getGamepads and the frame requests are counted. */
  function padRig() {
    const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
    const pad = { connected: true, axes: [0, 0, 0, 0], buttons };
    const getGamepads = vi.fn(() => [pad]);
    vi.stubGlobal('navigator', { getGamepads });
    const raf = vi.spyOn(page.win as unknown as { requestAnimationFrame(f: () => void): number }, 'requestAnimationFrame');
    const start = (down: boolean) => { buttons[9] = { pressed: down, value: down ? 1 : 0 }; };
    return { getGamepads, raf, start };
  }
  const wait = (ms = 80) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
  const frameOf = (i: number) => runtimes[i].opts.readInput(VIEW, 0.016);

  it('R1-1a: Pause then Campaign ends the pad poll; the next fight starts unpaused, and its pad still pauses and resumes', async () => {
    const rig = padRig();
    const host = await toBattle();
    await act(async () => host.querySelector('button.bw-pausebtn')!.click());
    await wait();
    expect(rig.raf.mock.calls.length).toBeGreaterThan(0);
    await press(host, WAR_COPY.en.pause.campaign);
    const rafs = rig.raf.mock.calls.length;
    const reads = rig.getGamepads.mock.calls.length;
    await wait();
    expect(rig.raf.mock.calls.length).toBe(rafs);
    expect(rig.getGamepads.mock.calls.length).toBe(reads);
    await pressDay(host, 10);
    await press(host, WAR_COPY.en.menu.continue);
    expect(text(host)).not.toContain(WAR_COPY.en.pause.title);
    expect(host.querySelector('button.bw-pausebtn')).not.toBeNull();
    const rt2 = runtimes[1].rt;
    rig.start(true);
    await act(async () => { frameOf(1); });
    expect(rt2.pause.mock.calls).toEqual([[true]]);
    rig.start(false);
    await wait();
    rig.start(true);
    await wait();
    expect(rt2.pause.mock.calls).toEqual([[true], [false]]);
  });

  it('R1-1b: a context lost while paused ends the pad poll', async () => {
    const rig = padRig();
    const host = await toBattle();
    await act(async () => host.querySelector('button.bw-pausebtn')!.click());
    await wait();
    expect(rig.raf.mock.calls.length).toBeGreaterThan(0);
    await act(async () => scenes[0].init.onLost());
    await flush();
    expect(text(host)).toContain(WAR_COPY.en.lostContext);
    const rafs = rig.raf.mock.calls.length;
    const reads = rig.getGamepads.mock.calls.length;
    await wait();
    expect(rig.raf.mock.calls.length).toBe(rafs);
    expect(rig.getGamepads.mock.calls.length).toBe(reads);
  });

  it('R1-2 / M6: a resume by Escape or by the pad lands on the stage, without a scroll', async () => {
    const rig = padRig();
    const host = await toBattle();
    const stage = host.querySelector('.bw-stage')!;
    await key('Escape');
    await key('Escape');
    expect(page.doc.activeElement === stage).toBe(true);
    expect(stage.focusCalls.at(-1)).toEqual({ preventScroll: true });
    page.doc.activeElement = page.doc.body;
    rig.start(true);
    await act(async () => { frameOf(0); });
    expect(text(host)).toContain(WAR_COPY.en.pause.title);
    rig.start(false);
    await wait();
    rig.start(true);
    await wait();
    expect(text(host)).not.toContain(WAR_COPY.en.pause.title);
    expect(page.doc.activeElement === stage).toBe(true);
  });

  it('M3: the pad\'s Start on a result neither pauses the runtime nor opens the panel', async () => {
    const rig = padRig();
    const host = await toBattle();
    warState = { ...warState, outcome: 'won' };
    await act(async () => runtimes[0].opts.onEvents([{ type: 'won', score: 1 }]));
    rig.start(true);
    await act(async () => { frameOf(0); });
    expect(runtimes[0].rt.pause).not.toHaveBeenCalled();
    expect(text(host)).not.toContain(WAR_COPY.en.pause.title);
    expect(text(host)).toContain(WAR_COPY.en.results.won);
  });

  it('M4: in the touch mode the controls are not drawn over the pause panel', async () => {
    const host = await toBattle();
    await pointer(page.doc.body, 'pointerdown', 'touch');
    expect(host.querySelector('.bw-touch')).not.toBeNull();
    await act(async () => host.querySelector('button.bw-pausebtn')!.click());
    expect(text(host)).toContain(WAR_COPY.en.pause.title);
    expect(host.querySelector('.bw-touch')).toBeNull();
  });

  it('M5: the intro\'s hint follows the touch mode', async () => {
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 9, best: {} }));
    const host = await mount(<BowobharataWar locale="en" />);
    await pointer(page.doc.body, 'pointerdown', 'touch');
    await pressDay(host, 10);
    expect(text(host)).toContain(WAR_COPY.en.hints.touch);
    expect(text(host)).not.toContain(WAR_COPY.en.hints.keys);
    await pointer(page.doc.body, 'pointermove', 'mouse', 5, 5);
    expect(text(host)).toContain(WAR_COPY.en.hints.keys);
    expect(text(host)).not.toContain(WAR_COPY.en.hints.touch);
  });

  it('M6 / M8: a new screen\'s heading and a prologue card take the focus without a scroll', async () => {
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 9, best: {} }));
    let host = await mount(<BowobharataWar locale="en" />);
    await pressDay(host, 10);
    const h2 = host.querySelector('h2[id="bw-intro-title"]')!;
    expect(h2.focusCalls.at(-1)).toEqual({ preventScroll: true });
    await act(async () => root!.unmount());
    vi.unstubAllGlobals();
    stubStorage();
    host = await mount(<BowobharataWar locale="en" />);
    await press(host, WAR_COPY.en.menu.prologue);
    for (let r = 0; r < DICE_ROUNDS; r++) await press(host, WAR_COPY.en.menu.continue);
    const card = page.doc.activeElement as FakeElement;
    expect(card.textContent).toBe(WAR_COPY.en.diceLost);
    expect(card.focusCalls.at(-1)).toEqual({ preventScroll: true });
  });

  it('R1-4: only a play key leaves the touch mode', async () => {
    const host = await toBattle();
    await pointer(page.doc.body, 'pointerdown', 'touch');
    for (const k of ['Tab', 'ShiftLeft', 'MetaLeft', 'ControlLeft', 'AltLeft', 'MediaPlayPause']) {
      await key(k);
      await keyUp(k);
      expect(host.querySelector('.bw-touch'), k).not.toBeNull();
    }
    await key('KeyW');
    expect(host.querySelector('.bw-touch')).toBeNull();
    await pointer(page.doc.body, 'pointerdown', 'touch');
    expect(host.querySelector('.bw-touch')).not.toBeNull();
    await key('ArrowUp');
    expect(host.querySelector('.bw-touch')).toBeNull();
  });

  it('R1-5: the fallback panel is no alert; its heading takes the focus when a context is lost', async () => {
    const host = await toBattle();
    await act(async () => scenes[0].init.onLost());
    await flush();
    const panel = host.querySelector('section.bw-panel')!;
    expect(panel.hasAttribute('role')).toBe(false);
    expect(page.doc.activeElement === host.querySelector('h2[id="bw-fallback-title"]')).toBe(true);
  });

  // ----- Task 14, fix task "UI" -----

  /** A key event on `el` as the browser sends it; returns whether its default (pressing the button) was prevented. */
  const keyOn = (el: FakeElement, type: 'keydown' | 'keyup', k: 'Space' | 'Enter', repeat = false) =>
    page.doc.dispatch(el, type, { key: k === 'Space' ? ' ' : 'Enter', code: k, repeat }).defaultPrevented;
  /** Every element of the page that was scrolled into view, with its options. */
  const scrolled = () => page.doc.descendants().filter((e) => e.scrolls.length > 0);
  const LANDING = { block: 'start', inline: 'nearest', behavior: 'auto' };

  /** The panels with an autofocused button over a battle: their markup, their primary button and the handler it calls. */
  const PANELS = [
    { name: 'Results won', primary: WAR_COPY.en.menu.continue, other: WAR_COPY.en.menu.retry,
      el: (on: Record<string, () => void>) => <Results locale="en" outcome={{ kind: 'won', score: 9, best: 9, boss: 'bhishma' }} onRetry={on.other} onContinue={on.primary} onCampaign={noop} /> },
    { name: 'Results fallen', primary: WAR_COPY.en.menu.retry, other: WAR_COPY.en.pause.campaign,
      el: (on: Record<string, () => void>) => <Results locale="en" outcome={{ kind: 'fallen' }} onRetry={on.primary} onContinue={noop} onCampaign={on.other} /> },
    { name: 'Results sunset', primary: WAR_COPY.en.menu.retry, other: WAR_COPY.en.pause.campaign,
      el: (on: Record<string, () => void>) => <Results locale="en" outcome={{ kind: 'sunset' }} onRetry={on.primary} onContinue={noop} onCampaign={on.other} /> },
    { name: 'Pause', primary: WAR_COPY.en.pause.resume, other: WAR_COPY.en.pause.campaign,
      el: (on: Record<string, () => void>) => <Pause locale="en" onResume={on.primary} onCampaign={on.other} /> },
  ] as const;

  for (const panel of PANELS) {
    it(`U1 ${panel.name}: a repeat Space or Enter, or a key-up whose keydown began elsewhere, does not press its buttons`, async () => {
      const on = { primary: vi.fn(), other: vi.fn() };
      const host = await mount(panel.el(on));
      const primary = buttonOf(host, panel.primary)!;
      const other = buttonOf(host, panel.other)!;
      expect(page.doc.activeElement === primary).toBe(true);
      for (const b of [primary, other]) {
        // Held from the battle: the repeats and the release are refused, on Space and on Enter.
        expect(keyOn(b, 'keydown', 'Space', true), 'repeat Space').toBe(true);
        expect(keyOn(b, 'keydown', 'Enter', true), 'repeat Enter').toBe(true);
        expect(keyOn(b, 'keyup', 'Space'), 'Space up with no keydown on the button').toBe(true);
        expect(keyOn(b, 'keyup', 'Enter'), 'Enter up with no keydown on the button').toBe(true);
        // A fresh press is left to the browser: its keydown and its key-up go through.
        expect(keyOn(b, 'keydown', 'Space'), 'fresh Space down').toBe(false);
        expect(keyOn(b, 'keydown', 'Space', true), 'its own repeats').toBe(true);
        expect(keyOn(b, 'keyup', 'Space'), 'fresh Space up').toBe(false);
        expect(keyOn(b, 'keydown', 'Enter'), 'fresh Enter down').toBe(false);
        expect(keyOn(b, 'keyup', 'Enter'), 'fresh Enter up').toBe(false);
        // The key-up is the one the keydown began: it is refused once it has been seen.
        expect(keyOn(b, 'keyup', 'Space'), 'a second Space up').toBe(true);
      }
      // A keydown that began on one button does not let the other press on its release; a blur forgets the keydown.
      expect(keyOn(primary, 'keydown', 'Space')).toBe(false);
      expect(keyOn(other, 'keyup', 'Space')).toBe(true);
      expect(keyOn(primary, 'keydown', 'Space')).toBe(false);
      act(() => { page.doc.dispatch(primary, 'focusout'); });
      expect(keyOn(primary, 'keyup', 'Space')).toBe(true);
      expect(keyOn(primary, 'keydown', 'Enter')).toBe(false);
      expect(keyOn(primary, 'keyup', 'Space'), 'Space up after an Enter down').toBe(true);
      // Other keys are left alone; a click (a mouse or a finger) still calls the handler.
      expect(page.doc.dispatch(primary, 'keydown', { key: 'Tab', code: 'Tab', repeat: true }).defaultPrevented).toBe(false);
      await act(async () => primary.click());
      await act(async () => other.click());
      expect(on.primary).toHaveBeenCalledTimes(1);
      expect(on.other).toHaveBeenCalledTimes(1);
    });

    it(`U4 ${panel.name}: its primary button takes the focus as it appears, without a scroll`, async () => {
      const host = await mount(panel.el({ primary: noop, other: noop }));
      const primary = buttonOf(host, panel.primary)!;
      expect(page.doc.activeElement === primary).toBe(true);
      expect(primary.focusCalls).toEqual([{ preventScroll: true }]);
      expect(primary.hasAttribute('autofocus')).toBe(false);
    });
  }

  it('U1: Results and Pause guard their buttons with the one shared helper', () => {
    for (const f of ['Results', 'Pause']) {
      const src = code(`src/components/bowobharata-war/${f}.tsx`);
      expect(src, f).toContain("import { usePanelKeys } from './panelKeys';");
      expect(src, f).not.toMatch(/autoFocus/);
      const buttons = src.match(/<button\b[^>]*>/g) ?? [];
      expect(buttons.length, f).toBeGreaterThan(0);
      for (const b of buttons) expect(b, f).toContain('{...keys}');
    }
  });

  it('U1 in the island: a Space held from play into the fallen result does not retry on its release', async () => {
    const host = await toBattle();
    const { rt, opts } = runtimes[0];
    await act(async () => { page.doc.dispatch(page.win as unknown as FakeElement, 'keydown', { key: ' ', code: 'Space', repeat: false }); });
    await act(async () => opts.onEvents([{ type: 'lost', reason: 'fallen' }]));
    const retry = buttonOf(host, WAR_COPY.en.menu.retry)!;
    expect(page.doc.activeElement === retry).toBe(true);
    expect(keyOn(retry, 'keydown', 'Space', true)).toBe(true);
    expect(keyOn(retry, 'keyup', 'Space')).toBe(true);
    expect(rt.retry).not.toHaveBeenCalled();
    expect(text(host)).toContain(WAR_COPY.en.results.fallen);
  });

  it('U3: a battle start and a retry each bring the stage under the nav, once; the first render, a resume and the other screens do not', async () => {
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 9, best: {} }));
    const host = await mount(<BowobharataWar locale="en" />);
    expect(scrolled()).toEqual([]);
    await pressDay(host, 10);
    expect(scrolled()).toEqual([]);
    await press(host, WAR_COPY.en.menu.continue);
    const stage = host.querySelector('.bw-stage')!;
    expect(scrolled()).toEqual([stage]);
    expect(stage.scrolls).toEqual([LANDING]);
    // A HUD update, a pause and a resume (by the button and by Escape) scroll nothing.
    await act(async () => runtimes[0].opts.onHud(HUD));
    await key('Escape');
    await press(host, WAR_COPY.en.pause.resume);
    await key('Escape');
    await key('Escape');
    expect(stage.scrolls).toEqual([LANDING]);
    // A retry from the result.
    await act(async () => runtimes[0].opts.onEvents([{ type: 'lost', reason: 'fallen' }]));
    expect(stage.scrolls).toEqual([LANDING]);
    await press(host, WAR_COPY.en.menu.retry);
    expect(host.querySelector('.bw-stage')).toBe(stage);
    expect(stage.scrolls).toEqual([LANDING, LANDING]);
    expect(scrolled()).toEqual([stage]);
    // Out to the campaign, into a battle's intro and back, and into the prologue: nothing more.
    await key('Escape');
    await press(host, WAR_COPY.en.pause.campaign);
    await pressDay(host, 10);
    await press(host, WAR_COPY.en.pause.campaign);
    await press(host, WAR_COPY.en.menu.prologue);
    expect(stage.scrolls).toEqual([LANDING, LANDING]);
    expect(scrolled()).toEqual([]);
  });

  it('U3: a second battle lands its own new stage', async () => {
    const host = await toBattle();
    await key('Escape');
    await press(host, WAR_COPY.en.pause.campaign);
    await pressDay(host, 10);
    await press(host, WAR_COPY.en.menu.continue);
    expect(scrolled()).toEqual([host.querySelector('.bw-stage')]);
    expect(host.querySelector('.bw-stage')!.scrolls).toEqual([LANDING]);
  });

  it('U3: the nav\'s height is measured into --bw-nav-h on the island\'s root, on mount and on a resize', async () => {
    const nav = page.doc.createElement('header');
    nav.setAttribute('class', 'nav');
    nav.rect = { top: 0, left: 0, width: 844, height: 104.6 };
    page.doc.body.appendChild(nav);
    const host = await mount(<BowobharataWar locale="en" />);
    const war = host.querySelector('.bw-war')!;
    expect(war.style.getPropertyValue('--bw-nav-h')).toBe('105px');
    nav.rect = { top: 0, left: 0, width: 390, height: 68.6 };
    act(() => { page.doc.dispatch(page.win as unknown as FakeElement, 'resize'); });
    expect(war.style.getPropertyValue('--bw-nav-h')).toBe('69px');
  });

  // ----- Task 14 UI: the stylesheet -----

  /** The body of the first block that opens with `head` (a selector or an at-rule), braces balanced. */
  function block(css: string, head: string): string | null {
    const at = css.indexOf(`${head} {`);
    if (at < 0) return null;
    let depth = 0;
    const from = at + head.length + 1;
    for (let j = from; j < css.length; j++) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}' && --depth === 0) return css.slice(from + 1, j);
    }
    return null;
  }
  const LANDSCAPE = '@media (orientation: landscape) and (pointer: coarse)';
  const NAV = 'var(--bw-nav-h, var(--nav-h, 59px))';

  it('re-review F1: on a landscape phone the pause panel\'s buttons sit to the right, clear of the song pill that returns there', () => {
    const media = block(CSS, LANDSCAPE);
    expect(media).not.toBeNull();
    expect(block(media!, '.bw-stage[data-paused] > .bw-screen .bw-actions') ?? '').toMatch(/justify-content: flex-end;/);
    // Not outside the landscape block: portrait and desktop panels keep their layout.
    expect(block(CSS.replace(media!, ''), '.bw-stage[data-paused] > .bw-screen .bw-actions')).toBeNull();
  });

  it('U2: a landscape phone gives the stage the height under the nav, and the hall a width that keeps 16:9 above the Throw button', () => {
    const media = block(CSS, LANDSCAPE);
    expect(media, 'the landscape, coarse-pointer block').not.toBeNull();
    const stage = block(media!, '.bw-stage') ?? '';
    expect(stage).toMatch(/(^|;)\s*min-height: 0;/);
    expect(stage).toContain(`height: calc(100svh - ${NAV});`);
    const hall = block(media!, '.bw-hall') ?? '';
    expect(hall).toContain(`width: min(100%, calc((100svh - ${NAV} - 9rem) * 16 / 9));`);
    expect(hall).toContain('margin-inline: auto;');
    expect(hall).not.toMatch(/(^|[;\s])(max-)?height:/);
    // The safe-area insets where the controls sit.
    for (const sel of ['.bw-pausebtn', '.bw-touch__steer', '.bw-touch__btn--laju', '.bw-touch__btn--chakra']) expect(block(media!, sel) ?? '', sel).toContain('env(safe-area-inset-');
    // Outside that block (portrait phones, desktops) the stage keeps its height and its 22rem floor, and the hall its full width.
    const outside = CSS.replace(`${LANDSCAPE} {${media}}`, '');
    expect(outside).not.toContain(LANDSCAPE);
    expect(block(outside, '.bw-stage')).toContain(`height: min(calc(100svh - ${NAV} - 2rem), 48rem); min-height: 22rem;`);
    expect(block(outside, '.bw-hall')).toMatch(/width: 100%; aspect-ratio: 16 \/ 9;/);
  });

  it('U3: the stage keeps the nav\'s height above it when it is scrolled into view', () => {
    expect(block(CSS, '.bw-stage')).toContain(`scroll-margin-top: ${NAV};`);
  });

  it('U5: a panel over the stage fills the inset box (width auto), so it stays inside the stage', () => {
    const panel = block(CSS, '.bw-stage > .bw-screen') ?? '';
    expect(panel).toMatch(/inset: auto 0\.75rem 0\.75rem; width: auto; margin: 0 auto;/);
    // .bw-screen's own width: 100% would, with the two insets, run the box 0.75rem past the stage's right edge.
    expect(block(CSS, '.bw-screen')).toMatch(/max-width: 46rem; width: 100%;/);
  });

  // ----- final fix "UI" -----

  /** The island's React props on a rendered element: what a click that the disabled attribute did not stop would call. */
  const propsOf = (el: FakeElement) => (el as unknown as Record<string, { onClick?(): void }>)[Object.keys(el).find((k) => k.startsWith('__reactProps'))!];
  /** A keydown on the window, with its modifiers and target; returns whether its default was prevented. */
  const keyDown = (code: string, extra: Record<string, unknown> = {}) => {
    let prevented = false;
    act(() => { prevented = page.doc.dispatch(page.win as unknown as FakeElement, 'keydown', { code, key: code, repeat: false, ...extra }).defaultPrevented; });
    return prevented;
  };

  it('e-2: a locked day cannot be entered, even by a click that its disabled attribute did not stop', async () => {
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 9, best: {} }));
    const host = await mount(<BowobharataWar locale="en" />);
    const locked = host.querySelector('li[data-day="11"] button')!;
    expect(locked.hasAttribute('disabled')).toBe(true);
    await act(async () => propsOf(locked).onClick!());
    await flush();
    expect(host.querySelector('li[data-day="11"]')).not.toBeNull();
    expect(text(host)).not.toContain(WAR_COPY.en.dayCards[11].title + WAR_COPY.en.dayCards[11].lines[0]);
    expect(host.querySelector('.bw-war')!.getAttribute('data-screen')).toBe('campaign');
    // An open day still goes in.
    await pressDay(host, 10);
    expect(host.querySelector('.bw-war')!.getAttribute('data-screen')).toBe('intro');
  });

  it('e-3: the runtime gets the reduced-motion and phone answers of their own queries, and its onError shows the fallback', async () => {
    const win = page.win as unknown as { matchMedia(q: string): unknown };
    const real = win.matchMedia;
    const answers = (yes: (q: string) => boolean) => (q: string) => ({ matches: yes(q), media: q, addEventListener() {}, removeEventListener() {} });
    try {
      win.matchMedia = answers((q) => q === '(prefers-reduced-motion: reduce)');
      await toBattle();
      expect(runtimes[0].opts).toMatchObject({ reducedMotion: true, mobile: false });
      await act(async () => root!.unmount());
      root = null;
      installFakes();
      win.matchMedia = answers((q) => q === '(max-width: 700px), (pointer: coarse)');
      let host = await toBattle();
      expect(runtimes[0].opts).toMatchObject({ reducedMotion: false, mobile: true });
      // The touch mode starts from the coarse pointer alone, not from the phone's query.
      expect(host.querySelector('.bw-touch')).toBeNull();
      await act(async () => root!.unmount());
      root = null;
      installFakes();
      win.matchMedia = answers((q) => q === '(pointer: coarse)' || q === '(prefers-reduced-motion: no-preference)');
      host = await toBattle();
      expect(runtimes[0].opts).toMatchObject({ reducedMotion: false });
      expect(host.querySelector('.bw-touch')).not.toBeNull();
      await act(async () => runtimes[0].opts.onError());
      await flush();
      expect(runtimes[0].rt.dispose).toHaveBeenCalledTimes(1);
      expect(text(host)).toContain(WAR_COPY.en.lostContext);
      expect(buttonOf(host, WAR_COPY.en.pause.campaign)).not.toBeNull();
    } finally {
      win.matchMedia = real;
    }
  });

  it('c-island-6: Escape on a key repeat does not toggle the pause; Space and the arrows in play are kept from the page', async () => {
    const host = await toBattle();
    expect(keyDown('Escape', { repeat: true })).toBe(true);
    expect(runtimes[0].rt.pause).not.toHaveBeenCalled();
    expect(text(host)).not.toContain(WAR_COPY.en.pause.title);
    for (const k of ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) expect(keyDown(k), k).toBe(true);
    expect(keyDown('KeyW')).toBe(false);
  });

  it('c-island-6: a key typed into a text field of the page does not play', async () => {
    await toBattle();
    for (const tag of ['input', 'textarea', 'select']) {
      const field = page.doc.createElement(tag);
      expect(keyDown('KeyW', { target: field }), tag).toBe(false);
      expect(keyDown('Space', { target: field }), tag).toBe(false);
      expect(frame().drive.throttle, tag).toBe(0);
    }
    keyDown('KeyW');
    expect(frame().drive.throttle).toBeGreaterThan(0);
  });

  it('U9: a key with Meta, Ctrl or Alt neither plays nor is kept from the page; Shift still plays', async () => {
    const host = await toBattle();
    for (const mod of ['metaKey', 'ctrlKey', 'altKey']) {
      expect(keyDown('ArrowLeft', { [mod]: true }), mod).toBe(false);
      expect(keyDown('KeyA', { [mod]: true }), mod).toBe(false);
      expect(keyDown('KeyW', { [mod]: true }), mod).toBe(false);
      expect(frame().drive.throttle, mod).toBe(0);
      expect(keyDown('Escape', { [mod]: true }), mod).toBe(false);
      expect(runtimes[0].rt.pause, mod).not.toHaveBeenCalled();
    }
    // Nor does it take the player out of the touch mode.
    await pointer(page.doc.body, 'pointerdown', 'touch');
    for (const mod of ['metaKey', 'ctrlKey', 'altKey']) keyDown('KeyW', { [mod]: true });
    expect(host.querySelector('.bw-touch')).not.toBeNull();
    await pointer(page.doc.body, 'pointermove', 'mouse', 1, 1);
    expect(keyDown('KeyW', { shiftKey: true })).toBe(false);
    expect(frame().drive.throttle).toBeGreaterThan(0);
    expect(keyDown('Space', { shiftKey: true })).toBe(true);
  });

  it('re-review F3: a blur lets go of a pending mouse press, so it fires no shot later', async () => {
    const host = await toBattle();
    sizeField(host);
    const field = host.querySelector('.bw-field')!;
    await act(async () => {
      page.doc.dispatch(field, 'pointerdown', { pointerType: 'mouse', pointerId: 1, clientX: 150, clientY: 25, button: 0 });
      page.doc.dispatch(page.win as unknown as FakeElement, 'pointerup', { pointerType: 'mouse', pointerId: 1, button: 0 });
    });
    expect(frame().fire).toBe(true);
    await act(async () => { page.doc.dispatch(page.win as unknown as FakeElement, 'blur'); });
    expect(frame().fire).toBe(false);
  });

  it('U1: a one-frame mouse press is latched until the shot; a cancelled aim touch fires nothing; no touch controls over a result', async () => {
    const host = await toBattle();
    sizeField(host);
    const field = host.querySelector('.bw-field')!;
    await act(async () => {
      page.doc.dispatch(field, 'pointerdown', { pointerType: 'mouse', pointerId: 1, clientX: 150, clientY: 25, button: 0 });
      page.doc.dispatch(page.win as unknown as FakeElement, 'pointerup', { pointerType: 'mouse', pointerId: 1, button: 0 });
    });
    expect(frame().fire).toBe(true);
    expect(frame().fire).toBe(true);
    await act(async () => runtimes[0].opts.onEvents([{ type: 'shot' }]));
    expect(frame().fire).toBe(false);
    // A finger: a cancel lets go of the aim and fires nothing; the lost capture after a cancel neither.
    await pointer(page.doc.body, 'pointerdown', 'touch');
    const aim = host.querySelector('.bw-touch__aim')!;
    await pointer(aim, 'pointerdown', 'touch', 150, 25);
    await pointer(aim, 'pointercancel', 'touch', 150, 25);
    await pointer(aim, 'lostpointercapture', 'touch', 150, 25);
    expect(frame().fire).toBe(false);
    // The cancelled finger let go of the aim: another finger takes it, and its lift fires.
    await act(async () => {
      page.doc.dispatch(aim, 'pointerdown', { pointerType: 'touch', pointerId: 8, clientX: 150, clientY: 25, button: 0 });
      page.doc.dispatch(aim, 'pointerup', { pointerType: 'touch', pointerId: 8, clientX: 150, clientY: 25, button: 0 });
    });
    expect(frame().fire).toBe(true);
    // A result: the controls go, and the latch with them.
    await act(async () => runtimes[0].opts.onEvents([{ type: 'lost', reason: 'fallen' }]));
    expect(host.querySelector('.bw-touch')).toBeNull();
    expect(host.querySelector('.bw-results')).not.toBeNull();
  });

  it('U1: a pending shot is let go by the pause, by a retry, and after the reload when nothing fired it', async () => {
    const host = await toBattle();
    const latch = async () => {
      await act(async () => {
        page.doc.dispatch(host.querySelector('.bw-field')!, 'pointerdown', { pointerType: 'mouse', pointerId: 1, button: 0 });
        page.doc.dispatch(page.win as unknown as FakeElement, 'pointerup', { pointerType: 'mouse', pointerId: 1, button: 0 });
      });
      expect(frame().fire).toBe(true);
    };
    sizeField(host);
    await latch();
    await key('Escape');
    await press(host, WAR_COPY.en.pause.resume);
    expect(frame().fire).toBe(false);
    await latch();
    await act(async () => runtimes[0].opts.onEvents([{ type: 'lost', reason: 'fallen' }]));
    await press(host, WAR_COPY.en.menu.retry);
    expect(frame().fire).toBe(false);
    // 0.45 s of frames with no shot reported: the latch is dropped (frame() is 0.016 s).
    await latch();
    for (let i = 0; i < 27; i++) expect(frame().fire, `frame ${i}`).toBe(true);
    for (let i = 0; i < 3; i++) frame();
    expect(frame().fire).toBe(false);
  });

  it('U5: a commit merges with a fresh read of the save, so a newer tab\'s progress and bests are kept', async () => {
    const host = await toBattle();
    // Another tab went on to day 17 after this one read the save.
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 17, best: { day10: 900, day14: 800, day17: 700 } }));
    warState = { ...warState, outcome: 'won', hp: 10, defeated: 1 };
    const score = scoreOf(warState as WarState);
    expect(score).toBeLessThan(900);
    await act(async () => runtimes[0].opts.onEvents([{ type: 'won', score }]));
    expect(saved()).toEqual({ v: 1, cleared: 17, best: { day10: 900, day14: 800, day17: 700 } });
    expect(text(host)).toContain(`${WAR_COPY.en.results.best}900`);
    // A card's Next day as well; and this visit's own progress stays when storage then refuses.
    await press(host, WAR_COPY.en.menu.continue);
    store.set(SAVE_KEY, JSON.stringify({ v: 1, cleared: 12, best: { day14: 50 } }));
    await press(host, WAR_COPY.en.menu.nextDay);
    expect(saved()).toEqual({ v: 1, cleared: 17, best: { day10: 900, day14: 800, day17: 700 } });
    stubStorage({ throws: true });
    await press(host, WAR_COPY.en.menu.nextDay);
    expect(host.querySelector('.bw-war')!.getAttribute('data-screen')).toBe('card');
  });

  it('U10: the stage takes the focus without a scroll when a battle starts and when it is retried; the landing stays the one scroll', async () => {
    const host = await toBattle();
    const stage = host.querySelector('.bw-stage')!;
    expect(page.doc.activeElement === stage).toBe(true);
    expect(stage.focusCalls).toEqual([{ preventScroll: true }]);
    expect(stage.scrolls).toEqual([LANDING]);
    await act(async () => runtimes[0].opts.onEvents([{ type: 'lost', reason: 'fallen' }]));
    expect(page.doc.activeElement === stage).toBe(false);
    await press(host, WAR_COPY.en.menu.retry);
    expect(page.doc.activeElement === stage).toBe(true);
    expect(stage.focusCalls).toEqual([{ preventScroll: true }, { preventScroll: true }]);
    expect(scrolled()).toEqual([stage]);
    expect(stage.scrolls).toEqual([LANDING, LANDING]);
  });

  it('U3: a ResizeObserver on the nav keeps --bw-nav-h, also when the nav grows after the resize; it is let go on unmount', async () => {
    const observers: { cb: () => void; on: unknown[]; off: boolean }[] = [];
    vi.stubGlobal('ResizeObserver', class {
      o: { cb: () => void; on: unknown[]; off: boolean };
      constructor(cb: () => void) { this.o = { cb, on: [], off: false }; observers.push(this.o); }
      observe(el: unknown) { this.o.on.push(el); }
      unobserve() {}
      disconnect() { this.o.off = true; }
    });
    const nav = page.doc.createElement('header');
    nav.setAttribute('class', 'nav');
    nav.rect = { top: 0, left: 0, width: 390, height: 68.6 };
    page.doc.body.appendChild(nav);
    const host = await mount(<BowobharataWar locale="en" />);
    const war = host.querySelector('.bw-war')!;
    expect(war.style.getPropertyValue('--bw-nav-h')).toBe('69px');
    const navObserver = observers.find((o) => o.on.includes(nav));
    expect(navObserver).toBeDefined();
    // The rotation: the resize comes first, with the old height; the nav opens its menu after it.
    nav.rect = { top: 0, left: 0, width: 844, height: 58.6 };
    act(() => { page.doc.dispatch(page.win as unknown as FakeElement, 'resize'); });
    expect(war.style.getPropertyValue('--bw-nav-h')).toBe('59px');
    nav.rect = { top: 0, left: 0, width: 844, height: 104.6 };
    act(() => navObserver!.cb());
    expect(war.style.getPropertyValue('--bw-nav-h')).toBe('105px');
    await act(async () => root!.unmount());
    root = null;
    expect(navObserver!.off).toBe(true);
  });

  // ----- final fix "UI": the stylesheet -----

  const SONG = ':is(.theme-song, .theme-song__toggle, .theme-song__panel)';
  /** A selector list split at its top-level commas (not those inside :is() or :has()). */
  const selectors = (list: string) => {
    const out: string[] = [];
    let depth = 0;
    let from = 0;
    for (let i = 0; i < list.length; i++) {
      if (list[i] === '(') depth++;
      else if (list[i] === ')') depth--;
      else if (list[i] === ',' && depth === 0) { out.push(list.slice(from, i).trim()); from = i + 1; }
    }
    out.push(list.slice(from).trim());
    return out;
  };
  /** The selectors of every rule that hides the site's song control. */
  const songHidden = () => [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => /visibility:\s*hidden/.test(m[2]) && /pointer-events:\s*none/.test(m[2]))
    .flatMap((m) => selectors(m[1]))
    .filter((x) => x.includes('theme-song'));

  it('U2: the song control is hidden (visibility, never display) while a battle plays or shows its result and during the dice rounds', () => {
    const sels = songHidden();
    expect(sels).toContain(`html:has(.bw-war[data-screen='battle'] .bw-stage:not([data-paused])) ${SONG}`);
    expect(sels).toContain(`html:has(.bw-war[data-screen='prologue'] .bw-prologue[data-phase='rounds']) ${SONG}`);
    expect(sels).toHaveLength(2);
    expect(CSS).not.toMatch(/theme-song[^{}]*\{[^}]*display:\s*none/);
  });

  it('U2: the pause panel, the campaign, the cards, the intro and the exile leave the song control alone', () => {
    // The pause exemption is the stage's data-paused, which the island sets exactly while the pause panel shows.
    for (const sel of songHidden()) {
      expect(sel).not.toMatch(/data-screen='(campaign|card|intro)'/);
      if (sel.includes('.bw-stage')) expect(sel).toContain(':not([data-paused])');
      if (sel.includes('.bw-prologue')) expect(sel).toContain("[data-phase='rounds']");
    }
    expect(code(ISLAND)).toContain("{...(paused ? { 'data-paused': '' } : {})}");
  });

  it('U2 mounted: the stage carries data-paused only while the pause panel shows', async () => {
    const host = await toBattle();
    const stage = host.querySelector('.bw-stage')!;
    expect(stage.hasAttribute('data-paused')).toBe(false);
    await key('Escape');
    expect(stage.hasAttribute('data-paused')).toBe(true);
    await key('Escape');
    expect(stage.hasAttribute('data-paused')).toBe(false);
    await act(async () => runtimes[0].opts.onEvents([{ type: 'lost', reason: 'fallen' }]));
    expect(stage.hasAttribute('data-paused')).toBe(false);
  });

  it('U4 / U11: a panel over the stage is opaque, its buttons stay at its bottom on its own background, and the score has its rule', () => {
    const panel = block(CSS, '.bw-stage > .bw-screen') ?? '';
    expect(panel).toMatch(/background: rgb\(11, 16, 32\);/);
    // The sticky bar has its own padding, so the panel keeps none under it: the last line (Best) is not pushed under the bar.
    expect(panel).toMatch(/padding-bottom: 0;/);
    // The pause panel alone keeps 1.25rem under its buttons, so the song pill that returns there does not take their taps in portrait.
    expect(block(CSS, '.bw-stage[data-paused] > .bw-screen') ?? '').toMatch(/padding-bottom: 1\.25rem;/);
    const bar = block(CSS, '.bw-stage > .bw-screen .bw-actions') ?? '';
    expect(bar).toMatch(/position: sticky; bottom: 0;/);
    expect(bar).toMatch(/background: rgb\(11, 16, 32\);/);
    const score = block(CSS, '.bw-score') ?? '';
    expect(score).toMatch(/margin: 0;/);
    expect(block(CSS, '.bw-score dd')).toMatch(/margin: 0;/);
  });

  /** Every selector a rule names (split on commas), with its body; at-rules' own blocks are walked into. */
  const rules = (css: string) => [...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map((m) => ({ sels: selectors(m[1]), body: m[2] }));
  const ruleOf = (css: string, sel: string) => rules(css).filter((r) => r.sels.includes(sel)).map((r) => r.body).join(';');
  const px = (body: string, prop: string) => Number(body.match(new RegExp(`(^|[;\\s])${prop}:\\s*(\\d+)px`))?.[2] ?? 0);

  it('U6 (1): every animation and transition lasts at least 0.25 s, and none runs forever', () => {
    expect(CSS).not.toMatch(/infinite/);
    const decls = [...CSS.matchAll(/(animation|transition)(-duration)?:\s*([^;}]+)/g)];
    expect(decls.length).toBeGreaterThan(5);
    for (const d of decls) {
      if (/^none$/.test(d[3].trim())) continue;
      const times = [...d[3].matchAll(/(\d*\.?\d+)(ms|s)\b/g)].map((t) => Number(t[1]) / (t[2] === 'ms' ? 1000 : 1));
      expect(times.length, d[0]).toBeGreaterThan(0);
      // The first time is the duration (a second one is a delay).
      expect(times[0], d[0]).toBeGreaterThanOrEqual(0.25);
    }
  });

  it('U6 (2, 3): the layers over the field take no pointer; the field, the zones and the touch buttons take every touch', () => {
    for (const sel of ['.bw-hud', '.bw-reticle', '.bw-touch']) expect(ruleOf(CSS, sel), sel).toMatch(/pointer-events: none;/);
    for (const sel of ['.bw-field', '.bw-touch__steer', '.bw-touch__aim', '.bw-touch__btn']) expect(ruleOf(CSS, sel), sel).toMatch(/touch-action: none;/);
  });

  it('U6 (4): the war buttons are at least 44 px both ways, the Pause button 56 px in the touch mode', () => {
    for (const sel of ['.bw-war .btn', '.bw-pausebtn']) {
      expect(px(ruleOf(CSS, sel), 'min-width'), sel).toBeGreaterThanOrEqual(44);
      expect(px(ruleOf(CSS, sel), 'min-height'), sel).toBeGreaterThanOrEqual(44);
    }
    const touch = ruleOf(CSS, ".bw-stage[data-input='touch'] .bw-pausebtn");
    expect(px(touch, 'min-width')).toBeGreaterThanOrEqual(56);
    expect(px(touch, 'min-height')).toBeGreaterThanOrEqual(56);
  });

  it('U6 (5): reduced motion drops the fades of the still cards, the panels and the boss\'s open marker', () => {
    const reduced = block(CSS, '@media (prefers-reduced-motion: reduce)') ?? '';
    const off = rules(reduced).filter((r) => /animation: none;/.test(r.body)).flatMap((r) => r.sels);
    for (const sel of ['.bw-still', '.bw-panel', '.bw-hud__open']) expect(off, sel).toContain(sel);
  });

  it('U6 (6): on a landscape phone the Chakra button stays above the Pause button', () => {
    const media = block(CSS, LANDSCAPE)!;
    const chakra = block(media, '.bw-touch__btn--chakra') ?? '';
    const pause = block(media, '.bw-pausebtn') ?? '';
    // Chakra from the top (a share of the stage plus px), Pause from the bottom.
    const top = chakra.match(/top: calc\((\d+)% \+ (\d+)px\);/);
    expect(top).not.toBeNull();
    expect(pause).toMatch(/bottom: calc\(16px \+ env\(safe-area-inset-bottom, 0px\)\);/);
    // On the shortest landscape stage (about 285 px under a two-row nav) Chakra's 56 px end above Pause's top.
    const stage = 285;
    const chakraBottom = (Number(top![1]) / 100) * stage + Number(top![2]) + 56;
    const pauseTop = stage - 16 - 56;
    expect(chakraBottom).toBeLessThanOrEqual(pauseTop);
  });

  it('U6: no rule of the war stylesheet colours anything red (no damage flash or blood tint)', () => {
    const colours = [...CSS.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\(([^)]*)\)|\b(red|crimson|darkred|firebrick|maroon|tomato)\b/gi)];
    for (const m of colours) {
      expect(m[3], m[0]).toBeUndefined();
      let r: number, g: number, b: number;
      if (m[1]) {
        const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
        [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
      } else {
        [r, g, b] = m[2].split(',').map((v) => Number(v.trim()));
      }
      // A red: its red channel well above both others.
      expect(r > 150 && r > g * 1.8 && r > b * 1.8, m[0]).toBe(false);
    }
  });
});
