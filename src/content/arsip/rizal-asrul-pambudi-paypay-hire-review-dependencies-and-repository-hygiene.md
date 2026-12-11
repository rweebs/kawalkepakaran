---
title: "Rizal Asrul Pambudi and Pay Pay: Dependencies and Repository Hygiene"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["rizal-asrul-pambudi","paypay"]
trimmed: false
draft: false
---
![Header illustration: a padlock and the version line astro 5.6.1 arrow 7.4.14](/img/arsip-rizal-asrul-pambudi-paypay-hire-review-dependencies-and-repository-hygiene-header.webp)

*Rizal Asrul Pambudi and Pay Pay: 578 days without an update, 39 flagged packages, 71 MB of assets, and three email identities in one history.*

The third axis is the least glamorous and the most quotable. Rizal Asrul Pambudi's dependency lock has not changed in 578 days. Pay Pay appears twice in the commit history as an email domain, which is its own small finding. Nothing on this axis is hard to fix; most of it disappears with one weekend and a habit.

## The freeze, measured both ways

The lockfile's last change is 578 days before 6 December 2026. Astro is pinned at 5.6.1 while the current version is 7.4.14; `@astrojs/mdx` is at a version the registry has since moved past, and a Tailwind 4 toolchain sits beside Tailwind 3 configuration.

Then the audit, which is where a careless reader would make a mistake. `npm audit` today flags **39 of 682 packages**, with five critical. But only **12 of the 205 unique advisories** existed at the date of the last commit. So the honest split is:

- **12 advisories** the author could have seen and did not fix.
- **193 advisories** published after the work stopped, which a review of a 2025 repository should not charge to its author.

That distinction is the difference between "neglected" and "stale". A deprecated dependency is not a defect; an unpinned critical one that was known at the time is.

## The history the repository tells

- **Commit output was committed, then deleted the same day.** Build artefacts in git are common; removing them the same day is at least honest housekeeping.
- **gitleaks flagged four generic-api-key findings** in build output at `90e6692`. The values are recorded with the output and not printed here. Whether they are live secrets is unknown; the pattern is what a scanner sees.
- **71.0 MB across 158 files**, a 85 MB `.git`, and a single PNG of 1.6 MB. The site ships one page of about 1.3 MB, so the repository is roughly the size of fifty copies of the site.
- **Three identities**: 16 commits from a `bukalapak.com` address, 2 from `paypay-corp.co.jp`, 11 from `live.com`. None is per-repository, so a reader cannot tell which project or which role a commit belongs to — and a future colleague inherits the confusion.

## The leftovers

`Zone.Identifier` files from Windows downloads are tracked. The GitHub profile still says Bukalapak and Surabaya while the profile capture says PayPay and Saitama. A tsconfig alias points at folders that do not exist, `hamburgers` is installed but its CSS copied by hand, `sass-embedded` is unused, and a `maxWidth` key appears twice so the value between them is lost.

Each is a five-minute job. Together they say something useful: nothing in this repository was ever swept.

## The best defence

It is a personal site built in a career gap, with no users and no on-call. Dependabot for a hobby project is a choice, not a duty, and the audit numbers balloon for everyone after a year untouched. The repository is not broken; it is simply unmaintained, which is measurable but not damning.

What weakens that defence is the same thing that weakens axis two: the site is presented as a portfolio, and a portfolio is a claim about how you work. An untouched lockfile is a sentence in that claim.

## What would move this axis

A lockfile refresh, `npm audit fix` where safe, deletion of the unused packages, and a Dependabot file. None requires judgement; all of it requires a habit. In the fixed re-score, the weekend cleanup that includes this axis takes the composite to 5.97, and adding visible tests and CI takes it to 6.10.

## One thing a reviewer should not conclude

That he writes insecure code. The findings are hygiene, not exploits: a missing update, a tracked artefact, an unreviewed key-shaped string. The site's production headers are a separate and more interesting subject, and the next post covers them.

## Limits and right of reply

The audit was run on a separate copy of the lockfile against today's advisory database, not against May 2025, and the advisory dates come from GitHub's database. The repository was read as text; nothing was installed or built. Secret values are not printed, and no credential was tested. The 578-day figure is arithmetic from the last lock change to 6 December 2026.

Rizal Asrul Pambudi, or anyone acting for PayPay, may answer, correct or add context, including a repository I did not review. A substantive reply is published as written, edited only for privacy, safety and relevance.
 #RizalAsrulPambudi #PayPay #Dependencies #RepositoryHygiene #RightOfReply
