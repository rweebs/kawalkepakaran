---
title: "Graciella Valeska Liander and Google Singapore: Why Not Google Cloud? Disclosure and Right of Reply"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["graciella-valeska-liander"]
trimmed: false
draft: false
---
![Header illustration: a stack of browser, Cloudflare and Vercel, and Sheets with Apps Script, above a dashed box labelled Google Cloud with a question mark](/img/arsip-graciella-valeska-liander-google-singapore-why-not-google-cloud-disclosure-and-right-of-reply-header.webp)

*A public profile names Google, Singapore as the owner's employer. The personal site runs on none of Google's core cloud services. Why that is a fair question, the best defence, and what the record does not show.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Disclosure

I have published other posts naming Graciella Valeska Liander on this site ([an assessment of a public project](/kasus/artikel/study-case-of-graciella-valeska-liander-a-principal-engineer-grade-software-engineering-assessment-of-her-smart-waste-management-system) and [an essay on an anonymous harassment case](/kasus/artikel/when-your-friend-turns-out-to-be-the-dumb-anonymous-harasser-graciella-valeska-liander-galuh-mawarni-matahariputri-theodore-maximillan-jonathan)), so I am not a neutral reader. I have no dispute with Google. Nobody named here is presumed to have acted in anything but good faith, and choosing a tool for a personal project is a normal thing to do.

## What the record shows

A profile screenshot given to me lists the owner as a Customer Engineer at Google, Singapore, since July 2023, with Google Cloud and Workspace skills. I did not verify this. Google has no role in the site that I can see, and I do not claim otherwise.

## What the site runs on

![Observed architecture: browser React app, Cloudflare, Vercel, Google Sheets as CMS, Apps Script web apps, CDNs and fonts; not observed: Cloud Run, Firebase Hosting, Secret Manager, Firestore](/img/arsip-graciellavl-04-architecture-en.webp)

- **Hosting and CDN:** Vercel behind Cloudflare, not Firebase Hosting or Cloud CDN.
- **Backend:** small Google Apps Script web apps, not Cloud Run or Cloud Functions.
- **Content and data:** a public Google Sheet, not Firestore or Cloud SQL.
- **Abuse prevention and telemetry:** none visible, versus reCAPTCHA Enterprise, Cloud Armor and Cloud Logging.

The only Google services I observed are Sheets, Apps Script and Fonts: the Workspace and web line, not core Google Cloud. The owner's public GitHub shows the skills exist, including a Google Cloud playground repository and a fork of Google's agent samples. So this is a choice, not a lack of ability.

## Why it is a fair question

A cloud engineer's personal site is often read as a portfolio. Prospective clients and peers see what is chosen when nobody sets the rules. Someone who helps customers adopt a platform will be asked why not eat their own cooking. The gaps in the other posts (a monolithic bundle, no observability, a sheet-and-script backend) are the kind that managed cloud services exist to solve.

## The best defence

Vercel is a rational choice for a static React site: instant deploys, no cost, good developer experience. Running a personal site on a cloud account means personal billing, and employees of large technology companies are often bound by rules about using corporate accounts or credits for personal projects. Being a Customer Engineer does not oblige anyone to use one provider on weekends, and knowing several platforms can make advice more honest. Apps Script and Sheets are a quick way to build personal tools with no upkeep.

## My verdict

The defence is right for a prototype and weak for a showcase. I would not suggest moving everything. I would suggest an honest case study: a short architecture note explaining what was chosen and why, and the parts that matter most moved to managed services. "I chose consciously" is a stronger story than "I did not think about it".

## What I cannot show

- **That the owner's employer has any view on the site.** I have no evidence of one.
- **That the profile is accurate or current.** It is unverified.
- **Any intent.** I judge the stack, not motives.
- **Anything about private settings.** I tested only public pages.

## Right of reply

Graciella Valeska Liander and Google Singapore are invited to send a response, correction or context, including a correction of the professional role described here. I will publish it in full beside this post and correct anything shown to be wrong. Reach me through .

*This is my own assessment, not legal or security-audit advice.*
 #GraciellaValeskaLiander #GoogleSingapore #GoogleCloud #RightOfReply
