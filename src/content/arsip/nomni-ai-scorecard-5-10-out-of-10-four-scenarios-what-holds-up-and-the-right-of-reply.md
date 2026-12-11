---
title: "Nomni AI: Scorecard of 5.10 out of 10, Four Scenarios, What Holds Up and the Right of Reply"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["nomni-formerly-liven"]
trimmed: false
draft: false
---
![Header illustration: four bars for the scenarios 5.10, 5.87, 7.30 and 8.02 beside the words scorecard and right of reply](/img/arsip-nomni-ai-scorecard-5-10-out-of-10-four-scenarios-what-holds-up-and-the-right-of-reply-header.webp)

*Nomni AI's combined score from public pages is 5.10 out of 10, 5.87 under the best case for the site and 7.30 after seven to thirty days of cheap fixes; this post gives the scorecard, what holds up, what I did not say and how to reply.*

Part 9 of 9. Start at the [answer-first post](/kasus/artikel/nomni-ai-a-visitor-review-thirteen-mismatches-twenty-findings-and-what-holds-up) if you arrived here first. A critique that does not say what is right is hard to trust, so this post starts with credit, then gives the scorecard with its limits, the fixes I would make first, and how Nomni AI and PT Nomnie Technologies Indonesia can answer.

## Who wrote this

I am a party to a labor dispute with PT Nomnie Technologies Indonesia, the company that runs Nomni AI and was formerly called Liven. A demand letter (somasi) is dated 1 July 2026, and on 8 September 2026 I filed a complaint at Polda Metro Jaya. My side is told in [the case summary](/kasus/artikel/rahmat-wibowo-vs-pt-nomnie-technologies-indonesia-nomni-ai-formerly-liven-love) and [the complaint post](/kasus/artikel/i-filed-a-police-complaint-against-nomni-ai-heres-what-happened). So I am not a neutral reader. This review uses public pages only, with no internal document and nothing from the dispute, and it should be judged on what the screenshots show, not on who wrote it.

## What holds up

- No secrets in 14 pattern types across 20 JavaScript modules and four pages ([Part 8](/kasus/artikel/nomni-ai-seven-properties-behind-one-platform-headers-that-differ-email-dns-and-no-security-txt)).
- HSTS and nosniff on the main site, and a strong header set on the help centre ([Part 8](/kasus/artikel/nomni-ai-seven-properties-behind-one-platform-headers-that-differ-email-dns-and-no-security-txt)).
- Email works, and a DMARC record exists.
- The robots.txt file leaks no hidden paths.
- On desktop, Lighthouse gave 96 with an LCP of 1.4 seconds ([Part 6](/kasus/artikel/nomni-ai-first-load-of-18-6-mib-a-7-2-mib-gif-mobile-lcp-of-5-5-seconds-and-counters-that-start-at-1000)).
- The old "Nomnie" domain redirects correctly and keeps its UTM parameters.
- The privacy policy, terms, dispute policy and the full Master Service Agreement are published and readable.
- A no-code marketing site and one vendor per function are reasonable choices for speed. The cost shows in size and control, not in reliability.

The thirteen findings in [Part 1](/kasus/artikel/nomni-ai-a-visitor-review-thirteen-mismatches-twenty-findings-and-what-holds-up) concern consistency and disclosure on a site that is otherwise built on sound foundations. That is a fixable list.

## The scorecard

The combined score is the average of two lenses. The dimension scores are my judgement. The composite, the caps and the bands are computed by fixed rules, so changing one number in the register changes the result.

| Lens | Dimension | Weight | Score |
|---|---|---|---|
| CTO | Architecture and design decisions | 35% | 5.0 |
| CTO | Engineering discipline | 35% | 3.5 |
| CTO | Operability and openness | 30% | 4.0 |
| CTO | **Lens score** | | **4.17** |
| Hacker | Secrets and credentials | 30% | 8.0 |
| Hacker | Client code and configuration | 25% | 4.5 |
| Hacker | Supply chain and vendors | 15% | 4.0 |
| Hacker | OWASP Top 10 posture | 10% | 7.0 |
| Hacker | Dynamic testing and network (not scored: needs active testing) | 20% | filled with the average of the others |
| Hacker | **Lens score** (at risk) | | **6.03** |
| Combined | **Conditional pass, major** | | **5.10** |

No finding is critical, so no cap applies. The risk matrix holds the 20 technical findings: none critical, one high (P-01), sixteen medium and three low. The total risk, the sum of likelihood times impact, is 149 now and about 56 after the fixes I suggest, which is 62% lower. The "after" column is an estimate, not a measurement, and findings behind the console are not in the matrix because they cannot be seen from outside. The OWASP number of 7.0 counts categories I could not assess as clean, so it is kinder to the site than reality.

## Four scenarios

| Scenario | CTO | Hacker | Combined | What it assumes |
|---|---|---|---|---|
| S0 As observed, 10 December 2026 | 4.17 | 6.03 | 5.10, conditional pass, major | Only what shows from outside |
| S1 Best defence | 5.02 | 6.72 | 5.87, conditional pass, major | The consent banner is limited by region on purpose, header control is limited by the platform, a status page exists for customers, and legal text sits in frames for update speed |
| S2 Fixes in 7 to 30 days | 6.67 | 7.94 | 7.30, conditional pass, minor | GIF replaced, consent in every region, console header fixed and a Report-Only content policy, strict SPF and DMARC with reporting, security.txt and a status page, counters rendered on the server |
| S3 S2 plus one source of truth and independent tests | 7.50 | 8.53 | 8.02, pass | One file of product facts, legal text on its own pages with version history, a property map and a retirement plan for old portals, independent tests of the console and the AI assistant |

