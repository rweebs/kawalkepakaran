---
title: STRATA UI & Typography Rebrand - Plan
type: feat
date: 2026-12-11
topic: strata-typography-rebrand
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-brainstorm
execution: code
---

# STRATA UI & Typography Rebrand - Plan

## Goal Capsule

- **Objective:** Rebrand Kawal Kepakaran across every Indonesian and English page into STRATA's light editorial visual system and full typography (self-hosted Nunito 900 headings, Inter body and lead copy, wide-tracked uppercase micro-labels), paired with homepage and CTA polish for a credible, marketable presentation while keeping dark interactive canvases for the 3D graph, Bowobharata, and SkyStage.
- **Product authority:** Requirements and scope confirmed in brainstorm dialogue (2026-12-11). **Product Contract preservation:** Product Contract unchanged.
- **Execution profile:** Plain CSS + Astro 7 + React 19 static site; execute units sequentially where they share `src/styles/global.css` (`U1` → `U2` → `U3` → `U4` → `U5` → `U6`), verifying CSS/CSP/unit tests after each unit and full build + visual 320 px / contrast checks before completion.
- **Stop conditions:** Stop and surface a blocker if a required STRATA font asset is unavailable, if a light-mode token change contradicts a hard product boundary, or if an existing test contract cannot be satisfied without changing navigation IA or copy.
- **Tail ownership:** Implementer verifies all gates in Verification Contract, removes any experimental CSS/assets, and lands clean commits per repo conventions.

---

## Product Contract

### Summary

Kawal Kepakaran rebrands all Indonesian and English pages into STRATA's light editorial visual system: white and soft-surface alternating bands, navy headings and footer, the 5-color top accent stripe, crisp flat `rounded-3xl` cards without dark glass, red and blue accents, and self-hosted Nunito 900 + Inter typography. Alongside the visual restyle, the homepage and primary entry points gain a sharper hero, clear primary CTAs, a scannable stats band, and accent-bar section headers, while specialized visual canvases (Pantau 3D graph, Bowobharata game/war, SkyStage) keep dark stages framed inside the light shell.

### Problem Frame

Kawal Kepakaran currently uses a dark glass theme (`#0b1020`, translucent blurred cards) with system sans-serif body text and serif display headings (`Iowan Old Style` / `Georgia`). That presentation looks heavy and disconnected from the STRATA family, weakens first-impression credibility for public fact-checking, and leaves headings, verdict badges, CTAs, and data-dense dashboards without a cohesive, marketable visual hierarchy.

### Key Decisions

- **STRATA light editorial system with dark interactive canvases:** Move the site shell, editorial pages, and Pantau data dashboards to STRATA's light palette (white `#FFFFFF`, surface `#F8F9FA`, navy `#1D3557`, brand red `#E63946`/`#E11C2B`/`#C1121F`, secondary blue `#457B9D`, 5-color top stripe, flat `rounded-3xl` cards, no `backdrop-filter` glass). Keep dark canvases only where interactive visuals depend on them (Pantau 3D relation graph, Bowobharata game/war, Anak Langit / SkyStage), framed cleanly inside the light shell.
- **Full STRATA typography and type scale (Option A):** Use self-hosted `Nunito` 900 (`font-black`) for display, section, and card headings with tight display leading, `Inter` (weights 300–600) for body and medium lead copy, and wide-tracked uppercase micro-labels (`10–12px`, `0.15em–0.25em` tracking) for eyebrows, verdict pills, stats labels, and metadata, while keeping `--mono` for code and tabular data.
- **Homepage and CTA polish without IA or copy rewrites:** Elevate first-impression appeal through a sharper hero hierarchy, clear high-contrast primary/secondary CTAs, a scannable stats band, and STRATA accent-bar section headers while preserving existing navigation groups and Indonesian/English copy.
- **AA-safe light-mode verdict palette:** Replace the current dark-mode pastel verdict colors with high-contrast light-mode verdict pills derived from STRATA's status tokens (`>= 4.5:1` contrast on white/surface bands) and keep the embeddable SVG badge palette aligned with the updated verdict tokens.
- **Plain CSS tokens without Tailwind:** Deliver STRATA's design tokens, fonts, and component recipes in Kawal Kepakaran's existing plain CSS architecture rather than introducing Tailwind CSS.

### Requirements

**STRATA light visual system and shell**

- R1. Adopt STRATA's core light-mode color tokens across the site: white page ground (`#FFFFFF`), alternating soft-surface bands (`#F8F9FA`), navy headings and footer (`#1D3557`), body (`#495057`) and muted (`#536578`) text, AA-safe red ink (`#E11C2B`) and dark red button/chip fills (`#C1121F`), and secondary blue (`#457B9D`).
- R2. Render STRATA's 4 px 5-color top accent stripe (`primary`, `accent`, `emerald`, `secondary`, `plum`), a crisp white sticky header with scrolled shadow, and a navy footer using STRATA's `on-navy` contrast-safe text tokens.
- R3. Replace all dark glass (`backdrop-filter: blur(...)`) cards and panels with STRATA's flat `rounded-3xl` card and panel recipes featuring subtle borders (`#F3F4F6`/`#E5E7EB`), light card shadows, and subtle hover lift that respects `prefers-reduced-motion`.
- R4. Update document metadata (`color-scheme`, `theme-color`, and `public/manifest.webmanifest`) to reflect the light/navy theme.

**Font delivery and STRATA typography**

