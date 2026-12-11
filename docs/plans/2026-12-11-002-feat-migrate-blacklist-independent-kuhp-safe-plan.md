---
title: Independent Case Migration & KUHP Safety Hardening - Plan
type: feat
date: 2026-12-11
topic: migrate-blacklist-independent-kuhp-safe
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-brainstorm
execution: code
---

# Independent Case Migration & KUHP Safety Hardening - Plan

## Goal Capsule

- **Objective:** Migrate all eligible Professional Blacklist posts (including all header illustrations, evidence images, leads, series links, metadata, and the 50 native Indonesian/English `.id.md` + `.md` pairs without translating single-language posts) into Kawal Kepakaran as active, first-class cases, parties, and claim records under `/kasus`, `/pakar`, and `/klaim`, decouple Kawal Kepakaran completely from InfraLoka site-wide, and harden all migrated content and framing for **UU No. 1 Tahun 2023 (KUHP) Pasal 433, 434, and 441**.
- **Product authority:** Requirements and scope confirmed in brainstorm dialogue (2026-12-11). **Product Contract preservation:** Product Contract unchanged.
- **Execution profile:** Astro 7 static site with Node.js importer scripts (`scripts/import-arsip.mjs`, `scripts/arsip-lib.mjs`); execute sequentially (`U1` → `U2` → `U3` → `U4` → `U5` → `U6`), proving sanitizer and route contracts with unit tests before running the full migration and production build.
- **Stop conditions:** Stop and surface a blocker if the sibling source repository (`src/lib/blacklist-slugs.ts`, `src/content/blog/`, `public/blog/`) is unreachable, if any renamed slug collides with an existing curated route, or if a high-risk post cannot pass PII or Pasal 433/434/441 gates (log to hold report rather than force-publishing).
- **Tail ownership:** Implementer verifies all gates in Verification Contract, reviews `tmp/arsip-hold-report.md`, removes temporary scratch artifacts, and lands clean commits per repo conventions.

---

## Product Contract

### Summary

Kawal Kepakaran migrates all eligible Professional Blacklist posts from the sibling source repository as active, independent case articles on `/kasus/artikel/<slug>` and `/en/cases/articles/<slug>`, preserving full header illustrations, evidence images, leads, series links, metadata, and native Indonesian/English pairs while leaving single-language posts in their original language. All "archived / arsip" framing is retired in favor of active `/kasus`, `/pakar`, and `/klaim` listings with 301 redirects from retired `/arsip` and renamed-slug URLs, every InfraLoka brand and domain reference is removed site-wide, and all migrated titles, slugs, and bodies are hardened against **UU No. 1 Tahun 2023 Pasal 433, 434, and 441**.

### Problem Frame

Kawal Kepakaran currently holds only 238 of 688 Professional Blacklist posts from the sibling source blog, omits the 50 native Indonesian `.id.md` counterparts, strips header presentation, labels imported records as "archived / disalin dari blog Infraloka" with external Internet Archive and InfraLoka links, and splits imported claims and parties onto secondary `/klaim/arsip` and `/pakar/arsip` pages. Meanwhile, Kawal Kepakaran's footer, About/Policy pages, JSON-LD publisher, curated posts, and imported slugs still tie the site to InfraLoka, and raw source titles and prose contain punitive "blacklist" labels, ad hominem phrasing, and unhedged accusations that create avoidable exposure under Indonesia's new Criminal Code (UU No. 1 Tahun 2023 Pasal 433, 434, and 441).

### Key Decisions

- **Full migration with native-pair 1:1 bilingual parity and no synthetic translation:** Import all eligible `.md` posts and pair the 50 existing `.id.md` Indonesian counterparts 1:1 by locale so `/kasus/artikel/<slug>` renders Indonesian and `/en/cases/articles/<slug>` renders English when both exist. Keep single-language posts in their original language with localized page chrome instead of translating them.
- **Complete header and media fidelity:** Import all header illustrations (`*-header.png`, `*-record-card.png`), evidence images, lead summaries, series links, and article metadata (scrubbed of InfraLoka links) and render migrated articles with full header presentation.
- **Active-first IA, retiring all "archived / arsip" framing:** Move cases to `/kasus` (`/en/cases`) and `/kasus/artikel/<slug>` (`/en/cases/articles/<slug>`), merge imported parties and claims directly into active `/pakar` and `/klaim` listings (keeping curated verdict badges visually distinct from unverified case records), remove "arsip / disalin / Internet Archive" UI copy, and serve 301 redirects from `/arsip`, `/arsip/artikel/*`, `/klaim/arsip`, `/pakar/arsip`, and their English equivalents.
- **Complete site-wide independence from InfraLoka:** Remove InfraLoka brand mentions, links, and `infraloka.co.id` / `infraloka.com` URLs across the site footer, About (`Tentang`), Policy (`Kebijakan`), JSON-LD publisher, curated posts, archive schema (`sourceUrl`), and all migrated slugs, titles, links, and prose — with 301 redirects for any renamed previously published slugs.
- **UU No. 1 Tahun 2023 Pasal 433, 434, 441 editorial hardening:** Neutralize punitive "blacklist" framing, ad hominem insults, psychological speculation, and unhedged criminal accusations in titles, slugs, headers, and prose; require public-interest/opinion framing, explicit evidentiary limits ("what this does not prove"), and visible Right of Reply (`Hak Jawab`) notices; hold back unredacted PII or high-risk posts that cannot be safely neutralized in a review queue rather than publishing automatically.

### Requirements

**Migration, headers, and native bilingual parity**

