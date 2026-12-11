---
title: "Fishymeter.ai by Purnaresa Yuliartanto: A Critical Review from the Outside, What the Public Web Shows"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["purnaresa-yuliartanto","fishymeter-ai"]
trimmed: false
draft: false
---
![Header illustration: a fish icon under a magnifying glass beside a browser window labelled fishymeter.ai with a credibility score](/img/arsip-fishymeter-ai-purnaresa-yuliartanto-critical-review-from-the-outside-what-the-public-web-shows-header.webp)

*A review of one product, written from public pages only. It credits what is well built, names the central weakness, separates what I saw from what I only suspect, and gives Purnaresa Yuliartanto a right of reply.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Disclosure

I am in a dispute with people connected to AWS Indonesia, documented elsewhere on this site, and I am not a neutral writer. Weigh this accordingly. Everyone named here is presumed to have acted in good faith, and building a product alone, then publishing its methodology, deserves respect.

## What Fishymeter.ai is

Fishymeter.ai is a web service that gives articles, images and PDFs a "credibility" score with a fish-themed label, from "Rare Catch" down to "Rotten Fish". Its Privacy Policy states that it is operated by Purnaresa Yuliartanto from Indonesia. The site invites visitors to "check any image, article, blog, or PDF for credibility".

## How I looked

I opened the site as an ordinary visitor on 29 November 2026. I read the home page, the public catch pages, the Methodology v1.1 document, the Privacy Policy and Terms, response headers, DNS records and the TLS certificate. I did not sign in, create an account, send anything to the analyzer, or test any vulnerability. Anything that would need active testing is a hypothesis, not a finding.

## What is well done

- It runs on managed AWS services, and the hosting looks tidy.
- Sign-in uses the Authorization Code flow with PKCE rather than the older implicit flow.
- I found no API keys or private keys in the public JavaScript.
- HTTPS is enforced, with HSTS and a valid certificate.
- The Methodology is candid about its limits: no external fact-check, one scorer and one pass, and a cut-off at 2,000 words.
- The published formula is deterministic. I recomputed a public catch and it matched the displayed score.

## The central weakness is not the infrastructure

The engineering is the stronger half. The weaker half is whether the number means what the product implies. A "credibility score" suggests that facts were checked. The Methodology says they were not: accuracy is judged on "what the model knows".

Three points, each developed in its own post in this series:

1. **The formula has no veto.** Content rated 0 for accuracy can still land on "Fresh Catch". See [the formula post](/kasus/artikel/fishymeter-ai-fresh-catch-formula-wrong-facts-can-still-score-75-purnaresa-yuliartanto).
2. **Accuracy and attribution are not verification.** A model's belief stands in for fact-checking, and a reference that appears in the text is credited whether or not it is real. See [the accuracy post](/kasus/artikel/fishymeter-ai-credibility-score-does-not-check-facts-accuracy-attribution-and-2000-word-limit).
3. **The creator's affiliation is not stated on the product pages.** See [the disclosure post](/kasus/artikel/purnaresa-yuliartanto-aws-indonesia-fishymeter-ai-creator-affiliation-disclosure-and-right-of-reply).

## My overall judgment

This is judgment, not measurement. I scored the project from two points of view, a CTO's and a security reviewer's, using only what the public pages show.

![Scorecard: CTO composite 5.3 out of 10, security reviewer composite 6.9, combined 6.1 in the at-risk band](/img/arsip-fishymeter-ai-05-scorecard-en.webp)

The largest weight in the CTO view falls on the lowest-scoring dimension, core product validity. In short: the engineering and secrets hygiene are strengths, and the validity of the core claim is the weakness. As a demo or side project that is honest about its limits, it is reasonable. I would not use it as a decision tool or give its labels authority over someone's work.

## What I am deliberately not publishing

I noticed a few public-facing hardening gaps and several security hypotheses. The product is live and I have no evidence they were fixed, so I am not publishing endpoints, request details or attack chains. I am willing to share them privately with the owner.

## What I cannot show

- **That the product is unsafe.** I tested nothing.
- **That the score is wrong for any real piece of content.** I show how the formula behaves, not that a given score is mistaken.
- **That AWS or AWS Indonesia has any role in Fishymeter.ai.** I have no evidence of one.

## Right of reply

Purnaresa Yuliartanto and AWS Indonesia are invited to send a response, correction or context. I will publish it in full beside this post and correct anything shown to be wrong. Reach me through .

*This is my own assessment, not legal or security-audit advice.*
 #PurnaresaYuliartanto #FishymeterAI #AWSIndonesia #AIReview #RightOfReply
