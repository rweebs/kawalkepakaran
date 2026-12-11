---
title: "Special Edition for eLife Inc.: A Founder's Note, a Public-Information Audit of ai.elife.co.jp and a Separate Matter with Adith Widya Pradipta"
archivedAt: 2026-12-11
lang: "en"
kind: "analisis"
status: "tidak-diketahui"
parties: ["elife-inc","adith-widya-pradipta"]
trimmed: false
draft: false
---
![Header illustration: Special Edition for eLife Inc., a founder's note, an audit and a separate matter](/img/arsip-elife-inc-special-edition-founders-note-ai-elife-co-jp-audit-and-a-separate-matter-with-adith-widya-pradipta-header.webp)

*This post opens a second series about eLife Inc. (株式会社イーライフ) and Adith Widya Pradipta, in English and Japanese. It describes a private special edition I prepared on 26 November 2026 for eLife's leadership: what is in it, how its three parts relate, and what each part asks. The posts that follow set out the findings. It is my record and my opinion, not a finding by any court.*

Other posts in this series: [mobile speed, cookie banner and web fonts](/kasus/artikel/elife-inc-ai-elife-co-jp-discovery-ai-mobile-speed-cookie-banner-and-web-fonts-public-audit), [security headers, DMARC and cookies before consent](/kasus/artikel/elife-inc-ai-elife-co-jp-security-headers-dmarc-security-txt-and-cookies-before-consent-public-audit), [delivery path, vendors and public CVE records](/kasus/artikel/elife-inc-ai-elife-co-jp-delivery-path-dns-hubspot-cloudflare-vercel-and-public-cve-records), [the -96% claim, "Start free" and a 90-day roadmap](/kasus/artikel/elife-inc-discovery-ai-96-percent-claim-start-free-versus-intake-suspended-and-a-90-day-roadmap) and a separate matter: three requests and an offer to talk. 日本語: [特別版の概要](/kasus/artikel/elife-inc-special-edition-founders-note-ai-elife-co-jp-audit-and-a-separate-matter-with-adith-widya-pradipta-ja). The first series, on the X posts and my letters, starts with the record.

## What the special edition is

It is a short book, dated 26 November 2026, in English and Japanese. It has a founder's note, three parts and a contact page.

- **A note from the founder.** Who is writing, what each part is for, and the eight working rules listed below.
- **Part One: the author and the author's company.** My background, so a reader can judge what my observations are worth.
- **Part Two: a platform audit of ai.elife.co.jp.** A review of the public site of eLife's DISCOVERY AI product, based only on public information. It is offered without any condition.
- **Part Three: a separate matter.** One matter between me and Adith Widya Pradipta, whose public profile names eLife Inc. as an employer, set out in my own words.

The cover note I drafted for it says the edition goes once, to eLife's general address, not to individual executives, with no deadline. A reply is welcome and not expected.

## Why one book, and why the parts stay apart

My first notice on the matter in Part Three went to eLife's general address. I wanted eLife to have a short, factual account in one place. I did not want that matter to colour the audit, so each part stands alone.

- Part Two does not depend on Part Three. Nothing in it is conditional on anything else in the book.
- No person is named in Part Two. Its questions are aimed at the product, never at the people who built it.
- A reader can set Part Three aside and still use every page of Part Two, or the other way round.

Publishing the audit beside a dispute can look like leverage. I offer the audit without condition and ask nothing of eLife in return. If it reads as pressure to you, say so and say why.

## Who is writing, and why it matters

I am Rahmat Wibowo, founder and CEO of the author's company, which is incorporated in Indonesia as PT Infrastruktur Digital Nusantara and works remote-first. By training and by trade I am a DevOps and cloud engineer, working across Amazon Web Services, Google Cloud and Microsoft Azure, with Terraform and Ansible, Docker, Kubernetes and ArgoCD, and observability tooling. Part One rests on two documents I published myself: my biography and the the author's company company profile. The figures about results in it are my own reports. No third party has audited them, and I present them as what they are. Part Two stands or falls on its public evidence, not on my CV.

## Eight working rules

I work by eight principles from the bushido tradition. I do not claim to embody them. I use them as working rules, and most can be checked in the pages of the book.

- **Rectitude (義).** I state only what the evidence supports. Every observation carries its source and capture date.
- **Courage (勇).** I state uncomfortable findings plainly and aim hard questions at the product, never at its people.
- **Benevolence (仁).** Each finding comes with a specific improvement, its effort and its expected effect.
- **Respect (礼).** Public information only: what a logged-out visitor's browser receives, public lookup services, public DNS records and one request for the standard security contact file location. No scanning, sign-up or login.
- **Honesty (誠).** I state my confidence, say what cannot be known from outside, and label my own results as my own reports.
- **Honor (名誉).** My name is on the work. If a finding is wrong, I will correct it in writing.
- **Loyalty (忠義).** My loyalty is to the visitors of the product and the team behind it.
- **Self-control (克己).** No superlatives, no speculation about intentions, no claim larger than its evidence.

## Part Two in brief

DISCOVERY AI makes a clear and attractive promise, and the page around it sits on a sound, mainstream stack. What holds it back is the first minute of the visit. In lab tests the page loads slowly on a phone, the cookie banner covers the product and its headline figures, the headline figures show no method, and a notice that new intake is suspended sits on the same page as the "Start free" button. The security and delivery basics are mostly sound. What remains are settings, not architecture.

The audit groups seventeen actions into 30, 60 and 90-day windows. The first six need copywriting, front-end time and settings changes, not new engineering. The findings are split across four posts:

1. [Mobile speed, the cookie banner and two web-font files](/kasus/artikel/elife-inc-ai-elife-co-jp-discovery-ai-mobile-speed-cookie-banner-and-web-fonts-public-audit).
2. [Response headers, email authentication, the security contact file and cookies present before a banner choice](/kasus/artikel/elife-inc-ai-elife-co-jp-security-headers-dmarc-security-txt-and-cookies-before-consent-public-audit).
3. [The delivery path, the vendor map and what public CVE sources list for those vendors](/kasus/artikel/elife-inc-ai-elife-co-jp-delivery-path-dns-hubspot-cloudflare-vercel-and-public-cve-records).
4. [The headline figures, the "Start free" button and the roadmap](/kasus/artikel/elife-inc-discovery-ai-96-percent-claim-start-free-versus-intake-suspended-and-a-90-day-roadmap).

**How the observations were made.** On 26 November 2026, between 09:34 and 11:58 (UTC+7), I used what an ordinary, logged-out visitor can see: PageSpeed Insights, a public technology lookup, live captures of the page on mobile and desktop, public DNS lookups, one ordinary request for /.well-known/security.txt, and public CVE sources and vendor pages. Nothing was sent to eLife beyond what a visitor's browser sends. I did not scan, sign up or log in. Each finding states my confidence.

![The eight working rules and the practice that each one sets](/img/arsip-elife-inc-special-edition-founders-note-ai-elife-co-jp-audit-and-a-separate-matter-with-adith-widya-pradipta-bushido.webp)

*Figure. The eight working rules and the practice each one sets, as listed in the founder's note of the special edition.*

## Part Three in brief

Part Three concerns the X account @adith_wp, which I link to Adith Widya Pradipta, and a post of 24 November 2026 that describes my first notice as spam sent to all the C-level executives. The sent-mail record shows two general addresses. In the book I ask three things, all addressed to Adith Widya Pradipta and none to eLife: remove the post, give a short written clarification, and make no further public characterization of me or my notices. I also offer to talk. The full account is in a separate matter, and the earlier series covers the record, [Articles 482 and 483](/kasus/artikel/adith-widya-pradipta-somasi-baseless-why-a-demand-letter-is-not-extortion-under-articles-482-and-483), the sent-mail record and notification letter 123.

## What I do not say

- That the audit findings say anything about the conduct, intent or responsibility of any individual at eLife, including Adith Widya Pradipta. Public settings on a website do not show who chose them.
- That anything on ai.elife.co.jp has gone wrong. The audit lists hygiene observations with a stated confidence, and it makes no legal assessment.
- That Part Two depends on any answer to Part Three.

## Where I may be wrong

- Putting an audit and a dispute in one book may read as leverage, whatever I intend.
- Every capture is a single visit on one day from a location outside Japan. A visitor in Japan may see different behaviour, and the site may have changed since.
- The audit reads public artifacts. What runs behind the edge, and how eLife's own teams manage it, cannot be seen from outside.
- Where a finding is shown to be wrong, I will say so in writing and note the change.

## How to reach me

eLife Inc., Adith Widya Pradipta, or anyone acting for them can reply to [redacted] or through the contact details on . Corrections are welcome at any time.

## Right of reply and correction policy

A substantive response may be published alongside this article, subject to reasonable editing for privacy, safety and relevance. If reliable evidence shows a factual statement here is wrong, I will correct it promptly and note the change.
 #AdithWidyaPradipta #eLifeInc #SpecialEdition
