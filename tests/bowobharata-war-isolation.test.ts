// The war mode's separation from the case (plan, Global Constraints): what the war files may import, the words they may
// not hold, where they may read the clock, and the case files' one-way ignorance of the war.
import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { bannedIn } from './bowobharata-war-banned';

function walk(p: string): string[] {
  if (!existsSync(p)) return [];
  if (!statSync(p).isDirectory()) return [p];
  return readdirSync(p).flatMap((n) => walk(join(p, n)));
}
const sources = (roots: readonly string[]) => roots.flatMap(walk).filter((f) => /\.(ts|tsx|astro)$/.test(f));

const WAR_LIB = 'src/lib/bowobharata-war';
const WAR_WORLD = `${WAR_LIB}/world`;
const ISLAND = 'src/components/BowobharataWar.tsx';
const WAR_ROOTS = [WAR_LIB, ISLAND, 'src/components/bowobharata-war', 'src/pages/pantau/bowobharata/perang.astro', 'src/pages/en/monitor/bowobharata/war.astro'];
/** The case side: the case game, the shared scene and its stage, the allegory's copy, and every page that imports any of
 * them (the game pages, the allegory pages, Pantau) with its EN twin. The last case test derives the page list from the
 * imports, so a page dropped from here fails it. */
const CASE_PAGES = [
  'src/pages/pantau/bowobharata.astro', 'src/pages/en/monitor/bowobharata.astro',
  'src/pages/kasus/abil-sudarman/bowobharata.astro', 'src/pages/en/cases/abil-sudarman/bowobharata.astro',
  'src/pages/pantau.astro', 'src/pages/en/monitor.astro',
];
const CASE_ROOTS = [
  'src/lib/bowobharata-game', 'src/components/BowobharataGame.tsx', 'src/components/bowobharata-game', 'src/lib/bowobharata',
  'src/lib/bowobharata.ts', 'src/lib/bowobharata-en.ts', 'src/components/BowobharataStage.astro', 'src/scripts/bowobharata-stage.ts',
  ...CASE_PAGES,
];

