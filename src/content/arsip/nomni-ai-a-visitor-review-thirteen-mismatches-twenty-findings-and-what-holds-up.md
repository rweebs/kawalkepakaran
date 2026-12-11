---
title: "Nomni AI: A Visitor's Review, Thirteen Mismatches, Twenty Findings and What Holds Up"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["nomni-formerly-liven"]
trimmed: false
draft: false
---
![Header illustration: thirteen squares labelled L-01 to L-13, nine filled, beside the words 13 findings and 9 medium impact](/img/arsip-nomni-ai-a-visitor-review-thirteen-mismatches-twenty-findings-and-what-holds-up-header.webp)

*Nomni AI (nomni.ai): thirteen places where the public pages disagree, nine of them touching price, promises or disclosure, twenty findings on speed, privacy and configuration, and what the site gets right.*

Part 1 of 9. Nomni AI (nomni.ai) sells point-of-sale, payments, ordering and loyalty software to restaurants and other hospitality venues. It is run by PT Nomnie Technologies Indonesia and was formerly called Liven. The site describes "one platform". I read the public pages the way a prospective customer would, then looked at what the site sends to every visitor: response headers, public DNS and its own JavaScript.

## Who wrote this

I am a party to a labor dispute with PT Nomnie Technologies Indonesia, the company that runs Nomni AI and was formerly called Liven. A demand letter (somasi) is dated 1 July 2026, and on 8 September 2026 I filed a complaint at Polda Metro Jaya. My side is told in [the case summary](/kasus/artikel/rahmat-wibowo-vs-pt-nomnie-technologies-indonesia-nomni-ai-formerly-liven-love) and [the complaint post](/kasus/artikel/i-filed-a-police-complaint-against-nomni-ai-heres-what-happened). So I am not a neutral reader. This review uses public pages only, with no internal document and nothing from the dispute, and it should be judged on what the screenshots show, not on who wrote it.

## The short answer

From outside I found no urgent hole. I searched 20 JavaScript files and four pages for 14 kinds of secret and found none. The main site sends HSTS and nosniff, and the help centre sends a strong set of headers. What piles up is smaller, and it falls into three groups.

1. **Numbers and promises differ between pages.** Thirteen findings, nine of which touch a price, a service promise or a disclosure. I rated those medium and the other four low.
2. **The first load is heavy.** The home page makes 183 requests and about 18.6 MiB, of which 15.6 MiB is five animated images, and a mobile Lighthouse run gave a Largest Contentful Paint of 5.5 seconds against a good threshold of 2.5. It is the only finding I rated high.
3. **Trackers run before consent, headers are loose, and some basics are not visible.** Analytics and ad scripts load on the first view with no consent banner I could see, the main site and the product console send few security headers, email DNS is in monitoring mode, and I found no vulnerability-reporting path or public status page.

Of the twenty technical findings, none is critical, one is high, sixteen are medium and three are low. Most of the list would shrink with one file of product facts that every page reads, a few header lines and a smaller image. My combined score is 5.10 out of 10, which my scale calls "conditional pass, major". That is my own rating, calculated by fixed rules from my own dimension scores. [Part 9](/kasus/artikel/nomni-ai-scorecard-5-10-out-of-10-four-scenarios-what-holds-up-and-the-right-of-reply) shows how it moves under other assumptions, including the best case for the site.

## The thirteen at a glance

Impact is my rating. Medium means the finding concerns a price, a service promise or a disclosure. Low means it concerns the precision of a number or the wording of a label. Class says how I know: seen means I read it on the page, read means it is my inference from what I saw. Quoted text keeps the site's English.

| ID | What differs | Impact | Class | Read in |
|---|---|---|---|---|
| L-01 | Annual transactions written as "120m+", "+140M", ">200M" and "1 billion+" across five pages | Medium | Seen | [Part 2](/kasus/artikel/nomni-ai-four-transaction-volumes-three-venue-counts-and-a-fourth-continent) |
| L-02 | Venues: "35,000+" on 28 pages, "10,000+" on one, "6,000+" on two | Medium | Seen | [Part 2](/kasus/artikel/nomni-ai-four-transaction-volumes-three-venue-counts-and-a-fourth-continent) |
| L-05 | Reach: "3 regions", ">8 countries" and "four continents" over an office list naming three | Low | Seen | [Part 2](/kasus/artikel/nomni-ai-four-transaction-volumes-three-venue-counts-and-a-fourth-continent) |
| L-03 | Uptime of 99.9%, 99.99%, 99.999% and 100%, while the contract (MSA 2.3) says "best endeavours" with no figure | Medium | Seen | [Part 3](/kasus/artikel/nomni-ai-four-uptime-numbers-a-contract-with-none-a-75-percent-card-that-says-90-and-a-pricing-page-without-prices) |
| L-04 | A "75%" savings card whose text says "90%", and "average", "up to", "over" and "less" elsewhere | Medium | Seen | [Part 3](/kasus/artikel/nomni-ai-four-uptime-numbers-a-contract-with-none-a-75-percent-card-that-says-90-and-a-pricing-page-without-prices) |
| L-06 | A pricing page with four plans and no price | Medium | Seen | [Part 3](/kasus/artikel/nomni-ai-four-uptime-numbers-a-contract-with-none-a-75-percent-card-that-says-90-and-a-pricing-page-without-prices) |
| L-07 | Menulog offer "Yours for $0" and "Commission Free for Five Years", then "you will be charged" | Medium | Seen | Part 4 |
| L-08 | A legal notice that fails to load, and a dispute policy dated 2023 that promises a 12-month review | Medium | Seen | Part 4 |
| L-09 | Nomni and Nomnie, Abacus, OrderUp, Zeemart and Liven live together, under three company names | Medium | Seen | Part 4 |
| L-10 | Two testimonials shown more than once in different wordings | Medium | Seen | [Part 5](/kasus/artikel/nomni-ai-edited-testimonials-eighteen-number-one-claims-a-scripted-ai-demo-and-a-case-study-that-repeats) |
| L-11 | Eighteen wordings of "#1" on 25 pages, plus "only" and "the largest", with no criteria | Low | Seen | [Part 5](/kasus/artikel/nomni-ai-edited-testimonials-eighteen-number-one-claims-a-scripted-ai-demo-and-a-case-study-that-repeats) |
| L-12 | An "AI inside" demo that repeats a fixed script with sample figures and no sample label | Low | Read | [Part 5](/kasus/artikel/nomni-ai-edited-testimonials-eighteen-number-one-claims-a-scripted-ai-demo-and-a-case-study-that-repeats) |
| L-13 | A case study page with eight identical cards and one dated story | Low | Seen | [Part 5](/kasus/artikel/nomni-ai-edited-testimonials-eighteen-number-one-claims-a-scripted-ai-demo-and-a-case-study-that-repeats) |

