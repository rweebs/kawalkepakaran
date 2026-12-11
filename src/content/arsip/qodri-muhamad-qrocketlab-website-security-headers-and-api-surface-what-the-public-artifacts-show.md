---
title: "Qodri Muhamad's Q-Rocket Lab Website: Security Headers, Nine API Endpoints and Open Compliance Questions"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["q-rocket-lab","qodri-muhamad"]
trimmed: false
draft: false
---
![Header illustration: the Q-Rocket Lab website, strong delivery and one security directive](/img/arsip-qodri-muhamad-qrocketlab-website-security-headers-and-api-surface-what-the-public-artifacts-show-header.webp)

*This is the engineering part of my series on Q-Rocket Lab, the studio of Qodri Muhamad. It reads the studio's public website the way a visitor's browser receives it, and reports what is there and what is not. It is my reading of public artifacts as they were in October 2026. It is not a finding of any breach.*

Other posts in this series: [the overview and public record](/kasus/artikel/qodri-muhamad-a-p-moller-maersk-and-qrocketlab-what-the-public-record-shows), [revenue is not profit](/kasus/artikel/qodri-muhamad-qrocketlab-revenue-is-not-profit-four-mission-reports-and-the-margin-rule), [two months is not a trend](/kasus/artikel/qodri-muhamad-qrocketlab-two-months-is-not-a-trend-ramadan-may-and-the-105-percent-claim), [market sizing](/kasus/artikel/qodri-muhamad-qrocketlab-market-sizing-7711-tonnes-hdi-as-income-proxy-and-zero-competitors), [the HR case study](/kasus/artikel/qodri-muhamad-qrocketlab-hr-case-study-abc-corporation-60x-return-and-the-only-inadequate-verdict) and [right of reply and what would settle it](/kasus/artikel/qodri-muhamad-qrocketlab-right-of-reply-and-what-would-settle-it).

## What I looked at

Only what the site sends to every visitor: the HTML, the JavaScript bundles, the CSS and the response headers. I ran no active scans and made no login attempts. Where I could not see something, I call it *not measured*. I do not call it safe. The review was done in October 2026, and the site may have changed since.

## The stack, as served

| Layer | What is visible | Evidence |
|---|---|---|
| Framework | Next.js App Router, React 18 | `x-powered-by: Next.js`, App Router chunks |
| Delivery | Aggressive edge cache, HTTP/3 | `x-nextjs-cache: HIT`, `s-maxage=31536000`, `alt-svc: h3` |
| Hosting | Hostinger, LiteSpeed server | `server: LiteSpeed`, `platform: hostinger` |
| Security headers | One directive only | `content-security-policy: upgrade-insecure-requests` |

## Delivery is the strength

A one-year edge cache with a cache hit on the response means a public page is served from cache and costs almost nothing per visit. For a small studio that is a thrifty and correct choice. I would keep it.

## Security headers: what is served and what is not

The one directive I saw was `content-security-policy: upgrade-insecure-requests`. It tells the browser to load a page's `http` resources over `https`. That is useful, but it is not a script policy.

| Header | What it does | What I saw |
|---|---|---|
| `Content-Security-Policy` with a real `script-src` | Limits where scripts may load from. The main defence if a hostile script is injected into a page | Only `upgrade-insecure-requests` |
| `Strict-Transport-Security` (HSTS) | Tells browsers to use `https` only for the site | Not seen |
| `X-Frame-Options` (or CSP `frame-ancestors`) | Stops other sites from framing the pages, which is how clickjacking works | Not seen |
| `X-Content-Type-Options` | With `nosniff`, stops browsers from guessing a file's type | Not seen |

A reasonable starting point is `Strict-Transport-Security: max-age=31536000`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and a CSP whose `script-src` lists only the origins the site needs, for example its own and the Cloudflare Turnstile script it already uses. These are starting values, not a configuration to paste in. The CSP in particular should go out in report-only mode first, so that nothing the site needs is blocked.

The summary: the door is a good one and it is not locked. Fixing that is cheap.

## Nine API endpoints, three that matter most

The bundles reveal nine API endpoints. The integrations visible in the code are Cloudflare Turnstile, LynkID and a B2 media proxy. Three endpoints carry direct reputational risk.

| Endpoint | Why it matters | Risk |
|---|---|---|
| `commerce/lynkid/checkout` | Money moves here. Bank Indonesia's rules on payment service providers apply, so the compliance status should be confirmed | High |
| `client/login` | Identity. Login endpoints are where weak headers and weak rate limits hurt most | High |
| `subscribe` | Contact data. UU 27/2022 requires a lawful basis and a privacy notice | High |

## Compliance: questions, not findings

There are three questions a client could reasonably ask, and public artifacts cannot answer them.

1. **Payment.** If the site takes money through LynkID, which licence or partner arrangement covers it under Bank Indonesia's payment-service rules?
2. **Personal data.** The forms collect contact data. UU 27/2022 asks for a lawful basis and a privacy notice. Where are they?
3. **Registration.** Is the site registered as a private-scope electronic system operator (PSE) under Komdigi's Regulation 5/2020, where that applies?

I found no proof of a breach. Each one is a to-do item for a short legal opinion and a data classification, not an accusation.

## The fixes, in order

- **This week.** Add the four headers above.
- **This month.** Document the contract of each endpoint. Make the payment webhook idempotent, so a retried payment notification cannot be applied twice.
- **This quarter.** Get a short legal opinion on the payment-licence and PSE questions. Set a three-tier data classification.

**Verdict: pass with fixes.**

## Limits of this post

The findings come from public artifacts only. API behaviour and internal server configuration were not observed, and a header I did not see may exist on a path I did not request. Compliance points are open questions, not findings of a breach. This is not legal advice.

## References

- Bank Indonesia. (2021). *Board of Governors Regulation on payment service providers*. https://www.bi.go.id
- Ministry of Communication and Informatics. (2020). *Ministerial Regulation 5/2020 on private-scope electronic system operators (PSE)*. https://www.komdigi.go.id
- Government of the Republic of Indonesia. (2022). *Law No. 27 of 2022 on Personal Data Protection*. https://peraturan.bpk.go.id
 #QodriMuhamad #QRocketLab #FairRecord
