// The war pages, read as source: the ID page and its EN wrapper, what they import, their one h1, the chrome they opt
// into (the fiction note in the banner, the site as the meta author) and the 3D credits under the stage. The rendered
// pages are checked in tests-astro/bowobharata-war-page.test.ts.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { GAME_COPY } from '../src/lib/bowobharata-game/copy';
import { WAR_COPY } from '../src/lib/bowobharata-war/copy';

const read = (f: string) => readFileSync(f, 'utf8');
const ID_PAGE = 'src/pages/pantau/bowobharata/perang.astro';
const EN_PAGE = 'src/pages/en/monitor/bowobharata/war.astro';
const BANNER = 'src/components/DisclaimerBanner.astro';
const count = (s: string, re: RegExp) => s.match(re)?.length ?? 0;

/**
 * The source with its comments removed, so a pin reads code and not a note about it: HTML `<!-- -->`, JS and JSX block
 * comments (`/* *\/`, so `{/* *\/}` leaves `{}`) and `//` line comments. It walks the text once and skips over string
 * literals: a `//` or `/*` inside '…', "…" or `…` (an attribute such as href="https://…", an import path) is part of the
 * string and kept. A '…' or "…" string ends at its closing quote or at the end of the line, so a stray apostrophe in
 * markup text cannot swallow the rest of the file; a template literal may span lines. Known limit: a bare `//` in
 * markup text outside any quote (a URL written as plain text) or inside a regex literal is read as a comment.
 */