- R5. Serve STRATA's self-hosted latin variable font files for `Inter` (weights 300, 400, 500, 600) and `Nunito` (weights 400, 600, 700, 800, 900) from the site's own origin alongside their OFL licences, with zero requests to third-party font hosts.
- R6. Preload both variable `woff2` files in the shared document head and pair each family with STRATA's metric-matched Arial fallback declarations so font swap produces no visible layout shift.
- R7. Route all heading, body, and UI font declarations through shared root typography tokens so feature stylesheets inherit the brand faces without declaring their own `@font-face` rules.
- R8. Set page, section, and card headings (`h1`, `h2`, `h3`) in `Nunito` 900 (`font-black`) with tight display leading (`~1.05–1.2`), body and lead copy in `Inter` (400/500), uppercase tracked micro-labels (`10–12px`, `0.15em–0.25em` tracking) on eyebrows, badges, and stat labels, and preserve `--mono` with `tabular-nums` for code, IDs, and timestamps.

**Marketable presentation and verdict contrast**

- R9. Polish the homepage and key landing sections with a clear hero value-proposition hierarchy, high-contrast primary and secondary CTAs, a scannable stats band, and STRATA accent-bar section headers without rewriting copy or restructuring navigation.
- R10. Re-tune the four verdict badge states (`dikonfirmasi`, `sebagian`, `tidak-terbukti`, `belum-terverifikasi`) to AA-safe light-mode tokens (`>= 4.5:1` contrast) while preserving each verdict's distinct glyph (`✓`, `◐`, `✕`, `?`) and keeping `src/lib/badge.ts` synchronized with the verdict tokens.

**Page and surface coverage**

- R11. Apply the STRATA light editorial theme and typography consistently across all 27 paired Indonesian and English routes, dynamic `[slug]` pages, 404 pages, Pantau data dashboards/charts, forms, modals, and embed panels.
- R12. Preserve dark interactive stage canvases for the Pantau 3D relation graph (`RelasiGraph3D`), Bowobharata game and war views, and Anak Langit / SkyStage while framing them inside the STRATA light shell and updating their UI typography to Nunito + Inter.
- R13. Preserve clean print stylesheet output (`@media print`) using the self-hosted font tokens.

**Compatibility with site guardrails**

- R14. Maintain WCAG AA contrast (`>= 4.5:1` normal text, `>= 3:1` large text and UI controls), one visible focus ring across all interactive elements, single `<h1>` per indexable page, and zero horizontal overflow down to 320 px viewports.
- R15. Preserve strict CSP compliance (`font-src 'self'` and zero inline `style=""` attributes in `.astro` and `.tsx` sources) and all existing markup/CSS test contracts (8 `NAV_GROUPS`, `<details class="nav__menu" open>`, `<details class="nav__group">`, `data-disclaimer`, skip link, and `bowobharata-game.css` font token rules).

### Success Criteria

- Every Indonesian and English page renders the STRATA light editorial shell, flat card hierarchy, AA-safe light verdict badges, and self-hosted Nunito + Inter typography with zero third-party font requests.
- Dark interactive canvases (Pantau 3D, Bowobharata, SkyStage) remain readable and visually integrated inside the light shell.
- Lighthouse scores meet or exceed existing repo gates (`performance >= 0.8`, `accessibility >= 0.9`, `seo >= 0.9`) with no CLS regression.
- All existing checks (`npm test`, `npm run typecheck`, `npm run build`) pass with zero inline style violations and no horizontal scroll at 320 px.

### Scope Boundaries

