---
title: "Graciella Valeska Liander's graciellavl.me: A 3 MB Bundle and 15 Google Sheets Requests per Visit"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["graciella-valeska-liander"]
trimmed: false
draft: false
---
![Header illustration: a grid of fifteen sheet cells beside a 3.0 MB JavaScript bundle and a mobile performance score of 64](/img/arsip-graciella-valeska-liander-graciellavl-me-3-mb-bundle-and-15-google-sheets-requests-per-visit-header.webp)

*What one load of a personal site's home page costs, measured from the browser's network panel and PageSpeed Insights. Lab scores only, with a right of reply for Graciella Valeska Liander and Google Singapore.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Disclosure

I have published other posts naming Graciella Valeska Liander on this site (see the [overview post](/kasus/artikel/graciellavl-me-graciella-valeska-liander-google-singapore-critical-review-from-the-outside-what-the-public-web-shows)), so I am not a neutral reader. This post is about how a page is built, not about a person, and relies only on public pages. Read the [overview post](/kasus/artikel/graciellavl-me-graciella-valeska-liander-google-singapore-critical-review-from-the-outside-what-the-public-web-shows) for the method and limits.

## One home page load

I recorded the browser network panel on 29 November 2026. The home page made **25 requests**:

- **15** to Google Sheets, each pulling one tab as CSV: Profile, Socials, Banner, Experience, Education, Playground, Projects, Highlights, Competitions, Also joined, Certifications, Community, Media, Photos and Beyond work.
- **3** to the site's own files.
- **4** for fonts and icons.
- **3** for analytics.

The first HTML document is only 3,191 bytes: meta tags, structured data and an empty `<div id="root">`. Everything visible is rendered in the browser after the scripts run.

## One file for everything

All the JavaScript is a single file of **3,040,236 bytes**. The music-notation library, the state store, the world map and every calculator ship together. A visitor who only wants to read the home page also downloads the retirement calculator and the music lab. After that, the app fetches the fifteen CSV files one by one.

## The scores

![PageSpeed Insights: mobile Performance 64, Accessibility 86, Best Practices 100, SEO 100; desktop 89, 91, 100, 100](/img/arsip-graciellavl-02-pagespeed-en.webp)

From a PageSpeed Insights capture given to me: mobile Performance **64**, desktop **89**; *Best Practices* and *SEO* at 100 on both. *Agentic Browsing* scores 1 of 4 on both.

**These are lab scores.** PageSpeed reports *No Data* for real-user experience, which usually means too little traffic. I make no claim about how real visitors experience the site.

## Why it matters beyond speed

- Simple crawlers, link previews and AI browser agents see an empty page, which is what the 1 of 4 agentic score reflects.
- If the sheet's sharing permissions change, its request quota runs out or a column moves, the page can go blank without warning.
- The content is public by intent, so this is a dependency risk, not a leak.

## What I would change

1. Split the bundle by route, for example with `React.lazy`.
2. Pre-render the home page at build time, fetching the sheet once at build rather than fifteen times per visit.
3. Return a real 404 for unknown paths (every path currently answers 200 with the same page) and complete the sitemap, which lists 5 of the 11 routes.
4. Keep one analytics tool instead of two.

## The best defence

For a personal site, this is a reasonable way to move fast: a spreadsheet as a content editor costs nothing and needs no maintenance. The criticism is not that the choice is wrong for a playground, but that the owner's role makes the site read as a portfolio, where the cost shows.

## What I cannot show

- Real-user performance, because field data is missing.
- Anything about the sheet's actual sharing settings, which I could not and did not test.

## Right of reply

Graciella Valeska Liander and Google Singapore are invited to send a response, correction or context. I will publish it in full beside this post and correct anything shown to be wrong. Reach me through .

*This is my own assessment, not legal or security-audit advice.*
 #GraciellaValeskaLiander #GoogleSingapore #WebPerformance #RightOfReply
