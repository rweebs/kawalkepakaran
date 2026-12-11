---
title: "Rizal Asrul Pambudi and Pay Pay: Craft, and the Holes in It"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["rizal-asrul-pambudi","paypay"]
trimmed: true
draft: false
---
![Header illustration: four stacked bars shrinking downward, with server output named below](/img/arsip-rizal-asrul-pambudi-paypay-hire-review-craft-and-architecture-header.webp)

*Rizal Asrul Pambudi and Pay Pay: five things the public site does well, four findings that sit under them, and one pattern behind the small faults.*

The first axis is craft, and it is the kindest one. Rizal Asrul Pambudi built a real content site, not a template with his name on it. Pay Pay appears only as the line on his profile, the same way it does in every post here. Before the findings, the five things that must not be lost from the assessment.

## What is genuinely good

1. **The design is his.** Tokens, spacing, typography and a consistent card system across 57 posts. A template does not produce that.
2. **The Japan map is a real component.** 364 lines, its own lifecycle, its own animation, and an interface that a visitor can actually use. It is the only stateful component on the site, which is also its weakness.
3. **The writing is substantial.** 57 posts, including pieces on accessibility and on unit testing, with a voice that holds across them.
4. **The production baseline is right.** Best Practices and SEO 100 on every Lighthouse run, HSTS, immutable caching for hashed assets. Many personal sites never get there.
5. **It ships.** Thirty commits, a real deploy, HTTPS, and a site that loads without console errors on the pages visited.

The review says this before anything else because the score is low and the work is not frivolous. A 4.12 built on nothing would look different.

## Finding one: the content site became a server, for a pagination choice

A single line, `output: server` on 11 August 2025, turned a static content site into a server function. That matters because the home page now differs on every request: card colours are drawn with `Math.random`, so the HTML changes each time and nothing can be cached (`cache-control: no-cache`).

The defence is decent. The blog list paginates with `?page=`, which needs a request, and static pagination exists in Astro but requires a build step per page. Choosing the query string is a defensible beginner's call. The question is whether the author knew what it cost.

## Finding two: four HTML copies and one GTM id written five times

`index`, `blog/index`, `japan/index` and `BlogDetail` each carry their own `html`, `head`, GTM `noscript`, header and footer. There is no base layout. `BlogDetail` is also used for the Now page, so the name lies.

For four pages this is survivable. The tenth page is where it becomes copying that nobody can review.

## Finding three: the map's lifecycle leaks

The initialiser is attached to three triggers: first load, `astro:page-load`, and `astro:after-swap`. Resize listeners and the close button are added each time, with no teardown. The animation uses `setInterval` at 30 ms and never checks `prefers-reduced-motion`. The script uses `define:vars`, which in Astro means `is:inline`, so it is not bundled.

Measured on the live site: the Japan SVG is fetched **twice** during one page load. That is the signature of a double init, and it is the finding a React interviewer would open with, because lifecycle is exactly the skill the role needs.

## Finding four: content contracts that exist and are never enforced

The schema marks `icon` as required; 57 of 57 posts fill it; the layout ignores it and picks a random icon. A `Related` list is not related at all: it is the ten newest posts sorted by title length. `tags` is defined and used zero times.

Each fault is small. The pattern is not: a contract written, satisfied, and then not read is a contract nobody trusts. Add the pagination that accepts `abc`, `0` and `999` with a 200 and an empty list — and page 999 offers a Previous button to page 998 — and the theme is clear. Inputs are not validated against the interface they are said to have.

## Finding five: broken content, live, on the public site

Twenty-two photo paths in `/photos` do not exist. Eleven of the thirteen "visited" prefectures therefore render without a photo. Clicking Kyoto produces two 404s, a placeholder from a third-party host, "No personal experience shared yet", and "No tips available yet". Only Hokkaido, with nine photos, and Tochigi, with four, have what the page promises.

The handling is not bad: `onerror` swaps in a placeholder and the page never breaks. The problem is that nobody looked before publishing, and a site whose purpose is to show where you have been shows empty frames.

## The pattern, stated once

Five small faults, one habit: write the contract, then trust it. Validated input, base layout, enforced schema, real related posts, existing images. Each is cheap, each is a one-weekend fix, and together they are exactly what a review is for.

## What this axis does not say

It does not say the author cannot build. It says the site is built with enthusiasm and released without a checklist.

## Limits and right of reply

The code was read as text, not run. Measurements on the live site are one passive visit each, on defined pages, with no login and no active tests. The map's double fetch was observed, not explained by the author. The good list is my judgement, and so is the bad one.

Rizal Asrul Pambudi, or anyone acting for PayPay, may answer, correct or add context. A substantive reply is published as written, edited only for privacy, safety and relevance.
 #RizalAsrulPambudi #PayPay #Astro #CodeReview #RightOfReply