- **Navigation IA and copy rewrites:** Excluded. Keep the existing 8 navigation groups and existing Indonesian/English editorial copy (including skipping STRATA's U+2014 em-dash prose sweep).
- **New marketing sections:** Excluded. Do not invent testimonials, partner logos, or newsletter/signup modules that do not exist today.
- **Generated static graphics:** Excluded. Build-time OG social cards and Bowobharata posters remain untouched.
- **CSS framework migration:** Excluded. Do not add Tailwind CSS; implement STRATA's tokens and recipes in the existing plain CSS architecture.

### Dependencies / Assumptions

- STRATA's variable font assets (`inter-latin-wght-normal.woff2`, `nunito-latin-wght-normal.woff2`), OFL licence files, and token definitions from the sibling `strata-design` skill are available to copy into this repository.
- Updating verdict tokens in `src/styles/global.css` requires updating the mirrored constants in `src/lib/badge.ts` so `tests/share-embed.test.ts` stays green; standalone `badge.svg` endpoints continue using system fonts.

### Sources / Research

- `src/styles/global.css` — current root palette, glass card styles, verdict tokens, typography variables, nav/footer styles, and print styles.
- `src/layouts/BaseLayout.astro` — shared `<head>`, theme metadata, disclaimer banner, `<details>` nav shell, breadcrumbs, and footer.
- `src/i18n/index.ts` and `src/lib/site.ts` — 27 paired Indonesian/English routes and 8 `NAV_GROUPS`.
- `src/lib/badge.ts` and `tests/share-embed.test.ts` — mirrored verdict color tokens for embeddable SVG badges.
- `public/_headers` and `public/manifest.webmanifest` — CSP (`font-src 'self'`) and PWA theme colors.
- `tests/no-inline-style.test.ts`, `tests/nav-structure.test.ts`, `tests/bowobharata-game-css.test.ts`, `tests/site-hardening.test.ts`, `tests/sky-stage.test.ts`, `tests/theme-song.test.ts`, `tests/tentang.test.ts`, `tests/bowobharata-war-island.test.tsx`, `tests/bowobharata-game-report-map.test.tsx` — CSS, CSP, and markup contracts.
- `scripts/check-dist.mjs` and `lighthouserc.json` — HTML invariants and Lighthouse gates.
- Sibling `strata-design` skill (`theme/strata-theme.css`, `theme/tokens.json`, `references/design-guidance.md`, `assets/fonts/`) — authoritative source for STRATA tokens, contrast pairs, self-hosted fonts, and component recipes.

---

## Planning Contract

### Key Technical Decisions

- **KTD1. Plain CSS token architecture over Tailwind v4** *(session-settled: user-directed — chosen over introducing Tailwind v4: preserves zero-dependency CSS pipeline, `inlineStylesheets: 'always'`, and all existing CSS contract tests)*. Define STRATA's canonical custom properties (`--color-primary`, `--color-secondary-dark`, `--color-surface`, `--color-heading`, `--color-body`, `--color-muted`, `--color-success/warning/info/danger` + `-tint`, `--tracking-*`, `--shadow-*`, `--radius-*`) in `src/styles/global.css` and map Kawal Kepakaran's existing semantic variables (`--bg-primary`, `--bg-secondary`, `--bg-card`, `--bg-glass-border`, `--text-primary`, `--text-secondary`, `--text-accent`, `--font`, `--font-display`) directly to them so every page and inline `<style>` block inherits the light theme without mass class renames.
- **KTD2. Dark navy homepage hero band containing `SkyStage`** *(session-settled: user-approved — chosen over removing `SkyStage` from the homepage: keeps the signature emblem atmosphere and preserves `tests/sky-stage.test.ts` verbatim)*. Constrain `.sky-stage` visually to the top STRATA dark navy hero band (`#1D3557` / `--color-band-dark`) while opaque alternating white (`#FFFFFF`) and soft-surface (`#F8F9FA`) bands sit above it for `#bukti`, `#siapa`, `#kontribusi`, and `#jawaban`.
- **KTD3. Synchronized AA-safe light verdict palette across CSS and SVG badges** *(session-settled: user-approved — chosen over decoupling `badge.ts` from `global.css`: preserves `tests/share-embed.test.ts` sync guarantee while hitting WCAG AA `>= 4.5:1` on both white page cards and embedded SVG badges)*. Map `--verdict-confirmed` to `#217C71` (STRATA `--color-success`), `--verdict-partly` to `#C93E1C` (STRATA `--color-warning`), `--verdict-unsupported` to `#D61B29` (STRATA `--color-danger`), and `--verdict-unverified` to `#417393` (STRATA `--color-info`), paired with their corresponding `-tint` pill backgrounds on pages; update `src/lib/badge.ts` `VERDICT_COLOR` to those exact hexes with white label text (`#FFFFFF`) and navy left panel (`#1D3557`).
- **KTD4. Scoped dark-canvas token overrides for interactive stages.** Because `bowobharata-game.css`, `bowobharata-war.css`, `pantau-3d.css`, and `anak-langit.css` rely on `--text-primary`, `--text-secondary`, `--bg-primary`, `--bg-card`, and `--bg-glass-border` expecting dark grounds, declare local dark token scopes on `.bg-game`, `.bw-war`, `.stage3d`, `.rg3d__frame`, `.rg3d--full`, `.bb-main` (and `body:has(.bb-stage) .breadcrumbs`), and `.al-root` while allowing `--font` (`Inter`) and `--font-display` (`Nunito`) to cascade from `:root`.
- **KTD5. Zero `backdrop-filter` glass across editorial and UI cards.** Remove `backdrop-filter` from `.card`, `.glass`, `.tentang-chapter`, `.tentang-message`, `.theme-song__toggle`, `.stage3d__panel`, `.rg3d--full .rg3d__panel`, `.bg-screen`, and `.al-panel`, replacing translucent surfaces with solid high-contrast panels (`#FFFFFF` on light bands, solid `#0b1020`/`#121a33` on dark canvases) to honor STRATA's no-glass rule and improve compositing performance.
- **KTD6. Exact preservation of regex-tested CSS rules.** Keep literal selectors and formatting in `src/styles/global.css` that unit tests match by regex (`.nav__menu > summary { display: none;`, mobile `.nav__group > summary { ... pointer-events: none`, `.sky-stage[data-mode='webgl'] .sky-stage__svg { display: none; }`, `.theme-song__panel[data-open='false'] { visibility: hidden;`, `.video-thumb` `aspect-ratio: 16 / 9`, `.tentang-stars::before`, and `prefers-reduced-motion` blocks) and keep `bowobharata-war.css` free of red colors (`tests/bowobharata-war-island.test.tsx`).

### High-Level Technical Design

```mermaid
flowchart TB
  Fonts["public/fonts/ (Inter + Nunito woff2 + OFL)"] --> Head["src/layouts/BaseLayout.astro (preloads, light meta, .accent-line, shell)"]
  Fonts --> GlobalCSS["src/styles/global.css (@font-face, STRATA light tokens, flat cards, scale)"]
  GlobalCSS --> Editorial["Editorial Pages, Inline Styles, Print (@media print)"]
  GlobalCSS --> Home["Homepage Hero (Navy + SkyStage) & Alternating Light Bands"]
  GlobalCSS --> PantauLight["Pantau Dashboards & Charts (pantau-page/insights/perkara/fomo.css)"]
  GlobalCSS --> VerdictSync["src/lib/badge.ts (synced VERDICT_COLOR + white ink)"]
  GlobalCSS --> DarkScopes["Scoped Dark Canvases (pantau-3d, bowobharata-game/war, anak-langit)"]
```

### System-Wide Impact

- **Test contracts:** 14+ unit and Astro tests parse `src/styles/global.css`, `src/styles/bowobharata-*.css`, `src/layouts/BaseLayout.astro`, `src/pages/index.astro`, and `src/lib/badge.ts` with exact string/regex assertions. Every CSS edit must preserve those invariants.
- **Security & CSP:** `public/_headers` enforces `font-src 'self'` and `tests/no-inline-style.test.ts` bans `style="..."` across all `.astro` and `.tsx` files. Self-hosted fonts under `public/fonts/` and pure CSS classes keep CSP untouched.
- **Performance & CLS:** `astro.config.mjs` sets `build.inlineStylesheets: 'always'`; keeping `global.css` lean and pairing preloaded variable woff2 files with STRATA's metric-matched Arial fallbacks protects `lighthouserc.json` thresholds (`performance >= 0.8`, `accessibility >= 0.9`, `seo >= 0.9`).
- **Dark-to-light cascade:** Any component or stylesheet that previously assumed dark backgrounds (`--bg-primary`, hardcoded `#fff` SVG fills, `color-scheme: dark` inputs) must be explicitly migrated to light tokens or isolated inside a dark-canvas scope so no white-on-white or dark-on-dark text regressions slip through.

### Risks & Dependencies

- **Risk — Hardcoded dark colors hidden in feature CSS or SVG charts:** `pantau-page.css` (`.pg-tm__t`, `.pg-tm__v` `fill: #fff`), `pantau-perkara.css`, `pantau-fomo.css`, and `global.css` (`.viz-tip`, `.pk-*`, `.fm-*`, `.rg-*`) contain hardcoded dark fills and `color-scheme: dark`. Mitigation: audit and migrate every Pantau chart/tooltip/filter surface in U5 and verify visually on `/pantau` and `/en/monitor`.
- **Risk — Dark-canvas regression in Bowobharata or Anak Langit:** Flipping `:root` tokens to light breaks `.bg-game`, `.bw-war`, and `.al-root` unless scoped dark tokens are applied in lockstep. Mitigation: U6 scopes local dark variables on each dark stage root and verifies against `tests/bowobharata-game-css.test.ts`, `tests/bowobharata-war-island.test.tsx`, and `tests/tentang.test.ts`.
- **Risk — Mobile 320 px overflow from heavier `Nunito 900` headings and wider `0.15em–0.25em` tracking:** Long Indonesian words in display headings or uppercase pills can overflow narrow viewports. Mitigation: use fluid `clamp(...)` heading sizes, `overflow-wrap: break-word` / `text-wrap: balance`, and verify zero horizontal scroll at 320 px and 390 px.
- **Dependency:** Copying the two variable `.woff2` files and OFL licences from the sibling `strata-design` skill's `assets/fonts/` directory into `public/fonts/`.

---

## Implementation Units

### U1. Self-Hosted STRATA Fonts, Preloads, and Theme Metadata

- **Goal:** Install STRATA's self-hosted Inter and Nunito variable fonts with metric-matched fallbacks, preload them in the shared layout, and switch document/PWA metadata to light/navy.
- **Requirements:** R4, R5, R6, R7, R15
- **Dependencies:** None
- **Files:**
  - Create: `public/fonts/inter-latin-wght-normal.woff2`, `public/fonts/nunito-latin-wght-normal.woff2`, plus OFL licence files from the sibling `strata-design` skill
  - Modify: `src/styles/global.css`, `src/layouts/BaseLayout.astro`, `public/manifest.webmanifest`
  - Test: `tests/strata-typography.test.ts` (new)
- **Approach:** Copy the two variable woff2 files and OFL licences into `public/fonts/`. Add STRATA's exact `@font-face` declarations (Inter 300/400/500/600; Nunito 400/600/700/800/900) and metric-matched `Inter Fallback` / `Nunito Fallback` declarations at the top of `src/styles/global.css`, updating `--font` to `"Inter", "Inter Fallback", ui-sans-serif, system-ui, sans-serif` and `--font-display` to `"Nunito", "Nunito Fallback", ui-sans-serif, system-ui, sans-serif` while keeping `--mono` unchanged. In `src/layouts/BaseLayout.astro`, add `<link rel="preload" as="font" type="font/woff2" crossorigin>` for both fonts and update `theme-color` to `#1D3557` and `color-scheme` to `light`. Update `public/manifest.webmanifest` `background_color` (`#FFFFFF`) and `theme_color` (`#1D3557`).
- **Execution note:** Keep `src/styles/global.css` clean of third-party URLs so `public/_headers` (`font-src 'self'`) needs no changes.
- **Patterns to follow:** `@font-face` and metric-matched fallback block from sibling `strata-design/theme/strata-theme.css`; existing `<head>` link conventions in `src/layouts/BaseLayout.astro`.
- **Test scenarios:**
  - Happy path: `tests/strata-typography.test.ts` verifies both `.woff2` files and OFL licences exist under `public/fonts/`, `BaseLayout.astro` preloads both files with `crossorigin`, and `global.css` declares `Inter`, `Nunito`, `Inter Fallback`, and `Nunito Fallback` wired to `--font` and `--font-display`.
  - Edge case: `tests/strata-typography.test.ts` asserts zero external font hosts (`fonts.googleapis.com`, `fonts.gstatic.com`, `use.fontawesome.com`) appear in `src/` or `public/`.
  - Error/regression path: `public/manifest.webmanifest` parses as valid JSON with `#FFFFFF` background and `#1D3557` theme color; `tests/no-inline-style.test.ts` and `tests/site-hardening.test.ts` remain green.
- **Verification:** Both fonts load from `/fonts/*.woff2` with zero external requests, zero CLS on font swap, and all unit tests pass.

### U2. STRATA Light Editorial Core Stylesheet, Shell, and Verdict Sync

- **Goal:** Re-theme `src/styles/global.css` and the shared `BaseLayout.astro` chrome (5-color top stripe, white sticky header, navy footer, flat `rounded-3xl` cards, STRATA typography scale, and AA-safe light verdict badges synced with `src/lib/badge.ts`).
- **Requirements:** R1, R2, R3, R8, R10, R14, R15
- **Dependencies:** U1
- **Files:**
  - Modify: `src/styles/global.css`, `src/layouts/BaseLayout.astro`, `src/lib/badge.ts`
  - Test: `tests/share-embed.test.ts`, `tests/nav-structure.test.ts`, `tests/theme-song.test.ts`, `tests/strata-typography.test.ts`
- **Approach:** Define STRATA's canonical palette, shadow, radius, tracking, and leading tokens in `:root` of `src/styles/global.css`, and rebind each legacy variable to a single AA-safe light value: `--bg-primary: #FFFFFF`, `--bg-secondary: #F8F9FA`, `--bg-card: #FFFFFF`, `--bg-glass-border: #E5E7EB`, `--text-primary: #495057` (with `h1, h2, h3` explicitly using `var(--color-heading, #1D3557)`), `--text-secondary: #536578`, `--text-accent: #417393` (`5.12:1` on `#FFFFFF`, `4.86:1` on `#F8F9FA`; reserving `#457B9D` for borders and large UI accents), `--accent-amber: #B45309`, `--accent-blue: #417393`, `--accent-green: #217C71`, `--accent-red: #D61B29`, and `--gradient-hero` to `#1D3557`. Update `.badge--amber`, `.badge--green`, `.badge--blue`, and `:focus-visible` outlines to AA-safe light-mode pairs (with high-contrast white/light focus rings inside dark navy bands), replace `.card--link:hover` dark navy fill with light hover shadow/border, and add `min-width: 0` / compact sizing on `.nav .brand` below 380 px so 320 px headers never overflow. Render the 4 px 5-color `.accent-line` at the top of `<body>` in `src/layouts/BaseLayout.astro` right after the skip link (preserving `<DisclaimerBanner>`, `<header class="nav">`, `<details class="nav__menu" open>`, `<details class="nav__group">`, and `<footer>` contracts). Style `.nav` on white with navy links, red hover/active states, subtle bottom border/shadow, and white mobile drawer; style `.footer` on navy `#1D3557` with `--color-on-navy*` text; style `.card` and `.glass` as crisp flat `rounded-3xl` (`1.5rem`) white cards with `1px solid #F3F4F6`, `--shadow-card`, hover lift (respecting `prefers-reduced-motion`), and zero `backdrop-filter`. Apply `Nunito 900` (`font-black`) to `h1`/`h2`/`h3` with tight display leading, `Inter` 400/500 to body/lead, and uppercase tracked micro-labels (`10–12px`, `0.15em–0.25em`) to eyebrows, `.badge`, `.verdict`, and metadata. Update `--verdict-confirmed` (`#217C71`), `--verdict-partly` (`#C93E1C`), `--verdict-unsupported` (`#D61B29`), and `--verdict-unverified` (`#417393`) with soft `-tint` backgrounds, and update `src/lib/badge.ts` `VERDICT_COLOR`, left panel fill (`#1D3557`), and right label/glyph ink (`#FFFFFF`) so embedded SVG badges stay AA-safe and synced.
- **Patterns to follow:** Token roles and recipes from sibling `strata-design/references/design-guidance.md` sections 2–8; exact regex-guarded selectors in `tests/nav-structure.test.ts`, `tests/theme-song.test.ts`, `tests/site-hardening.test.ts`, and `tests/share-embed.test.ts`.
- **Test scenarios:**
  - Happy path: `tests/share-embed.test.ts` passes with the new light-mode `VERDICT_COLOR` hexes matching `--verdict-*` in `global.css` and rendering valid SVG badges with high-contrast white ink.
  - Happy path: `tests/strata-typography.test.ts` asserts `.accent-line` exists in `BaseLayout.astro` and `global.css`, `backdrop-filter` is absent from editorial card/shell rules in `global.css`, and `h1, h2, h3` use `var(--font-display)` with `font-weight: 900`.
  - Edge case: `tests/nav-structure.test.ts`, `tests/theme-song.test.ts`, and `tests-astro/bowobharata-war-page.test.ts` pass unchanged, confirming mobile hamburger behavior, `fiction` footer gating, and `nojs.css` fallback remain intact.
  - Integration: Every verdict color pair and primary/body/muted/on-navy pair meets WCAG AA (`>= 4.5:1` text, `>= 3:1` UI).
- **Verification:** Shared shell, cards, buttons, typography scale, and verdict badges render in STRATA light style across ID and EN pages with all nav, badge, and hardening tests green.

### U3. Homepage Marketable Hero, Stats Band, and Alternating Section Polish

- **Goal:** Elevate `src/pages/index.astro` (and `/en` via `src/pages/en/index.astro`) into a crisp, marketable STRATA editorial landing page while preserving all `HOME_SECTIONS` IDs, `SkyStage` wiring, and existing copy.
- **Requirements:** R2, R3, R8, R9, R11, R12, R14, R15
- **Dependencies:** U2
- **Files:**
  - Modify: `src/pages/index.astro`, `src/styles/global.css`
  - Test: `tests/home-wiring.test.ts`, `tests/sky-stage.test.ts`
- **Approach:** Keep `<SkyStage sectionIds={SECTIONS} />` as a top-level fixed layer (matching `src/scripts/sky-stage.ts` viewport sizing) visually framed behind `#operasi` (the homepage hero) on a STRATA dark navy ground (`#1D3557`). Remove the `.glass` card box inside `#operasi` and scope `#operasi` text, `.muted`, and `.hero-sub` to STRATA's `on-navy` tokens so white `Nunito 900` display typography, `on-navy` lead copy, a bold STRATA dark-red primary CTA (`#C1121F`), an outlined secondary-on-navy CTA, and the inlined wayang emblem pop with AA contrast. Add a compact, scannable proof/stats strip as a `<div>`/`<dl>` (not `<section id="...">`, preserving `tests/home-wiring.test.ts`'s exact `<section id="...">` regex and `HOME_SECTIONS` list) with responsive stacking at `<= 520px`, showing total active cases, verified claims, and checked experts derived from existing data. Below the hero, wrap `#bukti`, `#siapa`, `#kontribusi`, and `#jawaban` (plus `.footer` with `position: relative; z-index: 1`) in opaque full-bleed alternating white (`#FFFFFF`) and soft-surface (`#F8F9FA`) bands, adding STRATA's horizontal accent-bar section headers (`48px × 4px` brand red/secondary blue bar + `Nunito 900` `<h2>`) and crisp flat `rounded-3xl` cards. Keep `id` as the first attribute on all five `<section id="...">` elements in exact order (`operasi`, `bukti`, `siapa`, `kontribusi`, `jawaban`), preserving `data-reveal` and all existing text/links.
- **Patterns to follow:** STRATA section header and block-title accent bar recipes in sibling `strata-design/references/design-guidance.md` section 6; existing section IDs and `data-reveal` hooks in `src/pages/index.astro`.
- **Test scenarios:**
  - Happy path: `tests/home-wiring.test.ts` passes with all 5 `HOME_SECTIONS` in exact order ending in `jawaban`, `id="kontribusi"`, `data-reveal`, and `routePath('archive')` before `T.howH`.
  - Happy path: `tests/sky-stage.test.ts` passes with `<SkyStage sectionIds={SECTIONS} />`, `.sky-stage[data-mode='webgl'] .sky-stage__svg { display: none; }`, and inlined emblem inside `<figure class="home-hero__art">`.
  - Edge case: Homepage renders cleanly in both `/` (Indonesian) and `/en` (English) at 320 px, 768 px, and 1440 px with zero horizontal scroll and single `<h1>`.
