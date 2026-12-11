---
title: "Nomni AI: A First Load of 18.6 MiB, a 7.2 MiB GIF, Mobile LCP of 5.5 Seconds and Counters That Start at 1,000"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["nomni-formerly-liven"]
trimmed: false
draft: false
---
![Header illustration: two gauges, mobile 70 and desktop 96, beside the words 18.6 MiB first load and LCP 5.5 seconds](/img/arsip-nomni-ai-first-load-of-18-6-mib-a-7-2-mib-gif-mobile-lcp-of-5-5-seconds-and-counters-that-start-at-1000-header.webp)

*Nomni AI's home page makes about 183 requests and 18.6 MiB on first load, one GIF shown at 450 pixels weighs 7.2 MiB, mobile Lighthouse gave LCP 5.5 seconds, and the raw HTML counters start at +1,000.*

Part 6 of 9. Start at the [answer-first post](/kasus/artikel/nomni-ai-a-visitor-review-thirteen-mismatches-twenty-findings-and-what-holds-up) if you arrived here first. This post covers speed and page hygiene: P-01, P-02 and P-03 on weight and speed, and E-01, E-02, E-03 and E-05 on counters, links, templates and accessibility. P-01 is the only finding in the whole review that I rated high.

Method: a clean Chrome profile, no login, no forms, no question sent to the AI assistant, read on 10 December 2026. Details are in [Part 9](/kasus/artikel/nomni-ai-scorecard-5-10-out-of-10-four-scenarios-what-holds-up-and-the-right-of-reply).

## Who wrote this

I am a party to a labor dispute with PT Nomnie Technologies Indonesia, the company that runs Nomni AI and was formerly called Liven. A demand letter (somasi) is dated 1 July 2026, and on 8 September 2026 I filed a complaint at Polda Metro Jaya. My side is told in [the case summary](/kasus/artikel/rahmat-wibowo-vs-pt-nomnie-technologies-indonesia-nomni-ai-formerly-liven-love) and [the complaint post](/kasus/artikel/i-filed-a-police-complaint-against-nomni-ai-heres-what-happened). So I am not a neutral reader. This review uses public pages only, with no internal document and nothing from the dispute, and it should be judged on what the screenshots show, not on who wrote it.

## P-01: 183 requests and 18.6 MiB, nearly all of it animated images

On a clean first load of the home page, Lighthouse counted 183 requests and Chrome 185, for a total of about 18.6 MiB. Of that, 16.5 MiB is images and 15.6 MiB is five animated images. One of them is a GIF of 1500 by 1500 pixels that weighs 7.2 MiB, yet is displayed at 450 by 450. That one file is almost 39% of the whole load. The other four animated images are already animated WebP, served through an image service.

![A phone app showing a loyalty card and a sales dashboard below it, the animated GIF that is sent at 1500 by 1500 pixels and shown at 450 by 450](/img/arsip-nomni-ai-ev-gif-7mb.webp)

*P-01: the 7.2 MiB GIF. Names and phone numbers in its sample data are blurred, because they could belong to real people. Screenshot from my review of the public page, 10 December 2026.*

**Best defence.** Animated images sell a product better than text does, and a GIF is easy to place. But every visit pays this weight, including visits on the mobile networks of the markets the site targets. The alternative is already on the same page, since four of the five are WebP. Replacing this GIF with a short video, or WebP at its display size, is a change as small as swapping one file.

## P-02: Lighthouse mobile 70, LCP 5.5 seconds

The Lighthouse 13.8.0 run was a single lab run with simulated throttling, on 10 December 2026.

| Measure | Desktop | Mobile |
|---|---|---|
| Performance | 96 | 70 |
| Largest Contentful Paint | 1.4 seconds | 5.5 seconds |
| Total blocking time | not recorded here | 383 ms |

The good threshold for LCP is 2.5 seconds, so mobile is more than twice over it. Lighthouse flagged 912 KiB of the 1.9 MiB of JavaScript transferred as unused. Accessibility scored 92, SEO 92 and best practices 73. This is lab data, not field data, and I did not use the extreme interactive time (66 seconds) that Lighthouse reported as evidence.

## P-03: A home page document of 1.07 MB