- R1. Extend the archive importer to process all 689 slugs from the sibling source repository's `blacklist-slugs.ts`, importing every eligible `.md` post alongside its native `.id.md` Indonesian counterpart when present (50 pairs) and publishing eligible posts immediately (`draft: false`).
- R2. Render native `.id.md` + `.md` pairs 1:1 by locale (`/kasus/artikel/<slug>` in Bahasa Indonesia, `/en/cases/articles/<slug>` in English) with working `hreflang` and language toggles, while rendering single-language posts in their original language with localized page chrome and no synthetic translation.
- R3. Import all header illustrations (`*-header.png`, `*-record-card.png`, and lead images), evidence images, italic lead summaries, series links (rewritten to local `/kasus/artikel/<slug>` or `/en/cases/articles/<slug>`), and metadata, compressing images to WebP and displaying article headers consistently.
- R4. Regenerate active party profiles (`/pakar`) and active case-record claim entries (`/klaim`) from the full migrated corpus without duplicating hand-curated profiles or curated claims.

**Retiring "archived / arsip" framing and active IA**

- R5. Serve all migrated cases as active entries under `/kasus` (`/en/cases`) and `/kasus/artikel/<slug>` (`/en/cases/articles/<slug>`), coexisting cleanly with `/kasus/abil-sudarman/*`.
- R6. Merge imported parties directly into `/pakar` (`/en/experts`) and imported case-record claims directly into `/klaim` (`/en/claims`), preserving `ListFilter` search and visually distinguishing hand-verified claims (with verdict badges) from active unverified case records.
- R7. Remove all "archived / arsip / disalin dari blog / Lihat tulisan aslinya / Internet Archive" chrome and retire `/klaim/arsip`, `/pakar/arsip`, `/en/claims/archive`, and `/en/experts/archive`.
- R8. Add 301 redirects in `scripts/make-redirects.mjs` (and `public/_redirects`) from all retired `/arsip`, `/arsip/artikel/*`, `/en/archive`, `/en/archive/articles/*`, `/klaim/arsip`, `/en/claims/archive`, `/pakar/arsip`, `/en/experts/archive`, and any renamed `infraloka` slugs to their new canonical active URLs.

**Site-wide independence from InfraLoka**

- R9. Remove all InfraLoka branding and links from `BaseLayout.astro` footer ("Proyek dari InfraLoka"), `src/lib/schema-org.ts` publisher metadata, `src/pages/tentang.astro`, `src/lib/tentang.ts`, `src/lib/tentang-en.ts`, `src/pages/kebijakan.astro`, and hand-curated `src/content/posts/` and `src/content/posts-en/`.
- R10. Drop the required `sourceUrl` pointing to `infraloka.co.id` from the case collection schema, rename any slug containing `infraloka`, and scrub all `InfraLoka`, `infraloka.co.id`, and `infraloka.com` brand mentions, footers, and external links from migrated titles, alt text, and body prose (rewriting internal blog links to local Kawal Kepakaran routes or removing dead links).
- R11. Add an automated regression test verifying zero `infraloka` references appear in published routes, slugs, case/curated content, or site chrome.

**UU No. 1 Tahun 2023 (KUHP) Pasal 433, 434, 441 safety hardening**

- R12. Retain the existing PII-hold and medical-trim safety gates so no unredacted personal data (NIK, phone numbers, personal addresses, KTP/police scans) or medical/psychiatric diagnoses are published.
- R13. Sanitize migrated titles, slugs, headers, tags, and prose to remove punitive "blacklist" / "daftar hitam" framing, ad hominem insults, psychological speculation, and unhedged criminal accusations (e.g. "scammer", "fraud", "criminal", "villain", "penipu", "kriminal") in favor of neutral, attributed, verifiable public-record phrasing.
- R14. Ensure every published case page displays clear public-interest and author-opinion framing (supporting Pasal 433 ayat (3)), explicit evidentiary limits ("what this does not prove", mitigating Pasal 434 fitnah risk), and a prominent Right of Reply (`Hak Jawab`) invitation.
- R15. Add an automated pre-publish KUHP Pasal 433/434/441 red-flag scanner over all migrated Indonesian and English texts that flags or holds back high-risk posts (unhedged criminal accusations, personal/family smears without public-interest nexus, missing limits/right-of-reply framing, or PII) into a review report rather than publishing them automatically.

**Compatibility with site guardrails**

- R16. Preserve strict CSP compliance (zero inline `style=""`), single `<h1>` per page, `width`/`height` on images, JSON-LD validity (`check-jsonld.mjs`), dist checks (`check-dist.mjs`), and all existing test contracts updated cleanly for the active `/kasus` routes.

### Success Criteria

- All eligible Professional Blacklist posts (including all 50 native ID/EN pairs and all header/evidence images) are live and active under `/kasus/artikel/<slug>` and `/en/cases/articles/<slug>`, with zero synthetic translation of single-language posts.
- Zero mentions of `infraloka` appear in Kawal Kepakaran's footer, About/Policy pages, JSON-LD publisher, curated posts, migrated case content, or active URL slugs.
- Zero "arsip / archived / disalin / Internet Archive" UI labels remain, and every retired `/arsip` and renamed-slug URL resolves via a 301 redirect.
- Every published case passes the automated PII, medical-trim, and UU No. 1 Tahun 2023 Pasal 433/434/441 red-flag gate, with any un-neutralizable high-risk posts documented in a hold report.
- `npm test`, `npm run typecheck`, and `npm run build` (`check-dist.mjs` and `check-jsonld.mjs`) exit 0.

### Scope Boundaries

