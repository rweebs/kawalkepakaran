---
title: "Abil Sudarman and ASSAI's Karhutla Dashboard Videos: One Hour, No Code, No Budget, and What the Evidence Supports"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["abil-sudarman","assai-assai-id"]
trimmed: false
draft: false
---
![Header illustration: Abil Sudarman and ASSAI, the karhutla dashboard videos](/img/arsip-abil-sudarman-assai-karhutla-dashboard-videos-one-hour-no-code-no-budget-and-what-the-evidence-supports-header.webp)

*This post tests the claims made in two promotional videos about a wildfire (karhutla) dashboard presented by Abil Sudarman of ASSAI (assai.id). It judges the claims, not the person. I am in a dispute with Abil Sudarman and am the complainant in a separate matter ([Complaint No. 068](/kasus/artikel/aduan-068-abil-sudarman-reported-party-english)), and my company, the author's company, sells cloud and AI services, so weigh what follows with both facts in mind. I have not seen the dashboard's code. This is my record and my opinion, not a finding by any court. It alleges no offence, and I am not a lawyer.*

Other posts in this series: [hotspot data arrives in waves](/kasus/artikel/abil-sudarman-karhutla-dashboard-real-time-question-hotspot-data-arrives-in-waves-an-8-7-hour-test), [CORS, the BMKG limit and AI-written code](/kasus/artikel/abil-sudarman-karhutla-dashboard-cors-bmkg-rate-limit-and-ai-written-code-why-a-one-hour-map-still-needs-a-server), [what already exists](/kasus/artikel/abil-sudarman-karhutla-dashboard-sipongi-spartan-and-bmkg-nowcast-what-already-exists-and-whether-residents-are-warned), [LLM scoring, cost and the evidence ladder](/kasus/artikel/abil-sudarman-karhutla-dashboard-llm-scoring-versus-weighted-score-the-cost-scenarios-and-the-evidence-ladder), [ASSAI and the paid-program pitch](/kasus/artikel/assai-id-the-company-behind-the-karhutla-dashboard-videos-the-paid-program-pitch-and-what-this-series-does-not-say) and [right of reply and seven conditions](/kasus/artikel/abil-sudarman-and-assai-right-of-reply-seven-conditions-that-would-convince-me-and-what-i-do-not-ask). Bahasa Indonesia: [klaim dan bukti](/kasus/artikel/abil-sudarman-assai-video-dashboard-karhutla-satu-jam-tanpa-kode-tanpa-anggaran-dan-yang-didukung-bukti).

## What I looked at

Two videos, 59.5 and 65.2 seconds long. The first is vertical: a speaker in front of the camera with dashboard clips above. The second is a cinematic dialogue with a chess scene, a globe and, at the end, a full dashboard screen. I identify the speaker as Abil Sudarman from the file name in my own archive and from the ASSAI profile card shown in the first video ([the company post](/kasus/artikel/assai-id-the-company-behind-the-karhutla-dashboard-videos-the-paid-program-pitch-and-what-this-series-does-not-say)).

I played both in Chrome, stepped every 3 seconds and saved 44 frames. I reproduce none of them and show no face, only the words and the numbers that were clearly legible. Where a small number was doubtful I write "about".

## Three layers

What is **on screen** can be checked directly: a map, buttons, numbers. What is **said** is a claim, and each has a minute and second. What is **not shown** is the gap: the hour of work, the score weights, any accuracy test, any result in the field, and where an LLM is used, if at all. A fair critique judges each layer by a different kind of evidence and does not accuse anyone of what the video never showed.

## The claims, timed

The translations are mine and literal.

