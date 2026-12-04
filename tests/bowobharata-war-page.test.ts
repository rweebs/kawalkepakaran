// The war pages, read as source: the ID page and its EN wrapper, what they import, their one h1, the chrome they opt
// into (the fiction note in the banner, the site as the meta author) and the 3D credits under the stage. The rendered
// pages are checked in tests-astro/bowobharata-war-page.test.ts.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { GAME_COPY } from '../src/lib/bowobharata-game/copy';
import { WAR_COPY } from '../src/lib/bowobharata-war/copy';

const read = (f: string) => readFileSync(f, 'utf8');
const ID_PAGE = 'src/pages/pantau/bowobharata/perang.astro';
const EN_PAGE = 'src/pages/en/monitor/bowobharata/war.astro';
const BANNER = 'src/components/DisclaimerBanner.astro';
const count = (s: string, re: RegExp) => s.match(re)?.length ?? 0;
/** Every module specifier a source names (static imports, re-exports, side-effect imports and import()). */
const specifiers = (src: string) => [...src.matchAll(/\b(?:from|import)\s*\(?\s*(['"])([^'"]+)\1/g)].map((m) => m[2]);

/** What a war page may not import: the case's data, copy, art and game, and the shared UI strings that hold the case
 * disclaimer. */
const FORBIDDEN_IMPORT = [
  /assets\/bowobharata\/labelled\//, /\/data\//, /\/lib\/perkara$/, /\/lib\/linimasa/, /\/lib\/bowobharata(?:-en)?$/,
  /\/lib\/bowobharata-game\//, /BowobharataGame$/, /\/components\/bowobharata-game\//, /\/lib\/pantau-props$/, /\/i18n\/ui$/,
];
const forbiddenIn = (src: string) => specifiers(src).filter((s) => FORBIDDEN_IMPORT.some((r) => r.test(s)));

describe('the war pages (source)', () => {
  const id = read(ID_PAGE);
  const en = read(EN_PAGE);

  it('the forbidden-import check names each way into the case', () => {
    expect(forbiddenIn(`import a from '../../../assets/bowobharata/labelled/krishna.jpg';`)).toHaveLength(1);
    expect(forbiddenIn(`import { FRAMING } from '../../../lib/bowobharata';`)).toHaveLength(1);
    expect(forbiddenIn(`import { BOWO_UI } from '../../../lib/bowobharata-en';`)).toHaveLength(1);
    expect(forbiddenIn(`import { GAME_COPY } from '../../../lib/bowobharata-game/copy';`)).toHaveLength(1);
    expect(forbiddenIn(`import G from '../../../components/BowobharataGame';`)).toHaveLength(1);
    expect(forbiddenIn(`import { UI } from '../../../i18n/ui';`)).toHaveLength(1);
    expect(forbiddenIn(`import d from '../../../data/perkara.json';`)).toHaveLength(1);
    expect(forbiddenIn(`import { CREDITS } from '../../../lib/bowobharata/model-credits';`)).toEqual([]);
    expect(forbiddenIn(`import BowobharataWar from '../../../components/BowobharataWar';`)).toEqual([]);
  });

  it('neither page imports the case data, copy, art or game', () => {
    expect(forbiddenIn(id), ID_PAGE).toEqual([]);
    expect(forbiddenIn(en), EN_PAGE).toEqual([]);
    expect(id).not.toMatch(/\.(?:jpe?g|png|webp|avif|svg)['"]/);
    expect(id).not.toMatch(/getImage|FRAMING|posters/);
  });

  it('the EN page wraps the ID page, as the case pair does', () => {
    expect(en).toMatch(/<Page locale="en" \/>/);
    expect(en).toContain("import Page from '../../../pantau/bowobharata/perang.astro';");
    expect(id).toMatch(/const \{ locale = 'id' \} = Astro\.props/);
  });

  it('one h1, the war title, in the static markup before the island', () => {
    expect(count(id, /<h1/g)).toBe(1);
    expect(id).toContain('<h1>{W.title}</h1>');
    expect(id.indexOf('<h1>')).toBeLessThan(id.indexOf('<BowobharataWar'));
    expect(count(en, /<h1/g)).toBe(0);
  });

  it('opts into the fiction chrome once, names the site as the meta author, and shows no case disclaimer or link', () => {
    expect(count(id, /fiction=\{W\.fictionNote\}/g)).toBe(1);
    expect(count(id, /author=\{SITE\.name\}/g)).toBe(1);
    expect(id).not.toMatch(/\.disclaimer|routePath\('bowobharata'|routePath\('monitor'|crumbMonitor/);
    expect(id).toMatch(/breadcrumbs=\{\[\{ name: W\.title, path \}\]\}/);
    expect(id).toContain('pageLd({ name: W.title, path, locale, description: W.description })');
    expect(id).toContain("const W = WAR_COPY[locale];");
  });

  it('mounts the island client:only with its noscript fallback', () => {
    expect(id).toMatch(/<BowobharataWar client:only="react" locale=\{locale\}>\s*<p slot="fallback">\{W\.noscript\}<\/p>\s*<\/BowobharataWar>/);
  });

  it('credits the 3D models once, after the island and outside it', () => {
    expect(id).toContain("import { CREDITS, CREDITS_EN } from '../../../lib/bowobharata/model-credits';");
    expect(id).toContain("const credits = locale === 'en' ? CREDITS_EN : CREDITS;");
    const island = id.indexOf('</BowobharataWar>');
    const at = id.indexOf('<section class="bb-credits muted"');
    expect(island).toBeGreaterThan(-1);
    expect(at).toBeGreaterThan(island);
    expect(count(id, /<section class="bb-credits/g)).toBe(1);
    expect(count(id, /credits\.map\(/g)).toBe(1);
    expect(id.slice(at)).toContain(
      '<section class="bb-credits muted" aria-label={W.creditsLabel}><h2 class="bb-credits__title">{W.credits}</h2><ul>{credits.map((c) => <li>{c.text} <a href={c.source} rel="noopener noreferrer">{W.creditSource}</a></li>)}</ul></section>',
    );
  });

  it('the war copy has every string the page reads, in both languages', () => {
    for (const l of ['id', 'en'] as const) {
      const W = WAR_COPY[l];
      for (const k of ['title', 'description', 'fictionNote', 'noscript', 'credits', 'creditsLabel', 'creditSource'] as const) expect(W[k].length, `${l} ${k}`).toBeGreaterThan(0);
      expect(W.description.length).toBeLessThanOrEqual(160);
    }
  });
});

describe('the case game links to the war mode', () => {
  it('its copy labels the link in both languages, each in its own words', () => {
    for (const l of ['id', 'en'] as const) expect(GAME_COPY[l].warLink.length, l).toBeGreaterThan(0);
    expect(GAME_COPY.id.warLink).not.toBe(GAME_COPY.en.warLink);
  });
  it('the Gate holds the link in its actions row, and no other case-game screen does', () => {
    const screens = read('src/components/bowobharata-game/screens.tsx');
    expect(count(screens, /routePath\('bowobharataWar', locale\)/g)).toBe(1);
    expect(screens).toContain(`<div className="bg-actions"><button type="button" className="btn" onClick={onStart}>{c.gateStart}</button><a href={routePath('bowobharataWar', locale)}>{c.warLink}</a></div>`);
  });
});

describe('DisclaimerBanner (source)', () => {
  const src = read(BANNER);
  it('renders data-disclaimer once, and the case disclaimer with its read-more link only without a note', () => {
    expect(count(src, /data-disclaimer/g)).toBe(1);
    expect(count(src, /t\.disclaimer/g)).toBe(1);
    expect(count(src, /t\.readMore/g)).toBe(1);
    expect(src).toContain('<div class="banner" data-disclaimer role="note"><div class="container"><strong>{t.note}</strong> {note ? note : <>{t.disclaimer} <a href={localizedPath(\'disclaimer\', locale)}>{t.readMore}</a></>}</div></div>');
  });
});

describe('BaseLayout (source): the fiction chrome is opt-in', () => {
  const layout = read('src/layouts/BaseLayout.astro');
  it('passes the note to the banner and gates the nav and footer on fiction', () => {
    expect(layout).toContain('<DisclaimerBanner locale={locale} note={fiction} />');
    expect(layout).toMatch(/fiction\?: string/);
    expect(count(layout, /data-astro-prefetch/g)).toBe(2);
    expect(layout).toMatch(/!fiction && <>\{ui\.footer\(SITE\.author\)\}/);
    expect(layout).toMatch(/\{infoDay && !fiction && \(/);
  });
});
