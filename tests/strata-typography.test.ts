import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const read = (p: string) => readFileSync(p, 'utf8');

function walk(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(astro|tsx|ts|css|html)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe('U1: self-hosted STRATA fonts, preloads, and light/navy metadata', () => {
  it('ships self-hosted Inter and Nunito variable woff2 files with OFL licences', () => {
    expect(existsSync('public/fonts/inter-latin-wght-normal.woff2')).toBe(true);
    expect(existsSync('public/fonts/nunito-latin-wght-normal.woff2')).toBe(true);
    expect(existsSync('public/fonts/LICENSE-inter.txt')).toBe(true);
    expect(existsSync('public/fonts/LICENSE-nunito.txt')).toBe(true);
  });

  it('preloads both variable woff2 fonts in BaseLayout and sets light/navy metadata', () => {
    const layout = read('src/layouts/BaseLayout.astro');
    expect(layout).toContain('href="/fonts/inter-latin-wght-normal.woff2"');
    expect(layout).toContain('href="/fonts/nunito-latin-wght-normal.woff2"');
    expect(layout).toMatch(/<link[^>]+rel="preload"[^>]+as="font"[^>]+type="font\/woff2"[^>]+crossorigin/);
    expect(layout).toContain('<meta name="color-scheme" content="light" />');
    expect(layout).toContain('<meta name="theme-color" content="#1D3557" />');
  });

  it('declares Inter, Nunito, and metric-matched fallback @font-face rules wired to root tokens', () => {
    const css = read('src/styles/global.css');
    expect(css).toContain('font-family: "Inter"');
    expect(css).toContain('font-family: "Nunito"');
    expect(css).toContain('font-family: "Inter Fallback"');
    expect(css).toContain('font-family: "Nunito Fallback"');
    expect(css).toMatch(/--font:\s*"Inter",\s*"Inter Fallback"/);
    expect(css).toMatch(/--font-display:\s*"Nunito",\s*"Nunito Fallback"/);
  });

  it('updates manifest.webmanifest to light ground and STRATA navy theme_color', () => {
    const manifest = JSON.parse(read('public/manifest.webmanifest')) as {
      background_color: string;
      theme_color: string;
    };
    expect(manifest.background_color).toBe('#FFFFFF');
    expect(manifest.theme_color).toBe('#1D3557');
  });

  it('contains zero third-party font or icon CDN references in shipped source', () => {
    const files = [...walk('src'), ...walk('public')];
    for (const file of files) {
      const content = read(file);
      expect(content, file).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com|use\.fontawesome\.com/);
    }
  });
});

describe('U2: STRATA light editorial shell, typography scale, flat cards, and synced verdicts', () => {
  it('renders the 5-color .accent-line top stripe in BaseLayout and styles it in global.css', () => {
    expect(read('src/layouts/BaseLayout.astro')).toContain('class="accent-line"');
    const css = read('src/styles/global.css');
    expect(css).toContain('.accent-line');
    expect(css).toContain('--color-primary: #E63946;');
    expect(css).toContain('--color-heading: #1D3557;');
    expect(css).toContain('--color-surface: #F8F9FA;');
  });

  it('sets h1, h2, h3 to Nunito 900 with display leading and removes backdrop-filter glass from global.css', () => {
    const css = read('src/styles/global.css');
    expect(css).toMatch(/h1,\s*h2,\s*h3\s*\{[^}]*font-family:\s*var\(--font-display\)[^}]*font-weight:\s*900/);
    expect(css).not.toContain('backdrop-filter');
  });

  it('uses AA-safe STRATA light-mode verdict tokens synced with src/lib/badge.ts', () => {
    const css = read('src/styles/global.css');
    expect(css).toContain('--verdict-confirmed: #217C71;');
    expect(css).toContain('--verdict-partly: #C93E1C;');
    expect(css).toContain('--verdict-unsupported: #D61B29;');
    expect(css).toContain('--verdict-unverified: #417393;');
  });
});