- **Verification:** Homepage presents a crisp navy hero with clear primary/secondary CTAs, scannable stats band, and alternating light editorial bands with flat cards and zero test regressions.

### U4. Editorial Pages, Forms, Embeds, and Inline `<style>` Alignment

- **Goal:** Align all remaining editorial pages, forms, modals, glossary, embed widgets, and print styles to STRATA's light tokens, input borders, focus rings, and typography without introducing inline `style=""` attributes.
- **Requirements:** R1, R3, R8, R11, R13, R14, R15
- **Dependencies:** U2
- **Files:**
  - Modify: `src/styles/global.css`, `src/components/EmbedBadge.astro`, `src/components/VerdictBadge.astro`, `src/pages/usulkan.astro`, `src/pages/glosarium.astro`, `src/pages/kasus/abil-sudarman/artikel/index.astro`
  - Test: `tests/no-inline-style.test.ts`, `tests/buku-wiring.test.ts`, `tests/bukti-wiring.test.ts`, `tests/videos-wiring.test.ts`, `tests/schema-org-entities.test.ts`
- **Approach:** Audit and update editorial component styles in `src/styles/global.css` — `.banner` (soft amber/info tint on light with dark readable text), `.breadcrumbs`, `.reading` (blockquotes with secondary blue/red border, light tables with `#E5E7EB` borders and `#F8F9FA` header/stripe rows, light code blocks), `.stats` / `.tentang-stats` (flat white cards with `Nunito 900` tabular numbers and tracked uppercase labels), `.list-filter` / `.suggest__form` inputs (`#FFFFFF` background, `1px solid #8D95A3` `--color-input-border`, `3px` focus ring), `.cite code` / `.cite button` / `.share-bar__btn` / `.embed__code` (`>= 3:1` `--color-input-border` control boundaries), `.scene-start` and `.video-play` (explicit `#FFFFFF` ink on dark scrims), `.bukti-grid` (`minmax(min(320px, 100%), 1fr)` so 320 px viewports never overflow), `.video-dialog` (clean light dialog frame around `#000` video stage), `.theme-song__toggle` / `.theme-song__panel` (solid white/navy chip without glass), and `@media print` (preserving `--font` and `--font-display`). Update the 5 component/page `<style>` blocks (`EmbedBadge.astro`, `VerdictBadge.astro`, `usulkan.astro`, `glosarium.astro`, `kasus/abil-sudarman/artikel/index.astro`) to use the new light tokens and AA-safe borders. Keep `.buku-cover`, `.bukti-thumb`, `.video-thumb`, `.finding`, and `.limits` contracts intact.
- **Patterns to follow:** STRATA internal-screen input border (`--color-input-border`) and flat dense-data panel rules in sibling `strata-design/references/design-guidance.md` section 8.
- **Test scenarios:**
  - Happy path: `tests/buku-wiring.test.ts`, `tests/bukti-wiring.test.ts`, `tests/videos-wiring.test.ts`, and `tests/schema-org-entities.test.ts` pass unchanged.
  - Edge case: `tests/no-inline-style.test.ts` passes with zero `style="..."` attributes across all `.astro` and `.tsx` files.
  - Integration: Form inputs on `/usulkan` (`/en/suggest`), glossary `:target` highlights on `/glosarium`, and `<details class="embed">` on claim pages maintain `>= 3:1` border/UI contrast and `>= 4.5:1` text contrast on light backgrounds.