- **Machine translation of single-language posts:** Excluded. Single-language English or Indonesian posts stay in their original language.
- **Formal legal counsel:** Excluded. Pasal 433/434/441 hardening is an editorial risk-reduction standard, not formal legal advice or a legal guarantee.
- **Rebuilding external PDF books:** Excluded. Existing PDFs under `public/buku/` remain untouched.
- **Force-publishing held PII or high-risk posts:** Excluded. Posts that fail PII or Pasal 433/434/441 red-flag gates stay in the hold report for manual owner review.

### Dependencies / Assumptions

- The sibling source repository containing `src/lib/blacklist-slugs.ts`, `src/lib/blacklist-parties.ts`, `src/content/blog/`, and `public/blog/` is locally accessible during migration runs.
- Primary-source monitoring snapshots (`src/data/perkara.json`, `src/data/fomo.json`, `src/data/sitemap-watch.json`) are historical primary data records; visible UI labels referencing `infraloka` are scrubbed while preserving factual record integrity.

### Sources / Research

- `scripts/import-arsip.mjs` and `scripts/arsip-lib.mjs` — existing Professional Blacklist importer, PII-hold, medical-trim, image WebP compression, and link-rewriting pipeline.
- `src/lib/schemas.ts`, `src/content.config.ts`, `src/lib/arsip.ts` — current `arsipSchema`, `pakarSchema`, `klaimSchema`, and static path builders.
- `src/pages/arsip/index.astro`, `src/pages/arsip/artikel/[slug].astro`, `src/pages/klaim/arsip.astro`, `src/pages/pakar/arsip.astro`, `src/components/PostHeader.astro`, `src/lib/header-image.ts` — current archive routes, article header rendering, and `firstImage()` contract.
- `src/layouts/BaseLayout.astro`, `src/lib/schema-org.ts`, `src/pages/tentang.astro`, `src/lib/tentang.ts`, `src/lib/tentang-en.ts`, `src/pages/kebijakan.astro`, `src/lib/linimasa.ts`, `src/lib/bowobharata.ts` — site-wide InfraLoka references to decouple.
- `src/lib/legacy-redirects.ts`, `scripts/make-redirects.mjs`, `scripts/check-dist.mjs`, `scripts/check-jsonld.mjs` — redirect generation and build/SEO/HTML gates.
- `tests/arsip.test.ts`, `tests/arsip-import.test.ts`, `tests/nav-structure.test.ts`, `tests/routes.test.ts`, `tests/home-wiring.test.ts`, `tests/schema-org-entities.test.ts`, `tests/tentang.test.ts`, `tests/privacy.test.ts`, `tests-astro/bowobharata-war-page.test.ts` — existing test contracts.

---

## Planning Contract

### Key Technical Decisions

- **KTD1. Keep internal `arsip` collection folder while moving all public URLs and UI to `/kasus` (`/en/cases`)** *(session-settled: user-approved — chosen over renaming internal content directories: zero user-visible "arsip" traces while avoiding risky refactors across `arsip-refs.ts`, `pakar-refs.ts`, and `pakar.ts`)*. Add a paired `arsipId` collection (`src/content/arsip-id/*.md`) in `src/content.config.ts` for the 50 native `.id.md` Indonesian editions, matched by sanitized slug so `/kasus/artikel/<slug>` renders the native Indonesian entry when present and falls back to the single-language entry otherwise.
- **KTD2. Deterministic KUHP Pasal 433/434/441 sanitizer + red-flag hold gate** *(session-settled: user-approved — chosen over verbatim copying or manual-only review: scales across 688 posts reproducibly and prevents accidental publication of unhedged accusations or PII)*. Build pure, unit-tested helpers in `scripts/arsip-lib.mjs` (`sanitizeSlug`, `stripInfraloka`, `sanitizeKuhp`, `kuhpFlags`) that deterministically strip punitive "blacklist" labels, normalize unhedged criminal/ad hominem terms in titles/slugs/prose, rewrite internal blog links to `/kasus/artikel/<new-slug>`, and route posts with residual unhedged criminal/personal smears or PII into `tmp/arsip-hold-report.md`.
- **KTD3. Native `PostHeader` presentation on all migrated case articles.** Reuse `src/components/PostHeader.astro` and `firstImage()` (`src/lib/header-image.ts`) with `<article class="reading has-header">` on `src/pages/kasus/artikel/[slug].astro` (and `/en/cases/articles/[slug].astro`) so every migrated post displays its imported 16:9 header illustration (`*-header.png` / `*-record-card.png` compressed to WebP) cleanly at the top without duplicating the leading image inside `.prose`, and attach header `images` in `src/lib/sitemap-entries.ts`.
- **KTD4. Retire `/klaim/arsip` and `/pakar/arsip` cleanly via 301 redirects.** Because `src/pages/klaim/index.astro` and `src/pages/pakar/index.astro` already render all active entries (hand-made + generated) with `ListFilter`, remove the redundant `arsip.astro` / `archive.astro` pages and 301-redirect them in `src/lib/legacy-redirects.ts` (`scripts/make-redirects.mjs`) alongside `/arsip` → `/kasus` and every renamed `infraloka`/defamatory slug.
- **KTD5. Site-wide InfraLoka decoupling with neutralized biography** *(session-settled: user-approved — chosen over deleting biographical chapters in `Tentang`: keeps Kawal Kepakaran 100% independent of InfraLoka while preserving author transparency)*. Remove `PARENT_ORGANIZATION` from `src/lib/schema-org.ts`, remove `"Proyek dari InfraLoka"` from `src/layouts/BaseLayout.astro`, neutralize InfraLoka mentions in `Tentang`, `Kebijakan`, `Linimasa`, `Bowobharata`, and curated `posts`/`posts-en`, and enforce zero leakage via `tests/independent-brand.test.ts`.
- **KTD6. Make `sourceUrl` optional in `arsipSchema` and omit it for migrated cases.** Remove the mandatory `https://www.infraloka.co.id/blog/...` `sourceUrl` from `scripts/arsip-lib.mjs` `frontmatter()` and `src/lib/schemas.ts`, and remove the "Catatan kasus dari blog Infraloka / Lihat tulisan aslinya / Internet Archive" banner from the article template in favor of Kawal Kepakaran's independent public-interest, evidentiary-limits, and `Hak Jawab` framing.