| Where | What is said | My literal English | My status for it |
| --- | --- | --- | --- |
| V1 0:00 | "tanpa anggaran sepeserpun" | "without a single rupiah of budget" | Counts cash only |
| V1 0:00 | "jauh lebih bagus dari apa yang ada" | "far better than what exists" | No comparison shown |
| V1 0:05 | "1 jam tanpa ngoding 1 baris pun" | "1 hour without coding a single line" | Process not shown, unverified |
| V1 0:07 | "dashboard yang udah ada cuma nunjukin titik api" | "the dashboards that exist only show fire points" | Inaccurate |
| V1 0:41 | "bisa ngurangi dampak negatif ke masyarakat" | "can reduce the negative impact on the public" | No pilot, no metric |
| V1 0:45 | "pakai AI itu bisa menyelamatkan banyak orang" | "using AI can save many people" | Not supported |
| Screen | Eleven views, priority tiers P1 to P3, numeric scores | None, it is a screen | Seen on screen |

![Record card: the claims in the two videos by minute and second, with my status for each](/img/arsip-abil-sudarman-assai-karhutla-dashboard-videos-one-hour-no-code-no-budget-and-what-the-evidence-supports-timeline.webp)

One claim is visible, two are unverified or lack a comparison, and three are inaccurate or unsupported. The statuses are evidence statuses, not verdicts on anyone.

## Five flaws in the reasoning

1. **Zero cost counts only cash.** The speaker's time, AI subscriptions, servers, map tiles, validation and upkeep are costs. Costs not paid today are carried by someone else, including field users if a priority is wrong.
2. **Prototype mixed with product.** A map prototype from open data in an hour, with an AI writing code, is plausible. "Better than what exists" and "reduces impact" do not follow from it. An operational system needs fresh data, safe keys, tested weights, an owner and accountability.
3. **A straw man.** SiPongi+, opened live on 14 November 2026, carries the latest hotspots, burned area, fire-handling operations and spread across 36 provinces, and BMKG runs Spartan, which deliberately is not a fire-point map ([what already exists](/kasus/artikel/abil-sudarman-karhutla-dashboard-sipongi-spartan-and-bmkg-nowcast-what-already-exists-and-whether-residents-are-warned)). The fair claim is narrower: I have not found one combined map with open weights and validation.
4. **A non sequitur and an equivocation.** "Can reduce impact" and "can save many people" rest on no pilot or metric, and the word "AI" covers three different jobs: writing code, narrating numbers and computing a score. A smooth demo shows that the demo runs, not that anyone is safer.
5. **A false analogy and a false choice.** Sensors "can only sense" and AI "thinks" (V2 0:10 and 0:17) is compared to a chess board, which has full information and fixed rules. A fire has partial information, random weather and many actors. "The only question is whether we want to" (V2 0:34) removes data access, authority, capacity and validation from the picture.

## The strongest version of the claim

Prioritising hotspots is a real need. Combining weather, wind, population and peat on one map makes operational sense. The screen carries a Confidence layer and a Verification tier, which shows an awareness that data is not equally certain, and that is more honest than a map that shows every point as equal. A fast prototype from open data is worth building. My critique does not aim at the idea. It aims at claims that run ahead of the evidence.

## What I do not say

- **That the dashboard is fake or that no code was written.** I have not seen the code, which the speaker said would be uploaded soon (V1 0:49), and the frames show a working demo.
- **That ASSAI's program is poor.** I have not taken it.
- **That anything unlawful happened.** Nothing in this post alleges an offence.

## Where I may be wrong

- **I may be misidentifying the speaker.** I rely on my archive and the profile card, and I show no frame of the face.
- **My evidence is 44 frames and public data,** and the frames may miss what a longer video shows.
- **The prototype may be better than I assume,** and the hour may be exactly as claimed.

## How to reach me

Abil Sudarman, ASSAI or anyone acting for either can write to [redacted] or use the contact details on . Corrections are welcome at any time.

## Right of reply and correction policy

A substantive response may be published alongside this article, subject to reasonable editing for privacy, safety and relevance. If reliable evidence shows a factual statement here is wrong, I will correct it promptly and note the change.
 #AbilSudarman #ASSAI #Karhutla #DevilsAdvocate #RightOfReply
