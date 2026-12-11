---
title: "eLife Inc.'s DISCOVERY AI Site (ai.elife.co.jp): Mobile Speed, the Cookie Banner and Two 2.3 MB Web Fonts"
archivedAt: 2026-12-11
lang: "en"
kind: "analisis"
status: "tidak-diketahui"
parties: ["elife-inc"]
trimmed: false
draft: false
---
![Header illustration: ai.elife.co.jp mobile speed, cookie banner and web fonts](/img/arsip-elife-inc-ai-elife-co-jp-discovery-ai-mobile-speed-cookie-banner-and-web-fonts-public-audit-header.webp)

*This post is part of the audit in the special edition I prepared for eLife Inc. (株式会社イーライフ). It reads ai.elife.co.jp, the public site of eLife's DISCOVERY AI product, the way a logged-out visitor received it on 26 November 2026. It names no individual. It is my reading of public information, offered without any condition. It is not a finding of fault and not a legal assessment.*

Other posts in this series: [the special edition overview](/kasus/artikel/elife-inc-special-edition-founders-note-ai-elife-co-jp-audit-and-a-separate-matter-with-adith-widya-pradipta), [security headers, DMARC and cookies before consent](/kasus/artikel/elife-inc-ai-elife-co-jp-security-headers-dmarc-security-txt-and-cookies-before-consent-public-audit), [delivery path, vendors and public CVE records](/kasus/artikel/elife-inc-ai-elife-co-jp-delivery-path-dns-hubspot-cloudflare-vercel-and-public-cve-records), [the -96% claim and a 90-day roadmap](/kasus/artikel/elife-inc-discovery-ai-96-percent-claim-start-free-versus-intake-suspended-and-a-90-day-roadmap) and a separate matter. 日本語: [モバイルの速度、Cookieバナー、Webフォント](/kasus/artikel/elife-inc-ai-elife-co-jp-discovery-ai-mobile-speed-cookie-banner-and-web-fonts-public-audit-ja).

## The answer in brief

The mobile page is slower than its content deserves. The cookie banner covers the product and its headline figures on a phone's first screen. Two Japanese web-font files make up most of the measured page weight. The stack underneath is mainstream and sound, and these are settings, not architecture. Most can be fixed in weeks.

## How the observations were made

On 26 November 2026 I used three public sources: PageSpeed Insights for ai.elife.co.jp (09:34 UTC+7), a public technology lookup for the same host, and live captures of the page on mobile and desktop. Lab scores are a single simulated visit and vary from run to run, so I show both mobile runs I captured. The technology lookup lists what it detects, not how the pieces are wired or which tags fire. I did not capture the sign-up flow, so nothing here describes it.

## Mobile speed sits below the good band and moves between runs

| PageSpeed Insights, 26 November 2026 | Mobile | Desktop |
| --- | --- | --- |
| Performance | 64 (second run 24 minutes later: 48) | 70 |
| Accessibility | 89 | 89 |
| Best practices | 77 | 77 |
| SEO | 92 | 92 |
| Agentic Browsing checks passed | 1 of 2 | 1 of 2 |

In the second mobile run, at 09:58 UTC+7, the largest content element took 47.9 seconds to appear and total blocking time was 530 ms. Both mobile runs and the desktop score are below the green band that PageSpeed Insights marks as good. The spread between the two mobile runs is itself part of the finding.

**Question for the product.** If a prospective customer opens the page on a train in Tokyo, what do they see in the first three seconds, and is it the product or a blank space?

**Improvement.** Treat the mobile first screen as a performance budget. Start from the opportunities listed in the live PageSpeed Insights report. Typical candidates on pages built like this are images served larger than they are displayed, scripts not needed to paint the first screen, and third-party tags that could load after the page is usable. Re-test several times and track the median, not any single score.

**Expected effect.** A faster first screen on mobile and a more stable score. Effort: high, because it touches templates and tag loading. Confidence: high that the page is slow in the lab, medium on how much real visitors feel it.

![PageSpeed Insights scorecard for ai.elife.co.jp, mobile and desktop](/img/arsip-elife-inc-ai-elife-co-jp-discovery-ai-mobile-speed-cookie-banner-and-web-fonts-public-audit-scores.webp)

*Figure. PageSpeed Insights lab scores for ai.elife.co.jp, with a second mobile run. Source: PageSpeed Insights, 26 November 2026.*

## Accessibility and best practices leave points on the table, and search is already strong

The search score of 92 is above the good band. Accessibility at 89 and best practices at 77 are below it. The newer Agentic Browsing check, which looks at how well automated assistants can use a page, passed 1 of 2 checks on both mobile and desktop.

**Improvement.** Work through the items PageSpeed Insights lists under accessibility and best practices: typically contrast, labels on buttons and links, image descriptions and console errors from third-party scripts. Most are template-level fixes made once, and the search strength is worth keeping. Effort: low. Confidence: high that the items exist, because the scores are observed. The exact list should be read from the live report.

![Gap between each PageSpeed Insights score and the good line](/img/arsip-elife-inc-ai-elife-co-jp-discovery-ai-mobile-speed-cookie-banner-and-web-fonts-public-audit-gap.webp)

*Figure. Each lab score against the good line. Source: PageSpeed Insights, 26 November 2026.*

## No public real-user data exists

The real-user section of PageSpeed Insights, drawn from the Chrome UX Report, shows "No Data" for both mobile and desktop. That usually means the page has too little qualifying traffic in that dataset. It does not mean the page is fast or slow for real visitors. It means nobody outside can answer the question from public data.

