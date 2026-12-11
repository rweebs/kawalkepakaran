---
title: "Rizal Asrul Pambudi and Pay Pay: Performance, Access, and the Headers"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["rizal-asrul-pambudi","paypay"]
trimmed: false
draft: false
---
![Header illustration: a performance bar filled to 64, with LCP 4.2 to 8.3 seconds and CLS 0.245](/img/arsip-rizal-asrul-pambudi-paypay-hire-review-performance-accessibility-and-security-headers-header.webp)

*Rizal Asrul Pambudi and Pay Pay: mobile Lighthouse from 64 to 86, LCP up to 8.3 seconds, four unnamed controls, and only HSTS on the wire.*

The fourth axis is what a visitor feels. Rizal Asrul Pambudi's site is pleasant to look at and slow to open on a phone. Pay Pay is again only the employer line, and nothing here is a statement about that company's own engineering. Every number below is lab data from local Lighthouse on a Moto G Power emulation, not field data from real users.

## The performance picture

- **Mobile performance score: 64 to 86**, depending on the page and the run.
- **LCP: 4.2 to 8.3 seconds**, which is a long wait for a content page.
- **CLS 0.245** on the Japan page, above the 0.1 "good" threshold and inside the 0.25 "needs improvement" edge.
- **About 1.3 MB per page**, with ten font preloads that include both woff and woff2, and no `font-display`.
- **Best Practices and SEO: 100** on every run.

Two honest readings exist. The generous one: a static-ish content site on a mid-range phone is expected to be slow, the scores are still above half, and both quality indices are perfect. The strict one: 8.3 seconds is the kind of number that loses a reader before the first paragraph, and the fixes — fewer preloads, no random colours on the home page, one format per font — are known.

The random card colour deserves a second sentence, because it connects the axes: an HTML response that differs every time cannot be cached, so the slow start is caused by a design choice in the home page, not by the host.

## The accessibility picture

This is the part that would survive a code review interview, because it is specific.

- **Three icon links and one menu button have no accessible name.** A screen reader announces them as "link", four times.
- **Five focus stops sit inside a closed menu**, so a keyboard user tabs into content they cannot see.
- **None of the 47 prefectures can be reached by keyboard.** The map is a strong feature for a mouse and a wall for everyone else.

WCAG 2.2 is the reference, and the author's own 2021 article is the standard he set for himself. The gap is between an article that explains why names matter and a site that omits them.

## The headers on the wire

Response headers are minimal: **HSTS (one year)** and **`X-Content-Type-Options: nosniff`**. No CSP, no `X-Frame-Options`, no `Referrer-Policy`, no `Permissions-Policy`.

For a personal site with no login, no forms and no user data, that is not dangerous. It is a baseline that stops one step early. The OWASP Secure Headers list names each missing one, and each is a single line in a config that already exists. A reviewer marks it medium, not high, and the employer post explains why a static site gets away with it.

## What this axis does not say

It does not say the site is unusable, and it does not say the author cannot build fast pages. It says the pages were not measured before release. There is no performance budget, no CI check, no `prefers-reduced-motion` on a 30 ms timer. The map's animation runs for every visitor, at the pace of a machine that is not paying for the battery.

## What would move this axis

Ship JPEG or AVIF instead of a 1.6 MB PNG, cut the preload list to one format, set `font-display`, give the four controls names, make the map keyboard reachable with `tabindex` and arrow keys, and add the three missing headers. None of it is research; all of it is a checklist, and a checklist is exactly what a hiring decision is trying to detect.

## The best defence

A content-heavy personal site on emulated mobile hardware is a hard test: the emulation is slower than most real phones, and the medals for Best Practices and SEO are not accidental. If the only artefact were this site, a reviewer would still wait for a work sample rather than write off performance engineering.

## Limits and right of reply

Lighthouse ran locally on 5 and 6 December 2026, three rounds for the home page and the Japan page, one round each for the blog list and one post. Lab data is not field data: PageSpeed Insights returned 429, so CrUX was not verified and the real-user picture is unknown. The accessible-name count comes from the same run and one browser session; a later deploy may have changed any of it.

Rizal Asrul Pambudi, or anyone acting for PayPay, may answer, correct or add context. A substantive reply is published as written, edited only for privacy, safety and relevance.
 #RizalAsrulPambudi #PayPay #WebPerformance #Accessibility #RightOfReply
