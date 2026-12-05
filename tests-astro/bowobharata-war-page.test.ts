import { beforeAll, describe, expect, it } from 'vitest';
import { homedir } from 'node:os';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { getContainerRenderer } from '@astrojs/react/container-renderer';
import { loadRenderers } from 'astro:container';
import WarPage from '../src/pages/pantau/bowobharata/perang.astro';
import WarPageEn from '../src/pages/en/monitor/bowobharata/war.astro';
import GamePage from '../src/pages/pantau/bowobharata.astro';
import GamePageEn from '../src/pages/en/monitor/bowobharata.astro';
import { routePath } from '../src/i18n';
import { UI } from '../src/i18n/ui';
import { SITE } from '../src/lib/site';
import { WAR_COPY } from '../src/lib/bowobharata-war/copy';
import { CREDITS, CREDITS_EN, MODELS } from '../src/lib/bowobharata/model-credits';
import { siteOg } from '../src/lib/og';
import { bannedIn } from '../tests/bowobharata-war-banned';

/** Text as Astro escapes it into the page. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const count = (html: string, s: string) => html.split(s).length - 1;
/** The banner's whole element, from its opening tag to its two closing divs. */
const bannerOf = (html: string) => {
  const at = html.indexOf('<div class="banner" data-disclaimer role="note">');
  return at < 0 ? '' : html.slice(at, html.indexOf('</div></div>', at) + '</div></div>'.length);
};
const WAR_PATHS = new Set([routePath('bowobharataWar', 'id'), routePath('bowobharataWar', 'en')]);
/** Every href into the case, the archive or Monitor, in either language, that is not one of the two war pages. */
const caseHrefs = (html: string) =>
  [...html.matchAll(/href="([^"]*)"/g)]
    .map((m) => m[1].replace(/^https?:\/\/[^/]+/, '').replace(/[?#].*$/, ''))
    .filter((h) => /^\/(?:kasus|arsip|pantau|en\/cases|en\/archive|en\/monitor)(?:\/|$)/.test(h) && !WAR_PATHS.has(h));
const FORBIDDEN_PATH = /^\/(?:kasus|arsip|pantau|en\/cases|en\/archive|en\/monitor)(?:\/|$)/;

/** The dev machine's paths. The container renders the island's component-url, the renderer and before-hydration urls
 * and the script srcs as filesystem paths, which hold the account name; a build emits hashed urls instead. */
const DEV_ROOTS = [process.cwd(), homedir()];
/** The HTML with every attribute value that holds a dev path emptied, whatever the attribute. */
const withoutDevPaths = (html: string) =>
  html.replace(/(\s[^\s=<>"']+)="([^"]*)"/g, (m, name: string, value: string) => (DEV_ROOTS.some((r) => value.includes(r)) ? `${name}=""` : m));

// The two places the site's repository handle stays on the war pages, both site chrome the brief keeps: the footer's
// licence link and the JSON-LD publisher's sameAs. The owner has a pending decision on them (an OWNER item in the
// ledger). Pinned as an exact list, in page order: a third occurrence of the handle fails.
const HANDLE_EXCEPTIONS = ['https://github.com/rweebs/kawalkepakaran', 'https://github.com/rweebs/kawalkepakaran/blob/main/LICENSE-CONTENT.md'];
/** A person's name, handle or mail host, in any case. Not plain `bowo`: the route slug and BOWOBHARATA carry it. */
const PERSONAL = /rahmat|wibowo|rweebs|rahmatwi|gmail/i;

/** The page's JSON-LD blocks, parsed. */
const jsonLdOf = (html: string): unknown[] =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
/** What a JSON-LD value holds that the war pages may not: an author, a Person, a url or id into the case, the archive
 * or Monitor (other than the two war pages). */
function jsonLdProblems(v: unknown, at = '$'): string[] {
  if (Array.isArray(v)) return v.flatMap((x, i) => jsonLdProblems(x, `${at}[${i}]`));
  if (v && typeof v === 'object') {
    return Object.entries(v).flatMap(([k, x]) => [
      ...(k === 'author' ? [`${at}.author`] : []),
      ...(k === '@type' && (x === 'Person' || (Array.isArray(x) && x.includes('Person'))) ? [`${at} is a Person`] : []),
      ...jsonLdProblems(x, `${at}.${k}`),
    ]);
  }
  if (typeof v === 'string' && /^(?:https?:\/\/[^/]+)?\//.test(v)) {
    const path = v.replace(/^https?:\/\/[^/]+/, '').replace(/[?#].*$/, '');
    if (FORBIDDEN_PATH.test(path) && !WAR_PATHS.has(path)) return [`${at} points into ${path}`];
  }
  return [];
}

/** The page's head, from <html> to </head>. */
const headOf = (html: string) => html.slice(0, html.indexOf('</head>'));
/** The content of each meta tag with the given property or name. */
const metaOf = (html: string, key: string) =>
  [...html.matchAll(/<meta\s+(?:property|name)="([^"]+)"\s+content="([^"]*)"/g)].filter((m) => m[1] === key).map((m) => m[2]);
/** A way into the case written anywhere in a head: its slug, its OG card, or a path into the case, the archive or Monitor
 * (the two war pages aside). */
const caseInHead = (head: string) => [
  ...(head.match(/abil-sudarman|\/og\/kasus-|kasus-\d{3}/gi) ?? []),
  ...[...head.matchAll(/(?:href|content)="(?:https?:\/\/[^/"]+)?(\/[^"]*)"/g)]
    .map((m) => m[1].replace(/[?#].*$/, ''))
    .filter((p) => FORBIDDEN_PATH.test(p) && !WAR_PATHS.has(p)),
];

describe('the head checks read what they are meant to', () => {
  it('the case check names a case slug, OG card and path, and lets the war pages and the site card through', () => {
    expect(caseInHead('<meta property="og:image" content="https://kawalkepakaran.org/og/kasus-001-id.jpg" />')).not.toEqual([]);
    expect(caseInHead('<link rel="alternate" href="https://kawalkepakaran.org/kasus/abil-sudarman/bowobharata" />')).not.toEqual([]);
    expect(caseInHead('<link rel="alternate" href="/pantau/bowobharata" />')).toEqual(['/pantau/bowobharata']);
    expect(caseInHead('<link rel="canonical" href="https://kawalkepakaran.org/pantau/bowobharata/perang" /><meta property="og:image" content="https://kawalkepakaran.org/og/site-id.jpg" />')).toEqual([]);
  });
  it('the metas are read by property and by name', () => {
    expect(metaOf('<meta property="og:image" content="a" /><meta name="twitter:image" content="b" />', 'og:image')).toEqual(['a']);
    expect(metaOf('<meta property="og:image" content="a" /><meta name="twitter:image" content="b" />', 'twitter:image')).toEqual(['b']);
  });
});

describe('the privacy checks read what they are meant to', () => {
  it('the dev-path stripping empties any attribute holding a dev path, and nothing else', () => {
    const dev = `${process.cwd()}/src/components/X.tsx`;
    expect(withoutDevPaths(`<astro-island component-url="${dev}" props="{}"><script src="${homedir()}/x.ts"></script><a href="/pakar">`))
      .toBe('<astro-island component-url="" props="{}"><script src=""></script><a href="/pakar">');
  });
  it('the JSON-LD check names an author, a Person and a url into the case, and lets the war pages through', () => {
    expect(jsonLdProblems({ '@type': 'WebPage', url: 'https://kawalkepakaran.org/pantau/bowobharata/perang', item: '/en/monitor/bowobharata/war' })).toEqual([]);
    expect(jsonLdProblems({ author: { '@type': 'Person', url: '/tentang' } })).toHaveLength(2);
    expect(jsonLdProblems({ publisher: { '@id': 'https://kawalkepakaran.org/arsip#x' } })).toHaveLength(1);
    expect(jsonLdProblems([{ itemListElement: [{ item: 'https://kawalkepakaran.org/pantau' }] }, { '@type': ['Thing', 'Person'] }])).toHaveLength(2);
  });
});

describe('the case game page keeps its chrome', () => {
  let container: AstroContainer;
  beforeAll(async () => {
    container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });
  });
  for (const [locale, Page, props] of [['id', GamePage, {}], ['en', GamePageEn, {}]] as const) {
    it(`${locale}: the disclaimer banner with its read-more link, the Semua Kasus link, Konten oleh and the corrections mailto`, async () => {
      const html = await container.renderToString(Page, { props });
      const ui = UI[locale];
      expect(count(html, 'data-disclaimer')).toBe(1);
      const banner = bannerOf(html);
      expect(banner).toContain(`<strong>${esc(ui.note)}</strong> ${esc(ui.disclaimer)} <a href="${routePath('disclaimer', locale)}">${esc(ui.readMore)}</a>`);
      expect(html).toContain(`href="${routePath('archive', locale)}"`);
      expect(html).toContain(locale === 'id' ? '>Semua Kasus</a>' : `>${esc(ui.nav['/arsip'] ?? '')}</a>`);
      expect(html).toContain(esc(ui.footer(SITE.author)));
      if (locale === 'id') expect(html).toContain('Konten oleh');
      expect(html).toContain(`href="mailto:${SITE.correctionsEmail}"`);
      expect(html).toContain(`href="${routePath('monitor', locale)}"`);
      expect(html).toContain('rahmatwibowo.net');
    });
  }
});

describe('the war pages, rendered', () => {
  let container: AstroContainer;
  beforeAll(async () => {
    container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });
  });
  const cases = [
    { name: 'id, as /pantau/bowobharata/perang serves it (no props)', locale: 'id', Page: WarPage },
    { name: 'en, as /en/monitor/bowobharata/war serves it', locale: 'en', Page: WarPageEn },
  ] as const;
  for (const { name, locale, Page } of cases) {
    it(`${name}: one h1, the fiction note in the banner, the base model's credit, and no person, mailto or case link`, async () => {
      const html = await container.renderToString(Page, { props: {} });
      const W = WAR_COPY[locale];
      const ui = UI[locale];
      expect(html).toContain(`<html lang="${locale}"`);
      // One h1, the war title, outside the island and its fallback.
      expect(count(html, '<h1')).toBe(1);
      expect(html).toContain(`<h1>${esc(W.title)}</h1>`);
      expect(html.indexOf('<h1>')).toBeLessThan(html.indexOf('<astro-island'));
      // The banner: the same element, holding the fiction note in place of the case disclaimer and its link.
      expect(count(html, 'data-disclaimer')).toBe(1);
      expect(bannerOf(html)).toBe(`<div class="banner" data-disclaimer role="note"><div class="container"><strong>${esc(ui.note)}</strong> ${esc(W.fictionNote)}</div></div>`);
      expect(html).not.toContain(esc(ui.disclaimer));
      expect(html).not.toContain(`href="${routePath('disclaimer', locale)}">${esc(ui.readMore)}`);
      // The credits, after the island: the base model's CC BY line and its source.
      const islandEnd = html.lastIndexOf('</astro-island>');
      const at = html.indexOf('<section class="bb-credits');
      expect(count(html, '<section class="bb-credits')).toBe(1);
      expect(at).toBeGreaterThan(islandEnd);
      const block = html.slice(at, html.indexOf('</section>', at));
      expect(block).toContain(`<h2 class="bb-credits__title">${esc(W.credits)}</h2>`);
      const base = (locale === 'en' ? CREDITS_EN : CREDITS).find((c) => c.source === MODELS.base.source)!;
      expect(block).toContain(esc(base.text));
      expect(block).toContain(`<a href="${MODELS.base.source}" rel="noopener noreferrer">${esc(W.creditSource)}</a>`);
      // The noscript line sits in the island's fallback.
      expect(html).toContain(esc(W.noscript));
      // One lead paragraph says what the game is, after the island and before the credits, outside the island, so a reader
      // without JavaScript or a crawler learns it too; it holds no banned word or name. In the page the order is the h1,
      // the island, the lead, the credits (the lead under the h1 pushed the prologue's Throw button under the fold).
      const lead = `<p class="lead">${esc(W.description)}</p>`;
      expect(count(html, lead)).toBe(1);
      expect(count(html, '<p class="lead"')).toBe(1);
      const islandStart = html.indexOf('<astro-island');
      expect(count(html, '<astro-island')).toBe(1);
      expect(html.indexOf('</h1>')).toBeLessThan(islandStart);
      expect(html.indexOf(lead)).toBeGreaterThan(islandEnd);
      expect(html.indexOf(lead)).toBeLessThan(at);
      expect(html.slice(islandStart, islandEnd)).not.toContain(esc(W.description));
      expect(bannedIn(W.description)).toEqual([]);
      // The head: the site's own card (the plan's site default, no case art), no case name, slug, card or path.
      const ogSrc = new URL(siteOg(locale).src, SITE.url).toString();
      expect(ogSrc).toMatch(new RegExp(`/og/site-${locale}\\.jpg$`));
      expect(metaOf(html, 'og:image')).toEqual([ogSrc]);
      expect(metaOf(html, 'twitter:image')).toEqual([ogSrc]);
      const head = headOf(withoutDevPaths(html));
      expect(head.length).toBeGreaterThan(0);
      expect(bannedIn(head)).toEqual([]);
      expect(caseInHead(head)).toEqual([]);
      // No person, no mail address, no line about rahmatwibowo.net, no link into the case, the archive or Monitor.
      // First the dev paths go, and nothing of them may be left, so the stripping hides nothing else.
      const shown = withoutDevPaths(html);
      for (const r of DEV_ROOTS) expect(shown, 'a dev path left after the stripping').not.toContain(r);
      // Then the handle: exactly the two kept occurrences, in page order, removed before the case-insensitive check.
      expect(shown.match(/[^\s"'<>]*rweebs[^\s"'<>]*/gi)).toEqual(HANDLE_EXCEPTIONS);
      const rest = HANDLE_EXCEPTIONS.reduce((h, x) => h.replace(x, ''), shown);
      expect(rest.match(new RegExp(PERSONAL.source, 'gi')) ?? []).toEqual([]);
      // The same cleaned text, the whole body and not only the head, through the war mode's name and word matcher: a case
      // name that reached the page through the shared credits or the layout would show here.
      expect(bannedIn(rest), 'the whole rendered page').toEqual([]);
      // The JSON-LD: no author, no Person, no url or id into the case, the archive or Monitor.
      const lds = jsonLdOf(html);
      expect(lds.length).toBeGreaterThan(0);
      expect(jsonLdProblems(lds)).toEqual([]);
      expect(html).not.toMatch(/Rahmat|Wibowo/);
      expect(html).not.toContain('mailto:');
      expect(html).not.toContain('rahmatwibowo.net');
      expect(html).toContain(`<meta name="author" content="${esc(SITE.name)}"`);
      expect(caseHrefs(html)).toEqual([]);
      // The Kasus group and the Pantau link are out of the nav; the rest of the menu stays, prefetch and all.
      expect(html).not.toContain(locale === 'id' ? 'Semua Kasus' : `>${esc(ui.nav['/arsip'] ?? '')}</a>`);
      expect(html).toContain(`href="${routePath('experts', locale)}" data-astro-prefetch`);
      expect(html).toContain(`href="${routePath('reply', locale)}" data-astro-prefetch`);
      // The language switch leads to the other war page.
      expect(html).toContain(`href="${routePath('bowobharataWar', locale === 'id' ? 'en' : 'id')}"`);
    });
  }

  it('the href filter catches each way into the case, the archive or Monitor, and lets the two war pages through', () => {
    expect(caseHrefs('<a href="/kasus/abil-sudarman"><a href="/arsip"><a href="/pantau"><a href="/en/cases/x"><a href="/en/archive"><a href="/en/monitor"><a href="https://kawalkepakaran.id/pantau/bowobharata#x">')).toHaveLength(7);
    expect(caseHrefs('<a href="/pantau/bowobharata/perang"><a href="/en/monitor/bowobharata/war"><a href="/pakar"><a href="/kasusx">')).toEqual([]);
  });
});
