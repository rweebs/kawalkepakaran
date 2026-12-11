import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SCAN_DIRS = [
  'src/layouts',
  'src/pages',
  'src/i18n',
  'src/lib',
  'src/components',
  'src/content/posts',
  'src/content/posts-en',
  'src/content/arsip',
  'src/content/arsip-id',
  'src/content/pakar',
  'src/content/klaim',
  'src/content/buku',
  'src/content/videos',
];

// Redirect map intentionally lists old slugs as redirect sources (`from` side).
const SKIP_FILES = new Set(['src/lib/legacy-redirects.ts']);

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(astro|ts|tsx|md|json|css)$/.test(name)) out.push(full);
  }
  return out;
}

const stripComments = (src: string, file: string) =>
  /\.(ts|tsx|css)$/.test(file)
    ? src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1')
    : src;

describe('independent Kawal Kepakaran brand', () => {
  it('contains zero InfraLoka references in chrome, routes, lib, components, and curated content', () => {
    const hits: string[] = [];
    for (const dir of SCAN_DIRS) {
      for (const file of walk(dir)) {
        if (SKIP_FILES.has(file)) continue;
        if (/infra-?loka/i.test(file)) hits.push(`filename: ${file}`);
        const content = stripComments(readFileSync(file, 'utf8'), file);
        if (/infra-?loka/i.test(content)) hits.push(`content: ${file}`);
      }
    }
    expect(hits).toEqual([]);
  });
});