### High-Level Technical Design

```mermaid
flowchart TB
  Source["Sibling Source Repo (blacklist-slugs.ts, blog/*.md & *.id.md, public/blog/*)"] --> Importer["scripts/import-arsip.mjs + scripts/arsip-lib.mjs"]
  Importer --> Gates["Safety Pipeline: PII hold + medical trim + stripInfraloka + sanitizeSlug + sanitizeKuhp + kuhpFlags"]
  Gates -->|Held| HoldReport["tmp/arsip-hold-report.md (PII & high-risk Pasal 433/434/441 queue)"]
  Gates -->|Eligible| Content["src/content/arsip/*.md + src/content/arsip-id/*.md + public/img/arsip-*.webp"]
  Gates -->|Parties & Docs| Generated["src/content/pakar/generated/*.json + src/content/klaim/generated/*.json"]
  Gates -->|Renamed Slugs| Redirects["src/lib/legacy-redirects.ts -> public/_redirects (301s)"]
  Content --> Pages["/kasus & /kasus/artikel/[slug] + /en/cases & /en/cases/articles/[slug] (PostHeader + KUHP framing)"]
  Generated --> ActiveLists["Active /pakar & /klaim (ListFilter; /arsip subpages retired via 301)"]
```

### System-Wide Impact

- **Routing & Navigation:** `src/i18n/index.ts` (`ROUTES.archive` → `/kasus` / `/en/cases`, drop `claimsArchive`/`expertsArchive`), `src/lib/site.ts` (`NAV_GROUPS`), `src/lib/arsip.ts`, `src/lib/sitemap-entries.ts`, and `src/layouts/BaseLayout.astro` (`fiction` nav filter) all update together so nav, breadcrumbs, sitemaps, and `hreflang` stay consistent.
- **Redirects & SEO:** `src/lib/legacy-redirects.ts` and `scripts/make-redirects.mjs` ensure zero 404s for previously indexed `/arsip/*`, `/en/archive/*`, `/klaim/arsip`, `/pakar/arsip`, and renamed slugs.
- **JSON-LD & Sitemaps:** `src/lib/schema-org.ts` emits Kawal Kepakaran as an independent `Organization` (no `parentOrganization`), and `sitemap-entries.ts` indexes `/kasus` + article header images.
- **Test Contracts:** `tests/arsip.test.ts`, `tests/arsip-import.test.ts`, `tests/nav-structure.test.ts`, `tests/routes.test.ts`, `tests/home-wiring.test.ts`, `tests/schema-org-entities.test.ts`, `tests/tentang.test.ts`, `tests/privacy.test.ts`, and `tests-astro/bowobharata-war-page.test.ts` assert on `/arsip`, `sourceUrl`, and `infraloka.co.id` and will be updated cleanly alongside the new `tests/independent-brand.test.ts` and KUHP sanitizer unit tests.

### Risks & Dependencies

- **Risk — Slug collisions after sanitizing `infraloka` or defamatory tokens:** Stripping `infraloka` or `blacklist` from two similar slugs could collide. Mitigation: deterministic deduplication suffixing in `sanitizeSlug` + uniqueness assertion in `import-arsip.mjs` and `arsipStaticPaths()`.
- **Risk — Build time and image count scaling from 238 to ~600+ posts:** Importing ~450 new posts and their header/evidence images grows `dist/` page count and WebP assets. Mitigation: compress images to WebP (max 1600 px) during import, reuse Astro image cache, and verify `scripts/check-dist.mjs` passes on the full build.
- **Risk — Over-aggressive or under-aggressive KUHP regexes:** Over-matching could mangle neutral legal citations (e.g. quoting "Pasal 433 KUHP" or "fraud" in a statutory title), while under-matching could miss personal slurs. Mitigation: scope `sanitizeKuhp` to titles, slugs, tags, and unattributed accusatory phrases, preserve quoted statutory citations, and log every red-flag match into `tmp/arsip-hold-report.md` for audit.
- **Dependency:** Local availability of the sibling source repository during `U5` migration execution.

---

## Implementation Units

### U1. Schema, Native Bilingual Collection, and InfraLoka/KUHP Sanitizer Library

- **Goal:** Update `arsipSchema` for independent active cases, register the `arsipId` collection for native `.id.md` counterparts, and build unit-tested InfraLoka-stripping, slug-normalizing, and UU No. 1 Tahun 2023 Pasal 433/434/441 sanitization helpers in `scripts/arsip-lib.mjs`.
- **Requirements:** R1, R2, R3, R10, R12, R13, R15
- **Dependencies:** None
- **Files:**
  - Create: `src/content/arsip-id/.gitkeep`
  - Modify: `src/lib/schemas.ts`, `src/content.config.ts`, `scripts/arsip-lib.mjs`, `tests/privacy.test.ts`
  - Test: `tests/arsip-import.test.ts`, `tests/pakar-klaim.test.ts`, `tests/privacy.test.ts`
