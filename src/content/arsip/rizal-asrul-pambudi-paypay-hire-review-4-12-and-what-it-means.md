---
title: "Rizal Asrul Pambudi and Pay Pay: 4.12 Out of 10, and What It Means"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["rizal-asrul-pambudi","paypay"]
trimmed: false
draft: false
---
![Header illustration: a score gauge reading 4.12 out of 10, with six axes named below](/img/arsip-rizal-asrul-pambudi-paypay-hire-review-4-12-and-what-it-means-header.webp)

*Rizal Asrul Pambudi and Pay Pay: a hire review of one public repository scores 4.12 of 10, conditional-major, and the score is not a rejection.*

This is a CTO's review of a hiring question: is the public repository `rizalasrul-astro-v2` enough to offer Rizal Asrul Pambudi a frontend engineer role at the author's company? Pay Pay, written PayPay by the company, appears as the employer on the profile that supplied the context. The answer is a number, 4.12 out of 10, and a conditional-major band. Six posts take it apart: the craft, the discipline, the repository, the production signal, the stack, and what would change the answer.

## The answer first, and its three parts

The review separates three things, and the separation is the whole value of it.

- **Shown.** No tests, no CI, no lint, no type checker; dependencies frozen for 578 days; broken content data live on the public site.
- **Good and real.** Product craft, writing, and a production baseline that many personal sites never reach.
- **Not shown.** React, Next.js and TypeScript ability, teamwork, and availability. One personal site cannot prove most of what a hiring decision needs.

That is why the conclusion is "not enough yet" rather than "no". A rejection would be a claim about the person. This is a claim about the evidence.

## What was reviewed, and against what

One public repository, read as text from a local copy, plus the public site it builds, plus a LinkedIn capture used as context. The the author's company bar is the reference stack: Next.js 16, React 19, TypeScript 5, Tailwind 4, ESLint 9.

22 findings across five axes: one high, nine medium, eleven low, one informational. Sixteen of them are cheap, meaning one weekend of cleanup removes them. The high-severity one is the absence of automated practice: no test file, no workflow, no lint config, no `tsc`.

## How the number is made, and how much it can move

The six axis scores are judgement. The composite, the bounds and the band are fixed rules. That matters because a judging reviewer can drift; a calculator cannot.

- Composite: **4.12 / 10**.
- Weight sensitivity: the verdict swings from **3.83** (fail) to **4.53** (conditional-major) depending on how the weights are set. The band is stable; the label inside it is not.
- Loosening the standard for a personal site: **4.94**.
- Only new evidence crosses 6.0: a visible test and CI step takes the same repository to **6.10**.

So the honest sentence is: this repository is not enough, and the distance is shorter than it looks, but it is closed by evidence rather than by argument.

## Why Pay Pay is in the title

Because his profile lists it, and a reader searching his name meets the company immediately. Nothing here is about PayPay's work, its standards, or how it hires; the repository is personal, written between April and October 2025, on a personal account. The company is context, and the employer post in this series says so three times.

## What the six posts cover

1. [Craft and architecture](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-craft-and-architecture): server output, the map widget, missing photo paths.
2. [Zero tests](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-zero-tests-and-the-gap-between-writing-and-practice): and the gap between what he wrote and what the code does.
3. [Dependencies and history](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-dependencies-and-repository-hygiene): 578 days, 39 packages, 71 MB.
4. [Performance and access](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-performance-accessibility-and-security-headers): 64 to 86, LCP 8.3 seconds, four unnamed controls.
5. [Stack, gate and reply](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-stack-fit-the-gate-and-right-of-reply): what would change the answer, and how to answer this.

## Disclosure: the reviewer is a party

I have an open dispute with the candidate. It is documented in [a separate right-of-reply series](/kasus/artikel/rizal-asrul-pambudi-paypay-two-statements-and-what-i-answer) and is not repeated here. That dispute can bias a review in either direction: too harsh, because I am looking for faults, or too generous, because I want to look fair. I cannot measure which from the inside.

Three method fences help: the score is computed by a script rather than typed, the strongest case against and the best defence are both shown in full, and only public artefacts enter the score. None of that replaces a second reader, which is why an independent reviewer is one of the five gates.

## Limits of the check

The code was read as text. It was not run: no `npm install`, no build, no test, because there are no tests to run. The site was measured passively, with local Lighthouse in mobile emulation, and one browser visit as an ordinary reader. There was no contact with the candidate, no interview, no work sample, and no reference. PageSpeed Insights returned 429, so field CrUX data is not verified; every performance number here is lab data. The LinkedIn capture was supplied to me and used as is.

## Limits of what a repository can say

One personal site, built mostly in eleven days, does not represent an engineer. It cannot show React, Next.js or TypeScript depth, how he behaves in review, what he shipped at PayPay, Tiket or Bukalapak, or whether he is available, affordable or permitted to work here. The cheaper way to find out is a paid three-to-four-hour work sample on the the author's company stack, a joint code review, and two references.

## Limits and right of reply

This is a party's review of public artefacts, not a hiring decision by any employer and not a finding about anyone's ability. The axis scores are judgement; the composite is arithmetic. Corrections of fact are welcome and the register is updated when one arrives, with the score recomputed.

Rizal Asrul Pambudi, and anyone acting for PayPay, are invited to answer, correct or add context. A substantive reply is published as written, edited only for privacy, safety and relevance.
 #RizalAsrulPambudi #PayPay #Hiring #CodeReview #RightOfReply