The jump from S0 to the best-defence case is under one point, because hygiene and consistency remain even if every doubt is settled in the site's favour. The biggest jump is from S1 to S2, and most of it comes from the cheap fixes already named, not from kinder assumptions. The distance to a good score is short and cheap. Reaching the pass band needs more than technical fixes: it needs independent evidence and one source of truth for the figures.

## What I would do first

- **This week.** Replace the 7.2 MiB GIF with a video or WebP, publish one security.txt, replace ALLOW-FROM on the console with a frame-ancestors rule, and add a reporting address to DMARC. Each is one file, one header line or one DNS record.
- **In 7 to 30 days.** Consent before trackers in every region, a Report-Only content policy, a strict SPF, counters rendered on the server, a status page, and one file of product facts that closes most of the thirteen mismatches.
- **In 30 to 90 days.** Legal text on the site's own pages with version history, a property map and a retirement plan for the old portal, a privacy policy that matches the trackers and offices, governance of tags, and an independent test of the console and the AI assistant.

## Eight questions only the owner can answer

Each answer would change at least one finding.

1. What each key figure counts. It turns four mismatches into differences of unit.
2. Whether the consent banner is limited by region. It changes S-01 and S-08.
3. Whether the console headers can be changed, and what sensitive actions its login page holds. It decides the direction of S-03.
4. Whether a written service level sits in the order forms. It closes L-03.
5. Whether a status page exists for customers. It removes E-04.
6. Who publishes tags and who edits the legal documents. It lowers S-06 and S-07.
7. Who holds the property map. It shrinks A-01 and L-09.
8. Whether the payments partner's PCI or ISO certification can be cited on the site. It lowers S-05.

## Four objections to my own assessment

1. **The assessor has an interest.** True, and stated at the top of every post. My controls are public pages only, the best-defence scenario and a composite computed by fixed rules.
2. **A passive review misses what matters most: the console, authorisation and the AI assistant.** True. They are marked unknown, and the categories I cannot see are counted clean, which favours the site.
3. **One Lighthouse run does not represent real users.** True, so I use it as a direction. P-01 rests on transfer size measured in two tools.
4. **The dimension scores are judgement.** True. Moving ten points of weight between the CTO axes changes the composite by about 0.15 at most.

## What I did not say

- That anyone lied or acted in bad faith. Numbers and labels that differ across pages usually come from hand-typed text, not intent.
- That Nomni AI is unsafe to use. I saw nothing behind the console.
- That the product does not work. I reviewed a website, not the product.
- Anything about the labor dispute. I kept it out on purpose, apart from the disclosure above.
- That 5.10 is a verdict. It is my rating from public pages on one day.

## Method and limits

- On 10 December 2026, from Indonesia, in a clean Chrome profile with no login, I read the final text of 81 non-blog pages at www.nomni.ai after rendering and scrolling, took screenshots, and logged the network requests of the first load, with cookie names and storage keys but no values. I fetched the raw HTML of the 193 sitemap URLs with plain requests at a gentle pace.
- I made plain HTTP requests to the home page, the apex domain, plain http, robots.txt, sitemap.xml and the security.txt paths, and one HEAD request each to the console, help, content and store hosts. I read the TLS handshake and public DNS records (A, AAAA, NS, MX, TXT, CAA, DS and DMARC) through the 1.1.1.1 resolver, and the www CNAME also through 8.8.8.8. I did not scan, guess paths or try credentials.
- I read 20 JavaScript modules and the HTML of the home page and three other pages statically, and searched for 14 kinds of secret. There were no matches, and I recorded only kinds and counts.
- I read the legal documents as served through ClickUp: the Privacy Policy (updated 26 October 2026), the Website Terms of Use (effective 10 November 2026), Dispute Resolution (updated 19 October 2023) and the Master Service Agreement (updated 10 November 2026, about 15,000 words). The Menulog notice showed an error.
- I ran Lighthouse 13.8.0 (lab, simulated throttling) on the home page, mobile and desktop, at about 13:00 UTC on 10 December 2026, and did not use its interactive time.
- I used OWASP Top 10:2021 and CWE as naming frames. For law I used the Privacy Act 1988 (Cth) with the Australian Privacy Principles, Malaysia's Personal Data Protection Act 2010 and Indonesia's Law 27 of 2022 as reading frames. Those readings are mine as a non-lawyer, and I did not reopen the primary texts.
- The review is passive and public: no active testing, no login or account, no form sent, no question to the AI assistant, no call to an endpoint the pages do not load themselves. Findings are marked seen when I read them on a page, read when they are my inference, and hypothesis when I could not test them. The site may have changed since 10 December 2026.

## How corrections change the numbers

Every fact here can be corrected by the owner of the site: a figure, a header, a DNS record or the status of a page. Point to a screenshot or a public source. If a fact is corrected, I will change or withdraw the finding in the register and recompute every score with the same fixed rules. If you disagree with a dimension score, give the reason and I will test it again.

Indonesian edition: baca dalam bahasa Indonesia.

## Right of reply

Nomni AI, PT Nomnie Technologies Indonesia and anyone who works there can write to [redacted]. If a number, quote or label above is wrong, or has a reason I could not see from outside, send the page or document that shows it. I will correct the post, say what changed, and add the reason beside the finding. If you fix something, tell me the date: I will note the fix and leave the finding in place, so the record shows what was there and when it changed.

#NomniAI #PTNomnieTechnologiesIndonesia #RightOfReply
