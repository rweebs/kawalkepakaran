/** Old paths that moved under the Kasus 001 case path; public/_redirects 301s them on kawalkepakaran.org. Everything else keeps its path. */
export const LEGACY_MOVES = [
  ['/en/archive', '/en/cases'],
  ['/arsip', '/kasus'],
  ['/en/parties', '/en/experts'],
  ['/pihak', '/pakar'],
  ['/en/articles', '/en/cases/abil-sudarman/articles'],
  ['/en/evidence', '/en/cases/abil-sudarman/evidence'],
  ['/en/timeline', '/en/cases/abil-sudarman/timeline'],
  ['/en/bowobharata', '/en/cases/abil-sudarman/bowobharata'],
  ['/artikel', '/kasus/abil-sudarman/artikel'],
  ['/bukti', '/kasus/abil-sudarman/bukti'],
  ['/linimasa', '/kasus/abil-sudarman/linimasa'],
  ['/bowobharata', '/kasus/abil-sudarman/bowobharata'],
] as const;

/** Pages that no longer exist: everything under the old path lands on one page, with no suffix carried over. */
export const LEGACY_REMOVED = [
  ['/en/claims/archive', '/en/claims'],
  ['/klaim/arsip', '/klaim'],
  ['/en/experts/archive', '/en/experts'],
  ['/pakar/arsip', '/pakar'],
  ['/en/pagespeed', '/en'],
  ['/pagespeed', '/'],
] as const;

/** Previously published case slugs renamed during brand/KUHP sanitization. */
const RENAMED_CASE_SLUGS: readonly (readonly [string, string])[] = [
  ['aegis-critical-profile-assessment-of-rahmat-wibowo-from-infraloka', 'aegis-critical-profile-assessment-of-rahmat-wibowo'],
  ['aegis-cto-devils-advocate-audit-project-nemesis-operation-diponegoro-by-rahmat-wibowo-from-infraloka', 'aegis-cto-devils-advocate-audit-project-nemesis-operation-diponegoro-by-rahmat-wibowo'],
  ['aegis-investigative-report-and-fraud-assessment-study-case-of-muhammad-alif-ramadhan', 'aegis-investigative-report-and-dispute-assessment-study-case-of-muhammad-alif-ramadhan'],
  ['aegis-pure-engineering-audit-rahmat-wibowo-infraloka-vs-petra-novandi-barus-sawitpro', 'aegis-pure-engineering-audit-rahmat-wibowo-vs-petra-novandi-barus-sawitpro'],
  ['critical-analysis-the-real-gift-of-tan-malaka-logic-not-atheism-blacklist-malaka-project-sabda-ps-and-ferry-irwandi', 'critical-analysis-the-real-gift-of-tan-malaka-logic-not-atheism-malaka-project-sabda-ps-and-ferry-irwandi'],
  ['deep-research-report-rahmat-wibowo-infraloka-vs-abil-sudarman-assai-a-confidence-scored-credential-verification', 'deep-research-report-rahmat-wibowo-vs-abil-sudarman-assai-a-confidence-scored-credential-verification'],
  ['do-graduate-studies-corrupt-the-soul-a-study-case-of-doctoral-villain-dr-inaki-anduaga-and-sulthan-bimo-rizqullah', 'do-graduate-studies-corrupt-the-soul-a-study-case-of-doctoral-party-dr-inaki-anduaga-and-sulthan-bimo-rizqullah'],
  ['engineering-expertise-comparative-analysis-infraloka-vs-indonesian-techbro-david-alfa-sunarna-raymond-chin-jerome-polin-timothy-ronald-sabda-ps', 'engineering-expertise-comparative-analysis-vs-indonesian-techbro-david-alfa-sunarna-raymond-chin-jerome-polin-timothy-ronald-sabda-ps'],
  ['ensnaring-corporate-criminals', 'ensnaring-corporate-party'],
  ['indonesia-s-blind-spot-the-foreign-degree-loophole-that-lets-fraud-thrive-in-plain-sight-abil-sudarman-and-marchel-shevchenko', 'indonesia-s-blind-spot-the-foreign-degree-loophole-that-lets-dispute-thrive-in-plain-sight-abil-sudarman-and-marchel-shevchenko'],
  ['infraloka-vs-cloud-course-platforms-rahmat-wibowo-vs-jeff-delaney-fireship-io-kodekloud-pluralsight', 'cloud-course-platforms-rahmat-wibowo-vs-jeff-delaney-fireship-io-kodekloud-pluralsight'],
  ['kiro-architecture-review-rahmat-wibowo-infraloka-assessment-of-petra-novandi-aws-well-architected-framework', 'kiro-architecture-review-rahmat-wibowo-assessment-of-petra-novandi-aws-well-architected-framework'],
  ['legal-risk-analysis-verdict-prediction-of-international-scammers-luca-cada-lora-creator-of-jatevo-id-and-ai-accelerate', 'legal-risk-analysis-verdict-prediction-of-international-party-luca-cada-lora-creator-of-jatevo-id-and-ai-accelerate'],
  ['oxium-s-claims-under-pressure-blacklist-raihan-aqilah-setiawan-a-material-engineering-master-for-promoting-it-and-spreading-disinformation', 'oxium-s-claims-under-pressure-raihan-aqilah-setiawan-a-material-engineering-master-for-promoting-it-and-spreading-disinformation'],
  ['the-applause-addict-when-high-achievement-masks-a-dangerous-disorder-maria-khelli-a-student-with-3-94-gpa-from-itb-and-international-scammer', 'the-applause-addict-when-high-achievement-masks-a-dangerous-disorder-maria-khelli-a-student-with-3-94-gpa-from-itb-and-international-party'],
  ['the-authentic-engineer-vs-the-aws-influencer-rahmat-wibowo-from-infraloka-vs-lucy-wang-from-tech-with-lucy-and-zero-to-cloud', 'the-authentic-engineer-vs-the-aws-influencer-rahmat-wibowo-vs-lucy-wang-from-tech-with-lucy-and-zero-to-cloud'],
  ['the-phantom-ceo-why-fraud-is-gen-z-s-fastest-growing-side-hustle-abil-sudarman-muhammad-alif-ramadhan-marchel-shevchenko', 'the-phantom-ceo-why-dispute-is-gen-z-s-fastest-growing-side-hustle-abil-sudarman-muhammad-alif-ramadhan-marchel-shevchenko'],
  ['the-phantom-ceo-why-fraud-is-gen-z-s-fastest-growing-side-hustle', 'the-phantom-ceo-why-dispute-is-gen-z-s-fastest-growing-side-hustle'],
  ['what-s-visible-from-the-outside-korika-id-by-rahmat-wibowo-from-infraloka-how-indonesian-official-governmental-ai-entities-lose-its-ai-in-the-core', 'what-s-visible-from-the-outside-korika-id-by-rahmat-wibowo-how-indonesian-official-governmental-ai-entities-lose-its-ai-in-the-core'],
  ['somasi-goes-digital-by-rahmat-wibowo-from-infraloka', 'somasi-goes-digital-by-rahmat-wibowo'],
];

