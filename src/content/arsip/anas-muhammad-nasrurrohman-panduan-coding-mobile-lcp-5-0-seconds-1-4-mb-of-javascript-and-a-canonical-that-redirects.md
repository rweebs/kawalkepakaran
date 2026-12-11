---
title: "Anas Muhammad Nasrurrohman and Panduan Coding: Mobile LCP of 5.0 Seconds, 1.4 MB of JavaScript and a Canonical That Redirects"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["panduan-coding","anas-muhammad-nasrurrohman"]
trimmed: false
draft: false
---
![Header illustration: two bars, mobile 74 and desktop 100, beside an LCP of 5.0 seconds against a good threshold of 2.5 seconds](/img/arsip-anas-muhammad-nasrurrohman-panduan-coding-mobile-lcp-5-0-seconds-1-4-mb-of-javascript-and-a-canonical-that-redirects-header.webp)

*Anas Muhammad Nasrurrohman and Panduan Coding: a Lighthouse lab run that scores the home page 74 on mobile and 100 on desktop, what the page weighs, and URLs that name an address the server redirects.*

Part 7 of 8. Start at [the answer-first post](/kasus/artikel/anas-muhammad-nasrurrohman-panduan-coding-a-visitor-review-thirteen-mismatches-and-what-holds-up) if you arrived here first. This post is about how fast the home page loads and whether its address is stated the same way everywhere. Neither is a security matter. Both affect how a visitor on a phone and a search engine experience the site.

## The lab numbers

The source is a Lighthouse 13.7.0 lab report on the home page, run with simulated throttling on 9 December 2026 at 21:00 UTC (04:00 on 10 December in Jakarta). I did not run it again.

| Measure | Mobile | Desktop |
|---|---|---|
| Performance score | 74 | 100 |
| Largest Contentful Paint (LCP) | 5.0 seconds | 0.5 seconds |

On mobile, total blocking time was 284 ms and time to interactive was 9.5 seconds. The "good" threshold for LCP is 2.5 seconds, so the mobile figure is twice that. Accessibility and SEO scored 100, and best practices scored 77 because third-party cookies were flagged. Desktop is excellent, and that is worth saying first.

This is one lab run, not data from real visitors, and I did not look into what causes the mobile LCP.

## What the page weighs

- JavaScript: 36 files, about 1.4 MB raw (1,405,461 bytes) and about 449 KB gzipped (449,050 bytes). The largest file is 317 KB raw and 104 KB gzipped and holds the analytics SDK and the session recorder. Lighthouse flags 302 KiB of unused JavaScript. The TikTok and Meta pixel scripts load separately from their own domains.
- HTML: 288 KB raw, about 43 KB gzipped, with 125 script tags, 90 of them inline. The React Server Components payload is embedded in the document, which is ordinary for Next.js but worth measuring.
- Each anonymous visit also makes a session check and a discount-banner request, plus six route prefetches.

One choice can be reversed cheaply: defer the tracking scripts until after the visitor interacts. That also ties to [Part 6](/kasus/artikel/anas-muhammad-nasrurrohman-panduan-coding-first-load-pixels-session-recording-eight-cookies-and-a-privacy-policy-that-says-less), because the same scripts are the ones that load before consent.

## One address, two answers

The canonical tag, `og:url`, the JSON-LD, all 30 URLs in the sitemap and the Sitemap line in robots.txt name the apex domain, panduancod.ing, without "www". The server answers the apex with a 308 redirect to www. Plain HTTP takes two hops.

So every canonical URL in the sitemap needs one redirect, and a search engine receives two signals about which address is the real one. It is not harmful. But a URL typed into many places will drift, in the same way the numbers in [Part 2](/kasus/artikel/anas-muhammad-nasrurrohman-panduan-coding-one-number-three-versions-mentor-years-newsletter-count-and-video-hours) drifted. One site-URL constant, read by all five places, would fix them together.

## What would settle these

- A mobile LCP target of 2.5 seconds, reached by deferring tracking scripts and trimming unused JavaScript.
- One canonical host, used in the canonical tag, `og:url`, JSON-LD, sitemap and robots.txt.

## What I am not saying

- That the site is slow for every visitor. I have no field data.
- That 74 is a failing score. I name the LCP because it is twice the good threshold.
- That the cause is the tracking scripts. They are the largest file, but I did not trace the LCP element.

## Where I may be wrong

- Simulated mobile throttling is deliberately pessimistic, and a real phone on a good connection may do better.
- The apex-to-www redirect may be intended, with the preferred host set elsewhere, for example in Search Console. The pages would still be better if they agreed.

Next: [Part 8, what holds up and the right of reply](/kasus/artikel/anas-muhammad-nasrurrohman-panduan-coding-what-holds-up-what-i-did-not-say-and-the-right-of-reply). Indonesian edition: baca dalam bahasa Indonesia.

## Right of reply

Anas Muhammad Nasrurrohman and anyone at Panduan Coding can write to [redacted]. If the numbers have changed since 9 December 2026, or the redirect is deliberate, send the new report or the reason and I will add it to this post with its date.

#PanduanCoding #AnasMuhammadNasrurrohman #CoreWebVitals #RightOfReply
