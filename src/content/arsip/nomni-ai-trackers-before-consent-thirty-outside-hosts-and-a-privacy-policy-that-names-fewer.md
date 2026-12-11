---
title: "Nomni AI: Trackers Before Consent, Thirty Outside Hosts and a Privacy Policy That Names Fewer"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["nomni-formerly-liven"]
trimmed: false
draft: false
---
![Header illustration: eight filled dots for cookies, beside the number 30 for outside hosts and the words no consent banner seen](/img/arsip-nomni-ai-trackers-before-consent-thirty-outside-hosts-and-a-privacy-policy-that-names-fewer-header.webp)

*Nomni AI's home page loads Google, HubSpot, Meta, LinkedIn and Intercom on the first view with no click and no consent banner I could see, calls 30 outside hosts, and its privacy policy names fewer trackers and regimes than I observed.*

Part 7 of 9. Start at the [answer-first post](/kasus/artikel/nomni-ai-a-visitor-review-thirteen-mismatches-twenty-findings-and-what-holds-up) if you arrived here first. This post covers privacy on the first load: S-01 on trackers and consent, S-06 on outside hosts, S-08 on the privacy policy and S-09 on cookies. Each is rated medium except S-09, which is low.

Method: a clean Chrome profile, no login, no forms, no question sent to the AI assistant, read on 10 December 2026. Details are in [Part 9](/kasus/artikel/nomni-ai-scorecard-5-10-out-of-10-four-scenarios-what-holds-up-and-the-right-of-reply).

## Who wrote this

I am a party to a labor dispute with PT Nomnie Technologies Indonesia, the company that runs Nomni AI and was formerly called Liven. A demand letter (somasi) is dated 1 July 2026, and on 8 September 2026 I filed a complaint at Polda Metro Jaya. My side is told in [the case summary](/kasus/artikel/rahmat-wibowo-vs-pt-nomnie-technologies-indonesia-nomni-ai-formerly-liven-love) and [the complaint post](/kasus/artikel/i-filed-a-police-complaint-against-nomni-ai-heres-what-happened). So I am not a neutral reader. This review uses public pages only, with no internal document and nothing from the dispute, and it should be judged on what the screenshots show, not on who wrote it.

## S-01: Trackers on the first view, and no consent banner I could see

On the first load of the home page from a clean profile in Indonesia, before a single click, the page called Google Tag Manager, Google Analytics and Google Ads, then HubSpot, Meta, LinkedIn and Intercom. Eight cookies were set and four local-storage keys were created. The number of consent banners I could see was zero. A HubSpot cookie banner element exists in the page, but it is not displayed. I recorded only the names and the count of the cookies, never their values.

| What I counted on first load | Result |
|---|---|
| Tracker and analytics services called before any click | Google (Tag Manager, Analytics, Ads), HubSpot, Meta, LinkedIn, Intercom |
| Cookies set | 8 |
| Local-storage keys created | 4 |
| Visible consent banners | 0 |

**Best defence.** The banner may be limited by region on purpose, and the privacy policy itself mentions "cookie settings, where available". I can only speak for what a visitor in Indonesia receives. I cannot say what a visitor in Australia or Malaysia sees. I rated it medium because privacy rules are enforced differently in each region.

## S-06: Thirty outside hosts and a tag manager

The first load calls 30 outside hosts, 24 of them other than the platform host and fonts, and runs 48 scripts, including the Google, HubSpot, Meta, LinkedIn and Intercom trackers. The site sends no Content-Security-Policy, so the browser has no rule limiting which scripts may run. Tag Manager is both a control point and a risk point: one change to a tag can place a script on every page. The raw HTML has no integrity attributes, and tags injected by Tag Manager generally cannot carry them.

**Best defence.** Trackers are normal practice in marketing. What I cannot see from outside is who may publish a tag and whether anyone reviews it. A Report-Only policy is a realistic first step, because it shows what loads without blocking it.

## S-08: A privacy policy that names fewer regimes and fewer trackers

The privacy policy, updated 26 October 2026, covers two regimes, Australia and Malaysia, and names Google Analytics and Meta Pixel. It does not name Indonesia, Singapore, India or New Zealand, and it does not name HubSpot, LinkedIn, Google Ads or Intercom, although those load on the first view. I searched the document text for each of those words and found no match. The site itself lists offices in Jakarta, Bali, Singapore and Chennai.

![The top of the Privacy Policy shown inside a document frame, titled Privacy Policy - Nomni, last updated 26 October 2026, with a Get ClickUp Free prompt highlighted at the top](/img/arsip-nomni-ai-ev-privacy-policy.webp)

*S-08: the policy as served, in a vendor document frame (the highlighted prompt reads "Get ClickUp Free"; see [Part 8](/kasus/artikel/nomni-ai-seven-properties-behind-one-platform-headers-that-differ-email-dns-and-no-security-txt)). Screenshot from my review of the public page, 10 December 2026. Screenshot from my review of the public page, 10 December 2026.*

Whether Indonesia's Law 27 of 2022 on Personal Data Protection, Australia's Privacy Act 1988 and the Australian Privacy Principles, or Malaysia's Personal Data Protection Act 2010 apply to a given visitor is my reading as a non-lawyer, and I did not reopen the primary texts for this series. What is observed is the list of names that the policy gives and the list that it leaves out.

## S-09: Eight cookies without the Secure attribute

Eight cookies were set without the Secure attribute and three without SameSite. All are analytics or tracker cookies created by scripts, not session cookies, and Lighthouse flags them as "third-party cookies, 8 cookies found". The security impact is low because a marketing site holds no session.

## What would settle it

Three answers: whether the consent banner is limited by region and where, whether trackers wait for consent in every region where the company has visitors, and whether the privacy policy can be updated to list every tracker that loads and every office country. Governance of tags (who publishes, who reviews) is the longer item. Consent before trackers, a Report-Only content policy and a policy that matches what loads are all small changes.

## What I did not say

- That the trackers are unlawful anywhere. Consent rules differ by place, and I did not assess any.
- That any data was misused. I saw what loads, not what is done with it.
- That a consent banner is absent for every visitor. I saw none from Indonesia with a clean profile.

Next: [seven properties behind one platform, headers, email DNS and no security.txt](/kasus/artikel/nomni-ai-seven-properties-behind-one-platform-headers-that-differ-email-dns-and-no-security-txt).

Indonesian edition: baca dalam bahasa Indonesia.

## Right of reply

Nomni AI, PT Nomnie Technologies Indonesia and anyone who works there can write to [redacted]. If a number, quote or label above is wrong, or has a reason I could not see from outside, send the page or document that shows it. I will correct the post, say what changed, and add the reason beside the finding. If you fix something, tell me the date: I will note the fix and leave the finding in place, so the record shows what was there and when it changed.

#NomniAI #PTNomnieTechnologiesIndonesia #RightOfReply