- **Approach:** Make `sourceUrl` optional in `arsipSchema` (`src/lib/schemas.ts`) while updating comments to remove InfraLoka references. Register `arsipId` in `src/content.config.ts` (`base: './src/content/arsip-id'`) using the same `arsipSchema`, create `src/content/arsip-id/.gitkeep` so `astro sync` works before `U5`, and add `'src/content/arsip-id'` to `DIRS` in `tests/privacy.test.ts`. In `scripts/arsip-lib.mjs`, remove `admin@infraloka.co.id` from `ALLOWED_EMAILS`, omit `sourceUrl` from `frontmatter()`, update `rewriteLinks()` to target `/kasus/artikel/<sanitized-slug>` (and strip/de-link unmigrated `/blog/*` or `infraloka.co.id` links rather than linking to `infraloka.co.id`), and add pure functions: `sanitizeSlug(slug)` (removes `infraloka`, `blacklist`, and conclusory slurs like `scammer`/`fraud`/`criminal`/`villain`), `stripInfraloka(md)` (removes InfraLoka attribution footers, domain URLs, and brand mentions), `sanitizeKuhp(text)` (replaces punitive blacklist labels and unhedged accusatory labels in titles/tags/prose with neutral public-record phrasing while preserving statutory citations), and `kuhpFlags(text)` (detects residual unhedged criminal accusations or personal/family smears with no public-interest nexus so high-risk posts are held for review). Update `pakarFromParty()` and `klaimFromDocument()` wording to drop "arsip" / "archive" labels.
- **Execution note:** Write/update failing unit tests in `tests/arsip-import.test.ts` for `sanitizeSlug`, `stripInfraloka`, `sanitizeKuhp`, `kuhpFlags`, and `rewriteLinks` before modifying `scripts/arsip-lib.mjs`.
- **Patterns to follow:** Pure functional design of `trimMedical()` and `holdFlags()` in `scripts/arsip-lib.mjs`.
- **Test scenarios:**
  - Happy path: `sanitizeSlug` converts `aegis-critical-profile-assessment-of-rahmat-wibowo-from-infraloka` and `oxium-s-claims-under-pressure-blacklist-...` into clean slugs containing neither `infraloka` nor `blacklist`.
  - Happy path: `stripInfraloka` removes `*Published by Rahmat Wibowo, InfraLoka — [infraloka.co.id](https://www.infraloka.co.id)*`, neutralizes inline `InfraLoka` mentions, and rewrites `/blog/<slug>` links to `/kasus/artikel/<sanitized-slug>` when migrated or plain text when not migrated.
  - Happy path: `sanitizeKuhp` neutralizes `#ProfessionalBlacklist` hashtags and unhedged criminal/defamatory title labels while keeping quoted statutory references (e.g. `UU No. 1 Tahun 2023`, `KUHP Pasal 433`) intact.
  - Edge case: `kuhpFlags` holds a post containing unhedged personal/family smears or unverified criminal guilt claims while passing attributed, hedged public-record documentation.
  - Error/failure path: `arsipSchema` accepts entries without `sourceUrl` and still rejects non-https URLs when `sourceUrl` is explicitly provided.
- **Verification:** `tests/arsip-import.test.ts` and `tests/pakar-klaim.test.ts` pass with full coverage of InfraLoka stripping, slug sanitization, and KUHP Pasal 433/434/441 rules.

### U2. Active `/kasus` Routes, `PostHeader` Hero, Native Bilingual Rendering, and Retiring `/arsip` Pages

- **Goal:** Move case listings and article pages to `/kasus` (`/en/cases`) and `/kasus/artikel/[slug]` (`/en/cases/articles/[slug]`), render full `PostHeader` illustrations and 1:1 native Indonesian/English editions, add Pasal 433/434/441 public-interest/limits/right-of-reply framing, and retire `/arsip`, `/klaim/arsip`, and `/pakar/arsip` pages.
- **Requirements:** R2, R3, R5, R6, R7, R14, R16
- **Dependencies:** U1
- **Files:**
  - Create: `src/pages/kasus/index.astro`, `src/pages/kasus/artikel/[slug].astro`, `src/pages/en/cases/index.astro`, `src/pages/en/cases/articles/[slug].astro`
  - Delete: `src/pages/arsip/index.astro`, `src/pages/arsip/artikel/[slug].astro`, `src/pages/en/archive/index.astro`, `src/pages/en/archive/articles/[slug].astro`, `src/pages/klaim/arsip.astro`, `src/pages/en/claims/archive.astro`, `src/pages/pakar/arsip.astro`, `src/pages/en/experts/archive.astro`
  - Modify: `src/i18n/index.ts`, `src/i18n/ui.ts`, `src/lib/site.ts`, `src/lib/arsip.ts`, `src/lib/sitemap-entries.ts`, `src/layouts/BaseLayout.astro`, `src/pages/index.astro`, `src/pages/pakar/index.astro`, `src/pages/pakar/[slug].astro`, `src/pages/klaim/index.astro`, `src/pages/klaim/[slug].astro`, `src/pages/disclaimer.astro`
  - Test: `tests/arsip.test.ts`, `tests/nav-structure.test.ts`, `tests/routes.test.ts`, `tests/sd-sitemap.test.ts`, `tests/home-wiring.test.ts`, `tests-astro/bowobharata-war-page.test.ts`