- **Verification:** All editorial, archive, claim, expert, media, form, and print views render cleanly in STRATA light style with all wiring and CSP tests passing.

### U5. Pantau Data Dashboards and Light-Mode Chart Readability

- **Goal:** Re-theme the Pantau analytics dashboards, charts, heatmaps, tooltips, and filters to STRATA's light editorial cards with AA-safe chart contrast and Nunito + Inter typography.
- **Requirements:** R1, R3, R8, R11, R14, R15
- **Dependencies:** U2
- **Files:**
  - Modify: `src/styles/pantau-page.css`, `src/styles/pantau-insights.css`, `src/styles/pantau-perkara.css`, `src/styles/pantau-fomo.css`, `src/styles/global.css` (`.viz*`, `.pk-*`, `.fm-*`, `.rg-*` blocks)
  - Test: `tests/pantau-page.test.ts`, `tests/no-inline-style.test.ts`
- **Approach:** Replace hardcoded dark surfaces (`rgba(11, 16, 32, ...)`, `#0f1730`, `#1a2447`, `#2a2410`, `#18223f`, `color-scheme: dark`) across the four Pantau dashboard stylesheets and `.viz*`/`.pk-*`/`.fm-*`/`.rg-*` rules in `src/styles/global.css` with STRATA's light flat panels (`#FFFFFF` cards, `#F8F9FA` alternating rows/tiles, `#E5E7EB` gridlines, `#1D3557` / `#495057` SVG axis/label text, `#FFFFFF` tooltips with `--shadow-dropdown` and `#E5E7EB` border), while keeping shared `.rg-panel`, `.viz-chip`, and `.rg-chip` rules bound to semantic tokens (`--bg-card`, `--bg-glass-border`, `--text-primary`, `--text-secondary`, `--text-accent`) so U6's `.rg3d--full` dark scope cascades cleanly into fullscreen 3D controls. Update `.pl-ok` / `.pl-bad` and categorical series colors to STRATA's AA-safe light series palette (`--color-series-1`..`7`, `--color-success`, `--color-danger`, `--color-warning`, `--color-info`) and check SVG text fills (`.pg-tm__t`, `.pg-tm__v`) so labels over colored treemap/bar fills retain `>= 4.5:1` contrast. Ensure chart headings use `Nunito` and data/ID labels retain `--mono` with `tabular-nums`.
- **Execution note:** Visual/smoke check `/pantau` and `/en/monitor` across all dashboard tabs (Sitemap, Perkara, FOMO, CrossInsights) after styling changes to catch any dark-surface SVG assumptions.
- **Patterns to follow:** STRATA dense-data flat panel recipe and `--color-series-1..7` tokens in sibling `strata-design/theme/tokens.json`.
- **Test scenarios:**
  - Happy path: `tests/pantau-page.test.ts` passes with `pantau-page.css` imported and section ordering preserved.
  - Edge case: Filter inputs/selects in `.viz-filters` use `color-scheme: light` with visible borders and focus rings; tooltips and heatmap cells remain legible at both desktop and narrow mobile widths without overflowing horizontally.
  - Integration: No white-on-white or dark-on-dark SVG labels on `/pantau` or `/en/monitor` across Sitemap, Perkara, FOMO, and Evidence/Ledger sections.