**Improvement.** Add real-user performance monitoring, through the existing analytics setup or a light dedicated script, and report the median and slow-end load times monthly. Effort: medium.

## Two Japanese font files make up most of the weight

The page's own timing data reports at least 6.2 MB transferred on the desktop load and at least 6.0 MB on mobile. These are lower bounds, because 33 of the 83 resources in the main frame report no size. The two largest files were Japanese web fonts served from the site's own host, 2.3 MB for the bold weight and 2.3 MB for the regular weight. Together they are most of the measured weight. The page also requested Noto Sans JP files from Google's font service.

One desktop load produced 136 requests, including those of two embedded frames, and the mobile load produced 133. The server wait was short: 44 ms on desktop and 60 ms on mobile. Counted from the start of navigation, the first byte came after 492 ms on desktop and 118 ms on mobile. These are single loads from outside Japan, not a distribution. They suggest that on this site the slow part of a visit comes after the first byte, in what the page loads, more than in how fast the edge answers.

**Question for the product.** Does a visitor on a phone need two complete weights of a Japanese typeface before the headline can render?

**Improvement.** Set a weight budget for the first load and start with the fonts: use one font source, a subset of the characters the page uses, or system fonts for body text. Horizon: within 30 days.

**Expected effect.** Several megabytes less on a first visit, most of all on mobile. Effort: low. Confidence: high on the file sizes, medium on how far it moves the lab score.

## The stack is mainstream, and the tag layer is where speed and consent meet

The technology lookup detected seven technologies: HubSpot CMS Hub as the content system, Cloudflare for delivery, Cloudflare Bot Management for security, Google Tag Manager as the tag manager, Google Analytics (GA4) for analytics, DoubleClick Floodlight for advertising measurement, and HubSpot for marketing automation. The lookup shows what is present, not how it is wired.

This part is inference, not observation. On pages built like this, analytics, advertising and marketing tags are usually the largest share of third-party script. The questions a skeptical engineer would ask are which of these tags fire before the visitor answers the cookie banner, which fire on every page, and which are still in use by anyone.

**Improvement.** Make a one-page tag inventory: each tag, its owner, its purpose, whether it fires before or after the cookie choice, and whether it is still needed. Remove unused tags and configure the tag manager so analytics and advertising tags follow the banner choice. Effort: medium. Confidence: high on what was detected, low on firing order, which the public lookup cannot show.

![Technology stack detected on ai.elife.co.jp in four layers](/img/arsip-elife-inc-ai-elife-co-jp-discovery-ai-mobile-speed-cookie-banner-and-web-fonts-public-audit-stack.webp)

*Figure. Technologies detected on ai.elife.co.jp, arranged by typical role.*

## The cookie banner covers the product on a phone

On a first mobile visit, the banner appears over the lower half of the first screen and covers the product screenshots and the headline figure tiles. On desktop the same banner appears on first load with three controls: 「すべてのCookieを受け入れる」 (accept all cookies), 「拒否」 (reject) and 「Cookie設定」 (cookie settings). With the banner dismissed, the mobile first screen shows the tiles it had covered.

In the captured banner, accept-all is a filled, high-contrast button. Reject is the same size but drawn as an outline, and cookie settings is a text link. I make no legal assessment here. The product question is narrower: would a privacy-minded buyer, or a large client's procurement team, read the difference in weight as a nudge?

**Improvement.** On mobile, use a compact banner anchored to the bottom edge, one or two lines of text with the buttons beside them, so the headline, the product image and the first figures stay visible. Give accept-all and reject equal visual weight, and confirm with the tag inventory that choosing 「拒否」 is reflected in which tags load.

**Expected effect.** More of the promise is seen by more visitors, and a banner that reads as even-handed. Effort: low, a style and layout change in the existing banner. Confidence: high, because the overlap and the button styling are visible in the captures. What happens after a choice was not observed.

## Where I may be wrong

- **Lab scores vary.** Two mobile runs 24 minutes apart gave 64 and 48. A single slow run proves nothing, and the median over many runs is the number to trust.
- **One visit, from outside Japan.** The banner script asked a location service during the load, and I was outside Japan. A visitor in Japan may see different banner behaviour.
- **I did not press any banner button.** The state of the page after a choice was not observed.
- **Public field data is absent,** so I cannot say how the page feels to real visitors.
- **The technology lookup can miss things,** and it cannot show how tags are wired.
- **The site may have changed** since 26 November 2026.

## Where this sits in the roadmap

The audit's roadmap has seventeen actions. This post covers four of them. Action 3, a first-load weight budget starting with the two fonts, is low effort and high effect, within 30 days. Action 4, a compact mobile banner with equal weight for reject, is low effort and medium effect, within 30 days. Action 9, closing the accessibility and best-practice gaps, is low effort and medium effect, by day 60. Action 13, bringing mobile performance into the good band as a median over several runs, is high effort and high effect, by day 90. [The roadmap post](/kasus/artikel/elife-inc-discovery-ai-96-percent-claim-start-free-versus-intake-suspended-and-a-90-day-roadmap) lists all seventeen.

## How to reach me

eLife Inc., or anyone acting for it, can reply to [redacted] or through the contact details on . If a finding here is wrong or out of date, I will correct it in writing. I would also be glad to answer questions about how any observation was made.

## Right of reply and correction policy

A substantive response may be published alongside this article, subject to reasonable editing for privacy, safety and relevance. If reliable evidence shows a factual statement here is wrong, I will correct it promptly and note the change.
 #eLifeInc #SpecialEdition #WebsiteAudit
