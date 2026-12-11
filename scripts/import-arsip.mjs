// Case migration importer. Reads Professional Blacklist posts (and native .id.md counterparts) from a source repo,
// strips InfraLoka branding, normalizes slugs, applies PII/medical/KUHP Pasal 433/434/441 safety gates, and publishes
// eligible active cases into src/content/arsip, src/content/arsip-id, src/content/{pakar,klaim}/generated, and public/img.
// Run: node scripts/import-arsip.mjs --source /path/to/source
// Mode "report" (default) writes tmp/arsip-hold-report.md and copies nothing.
// Add --write to copy eligible posts and compress images to WebP (1600 px max).
// Add --publish with --write to write draft: false.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  frontmatter, holdFlags, imageName, kindFor, klaimFromDocument, klaimId, kuhpFlags, langFor,
  pakarFromParty, parseRules, parseSlugs, partiesFor, releaseByTrimming, rewriteImages, rewriteLinks,
  sanitizeKuhp, sanitizeSlug, statusFor, stripInfraloka, stripTitle, titleFrom, trimMentions,
} from './arsip-lib.mjs';

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const SOURCE = flag('--source', process.env.INFRALOKA_DIR);
if (!SOURCE) {
  console.error('Usage: node scripts/import-arsip.mjs --source /path/to/source   (or set INFRALOKA_DIR)');
  process.exit(1);
}

const slugs = parseSlugs(readFileSync(join(SOURCE, 'src/lib/blacklist-slugs.ts'), 'utf8'));
const rules = parseRules(readFileSync(join(SOURCE, 'src/lib/blacklist-parties.ts'), 'utf8'));

// Deterministic unique sanitized slug mapping
const usedSlugs = new Set();
const slugMap = new Map();
const renamedSlugs = [];
for (const slug of slugs) {
  const base = sanitizeSlug(slug);
  let candidate = base;
  let n = 2;
  while (usedSlugs.has(candidate)) {
    candidate = `${base}-${n}`;
    n += 1;
  }
  usedSlugs.add(candidate);
  slugMap.set(slug, candidate);
  if (candidate !== slug) renamedSlugs.push({ from: slug, to: candidate });
}

// Track previously published slugs in src/content/arsip so renamed ones get 301s
const existingPublished = new Set(
  existsSync('src/content/arsip')
    ? readdirSync('src/content/arsip').filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''))
    : [],
);

/** Move a leading standalone image in block 2 (right after an italic lead) to block 1 so .has-header hides the duplicate. */
function normalizeLeadingImage(md) {
  const trimmed = md.replace(/^\s+/, '');
  const parts = trimmed.split(/\n\n+/);
  if (parts.length >= 2 && !/^!\[/.test(parts[0]) && /^!\[[^\]]*\]\(\/img\/arsip-[^)]+\)\s*$/.test(parts[1])) {
    return `${parts[1]}\n\n${parts[0]}\n\n${parts.slice(2).join('\n\n')}`;
  }
  return trimmed;
}

/** Run the full safety + sanitization pipeline on a markdown file. */
function processMarkdown(rawText, forcedLang) {
  const detectedLang = forcedLang ?? langFor(rawText);
  const scrubbed = stripInfraloka(rawText, detectedLang);
  const flags = holdFlags(scrubbed);

  let text = scrubbed;
  let copy = true;
  let trimmed = false;
  let removed = [];
  let fromHold = false;

  if (flags.action === 'hold') {
    const rel = releaseByTrimming(scrubbed);
    text = rel.text;
    copy = rel.released;
    trimmed = true;
    removed = rel.removed;
    fromHold = true;
  } else if (flags.action === 'trim') {
    text = trimMentions(scrubbed).text;
    trimmed = true;
  }

  const rawTitle = titleFrom(text) || titleFrom(scrubbed);
  const title = sanitizeKuhp(stripInfraloka(rawTitle, detectedLang), { isTitle: true, lang: detectedLang });
  const body = sanitizeKuhp(stripTitle(text), { isTitle: false, lang: detectedLang });
  const kuhp = kuhpFlags(`${title}\n${body}`);
  if (kuhp.action === 'hold') copy = false;

  return { lang: detectedLang, title, body, flags, kuhp, copy, trimmed, removed, fromHold, size: rawText.length };
}

const rows = [];
const missing = [];
for (const sourceSlug of slugs) {
  const file = join(SOURCE, 'src/content/blog', `${sourceSlug}.md`);
  if (!existsSync(file)) { missing.push(sourceSlug); continue; }
  const raw = readFileSync(file, 'utf8');
  const outSlug = slugMap.get(sourceSlug);
  const kind = kindFor(sourceSlug);
  const proc = processMarkdown(raw);
  const idFile = join(SOURCE, 'src/content/blog', `${sourceSlug}.id.md`);
  const idProc = existsSync(idFile) ? processMarkdown(readFileSync(idFile, 'utf8'), 'id') : null;
  rows.push({
    sourceSlug,
    slug: outSlug,
    kind,
    status: statusFor(kind),
    parties: partiesFor(sourceSlug, rules),
    ...proc,
    idPair: idProc,
  });
}