- **Verification:** All non-3D Pantau dashboards render in STRATA light flat panels with AA-safe chart colors, legible tooltips, and green Pantau tests.

### U6. Dark Interactive Canvas Isolation (Pantau 3D, Bowobharata, Anak Langit)

- **Goal:** Scope dark-canvas tokens locally on Pantau 3D (`RelasiGraph3D` / `PantauFullscreen`), Bowobharata game/war, and Tentang's Anak Langit chapter so their dark visual stages stay legible and framed inside the STRATA light shell while adopting Nunito + Inter typography and removing disallowed glass blur.
- **Requirements:** R3, R7, R8, R12, R14, R15
- **Dependencies:** U2
- **Files:**
  - Modify: `src/styles/pantau-3d.css`, `src/styles/bowobharata-game.css`, `src/styles/bowobharata-game-charts.css`, `src/styles/bowobharata-game-map.css`, `src/styles/bowobharata-war.css`, `src/styles/anak-langit.css`, `src/styles/global.css` (`.tentang-stars`, `.bb-stage` framing)
  - Test: `tests/bowobharata-game-css.test.ts`, `tests/bowobharata-game-charts.test.tsx`, `tests/bowobharata-game-report-map.test.tsx`, `tests/bowobharata-war-island.test.tsx`, `tests/bowobharata-stage.test.ts`, `tests/tentang.test.ts`, `tests-astro/bowobharata-game-credits.test.ts`