## Beyond the thirteen

The same visit produced twenty technical findings, each with its own evidence class and a best-defence note. They are grouped into three posts.

- [Part 6](/kasus/artikel/nomni-ai-first-load-of-18-6-mib-a-7-2-mib-gif-mobile-lcp-of-5-5-seconds-and-counters-that-start-at-1000) covers speed and page hygiene: 183 requests, a 7.2 MiB GIF shown at 450 pixels, a mobile LCP of 5.5 seconds, counters that start at "+1,000" in the raw HTML, redirected internal links, mismatched templates and accessibility.
- [Part 7](/kasus/artikel/nomni-ai-trackers-before-consent-thirty-outside-hosts-and-a-privacy-policy-that-names-fewer) covers privacy on first load: trackers before any click, 30 outside hosts, eight cookies and a privacy policy that names fewer trackers and regimes than I saw.
- [Part 8](/kasus/artikel/nomni-ai-seven-properties-behind-one-platform-headers-that-differ-email-dns-and-no-security-txt) covers architecture, headers, DNS and openness: seven properties behind "one platform", response headers that differ from host to host, SPF and DMARC settings, no security.txt, legal text inside a vendor document frame, and the assistant I did not test.

[Part 9](/kasus/artikel/nomni-ai-scorecard-5-10-out-of-10-four-scenarios-what-holds-up-and-the-right-of-reply) lists what holds up, what I did not say, the scorecard and how to reply.

## How I read this

On 10 December 2026, from Indonesia, in a clean Chrome profile with no login, I read the final text and took screenshots of 81 non-blog pages out of the 193 URLs in the sitemap, and recorded the network requests of the first load. I made plain HTTP requests for headers, public DNS queries through the 1.1.1.1 resolver, read 20 JavaScript modules as a browser receives them, and ran a Lighthouse 13.8.0 lab report. I did not log in, create an account, fill in or send a form, ask the AI assistant a question, scan anything, guess a path or test clickjacking. My one interaction was opening a single FAQ accordion. This is a review of what a visitor sees and receives, not a penetration test and not a legal opinion. Where I read a law, that reading is mine as a non-lawyer.

## The series

1. This post: the answer first and the table of thirteen.
2. [Four transaction volumes, three venue counts](/kasus/artikel/nomni-ai-four-transaction-volumes-three-venue-counts-and-a-fourth-continent): transactions, venues and reach.
3. [Four uptime numbers and a contract with none](/kasus/artikel/nomni-ai-four-uptime-numbers-a-contract-with-none-a-75-percent-card-that-says-90-and-a-pricing-page-without-prices): uptime, the savings claim and a pricing page without a price.
4. A $0 offer with a charge warning: the Menulog offer, legal pages and company names.
5. [Edited testimonials and eighteen "#1" claims](/kasus/artikel/nomni-ai-edited-testimonials-eighteen-number-one-claims-a-scripted-ai-demo-and-a-case-study-that-repeats): testimonials, "#1" claims, the AI demo and the case study page.
6. [A first load of 18.6 MiB](/kasus/artikel/nomni-ai-first-load-of-18-6-mib-a-7-2-mib-gif-mobile-lcp-of-5-5-seconds-and-counters-that-start-at-1000): first-load weight, mobile speed and page hygiene.
7. [Trackers before consent](/kasus/artikel/nomni-ai-trackers-before-consent-thirty-outside-hosts-and-a-privacy-policy-that-names-fewer): trackers before consent and the privacy policy.
8. [Seven properties behind one platform](/kasus/artikel/nomni-ai-seven-properties-behind-one-platform-headers-that-differ-email-dns-and-no-security-txt): architecture, headers, DNS and openness.
9. [Scorecard and right of reply](/kasus/artikel/nomni-ai-scorecard-5-10-out-of-10-four-scenarios-what-holds-up-and-the-right-of-reply): scorecard, what holds up, what I did not say and the right of reply.

Indonesian edition: baca dalam bahasa Indonesia.

## Right of reply

Nomni AI, PT Nomnie Technologies Indonesia and anyone who works there can write to [redacted]. If a number, quote or label above is wrong, or has a reason I could not see from outside, send the page or document that shows it. I will correct the post, say what changed, and add the reason beside the finding. If you fix something, tell me the date: I will note the fix and leave the finding in place, so the record shows what was there and when it changed.

#NomniAI #PTNomnieTechnologiesIndonesia #RightOfReply