The raw home page HTML is 1.07 MB, about 75 KB compressed, with 274 KB of it in the head. The first load has 1,371 DOM nodes and 48 scripts. That is normal for the output of a no-code platform that places styles inside the document, but it deserves a measurement at every release. The platform choice itself is discussed in [Part 8](/kasus/artikel/nomni-ai-seven-properties-behind-one-platform-headers-that-differ-email-dns-and-no-security-txt).

## E-01: Counters that start at "+1,000"

The home page counters are animated. A browser without JavaScript, which is what a crawler, a link preview or an AI engine that does not run scripts reads, sees "+1,000", "+10M", "-10%" and "1 regions". After JavaScript runs, the same page shows "+35,000", "+140M", "-75%" and "3 regions". The structured data on the page says "35,000+", so one page carries two different sources.

![Four counters on the home page without JavaScript reading plus 1,000, plus 10M, minus 10 percent and 1 regions](/img/arsip-nomni-ai-ev-counters-no-js.webp)

*E-01, JavaScript off: the starting values. Screenshot from my review of the public page, 10 December 2026.*

![The same four counters after JavaScript runs reading plus 35,000, plus 140M, minus 75 percent and 3 regions](/img/arsip-nomni-ai-ev-counters-with-js.webp)

*E-01, JavaScript on: the final values. Screenshot from my review of the public page, 10 December 2026.*

**Best defence.** The animation is deliberate, and people only see the final numbers. But whoever reads without JavaScript reads the starting ones, and the fix is cheap: render the final number on the server.

## E-02, E-03 and E-05: small items

- **E-02, links.** Internal links use the apex domain and plain http: 47 unique links on 40 pages, 12 of them with the http scheme, so they pass through two 308 redirects before reaching www. The sitemap holds one URL that redirects, and the content subdomain redirects to plain http. The impact is small and the fix is cheap. The old domain with the "Nomnie" spelling does redirect correctly, with a 308 that keeps the UTM parameters.
- **E-03, templates.** The home page uses a cream navigation with Solutions, Venues, Resources and About, and a Login button. The case study page uses a white page with a Menulog banner and another menu: Ingredients, Loved by, Why Nomni, Pricing, Blog. Landing pages and the newsletter form use a third style. They look like leftovers of several site generations side by side. The "Why Nomni" menu item points to a URL that redirects.
- **E-05, accessibility.** Lighthouse gave 92, with three small fixes: low colour contrast, links without a readable name, and no main landmark.

![Two navigation bars: the home page with a cream bar and a Login button, and the case study page with a Menulog banner above a white bar with Ingredients, Loved by, Why Nomni, Pricing and Blog](/img/arsip-nomni-ai-ev-templates.webp)

*E-03: two navigations for one brand. Screenshot from my review of the public page, 10 December 2026.*

**Best defence.** Campaign pages are meant to stand alone. Still, one brand with two navigation structures makes a visitor wonder whether they are still on the same site.

## What would settle it

Four cheap changes, none of which touches the architecture: replace the GIF, render the counters on the server, keep one constant for the site address, and hide half-finished pages. A payload budget in the release process would keep a 7 MiB file from passing unnoticed again.

## What I did not say

- That the site is slow for everyone. Desktop scored 96 with an LCP of 1.4 seconds.
- That real visitors on phones see 5.5 seconds. This is one lab run with simulated throttling, not field data.
- That the platform choice is wrong. A no-code site for marketing is a sound decision for speed of publishing, and the cost shows up in size and control, not in reliability.

Next: [trackers before consent, 30 outside hosts and a privacy policy that names fewer](/kasus/artikel/nomni-ai-trackers-before-consent-thirty-outside-hosts-and-a-privacy-policy-that-names-fewer).

Indonesian edition: baca dalam bahasa Indonesia.

## Right of reply

Nomni AI, PT Nomnie Technologies Indonesia and anyone who works there can write to [redacted]. If a number, quote or label above is wrong, or has a reason I could not see from outside, send the page or document that shows it. I will correct the post, say what changed, and add the reason beside the finding. If you fix something, tell me the date: I will note the fix and leave the finding in place, so the record shows what was there and when it changed.

#NomniAI #PTNomnieTechnologiesIndonesia #RightOfReply