/** The case-game modules that hold no case copy, data or text (Separation allow-list). */
const CASE_ALLOWED = new Set([
  ...['drive', 'chase', 'collide', 'geom', 'input', 'tuning', 'world'].map((m) => `src/lib/bowobharata-game/${m}.ts`),
  ...['perf', 'dispose', 'chariot-bind', 'ground3d'].map((m) => `src/lib/bowobharata-game/world/${m}.ts`),
]);
/** The case's data and copy, which no war file may reach. */
const FORBIDDEN = [/^src\/data\//, /^src\/lib\/linimasa/, /^src\/lib\/perkara(?:\.ts)?$/, /^src\/lib\/bowobharata(?:-en)?\.ts$/];
const isCaseGame = (p: string) =>
  p === 'src/lib/bowobharata-game' || p.startsWith('src/lib/bowobharata-game/') || p === 'src/components/bowobharata-game' || p.startsWith('src/components/bowobharata-game/') || p === 'src/components/BowobharataGame.tsx';

/**
 * Every module specifier a source names: static and type imports, re-exports, side-effect imports and import(). It reads
 * literal specifiers as the retirement test does: a template-literal import(`...`), `import.meta.glob`, a root-absolute
 * '/src/...' specifier and a '.js'-suffixed standing-in for a '.ts' file are not seen, and a commented-out import still counts.
 */
function specifiers(src: string): string[] {
  const out = [...src.matchAll(/\b(?:from|import)\s*\(?\s*(['"])([^'"]+)\1/g)].map((m) => m[2]);
  return [...new Set(out)];
}

/** A relative specifier as the repository path it resolves to, the way TypeScript tries a file before a folder. */
function resolve(from: string, spec: string): string | null {
  if (!spec.startsWith('.')) return null;
  const base = normalize(join(dirname(from), spec));
  for (const c of [base, `${base}.ts`, `${base}.tsx`, `${base}.astro`, join(base, 'index.ts'), join(base, 'index.tsx')]) {
    if (existsSync(c) && statSync(c).isFile()) return c;
  }
  return base;
}

/** Why a resolved path is out of bounds for the war, or null when it is not. */
function outOfBounds(to: string): string | null {
  if (FORBIDDEN.some((r) => r.test(to))) return "the case's data or copy";
  if (isCaseGame(to) && !CASE_ALLOWED.has(to)) return 'off the Separation allow-list';
  return null;
}

/** The site's page chrome, which the war pages render through: build-time markup (banner, nav, footer, meta), not war
 * code, whose own imports (the footer's sitemap line reads src/data/) never reach the island. Exactly this one layout,
 * matched whole: no other layout, page or src/lib/ path is a stop. */
const CHROME_STOPS: readonly string[] = ['src/layouts/BaseLayout.astro'];

/** Where the walk stops: the allow-listed case modules (their type-only `./types` import is erased at build), the
 * shared scene's pieces, the war's own files, which this test reads one by one, and the page chrome. */
const walkStops = (p: string) => CASE_ALLOWED.has(p) || p.startsWith('src/lib/bowobharata/') || p.startsWith(`${WAR_LIB}/`) || CHROME_STOPS.includes(p);

/** The first out-of-bounds path a module reaches through its relative imports, transitively, with the chain to it. */
function reaches(from: string, seen = new Set<string>()): string[] | null {
  if (seen.has(from) || !/\.(ts|tsx|astro)$/.test(from) || !existsSync(from)) return null;
  seen.add(from);
  for (const spec of specifiers(readFileSync(from, 'utf8'))) {
    const to = resolve(from, spec);
    if (!to) continue;
    if (outOfBounds(to)) return [to];
    if (walkStops(to)) continue;
    const deeper = reaches(to, seen);
    if (deeper) return [to, ...deeper];
  }
  return null;
}

/** The repository paths a war file's imports reach, directly or through the modules they import, and why each one is
 * out of bounds. */
function violations(file: string, src: string): string[] {
  return specifiers(src).flatMap((spec) => {
    const to = resolve(file, spec);
    if (!to) return [];
    const why = outOfBounds(to);
    if (why) return [`${spec} reaches ${to}, ${why}`];
    if (walkStops(to)) return [];
    const chain = reaches(to);
    return chain ? [`${spec} reaches ${chain.at(-1)} through ${[to, ...chain.slice(0, -1)].join(' > ')}, ${outOfBounds(chain.at(-1)!)}`] : [];
  });
}

/** A specifier into the war mode: its library and component folders, or the island by its file name. */
const WAR_IMPORT = /bowobharata-war|BowobharataWar/;

/** What makes a page a case page: it imports the case game, the shared scene or its stage, the allegory's copy, or
 * another case page (an EN twin wraps its ID page). */
const CASE_TARGET = /^src\/(?:lib\/bowobharata-game(?:\/|\.)|components\/bowobharata-game\/|components\/BowobharataGame\.tsx$|lib\/bowobharata\/|lib\/bowobharata(?:-en)?\.ts$|components\/BowobharataStage\.astro$)/;
function casePagesOf(pages: readonly string[]): string[] {
  const found = new Set<string>();
  for (let grew = true; grew; ) {
    grew = false;
    for (const p of pages) {
      if (found.has(p)) continue;
      const targets = specifiers(readFileSync(p, 'utf8')).map((s) => resolve(p, s)).filter((t): t is string => !!t);
      if (targets.some((t) => CASE_TARGET.test(t) || found.has(t))) { found.add(p); grew = true; }
    }
  }
  return [...found];
}

/** Comments out, so a note about a rule does not trip it. */
const code = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

describe('war isolation (source)', () => {
  const WAR_FILES = sources(WAR_ROOTS);

  it('walks the war files that exist so far', () => {
    expect(WAR_FILES).toContain(`${WAR_LIB}/copy.ts`);
    expect(WAR_FILES).toContain(`${WAR_LIB}/tuning.ts`);
  });

  it('walks both war pages', () => {
    expect(WAR_FILES).toContain('src/pages/pantau/bowobharata/perang.astro');
    expect(WAR_FILES).toContain('src/pages/en/monitor/bowobharata/war.astro');
  });

  it('stops only at the one page layout: no other layout, no page and no src/lib/ path', () => {
    expect(CHROME_STOPS).toEqual(['src/layouts/BaseLayout.astro']);
    expect(walkStops('src/layouts/BaseLayout.astro')).toBe(true);
    for (const p of ['src/layouts/ArticleLayout.astro', 'src/layouts/Other.astro', 'src/pages/pantau/bowobharata.astro', 'src/pages/pantau.astro', 'src/lib/sitemap-latest.ts', 'src/lib/pantau-props.ts', 'src/lib/site.ts', 'src/components/DisclaimerBanner.astro'])
      expect(walkStops(p), p).toBe(false);
    // The stop is needed and real: past it the walk would reach the dossier's data through the footer's sitemap line.
    expect(reaches('src/layouts/BaseLayout.astro')?.at(-1)).toMatch(/^src\/data\//);
    // A war page that imports the layout passes; one that imports what the layout imports does not.
    const page = 'src/pages/pantau/bowobharata/perang.astro';
    expect(violations(page, `import BaseLayout from '../../../layouts/BaseLayout.astro';`)).toEqual([]);
    expect(violations(page, `import { SITEMAP_LATEST } from '../../../lib/sitemap-latest';`)).toHaveLength(1);
  });

  it('the import check resolves the way the bundler does, and names each way out', () => {
    const f = `${WAR_LIB}/world/units3d.ts`;
    expect(violations(f, `import { DRIVE } from '../../bowobharata-game/tuning';`)).toEqual([]);
    expect(violations(f, `import { disposeGroup } from '../../bowobharata-game/world/dispose';`)).toEqual([]);
    expect(violations(f, `import { groundHeight } from '../../bowobharata/stage-math';`)).toEqual([]);
    expect(violations(f, `import { GAME_COPY } from '../../bowobharata-game/copy';`)).toHaveLength(1);
    expect(violations(f, `import type { SceneGame } from '../../bowobharata-game/world/types';`)).toHaveLength(1);
    expect(violations(f, `const m = await import('../../bowobharata-game/engine');`)).toHaveLength(1);
    expect(violations(f, `export { x } from "../../bowobharata-game/record";`)).toHaveLength(1);
    expect(violations(f, `import { PARVAS } from '../../bowobharata';`)).toHaveLength(1);
    expect(violations(f, `import { kategoriKey } from '../../perkara';`)).toHaveLength(1);
    expect(violations(f, `import data from '../../../data/perkara.json';`)).toHaveLength(1);
    expect(violations(f, `import { x } from '../../linimasa-en';`)).toHaveLength(1);
    expect(violations(ISLAND, `import Hud from './bowobharata-game/Hud';`)).toHaveLength(1);
    expect(violations(ISLAND, `import G from './BowobharataGame';`)).toHaveLength(1);
    expect(violations(ISLAND, `import x from './bowobharata-game';`)).toHaveLength(1);
    expect(violations(f, `import { x } from '../../bowobharata-game';`)).toHaveLength(1);
    expect(violations(f, `import { mulberry32 } from '../../sky/rng';`)).toEqual([]);
  });

  it('follows imports transitively: a module that pulls in the dossier is caught, and the message names the path', () => {
    const f = `${WAR_LIB}/world/units3d.ts`;
    const hits = violations(f, `import p from '../../pantau-props';`);
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatch(/reaches src\/data\/[\w-]+\.json through src\/lib\/pantau-props\.ts/);
  });

  it('every import is on the Separation allow-list and none reaches the case data or copy', () => {
    for (const f of WAR_FILES) expect(violations(f, readFileSync(f, 'utf8')), f).toEqual([]);
  });

  it('no war file holds a banned word or name form', () => {
    for (const f of WAR_FILES) expect(bannedIn(readFileSync(f, 'utf8')), f).toEqual([]);
  });

  it('no clock or Math.random outside world/ and the island', () => {
    for (const f of WAR_FILES.filter((f) => !f.startsWith(`${WAR_WORLD}/`) && f !== ISLAND))
      expect(code(readFileSync(f, 'utf8')).match(/Math\.random|Date\.now|performance\.now/g) ?? [], f).toEqual([]);
  });

  it('world/ imports no copy and draws no text', () => {
    for (const f of WAR_FILES.filter((f) => f.startsWith(`${WAR_WORLD}/`))) {
      const src = readFileSync(f, 'utf8');
      expect(src.includes(`'../copy'`) || src.includes(`"../copy"`), f).toBe(false);
      expect(specifiers(src).filter((s) => resolve(f, s) === `${WAR_LIB}/copy.ts`), f).toEqual([]);
      expect(src, f).not.toMatch(/fillText|strokeText/);
    }
  });
});

describe('case isolation (source)', () => {
  const CASE_FILES = sources(CASE_ROOTS);

  it('walks the case game, the shared scene and both case pages', () => {
    for (const f of ['src/lib/bowobharata-game/copy.ts', 'src/components/BowobharataGame.tsx', 'src/lib/bowobharata/KurukshetraScene.ts', 'src/pages/pantau/bowobharata.astro', 'src/pages/en/monitor/bowobharata.astro'])
      expect(CASE_FILES).toContain(f);
  });

  it('the war-import pattern names the war library and the war island however they are imported', () => {
    for (const s of ['../lib/bowobharata-war/copy', '../../components/bowobharata-war/Hud', '../components/BowobharataWar', './BowobharataWar.tsx'])
      expect(WAR_IMPORT.test(s), s).toBe(true);
    for (const s of ['../lib/bowobharata-game/copy', '../components/BowobharataGame', '../lib/bowobharata/KurukshetraScene', '../components/BowobharataStage.astro'])
      expect(WAR_IMPORT.test(s), s).toBe(false);
  });

  it('no case file imports from the war mode', () => {
    for (const f of CASE_FILES) expect(specifiers(readFileSync(f, 'utf8')).filter((s) => WAR_IMPORT.test(s)), f).toEqual([]);
  });

  it('CASE_TARGET matches one real path per alternative, and no war path', () => {
    // Every case page is also found through another target (the case game, or another case page), so the derivation below
    // cannot show that an alternative works: this does, one real file for each, so no alternative can be dropped unseen.
    const REAL = [
      ['the case game lib', 'src/lib/bowobharata-game/engine.ts'],
      ['the case game copy', 'src/lib/bowobharata-game/copy.ts'],
      ['the case game components', 'src/components/bowobharata-game/screens.tsx'],
      ['the case game island', 'src/components/BowobharataGame.tsx'],
      ['the shared scene', 'src/lib/bowobharata/KurukshetraScene.ts'],
      ['the stage component', 'src/components/BowobharataStage.astro'],
      ['the allegory copy, ID', 'src/lib/bowobharata.ts'],
      ['the allegory copy, EN', 'src/lib/bowobharata-en.ts'],
    ] as const;
    for (const [what, path] of REAL) {
      expect(existsSync(path), `${what} exists: ${path}`).toBe(true);
      expect(CASE_TARGET.test(path), `${what}: ${path}`).toBe(true);
    }
    // No war file is a case target (the war pages reach the shared scene's credits by an import, not by being one).
    const WAR = sources(WAR_ROOTS);
    expect(WAR.length).toBeGreaterThan(20);
    expect(WAR.filter((f) => CASE_TARGET.test(f))).toEqual([]);
    for (const f of ['src/lib/bowobharata-war/copy.ts', 'src/components/BowobharataWar.tsx', 'src/components/bowobharata-war/Hud.tsx', 'src/pages/pantau/bowobharata/perang.astro', 'src/pages/en/monitor/bowobharata/war.astro'])
      expect(CASE_TARGET.test(f), f).toBe(false);
  });

  it('walks every page that imports the case game, the shared scene or a case page: the list is the one the imports give', () => {
    const PAGES = walk('src/pages').filter((f) => /\.(ts|tsx|astro)$/.test(f));
    const warPages = new Set(WAR_ROOTS.filter((r) => r.startsWith('src/pages/')));
    const derived = casePagesOf(PAGES).filter((f) => !warPages.has(f)).sort();
    expect(derived).toEqual([...CASE_PAGES].sort());
    expect(derived.filter((f) => !CASE_FILES.includes(f))).toEqual([]);
    // The derivation is real: it finds the allegory page through its imports, and its EN twin through the page it wraps.
    expect(casePagesOf(['src/pages/kasus/abil-sudarman/bowobharata.astro'])).toEqual(['src/pages/kasus/abil-sudarman/bowobharata.astro']);
    expect(casePagesOf(['src/pages/en/cases/abil-sudarman/bowobharata.astro'])).toEqual([]);
    expect(casePagesOf(['src/pages/en/cases/abil-sudarman/bowobharata.astro', 'src/pages/kasus/abil-sudarman/bowobharata.astro'])).toHaveLength(2);
    // A page that only links to the allegory is not a case page. The war page reads the shared scene's model credits,
    // so the derivation finds it too: the war pages are taken out above, and walked by the war tests instead.
    expect(casePagesOf(['src/pages/kasus/abil-sudarman/index.astro'])).toEqual([]);
    expect(casePagesOf(['src/pages/pantau/bowobharata/perang.astro'])).toEqual(['src/pages/pantau/bowobharata/perang.astro']);
  });
});