- **Approach:** Define local dark-canvas CSS custom properties (`--bg-primary: #0b1020`, `--bg-secondary: #121a33`, `--bg-card: #121a33`, `--bg-glass-border: rgba(148, 163, 184, 0.2)`, `--text-primary: #f1f5f9`, `--text-secondary: #a3b1c6`, `--text-accent: #93c5fd`, `--accent-amber: #e3b341`, `--accent-blue: #3b82f6`, `--accent-green: #10b981`, `--gradient-hero: linear-gradient(135deg, #0b1020 0%, #1a2147 50%, #0b1020 100%)`) on the dark stage root selectors (`.stage3d`, `.rg3d__frame`, `.rg3d--full`, `.bg-game`, `.bw-war`, `.bb-main`, `body:has(.bb-stage) .breadcrumbs`, and `.al-root`) without redeclaring `--font`, `--font-display`, or `--mono` so STRATA's Nunito + Inter cascade cleanly into every stage. Keep `.rg3d__room` on light tokens on `/pantau` (inheriting dark tokens only inside `.rg3d--full`). Pin `line-height: 1.65` on `.bg-game` and preserve non-red `#1d4ed8` `.btn` padding/size on `.bg-game .btn` and `.bw-war .btn` so Bowobharata HUD collision math and war-mode no-red rules stay intact. Give `.al-root` an explicit dark night-sky background so its white ink never bleeds onto light surfaces. Remove `backdrop-filter` from `.stage3d__panel`, `.rg3d--full .rg3d__panel`, `.bg-screen`, `.bb-parva .glass`, and `.al-panel`, using solid dark surfaces (`#0b1020` / `#121a33`) instead. Frame embedded dark canvases (`.rg3d__frame`, `.bg-game`, `.bw-war`) cleanly with `rounded-3xl` outer radius or clean section boundaries against the surrounding light STRATA shell. Strictly respect `bowobharata-game-css.test.ts` (font-family allowlist, no `@font-face`, no red on radar/riuh, duration floors) and `bowobharata-war-island.test.tsx` (no red anywhere in `bowobharata-war.css`, `.bw-actions` `background: rgb(11, 16, 32);`).
- **Patterns to follow:** Existing local token scoping in `src/styles/anak-langit.css` (`.al-root`); CSS contract constraints in `tests/bowobharata-game-css.test.ts` and `tests/bowobharata-war-island.test.tsx`.
- **Test scenarios:**
  - Happy path: `tests/bowobharata-game-css.test.ts`, `tests/bowobharata-game-charts.test.tsx`, `tests/bowobharata-game-report-map.test.tsx`, `tests/bowobharata-war-island.test.tsx`, `tests/bowobharata-stage.test.ts`, `tests/tentang.test.ts`, and `tests-astro/bowobharata-game-credits.test.ts` all pass unchanged.
  - Edge case: Fullscreen `.rg3d--full` and embedded `.rg3d__frame` overlays maintain high contrast on dark 3D backgrounds with zero `backdrop-filter` rules, while non-fullscreen `.rg3d__room` buttons stay legible on the light `/pantau` surface.
  - Integration: Visiting `/pantau` (3D graph), `/pantau/bowobharata`, `/pantau/bowobharata/perang`, `/tentang` (Anak Langit chapter), and their `/en` equivalents shows crisp light STRATA header/footer framing readable dark interactive canvases styled with Nunito + Inter.
