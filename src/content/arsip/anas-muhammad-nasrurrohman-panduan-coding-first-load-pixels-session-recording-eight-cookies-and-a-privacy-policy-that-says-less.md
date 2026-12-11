---
title: "Anas Muhammad Nasrurrohman and Panduan Coding: First-Load Pixels, Session Recording, Eight Cookies and a Privacy Policy That Says Less"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["panduan-coding","anas-muhammad-nasrurrohman"]
trimmed: false
draft: false
---
![Header illustration: eight dots, six filled and two outlined, beside 84 requests and zero consent banners seen](/img/arsip-anas-muhammad-nasrurrohman-panduan-coding-first-load-pixels-session-recording-eight-cookies-and-a-privacy-policy-that-says-less-header.webp)

*Anas Muhammad Nasrurrohman and Panduan Coding: what the home page loaded before any click, the cookies it set, and what the privacy policy of 28 September 2026 does and does not name.*

Part 6 of 8. Start at [the answer-first post](/kasus/artikel/anas-muhammad-nasrurrohman-panduan-coding-a-visitor-review-thirteen-mismatches-and-what-holds-up) if you arrived here first. This is the one part of the series that comes from what the browser does and not from what the pages say. On 10 December 2026 I opened the home page in a clean Chrome profile, with no login and no click, and wrote down the network requests, cookie names and storage keys. I recorded names and counts only, never values.

## What loaded before any click

- 84 requests in about 6.3 seconds.
- TikTok: a script at about 250 ms and three POST requests at about 691 ms.
- Meta: the fbevents script and a signals configuration request.
- PostHog analytics: its SDK, with the session-recorder script arriving at about 1.6 seconds.
- Consent banner elements on the page: none.

A screenshot from a technology-detector extension that I took on 9 December lists the same three tools, TikTok Pixel, PostHog and Facebook Pixel. I did not inspect what the POST requests carried, so I cannot say what was sent.

## Cookies and storage on first load

| Group | Count | Detail |
|---|---|---|
| Non-essential cookies | 6 | Four from TikTok with a life of about 390 days, one from Meta of about 90 days, one from PostHog of about 365 days, all written on the parent domain |
| Essential cookies | 2 | From the sign-in library (NextAuth), with the `__Host-` and `__Secure-` prefixes, HttpOnly and Secure |
| Local storage | 4 keys | From PostHog, TikTok and the sign-in library |
| Session storage | 7 keys | From the same three |

The two essential cookies are built well, and that deserves saying. The six others are the ones a visitor has not been asked about.

## What the privacy policy says

The policy page is dated 28 September 2026. It deserves credit on one point: it admits that analytics services "dapat menerima informasi penggunaan yang dikaitkan dengan identitas akun, termasuk nama, email, atau tier saat kamu masuk". It also cites data-subject rights and the Personal Data Protection Law, and says "Kami tidak menjual data pribadi".

![Privacy policy: Layanan analitik dapat menerima informasi penggunaan yang dikaitkan dengan identitas akun, termasuk nama, email, atau tier](/img/arsip-panduan-coding-ev-privacy-policy-analytics.webp)

What it does not name is the list that matters for what I saw on first load.

| In the policy | Not in the policy |
|---|---|
| Analytics, hosting, authentication, email, media and payment processing as categories | Advertising, and TikTok and Meta by name |
| Cookies "untuk mengukur penggunaan situs" | Session recording |
| Retention "selama diperlukan" | A retention period |
| "Panduan Coding" as the data controller | A named legal entity or contact for the controller |

The sentence "we do not sell personal data" does not answer whether data is shared with advertising platforms. The policy mentions consent for the newsletter and for processing based on consent in general, which is not a statement about pixels.

## My reading of the law

I read Law 27 of 2022 on Personal Data Protection as expecting a lawful basis for processing, with consent as the usual one, and clear information about who processes data and for how long. Whether these tools processed personal data on first load depends on what they sent, which I did not inspect. This is my reading as a non-lawyer, not legal advice, and I did not reopen the primary text for this series.

## The best defence

- Consent may be handled by a tool that did not show in my clean profile.
- The pixels may be configured so that they send nothing that identifies a person.
- The policy may be short on purpose, and the details may sit in a processor list I did not find.
- I did not log in or create an account, so I did not test what is sent after sign-in.

None of these can be checked from outside. The remedy is cheap whichever is true: load the pixels and the recorder only after consent, and name each processor, its purpose and the retention period in the policy.

## What I am not saying

- That the site breaks the law.
- That any identifiable data went to TikTok or Meta. I did not look inside the requests.
- Anything about behaviour after sign-in.

## Where I may be wrong

- A clean automated profile is not a real visitor, and a consent tool may behave differently for one.
- Counts and timings vary by load. These are from one visit on 10 December 2026.

Next: [Part 7, mobile speed and a canonical that redirects](/kasus/artikel/anas-muhammad-nasrurrohman-panduan-coding-mobile-lcp-5-0-seconds-1-4-mb-of-javascript-and-a-canonical-that-redirects). Indonesian edition: baca dalam bahasa Indonesia.

## Right of reply

Anas Muhammad Nasrurrohman and anyone at Panduan Coding can write to [redacted]. If consent is managed somewhere I did not see, or the tools send no identifying data, send the evidence and I will add it to this post with its date.

#PanduanCoding #AnasMuhammadNasrurrohman #UUPDP #RightOfReply
