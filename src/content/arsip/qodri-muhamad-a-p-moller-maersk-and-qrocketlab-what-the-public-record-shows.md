---
title: "Qodri Muhamad (A.P. Moller - Maersk) and Q-Rocket Lab: What the Public Record Shows"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["q-rocket-lab","qodri-muhamad"]
trimmed: false
draft: false
---
![Header illustration: Qodri Muhamad and Q-Rocket Lab, a website and six mission reports reviewed on public material](/img/arsip-qodri-muhamad-a-p-moller-maersk-and-qrocketlab-what-the-public-record-shows-header.webp)

*Q-Rocket Lab, also written Qrocketlab, is a studio that sells business-intelligence "mission reports" as proof of what it can do. I identify its founder as Qodri Muhamad (also written Qodri Muhammad) of A.P. Moller - Maersk. This is the first post in a seven-part series on what the studio's public website and six of its mission reports show. It is my account and opinion, based on published material. It is not a finding about anyone's intent or ability, and it says nothing about an employer.*

## What the series covers

Q-Rocket Lab puts two things in front of the public: a website, and mission reports it offers as evidence of its analysis. I tested both with three lenses at once.

- **Engineering.** What the site serves to any visitor.
- **Domain.** Whether the business reasoning is right for the industry.
- **Logic.** Where an argument runs further than its numbers.

The six reports cover an arcade in Ciputat, a laundry in Bekasi, a press-services business in Bandung, a seed trade in Ngawi, an interior-design business in Cimahi, and an HR business case. I refer to them by number and sector only, RPT-001 to RPT-006. The businesses they describe are not the subject of this series.

## The result at a glance

- **The site is well built.** It runs on Next.js with an aggressive edge cache and HTTP/3. Public pages cost almost nothing to serve.
- **The trust layer behind it is thin.** The only security header I saw in October 2026 was `upgrade-insecure-requests`. Payment and personal-data compliance are open questions, not proven violations.
- **Nine findings are rated critical** across the six reports. Five reports are rated major revision. One, the HR case study, is rated inadequate.
- **One pattern explains most of it.** Revenue is treated as profit, and one or two months of data are called a trend. Both are cheap to fix.

![Critical findings per Q-Rocket Lab mission report: RPT-004 and RPT-006 have three each, RPT-003 two, RPT-001 one, RPT-002 and RPT-005 none](/img/arsip-qrocketlab-review-critical-findings.webp)

## The series

1. [The website: security headers, nine API endpoints and open compliance questions](/kasus/artikel/qodri-muhamad-qrocketlab-website-security-headers-and-api-surface-what-the-public-artifacts-show) covers the engineering lens.
2. [Revenue is not profit](/kasus/artikel/qodri-muhamad-qrocketlab-revenue-is-not-profit-four-mission-reports-and-the-margin-rule) covers the most common error across the reports.
3. [Two months is not a trend](/kasus/artikel/qodri-muhamad-qrocketlab-two-months-is-not-a-trend-ramadan-may-and-the-105-percent-claim) covers Ramadan, a partial May and a 105% claim.
4. [Market sizing](/kasus/artikel/qodri-muhamad-qrocketlab-market-sizing-7711-tonnes-hdi-as-income-proxy-and-zero-competitors) covers a 7,711-tonne figure, an HDI proxy and "zero competitors".
5. [The HR case study](/kasus/artikel/qodri-muhamad-qrocketlab-hr-case-study-abc-corporation-60x-return-and-the-only-inadequate-verdict) covers a 60x return and the only inadequate verdict.
6. [Right of reply and what would settle it](/kasus/artikel/qodri-muhamad-qrocketlab-right-of-reply-and-what-would-settle-it) sets out how Qodri Muhamad can answer.

## How the review was done

One standard for everything: a claim is only as strong as its evidence and its method.

I read the site only from what it serves to any visitor: the HTML, the JavaScript bundles, the CSS and the response headers. I ran no active scans and made no login attempts. For the reports I worked from text extracts, so I could not see the charts inside them. A claim that depends on a chart is marked unverified. It is not assumed right, and it is not assumed wrong. Anything I could not see is reported as *not measured*, not as safe.

The review dates from October 2026. The site and the reports may have changed since.

## Why the studio and its founder are named

Q-Rocket Lab sells these reports as proof of competence, and the site is its public face. Both are public work, and I test public work against its own claims. I name Qodri Muhamad because I identify the studio as theirs. I name the studio because the reports and the site carry its name.

A.P. Moller - Maersk appears in the title and the first paragraph for one reason: so that a reader can tell this Qodri Muhamad from others with the same or a similar name. That is all it does.

## What I do not say

- I do not say that A.P. Moller - Maersk has any role in Q-Rocket Lab, its website or its reports.
- I do not say anything about Qodri Muhamad's work at an employer, or about how they do it.
- I do not say anyone acted in bad faith. The severity ratings reflect the damage if a weak claim were used to make a decision. They are not an accusation.
- I do not say the compliance points are breaches. Payment licensing and electronic-system registration are open questions that a short legal opinion would settle.
- I do not name the businesses the reports describe, and none of this series is about them.

If any identification here is wrong, including the spelling of the name, the role or the employer, tell me and I will correct it. The [right-of-reply post](/kasus/artikel/qodri-muhamad-qrocketlab-right-of-reply-and-what-would-settle-it) says how.

## Verdict panel

| Subject | Verdict | Heaviest issue |
|---|---|---|
| Q-Rocket Lab website (engineering) | Pass with fixes | Minimal security headers; payment and personal-data compliance open |
| RPT-001 arcade, Ciputat | Major revision | POS and accounting data contradict each other |
| RPT-002 laundry, Bekasi | Major revision | Bottleneck read from an average, not from peak concurrency |
| RPT-003 press services, Bandung | Major revision | Equipment cost charged once; best-case payback |
| RPT-004 seed trade, Ngawi | Major revision | Theoretical market sizing; climate risk missing |
| RPT-005 interior design, Cimahi | Major revision | HDI used as a proxy for income class |
| RPT-006 HR business case | Inadequate | One root cause, a 60x return, and a case that reads as hypothetical |

Every one of these findings attacks the distance between a claim and its evidence. None attacks intent or capability, and that distance can be closed with discipline, not with extra talent.

## Limits of this post

The engineering findings come from public artifacts of the site only. API behaviour and internal server configuration were not observed. The report findings come from text extracts, and chart contents were not seen and are not claimed to have been seen. This is not legal or financial advice.

## Related

- My earlier review of the Q-Rocket Lab site and six mission reports, dated 24 October 2026, which this series goes deeper into.
- Seven Logical Fallacy Families Behind Never-Hire Lists explains several of the fallacies named in this series.
 #QodriMuhamad #QRocketLab #FairRecord