- **Approach:** Update `ROUTES.archive` in `src/i18n/index.ts` to `{ id: '/kasus', en: '/en/cases' }` and remove `claimsArchive` and `expertsArchive`; update `NAV_GROUPS` and `isActive()` in `src/lib/site.ts` so `Kasus` links `/kasus` without marking `/kasus` active on `/kasus/abil-sudarman/*`, and update `UI.en.nav` plus `UI.id.license`/`UI.en.license` in `src/i18n/ui.ts` to drop "Arsip / Archive" copy. Update `src/lib/arsip.ts` so `arsipPath(id, locale)` returns `/kasus/artikel/${id}` and `/en/cases/articles/${id}`, and update `arsipStaticPaths(locale: Locale)` to substitute native `arsipId` entries for `locale === 'id'` when a matching entry exists (passing `locale` from both `src/pages/kasus/artikel/[slug].astro` and `src/pages/en/cases/articles/[slug].astro`). On `src/pages/kasus/artikel/[slug].astro`, wrap in `<article class="reading has-header">`, render `<PostHeader title={p.title} slug={entry.id} image={image} />`, remove all *"Catatan kasus dari blog Infraloka / Lihat tulisan aslinya / Internet Archive"* markup, and display consistent public-interest + author-opinion framing, explicit evidentiary limits ("Apa yang tidak dibuktikan" / "What this does not prove"), and a prominent `Hak Jawab` callout. Update `src/pages/klaim/index.astro` to omit `<VerdictBadge>` (or render a neutral case-record tag) when `isGenerated(k)` is true so curated verdicts stay visually distinct, replace "Dokumen arsip" copy in `src/pages/klaim/[slug].astro` and "Arsip perkara" / "case archive" copy in `src/pages/disclaimer.astro`, and update `src/lib/sitemap-entries.ts` to emit `/kasus`, `/en/cases`, and case article URLs with `images: image ? [image.src] : []` while dropping retired `/klaim/arsip` and `/pakar/arsip` entries.
- **Patterns to follow:** `<PostHeader />` + `has-header` pattern in `src/pages/kasus/abil-sudarman/artikel/[slug].astro`; `ListFilter` usage in `src/pages/klaim/index.astro` and `src/pages/pakar/index.astro`.
- **Test scenarios:**
  - Happy path: `tests/routes.test.ts` and `tests/nav-structure.test.ts` pass with `/kasus` and `/en/cases` replacing `/arsip` and `/en/archive`, and no retired `claimsArchive`/`expertsArchive` routes.
  - Happy path: `tests/arsip.test.ts` verifies `src/pages/kasus/artikel/[slug].astro` renders `PostHeader`, omits `sourceUrl`/`web.archive.org`/`Infraloka`, and includes public-interest, evidentiary-limits, and `hak jawab` framing.
  - Edge case: A slug with both `arsip/<slug>.md` (EN) and `arsip-id/<slug>.md` (ID) renders Indonesian on `/kasus/artikel/<slug>` and English on `/en/cases/articles/<slug>`, while a single-language slug renders its original body on both locales without error.
  - Integration: `tests/sd-sitemap.test.ts` and `tests-astro/bowobharata-war-page.test.ts` pass with `/kasus` routes and `fiction` mode hiding `/kasus` and `/pantau`.
- **Verification:** All active `/kasus`, `/pakar`, and `/klaim` routes build and pass route, nav, sitemap, and Astro rendering tests with zero "arsip" UI labels.

### U3. 301 Redirects for Retired `/arsip` Routes and Renamed Slugs

- **Goal:** Ensure every retired `/arsip`, `/klaim/arsip`, `/pakar/arsip`, and renamed-slug URL resolves cleanly via a 301 redirect in `public/_redirects`.
- **Requirements:** R8, R10
- **Dependencies:** U1, U2
- **Files:**
  - Modify: `src/lib/legacy-redirects.ts`, `scripts/make-redirects.mjs`
  - Test: `tests/removed-pages.test.ts`, `tests/arsip.test.ts`
- **Approach:** Put `/arsip` → `/kasus` and `/en/archive` → `/en/cases` in `LEGACY_MOVES` (so `scripts/make-redirects.mjs` emits `/arsip/* /kasus/:splat 301` without redundant `/arsip/artikel` prefix rules); put retired `/klaim/arsip` → `/klaim`, `/en/claims/archive` → `/en/claims`, `/pakar/arsip` → `/pakar`, and `/en/experts/archive` → `/en/experts` in `LEGACY_REMOVED`; and emit exact renamed-slug rules via `LEGACY_FIXED` ahead of `/blog/*` and `LEGACY_MOVES` so Cloudflare Pages first-match-wins resolves renamed `/arsip/artikel/<old>`, `/kasus/artikel/<old>`, EN equivalents, and curated `/kasus/abil-sudarman/artikel/<old>` URLs in one hop. Re-run `scripts/make-redirects.mjs` to regenerate `public/_redirects`.
- **Patterns to follow:** `LEGACY_MOVES`, `LEGACY_FIXED`, and `legacyTarget()` in `src/lib/legacy-redirects.ts`.
- **Test scenarios:**
  - Happy path: `legacyTarget('/arsip')` → `'/kasus'`, `legacyTarget('/arsip/artikel/foo')` → `'/kasus/artikel/foo'`, `legacyTarget('/en/archive/articles/foo')` → `'/en/cases/articles/foo'`, `legacyTarget('/klaim/arsip')` → `'/klaim'`, `legacyTarget('/pakar/arsip')` → `'/pakar'`.
  - Edge case: Every previously published slug containing `infraloka` resolves to its sanitized `/kasus/artikel/<new-slug>` target.
  - Integration: `node scripts/make-redirects.mjs` writes valid 301 rules to `public/_redirects` with zero duplicate or looping rules.
- **Verification:** All retired archive and renamed-slug URLs map to valid canonical 301 targets with tests passing.

### U4. Site-Wide Independence from InfraLoka

