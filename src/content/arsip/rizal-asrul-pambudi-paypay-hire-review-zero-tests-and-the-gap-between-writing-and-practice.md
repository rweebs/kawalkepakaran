---
title: "Rizal Asrul Pambudi and Pay Pay: Zero Tests, and the Gap Between Writing and Practice"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["rizal-asrul-pambudi","paypay"]
trimmed: false
draft: false
---
![Header illustration: four empty checkboxes labelled tests, ci, lint, types, each counting zero](/img/arsip-rizal-asrul-pambudi-paypay-hire-review-zero-tests-and-the-gap-between-writing-and-practice-header.webp)

*Rizal Asrul Pambudi and Pay Pay: no tests, no CI, no lint, no type checker, and two articles that describe exactly what the code lacks.*

This axis has one high-severity finding and it is the simplest in the file. Rizal Asrul Pambudi's public repository contains no test file, no CI workflow, no lint configuration and no type checker. Pay Pay is on the profile, not in the repository, and nothing here describes how that company works. The finding is about one personal project, and it is measured rather than argued: `git ls-files` shows what exists.

## What is actually absent

- **Tests: zero files.** No unit, no integration, no snapshot.
- **CI: zero workflows.** Nothing runs on push or pull request.
- **Lint: zero configuration.** No ESLint, no ruleset, no formatting check.
- **Types: no TypeScript, no `@astrojs/check`.** Ten dependencies, two dev dependencies, and none of them checks anything.

For a hobby site this is normal. For a role whose bar includes ESLint 9 and TypeScript 5, it means the reviewer cannot see the habit, only the absence of it.

## Why the stateful component makes it worse

Everything on this site is a page except the Japan map, which has state, listeners, timers and three init triggers. A component with a lifecycle and no assertion is the one place where a test would have caught the double fetch immediately. Pagination is the same: five values were tried by hand — `abc`, `0`, `999`, `-3` — and two of them return a 200 with content nobody would design.

The defence is fair: tests for a site like this are often overkill, and nobody was harmed. The counter is that a double init is not a matter of taste. It is a leak, and a leak that a visitor pays for in an extra request.

## The gap between what he wrote and what he shipped

Two of his own posts raise the bar, and that is what makes the finding worth a page.

- In 2019 he wrote about unit testing Vue components with Jest, including what to test and why.
- In 2021 he wrote about accessibility, explaining that screen readers depend on semantic HTML and accessible names.

His own site then ships three icon links and a menu button with no accessible name, five focus stops inside a closed menu, and a map that no keyboard user can reach. The article is right. The site does not follow it. That gap is a better interview question than any question about frameworks, because it has a concrete answer: what changed between knowing and doing?

## Commit habits, briefly

25 of 30 commits start with `feat`, including publishes, fixes and refactors, so the history cannot be read as a changelog. One pull request exists, by the author, for the author. 29 of 30 commits are unsigned; only the merge is verified. All of this is normal for a solo hobby repository and still says nothing about how he works in a team of five.

## The README and the licence

The README is the unmodified Astro starter. Nothing says what the project is, how to run it, or what licence it carries; there is no LICENSE file. A stranger opening the repository learns the minimum, which is the same amount the review learned: read the code, guess the rest.

## What would move this axis

Cheap and visible: a lint config, a type check in a workflow, and one test over the map's initialiser would move the score from 4.12 to 6.10 on their own, according to the fixed re-score. That is a weekend, not a career. The point of the number is that the cheapest evidence is missing, not that the hardest is.

## The best defence

A personal site built during a career break does not need CI the way a product does. The author demonstrates craft in the code and in the writing, and the production baseline is sound. Judging discipline from a hobby project risks measuring enthusiasm rather than engineering.

That defence is why the band is conditional-major, not a failure. It is also why the recommendation is a work sample rather than a rejection: a three-hour exercise on the real stack shows the habit in one sitting.

## Limits and right of reply

The absence list is measured with `git ls-files` and `package.json` on 6 December 2026. The accessible-name count comes from a passive Lighthouse run and one browser session; it is a lab measurement and the site may change after it. Nothing was run, installed or built. The claim "no tests" is about this repository only and says nothing about any other code he has written.

Rizal Asrul Pambudi, or anyone acting for PayPay, may answer, correct or add context, including by pointing at a repository I have not reviewed. A substantive reply is published as written, edited only for privacy, safety and relevance.
 #RizalAsrulPambudi #PayPay #Testing #Accessibility #RightOfReply
