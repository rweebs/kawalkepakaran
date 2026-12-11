---
title: "graciellavl.me by Graciella Valeska Liander: A Critical Review from the Outside, What the Public Web Shows"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["graciella-valeska-liander"]
trimmed: false
draft: false
---
![Header illustration: a browser window labelled graciellavl.me with a combined score of 5.6 out of 10 under a magnifying glass](/img/arsip-graciellavl-me-graciella-valeska-liander-google-singapore-critical-review-from-the-outside-what-the-public-web-shows-header.webp)

*A review of one personal website, written from public pages only. It credits what is well built, names the main gaps, separates what I saw from what I only suspect, and gives Graciella Valeska Liander, and Google Singapore as the employer named on a public profile, a right of reply.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Disclosure

I have published other posts that name Graciella Valeska Liander on this site: [a software engineering assessment of a public project](/kasus/artikel/study-case-of-graciella-valeska-liander-a-principal-engineer-grade-software-engineering-assessment-of-her-smart-waste-management-system) and [an essay on an anonymous harassment case](/kasus/artikel/when-your-friend-turns-out-to-be-the-dumb-anonymous-harasser-graciella-valeska-liander-galuh-mawarni-matahariputri-theodore-maximillan-jonathan). I am therefore not a neutral reader, and you should weigh this review accordingly. This post relies on neither of them. It is based only on the public web pages of her personal site, and it is the site that is assessed, not the person. A personal website is a playground, and most of what is built on one is rightly an experiment.

## What graciellavl.me is

graciellavl.me presents Graciella Valeska Liander as a "Product & Tech Enthusiast, Sports & Music Lover" based in Singapore. Besides the home page it offers a Coast FIRE retirement calculator, a triathlon time calculator, an interactive music lab, a travel journal and a personal finance planner.

According to a public profile screenshot given to me, the owner works as a Customer Engineer at Google, Singapore, since July 2023. I did not verify this independently, and I do not suggest that Google has any role in the site. I mention it because the critique of technology choices in the fourth post only makes sense if that context is true.

## How I looked

On 29 November 2026 I opened the site like any visitor. I read the pages, response headers, `robots.txt`, `sitemap.xml` and DNS records, recorded the browser network panel, read the public JavaScript that is sent to every visitor, and read the public GitHub repository list. I did not sign in, submit a form, call any endpoint with parameters, or test any vulnerability. Anything that would need active testing is a hypothesis, not a finding.

## What is well done

- No API keys or tokens in the public JavaScript: scanning for common key patterns gave zero hits.
- No public source map.
- HTTPS enforced with a two-year HSTS policy, HTTP/3, and a CDN edge in Singapore.
- PageSpeed Insights scores *Best Practices* and *SEO* at 100 on mobile and desktop.
- The calculator's arithmetic is consistent: I recomputed the defaults and they match.
- The footer says plainly that the calculator was written with a language model. That is honest and deserves praise.

## Where the gaps are

Three points, each developed in its own post in this series:

1. **A thin foundation under a tidy surface.** One 3.0 MB JavaScript file and fifteen Google Sheets requests per home page load. See [the performance post](/kasus/artikel/graciella-valeska-liander-graciellavl-me-3-mb-bundle-and-15-google-sheets-requests-per-visit).
2. **Right arithmetic, assumptions that need to be louder, and a label.** See [the Coast FIRE post](/kasus/artikel/graciella-valeska-liander-coast-fire-calculator-correct-arithmetic-assumptions-and-an-ai-label).
3. **A cloud engineer's site with no core Google Cloud service.** See [the Google Cloud post](/kasus/artikel/graciella-valeska-liander-google-singapore-why-not-google-cloud-disclosure-and-right-of-reply).

## My overall judgment

This is judgment, not measurement. I scored the site from two points of view, a CTO's and a security reviewer's, using only what the public pages show.

![Scorecard: CTO 5.0 out of 10, security reviewer 6.2, combined 5.6 in the at-risk band](/img/arsip-graciellavl-01-scorecard-en.webp)

The security view is helped by clean secrets hygiene and hurt by missing browser security headers and missing email authentication records. The CTO view is hurt most by operability and by a foundation that does not yet match the surface. No critical finding is confirmed. For a personal portfolio the result is acceptable. For the technical showcase of a cloud Customer Engineer, I would want it higher.

## What I am deliberately not publishing

I noted several security hypotheses about how the site handles secrets and its small backend services. The site is live and I have no evidence they were fixed, so I am not publishing endpoints, parameter names or attack chains. I will share them privately with the owner.

## What I cannot show

- **That the site is unsafe.** I tested nothing.
- **That any hypothesis is true.** They are left to the owner to check.
- **That Google or Google Singapore has any role in the site.** I have no evidence of one.
- **The owner's professional role.** It comes from a screenshot and is unverified.

## Right of reply

Graciella Valeska Liander and Google Singapore are invited to send a response, correction or context. I will publish it in full beside this post and correct anything shown to be wrong. Reach me through .

*This is my own assessment, not legal or security-audit advice.*
 #GraciellaValeskaLiander #GoogleSingapore #TechReview #RightOfReply