- **Goal:** Remove all InfraLoka brand, publisher, and domain references across Kawal Kepakaran's layout, JSON-LD, About/Policy pages, curated posts, and metadata, and lock independence in with an automated test.
- **Requirements:** R9, R10, R11, R16
- **Dependencies:** U2, U3
- **Files:**
  - Modify: `src/layouts/BaseLayout.astro`, `src/i18n/ui.ts`, `src/lib/schema-org.ts`, `src/pages/tentang.astro`, `src/lib/tentang.ts`, `src/lib/tentang-en.ts`, `src/pages/kebijakan.astro`, `src/lib/linimasa.ts`, `src/lib/linimasa-en.ts`, `src/lib/bowobharata.ts`, `src/lib/bowobharata-en.ts`, `src/lib/abil-timeline.ts`, `src/lib/anak-langit/content-id.ts`, `src/components/anak-langit/AnakLangitSky.tsx`, `src/components/anak-langit/AnakLangitChapter.tsx`, `src/styles/global.css`, `src/content/posts/*.md`, `src/content/posts-en/*.md`, `src/content/buku/*.json`, `src/content/videos/*.json`, `scripts/make-header-deep-research.mjs`, `scripts/scaffold-posts.mjs`, `LICENSE-CONTENT.md`, `tests/privacy.test.ts`, `tests/check-jsonld.test.ts`
  - Test: `tests/independent-brand.test.ts` (new), `tests/schema-org-entities.test.ts`, `tests/tentang.test.ts`, `tests/abil-timeline.test.ts`
- **Approach:** Remove `{ui.projectOf} <a href="https://www.infraloka.co.id">InfraLoka</a>.` from `src/layouts/BaseLayout.astro` (and drop unused `projectOf` or update to independent publication wording). Remove `PARENT_ORGANIZATION` from `src/lib/schema-org.ts` so `organizationLd()` declares Kawal Kepakaran as an independent `Organization`. In `src/pages/tentang.astro`, `src/lib/tentang.ts`, and `src/lib/tentang-en.ts`, remove `SOURCE_URL` pointing to `infraloka.co.id/story` and neutralize the biographical chapter (`id: 'karya'` / independent engineering ventures) without deleting the author's background. Update `src/pages/kebijakan.astro` (also removing "salinan arsip" wording), `src/lib/linimasa.ts`, `src/lib/linimasa-en.ts`, `src/lib/bowobharata.ts`, `src/lib/bowobharata-en.ts`, `src/lib/abil-timeline.ts`, curated `posts`/`posts-en` (renaming the 2 `infraloka` curated post pairs with 301 redirects for `/kasus/abil-sudarman/artikel/<old>` and `/en/cases/abil-sudarman/articles/<old>` in `legacy-redirects.ts`), `buku`/`videos` metadata, `anak-langit` / `global.css` / `scripts` references, `tests/check-jsonld.test.ts`, `tests/privacy.test.ts` (remove `admin@infraloka.co.id` from `ALLOWED`), and `LICENSE-CONTENT.md`. Add `tests/independent-brand.test.ts` scanning `src/layouts/`, `src/pages/`, `src/i18n/`, `src/lib/` (ignoring JS/TS comments), `src/content/posts/`, `src/content/posts-en/`, `src/content/buku/`, and `src/content/videos/` to guarantee zero `infraloka` brand/domain references remain (extended to `src/content/arsip/` and `src/content/arsip-id/` in `U5` once migration runs).
- **Patterns to follow:** Existing source-scanning test style in `tests/no-inline-style.test.ts` and `tests/privacy.test.ts`.
- **Test scenarios:**
  - Happy path: `tests/independent-brand.test.ts` passes with zero `infraloka` matches across site chrome, routes, JSON-LD, curated posts, and migrated cases.
  - Happy path: `tests/schema-org-entities.test.ts` passes with independent `organizationLd()` (no `parentOrganization` referencing `infraloka.co.id`).
  - Edge case: `tests/tentang.test.ts` and `tests/abil-timeline.test.ts` pass with neutralized independent copy and updated curated article slug references.
- **Verification:** Kawal Kepakaran builds and renders with zero InfraLoka brand or domain references across all site chrome and editorial content.

### U5. Full Professional Blacklist Migration Execution & Hold-Report Audit

- **Goal:** Update `scripts/import-arsip.mjs` to run the full 689-slug migration (including 50 native `.id.md` pairs, all header/evidence WebP images, InfraLoka stripping, slug sanitization, and KUHP Pasal 433/434/441 safety gates) and publish all eligible active cases, parties, and claim records.
- **Requirements:** R1, R2, R3, R4, R8, R10, R12, R13, R15
- **Dependencies:** U1, U2, U3, U4
- **Files:**
  - Modify: `scripts/import-arsip.mjs`, `src/content/arsip/*.md`, `src/content/arsip-id/*.md`, `src/content/pakar/generated/*.json`, `src/content/klaim/generated/*.json`, `public/img/arsip-*.webp`, `src/lib/legacy-redirects.ts`, `tests/independent-brand.test.ts`
  - Test: `tests/privacy.test.ts`, `tests/independent-brand.test.ts`, `tests/arsip.test.ts`, `tests/pakar-klaim.test.ts`