const heldRows = rows.filter((r) => !r.copy);
const eligibleRows = rows.filter((r) => r.copy);
const idPairsTotal = rows.filter((r) => r.idPair).length;
const idPairsEligible = eligibleRows.filter((r) => r.idPair?.copy).length;
const idPairsHeld = rows.filter((r) => r.idPair && !r.idPair.copy);

const holdReason = (r) => [
  r.flags.pii.length && `data pribadi (${r.flags.pii.length})`,
  r.flags.heavy.length && !r.copy && `medis berat (${r.flags.heavy.length})`,
  r.kuhp.slurs.length && `KUHP slur (${r.kuhp.slurs.length})`,
  r.kuhp.familySmears.length && `KUHP family smear (${r.kuhp.familySmears.length})`,
  r.kuhp.unhedgedCriminal.length && `KUHP unhedged criminal (${r.kuhp.unhedgedCriminal.length})`,
].filter(Boolean).join(', ');

const parties = new Map();
for (const r of eligibleRows) for (const p of r.parties) parties.set(p.slug, { ...p, n: (parties.get(p.slug)?.n ?? 0) + 1 });

const renamedPublished = renamedSlugs.filter((x) => existingPublished.has(x.from));

const report = `# Laporan migrasi dan penahanan kasus

Sumber: ${SOURCE} · ${slugs.length} slug · ${rows.length} berkas ditemukan · hilang: ${missing.join(', ') || '-'}

| Kategori | Jumlah |
|---|---|
| Layak terbit (utama) | ${eligibleRows.length} |
| Tertahan (PII / medis / KUHP Pasal 433/434/441) | ${heldRows.length} |
| Pasangan native Bahasa Indonesia (.id.md) ditemukan | ${idPairsTotal} |
| Pasangan native Bahasa Indonesia layak terbit | ${idPairsEligible} |
| Pasangan native Bahasa Indonesia tertahan | ${idPairsHeld.length} |
| Slug diganti nama (sanitasi brand/KUHP) | ${renamedSlugs.length} |
| Slug terbit sebelumnya yang diganti nama (perlu 301) | ${renamedPublished.length} |

Pihak: ${parties.size} (${['Company', 'Person', 'Group'].map((k) => `${k}: ${[...parties.values()].filter((p) => p.kind === k).length}`).join(', ')}).
Jenis: ${['somasi', 'aduan', 'ringkasan', 'analisis', 'catatan'].map((k) => `${k}: ${eligibleRows.filter((r) => r.kind === k).length}`).join(', ')}.

## Tertahan — Utama (${heldRows.length})

${heldRows.map((r) => {
  const details = [
    ...r.flags.pii.slice(0, 2).map((p) => `    - pii: ${p}`),
    ...r.kuhp.slurs.slice(0, 2).map((x) => `    - kuhp-slur l.${x.line}: ${x.text}`),
    ...r.kuhp.familySmears.slice(0, 2).map((x) => `    - kuhp-family l.${x.line}: ${x.text}`),
    ...r.kuhp.unhedgedCriminal.slice(0, 2).map((x) => `    - kuhp-criminal l.${x.line}: ${x.text}`),
  ].join('\n');
  return `- \`${r.sourceSlug}\` (${r.kind}, ${Math.round(r.size / 1024)} KB): ${r.title.slice(0, 80)} — ${holdReason(r)}${details ? `\n${details}` : ''}`;
}).join('\n') || '_tidak ada_'}

## Tertahan — Pasangan .id.md (${idPairsHeld.length})

${idPairsHeld.map((r) => `- \`${r.sourceSlug}.id.md\`: ${holdReason(r.idPair)}`).join('\n') || '_tidak ada_'}

## Slug terbit sebelumnya yang diganti nama (${renamedPublished.length})