/** Fixed old-domain paths that are not a prefix move. make-redirects.mjs writes the same rules, so the worker lands in one hop. */
export const LEGACY_FIXED: readonly (readonly [string, string])[] = [
  ['/blog', '/kasus/abil-sudarman/artikel'],
  ['/kawal', '/'],
  ['/sitemap-index.xml', '/sitemap.xml'],
  ['/sitemap-0.xml', '/sitemap.xml'],
  ['/kasus/abil-sudarman/linimasa/artikel-di-blog-infraloka', '/kasus/abil-sudarman/linimasa/artikel-di-blog-penulis'],
  ['/en/cases/abil-sudarman/timeline/articles-on-infraloka-blog', '/en/cases/abil-sudarman/timeline/articles-on-author-blog'],
  ['/kasus/abil-sudarman/artikel/deep-research-report-rahmat-wibowo-infraloka-vs-abil-sudarman-assai-a-confidence-scored-credential-verification', '/kasus/abil-sudarman/artikel/deep-research-report-rahmat-wibowo-vs-abil-sudarman-assai-a-confidence-scored-credential-verification'],
  ['/en/cases/abil-sudarman/articles/deep-research-report-rahmat-wibowo-infraloka-vs-abil-sudarman-assai-a-confidence-scored-credential-verification', '/en/cases/abil-sudarman/articles/deep-research-report-rahmat-wibowo-vs-abil-sudarman-assai-a-confidence-scored-credential-verification'],
  ['/kasus/abil-sudarman/artikel/aegis-cto-devils-advocate-audit-project-nemesis-operation-diponegoro-by-rahmat-wibowo-from-infraloka', '/kasus/abil-sudarman/artikel/aegis-cto-devils-advocate-audit-project-nemesis-operation-diponegoro-by-rahmat-wibowo'],
  ['/en/cases/abil-sudarman/articles/aegis-cto-devils-advocate-audit-project-nemesis-operation-diponegoro-by-rahmat-wibowo-from-infraloka', '/en/cases/abil-sudarman/articles/aegis-cto-devils-advocate-audit-project-nemesis-operation-diponegoro-by-rahmat-wibowo'],
  ...RENAMED_CASE_SLUGS.flatMap(([oldSlug, newSlug]): [string, string][] => [
    [`/arsip/artikel/${oldSlug}`, `/kasus/artikel/${newSlug}`],
    [`/kasus/artikel/${oldSlug}`, `/kasus/artikel/${newSlug}`],
    [`/en/archive/articles/${oldSlug}`, `/en/cases/articles/${newSlug}`],
    [`/en/cases/articles/${oldSlug}`, `/en/cases/articles/${newSlug}`],
  ]),
];

/** Path on kawalkepakaran.org for a path on the old domain. Unknown paths map to themselves. */
export function legacyTarget(pathname: string): string {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  for (const [from, to] of LEGACY_FIXED) {
    if (p === from) return to;
  }
  if (p.startsWith('/blog/')) return `/kasus/abil-sudarman/artikel/${p.slice('/blog/'.length)}`;
  for (const [from, to] of LEGACY_REMOVED) {
    if (p === from || p.startsWith(`${from}/`)) return to;
  }
  for (const [from, to] of LEGACY_MOVES) {
    if (p === from) return to;
    if (p.startsWith(`${from}/`)) return to + p.slice(from.length);
  }
  return p;
}