- **Verification:** Every dark interactive canvas stays high-contrast, glass-free, and test-compliant inside the STRATA light shell.

---

## Verification Contract

| Check | Command | Applies to | Pass signal |
|---|---|---|---|
| Unit & CSS contract suite | `npm run test:unit` | U1–U6 | Exit 0; all existing tests plus `tests/strata-typography.test.ts` pass |
| Astro component/page suite | `npm run test:astro` | U2, U3, U6 | Exit 0; all Astro render tests (including war page & credits) pass |
| TypeScript & Astro sync | `npm run typecheck` | U1–U6 | Exit 0; zero type errors |
| Full production build & dist gates | `npm run build` | U1–U6 | Exit 0; `check-dist.mjs` and `check-jsonld.mjs` pass on all generated HTML |
| Visual, contrast & 320 px audit | Local preview (`npm run dev` or built `dist`) across `/`, `/en`, `/klaim`, `/pakar`, `/usulkan`, `/tentang`, `/pantau`, `/pantau/bowobharata`, `/pantau/bowobharata/perang` at 320 px, 768 px, and 1440 px | U1–U6 | Zero third-party font requests, zero horizontal scroll at 320 px, WCAG AA contrast on light surfaces and dark canvases, zero `backdrop-filter` glass |
| Lighthouse regression check (when LHCI available) | `lighthouserc.json` thresholds (`performance >= 0.8`, `accessibility >= 0.9`, `seo >= 0.9`) | U1–U6 | All 8 configured URLs meet or exceed thresholds with no CLS regression |

---

## Definition of Done

- All 6 implementation units (`U1`–`U6`) are implemented with every requirement (`R1`–`R15`) satisfied and verified.
- `npm test`, `npm run typecheck`, and `npm run build` exit 0 with zero inline `style=""` violations and all CSS/markup contract tests passing.
- Both Indonesian and English routes render STRATA's light editorial shell, flat `rounded-3xl` cards, AA-safe light verdict badges (synced with `src/lib/badge.ts`), self-hosted Nunito 900 + Inter typography, polished homepage hero/stats/CTAs, and properly isolated dark canvases for Pantau 3D, Bowobharata, and Anak Langit.
- Zero external font requests, zero horizontal overflow at 320 px, and clean print output.
- No abandoned experimental CSS, unused assets, or temporary debug files remain in the working tree.
