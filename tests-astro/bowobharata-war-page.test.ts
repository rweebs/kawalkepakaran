import { beforeAll, describe, expect, it } from 'vitest';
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
      // No person, no mail address, no line about rahmatwibowo.net, no link into the case, the archive or Monitor.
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