function code(src: string): string {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    const two = src.slice(i, i + 2);
    if (src.startsWith('<!--', i)) {
      const end = src.indexOf('-->', i + 4);
      i = end < 0 ? src.length : end + 3;
    } else if (two === '/*') {
      const end = src.indexOf('*/', i + 2);
      i = end < 0 ? src.length : end + 2;
    } else if (two === '//') {
      const end = src.indexOf('\n', i);
      i = end < 0 ? src.length : end;
    } else if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < src.length && src[j] !== c && (c === '`' || src[j] !== '\n')) j += src[j] === '\\' ? 2 : 1;
      out += src.slice(i, Math.min(j + 1, src.length));
      i = j + 1;
    } else {
      out += c;
      i += 1;
    }
  }
  return out;
}
/** Every module specifier a source names (static imports, re-exports, side-effect imports and import()). */
const specifiers = (src: string) => [...src.matchAll(/\b(?:from|import)\s*\(?\s*(['"])([^'"]+)\1/g)].map((m) => m[2]);

/** What a war page may not import: the case's data, copy, art and game, and the shared UI strings that hold the case
 * disclaimer. */
const FORBIDDEN_IMPORT = [
  /assets\/bowobharata\/labelled\//, /\/data\//, /\/lib\/perkara$/, /\/lib\/linimasa/, /\/lib\/bowobharata(?:-en)?$/,
  /\/lib\/bowobharata-game\//, /BowobharataGame$/, /\/components\/bowobharata-game\//, /\/lib\/pantau-props$/, /\/i18n\/ui$/,
];
const forbiddenIn = (src: string) => specifiers(src).filter((s) => FORBIDDEN_IMPORT.some((r) => r.test(s)));

describe('the comment stripper', () => {
  it('drops HTML, JSX, block and line comments, and keeps // and /* inside strings', () => {
    expect(code('a <!-- b --> c')).toBe('a  c');
    expect(code('<A {/* x={1} */} />')).toBe('<A {} />');
    expect(code('x = 1; // note\ny = 2;')).toBe('x = 1; \ny = 2;');
    expect(code('/* one\ntwo */z')).toBe('z');
    expect(code(`<a href="https://example.org/x">u</a>`)).toBe(`<a href="https://example.org/x">u</a>`);
    expect(code(`import a from '../x'; const u = 'http://h/*p*/'; const t = \`//\${u}\`;`)).toBe(`import a from '../x'; const u = 'http://h/*p*/'; const t = \`//\${u}\`;`);
    expect(code(`const q = 'it\\'s'; // c`)).toBe(`const q = 'it\\'s'; `);
    // A stray apostrophe in markup text ends at the line's end and does not hide a later comment.
    expect(code("<p>Don't</p>\n<!-- hidden -->x")).toBe("<p>Don't</p>\nx");
  });
});

describe('the war pages (source)', () => {
  // `id` and `en` are code only (comments stripped) for the pins that must be present; the raw text is read by the
  // checks for what must be absent, which a comment should trip too.
  const idRaw = read(ID_PAGE);
  const enRaw = read(EN_PAGE);
  const id = code(idRaw);
  const en = code(enRaw);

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
    expect(forbiddenIn(idRaw), ID_PAGE).toEqual([]);
    expect(forbiddenIn(enRaw), EN_PAGE).toEqual([]);
    expect(idRaw).not.toMatch(/\.(?:jpe?g|png|webp|avif|svg)['"]/);
    expect(idRaw).not.toMatch(/getImage|FRAMING|posters/);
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
    expect(idRaw).not.toMatch(/\.disclaimer|routePath\('bowobharata'|routePath\('monitor'|crumbMonitor/);
    expect(id).toMatch(/breadcrumbs=\{\[\{ name: W\.title, path \}\]\}/);
    expect(id).toContain('pageLd({ name: W.title, path, locale, description: W.description })');
    expect(id).toContain("const W = WAR_COPY[locale];");
  });

  it('says what the game is in one lead paragraph, after the island and before the credits, outside the island', () => {
    expect(count(id, />\{W\.description\}</g)).toBe(1);
    expect(count(id, /<p class="lead"/g)).toBe(1);
    // The game sits where it did: the island follows the h1 at once (the paragraph under the h1 pushed the prologue's
    // Throw button under the fold at 1440x900 and 1536x864).
    expect(id).toContain('<h1>{W.title}</h1>\n    <BowobharataWar client:only="react"');
    // The paragraph follows the island and ends before the credits: a crawler and a reader without JavaScript still get it.
    expect(id).toContain('</BowobharataWar>\n    <p class="lead">{W.description}</p>\n    <section class="bb-credits muted"');
    const mount = id.indexOf('<BowobharataWar');
    const end = id.indexOf('</BowobharataWar>');
    const lead = id.indexOf('<p class="lead">');
    expect(end).toBeGreaterThan(mount);
    expect(lead).toBeGreaterThan(end);
    expect(lead).toBeLessThan(id.indexOf('<section class="bb-credits'));
    // Outside the island's mount node: nothing of it holds the description or the paragraph.
    const inside = id.slice(mount, end);
    expect(inside).not.toContain('W.description');
    expect(inside).not.toContain('class="lead"');
    expect(count(en, /<p/g)).toBe(0);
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

/** Every case-game source: the island, its components and its library. */
const CASE_GAME_ROOTS = ['src/components/bowobharata-game', 'src/components/BowobharataGame.tsx', 'src/lib/bowobharata-game'];
const SCREENS = 'src/components/bowobharata-game/screens.tsx';
/** A link to the war mode however it is written: the route key (any quoting, routePath or ROUTES) or either path. */
const WAR_LINK = /bowobharataWar|\/pantau\/bowobharata\/perang|\/en\/monitor\/bowobharata\/war/g;
function walk(p: string): string[] {
  if (!existsSync(p)) return [];
  if (!statSync(p).isDirectory()) return [p];
  return readdirSync(p).flatMap((n) => walk(join(p, n)));
}

describe('the case game links to the war mode', () => {
  it('its copy labels the link in both languages, each in its own words', () => {
    for (const l of ['id', 'en'] as const) expect(GAME_COPY[l].warLink.length, l).toBeGreaterThan(0);
    expect(GAME_COPY.id.warLink).not.toBe(GAME_COPY.en.warLink);
  });
  it('the war-link pattern reads every spelling of the war route, and not the copy key', () => {
    for (const s of [`routePath('bowobharataWar', locale)`, `routePath("bowobharataWar", locale)`, 'ROUTES.bowobharataWar.id', `href="/pantau/bowobharata/perang"`, `'/en/monitor/bowobharata/war'`])
      expect(count(s, WAR_LINK), s).toBe(1);
    for (const s of ['c.warLink', 'warLink: string;', `warLink: 'Play the Kurukshetra war mode'`, "routePath('bowobharataGame', locale)", '/pantau/bowobharata'])
      expect(count(s, WAR_LINK), s).toBe(0);
  });
  it('the Gate holds the only war link of the whole case game: one in screens.tsx, none in any other case-game source', () => {
    const files = CASE_GAME_ROOTS.flatMap(walk).filter((f) => /\.(?:ts|tsx|astro|js|mjs)$/.test(f));
    expect(files).toEqual(expect.arrayContaining([SCREENS, 'src/components/BowobharataGame.tsx', 'src/lib/bowobharata-game/copy.ts', 'src/components/bowobharata-game/Radar.tsx']));
    const hits = Object.fromEntries(files.map((f) => [f, count(code(read(f)), WAR_LINK)]).filter(([, n]) => n));
    expect(hits).toEqual({ [SCREENS]: 1 });
    const screens = code(read(SCREENS));
    expect(screens).toContain(`<div className="bg-actions"><button type="button" className="btn" onClick={onStart}>{c.gateStart}</button><a href={routePath('bowobharataWar', locale)}>{c.warLink}</a></div>`);
  });
});

describe('DisclaimerBanner (source)', () => {
  const src = code(read(BANNER));
  it('renders data-disclaimer once, and the case disclaimer with its read-more link only without a note', () => {
    expect(count(src, /data-disclaimer/g)).toBe(1);
    expect(count(src, /t\.disclaimer/g)).toBe(1);
    expect(count(src, /t\.readMore/g)).toBe(1);
    expect(src).toContain('<div class="banner" data-disclaimer role="note"><div class="container"><strong>{t.note}</strong> {note ? note : <>{t.disclaimer} <a href={localizedPath(\'disclaimer\', locale)}>{t.readMore}</a></>}</div></div>');
  });
});

describe('BaseLayout (source): the fiction chrome is opt-in', () => {
  const layout = code(read('src/layouts/BaseLayout.astro'));
  it('passes the note to the banner and gates the nav and footer on fiction', () => {
    expect(layout).toContain('<DisclaimerBanner locale={locale} note={fiction} />');
    expect(layout).toMatch(/fiction\?: string/);
    expect(count(layout, /data-astro-prefetch/g)).toBe(2);
    expect(layout).toMatch(/!fiction && <>\{ui\.footer\(SITE\.author\)\}/);
    expect(layout).toMatch(/\{infoDay && !fiction && \(/);
  });
});