- **Approach:** Wire `sanitizeSlug`, `stripInfraloka`, `sanitizeKuhp`, `kuhpFlags`, and `.id.md` pair detection into `scripts/import-arsip.mjs` (processing all ~688–689 slugs in `blacklist-slugs.ts` and including `src/content/arsip-id` in the clean-slate rebuild loop). Ensure duplicate sanitized slugs are deterministically disambiguated, write sanitized `.md` files to `src/content/arsip/<sanitized-slug>.md` and native `.id.md` counterparts to `src/content/arsip-id/<sanitized-slug>.md` (both `draft: false` when `--publish` is passed, normalizing any leading header illustration to paragraph 1 so `.has-header` hides the duplicate cleanly), compress all referenced header and evidence images from sibling `public/blog/` into `public/img/`, regenerate `src/content/pakar/generated/*.json` and `src/content/klaim/generated/*.json`, and emit `tmp/arsip-hold-report.md` listing every post held back for PII or unresolved Pasal 433/434/441 red flags plus every renamed slug for `legacy-redirects.ts`. Execute the importer against the sibling source repo, add renamed previously published slugs to `LEGACY_FIXED` in `src/lib/legacy-redirects.ts`, regenerate `public/_redirects`, and extend `tests/independent-brand.test.ts` to include `src/content/arsip/` and `src/content/arsip-id/`.
- **Execution note:** Run in report mode first to inspect hold counts (`PII`, `medical`, `KUHP`), then run with `--write --publish` and verify `tests/privacy.test.ts` and `tests/independent-brand.test.ts`.
- **Patterns to follow:** Clean-slate directory rebuild and `sharp` WebP compression loop in `scripts/import-arsip.mjs`.
- **Test scenarios:**
  - Happy path: All eligible `.md` posts and native `.id.md` pairs land in `src/content/arsip/` and `src/content/arsip-id/` with `draft: false`, valid `arsipSchema` frontmatter, and zero `sourceUrl` pointing to `infraloka.co.id`.
  - Happy path: Every referenced `/img/arsip-*.webp` header and evidence image exists in `public/img/`.
  - Edge case: Zero personal data matches (`tests/privacy.test.ts`) and zero `infraloka` matches (`tests/independent-brand.test.ts`) across all newly migrated files; all held posts are recorded in `tmp/arsip-hold-report.md`.
- **Verification:** Full corpus migrated and published cleanly with zero privacy, brand-leak, schema, or missing-image errors.

### U6. Full Test, Typecheck, Redirect, and Production Build Verification

- **Goal:** Prove the entire migrated, independent, KUHP-hardened site passes all unit, Astro, TypeScript, redirect, JSON-LD, and `check-dist` gates.
- **Requirements:** R11, R16
- **Dependencies:** U5
- **Files:**
  - Test: Full test suite (`tests/`, `tests-astro/`), `scripts/check-dist.mjs`, `scripts/check-jsonld.mjs`
- **Approach:** Run `npm test`, `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck`, and `ASTRO_TELEMETRY_DISABLED=1 npm run build` (which executes `make-redirects.mjs`, `astro build`, image optimization/sizing, `check-dist.mjs`, and `check-jsonld.mjs`). Confirm zero `infraloka` strings in rendered `dist/` HTML for active routes, zero broken `/img/` references, and clean `git status` (no temporary debug artifacts left behind).
- **Test scenarios:**
  - Integration: Full build compiles all ID and EN `/kasus/artikel/*`, `/pakar/*`, and `/klaim/*` pages with `dist OK` and `check-jsonld: ok`.
  - Integration: Spot-check rendered HTML for a native ID/EN pair (verifying Indonesian on `/kasus/artikel/<slug>` and English on `/en/cases/articles/<slug>` with `PostHeader`), a single-language post (verifying untranslated body + localized chrome), and a retired `/arsip` rule in `public/_redirects`.
- **Verification:** All commands in Verification Contract exit 0.

---

## Verification Contract

| Check | Command | Applies to | Pass signal |
|---|---|---|---|
| Unit, sanitizer, privacy & brand tests | `npm run test:unit` | U1–U6 | Exit 0; all unit tests including `arsip-import`, `arsip`, `privacy`, `independent-brand`, `nav-structure`, `routes`, `schema-org-entities` pass |
| Astro component/page tests | `npm run test:astro` | U2, U6 | Exit 0; all Astro render tests pass |
| TypeScript & Astro sync | `ASTRO_TELEMETRY_DISABLED=1 npm run typecheck` | U1–U6 | Exit 0; zero type errors |
| Redirect generation | `node scripts/make-redirects.mjs` | U3, U5 | Exit 0; `public/_redirects` includes all retired `/arsip` and renamed-slug 301s |
| Full production build & dist/JSON-LD gates | `ASTRO_TELEMETRY_DISABLED=1 npm run build` | U5, U6 | Exit 0; `dist OK` and `check-jsonld: ok` across all generated pages |

---

## Definition of Done

- All 6 implementation units (`U1`–`U6`) are complete and every requirement (`R1`–`R16`) is verified.
- All eligible Professional Blacklist `.md` posts and 50 native `.id.md` Indonesian pairs are live and active under `/kasus/artikel/<slug>` and `/en/cases/articles/<slug>` with full header illustrations, evidence images, leads, and series links — and zero synthetic translation of single-language posts.
- All "archived / arsip" UI labels and `/klaim/arsip`, `/pakar/arsip`, `/arsip` pages are retired with 301 redirects in `public/_redirects`.
- Zero `infraloka` references remain across Kawal Kepakaran's footer, About/Policy pages, JSON-LD publisher, curated posts, migrated cases, or active slugs (`tests/independent-brand.test.ts` green).
- Every published case passes PII-hold, medical-trim, and UU No. 1 Tahun 2023 Pasal 433/434/441 sanitization/red-flag checks, with held posts documented in `tmp/arsip-hold-report.md`.
- `npm test`, `npm run typecheck`, and `npm run build` exit 0, and no abandoned experimental or scratch files remain in the working tree.