${renamedPublished.map((x) => `- \`${x.from}\` -> \`${x.to}\``).join('\n') || '_tidak ada_'}
`;

mkdirSync('tmp', { recursive: true });
writeFileSync('tmp/arsip-hold-report.md', report);
console.log(`report: tmp/arsip-hold-report.md | eligible ${eligibleRows.length} (id-pairs ${idPairsEligible}/${idPairsTotal}), held ${heldRows.length}, renamed ${renamedSlugs.length} (previously published: ${renamedPublished.length}) | parties ${parties.size}`);

if (args.includes('--write')) {
  const sharp = (await import('sharp')).default;
  const archivedAt = new Date().toISOString().slice(0, 10);
  const draft = !args.includes('--publish');

  // Map only eligible source slugs -> output sanitized slugs for internal link rewriting
  const eligibleSlugMap = new Map(eligibleRows.map((r) => [r.sourceSlug, r.slug]));

  // Clean-slate rebuild
  for (const [dir, ext] of [
    ['src/content/arsip', '.md'],
    ['src/content/arsip-id', '.md'],
    ['src/content/pakar/generated', '.json'],
    ['src/content/klaim/generated', '.json'],
  ]) {
    mkdirSync(dir, { recursive: true });
    for (const f of readdirSync(dir)) if (f.endsWith(ext)) rmSync(join(dir, f));
  }

  const available = new Set(existsSync(join(SOURCE, 'public/blog')) ? readdirSync(join(SOURCE, 'public/blog')) : []);
  const images = new Set();
  const droppedImages = [];
  const partyMap = new Map();
  let idWritten = 0;

  for (const r of eligibleRows) {
    const rewritten = rewriteImages(r.body, available);
    rewritten.md = normalizeLeadingImage(rewriteLinks(rewritten.md, eligibleSlugMap));
    for (const img of rewritten.images) images.add(img);
    for (const d of rewritten.dropped) droppedImages.push(`${r.slug}: ${d}`);
    const fm = frontmatter({
      title: r.title,
      lang: r.lang,
      kind: r.kind,
      status: r.status,
      parties: r.parties.map((p) => p.slug),
      trimmed: r.trimmed,
      archivedAt,
      draft,
    });
    writeFileSync(join('src/content/arsip', `${r.slug}.md`), `${fm}${rewritten.md}\n`);

    if (r.idPair?.copy) {
      const idRewritten = rewriteImages(r.idPair.body, available);
      idRewritten.md = normalizeLeadingImage(rewriteLinks(idRewritten.md, eligibleSlugMap));
      for (const img of idRewritten.images) images.add(img);
      for (const d of idRewritten.dropped) droppedImages.push(`${r.slug}.id: ${d}`);
      const idFm = frontmatter({
        title: r.idPair.title || r.title,
        lang: 'id',
        kind: r.kind,
        status: r.status,
        parties: r.parties.map((p) => p.slug),
        trimmed: r.idPair.trimmed,
        archivedAt,
        draft,
      });
      writeFileSync(join('src/content/arsip-id', `${r.slug}.md`), `${idFm}${idRewritten.md}\n`);
      idWritten += 1;
    }

    for (const p of r.parties) {
      const entry = partyMap.get(p.slug) ?? { name: p.name, kind: p.kind, articles: [] };
      entry.articles.push(r.slug);
      partyMap.set(p.slug, entry);
    }
  }

  const CURATED = new Set(['abil-sudarman']);
  let claimsWritten = 0;
  for (const [slug, party] of partyMap) {
    if (CURATED.has(slug)) continue;
    writeFileSync(join('src/content/pakar/generated', `${slug}.json`), `${JSON.stringify(pakarFromParty({ ...party, draft }), null, 2)}\n`);
  }
  for (const r of eligibleRows.filter((e) => ['somasi', 'aduan'].includes(e.kind))) {
    for (const party of r.parties.filter((q) => !CURATED.has(q.slug))) {
      const article = { slug: r.slug, title: r.title, kind: r.kind };
      writeFileSync(join('src/content/klaim/generated', `${klaimId(party.slug, r.slug)}.json`), `${JSON.stringify(klaimFromDocument({ party: party.slug, article, draft }), null, 2)}\n`);
      claimsWritten += 1;
    }
  }

  mkdirSync('public/img', { recursive: true });
  const missingImages = [];
  const failed = [];
  let written = 0;
  let bytes = 0;
  for (const img of images) {
    const out = join('public/img', imageName(img));
    const src = join(SOURCE, 'public/blog', img);
    if (!existsSync(src)) { missingImages.push(img); continue; }
    if (existsSync(out)) continue;
    try {
      const info = await sharp(src).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 74 }).toFile(out);
      written += 1;
      bytes += info.size;
    } catch (e) { failed.push(`${img}: ${e.message}`); }
  }

  const released = eligibleRows.filter((x) => x.fromHold);
  const removedTotal = released.reduce((n, x) => n + x.removed.length, 0);
  console.log(`written: ${eligibleRows.length} posts + ${idWritten} native .id.md pairs (${eligibleRows.filter((x) => x.trimmed).length} trimmed; ${released.length} released from medical hold, ${removedTotal} parts removed), ${partyMap.size - (partyMap.has('abil-sudarman') ? 1 : 0)} profiles, ${claimsWritten} claims, ${written} new images (${(bytes / 1048576).toFixed(1)} MB), ${images.size} referenced`);
  console.log(`held: ${heldRows.length}; images dropped: ${droppedImages.length}; failed: ${failed.length}${failed.length ? ` ${failed.slice(0, 2).join(' | ')}` : ''}`);
}
