---
title: "Abil Sudarman's Karhutla Dashboard and the Real-Time Question: Hotspot Data Arrives in Waves, an 8.7-Hour Test"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["abil-sudarman"]
trimmed: false
draft: false
---
![Header illustration: the real-time question for the karhutla dashboard of Abil Sudarman](/img/arsip-abil-sudarman-karhutla-dashboard-real-time-question-hotspot-data-arrives-in-waves-an-8-7-hour-test-header.webp)

*This post tests how fresh the free public hotspot data behind a dashboard like the one in Abil Sudarman's two promotional videos can be. The videos' transcripts do not use the words "real-time", so the question is mine and I do not put it in anyone's mouth. It judges the data, not the person. I am in a dispute with Abil Sudarman and am the complainant in a separate matter ([Complaint No. 068](/kasus/artikel/aduan-068-abil-sudarman-reported-party-english)), and my company, the author's company, sells cloud and AI services, so weigh what follows with both facts in mind. I have not seen the dashboard's code. This is my record and my opinion, not a finding by any court. It alleges no offence, and I am not a lawyer.*

Other posts in this series: [the claims and the evidence](/kasus/artikel/abil-sudarman-assai-karhutla-dashboard-videos-one-hour-no-code-no-budget-and-what-the-evidence-supports), [CORS, the BMKG limit and AI-written code](/kasus/artikel/abil-sudarman-karhutla-dashboard-cors-bmkg-rate-limit-and-ai-written-code-why-a-one-hour-map-still-needs-a-server), [what already exists](/kasus/artikel/abil-sudarman-karhutla-dashboard-sipongi-spartan-and-bmkg-nowcast-what-already-exists-and-whether-residents-are-warned), [LLM scoring, cost and the evidence ladder](/kasus/artikel/abil-sudarman-karhutla-dashboard-llm-scoring-versus-weighted-score-the-cost-scenarios-and-the-evidence-ladder), [ASSAI and the paid-program pitch](/kasus/artikel/assai-id-the-company-behind-the-karhutla-dashboard-videos-the-paid-program-pitch-and-what-this-series-does-not-say) and [right of reply and seven conditions](/kasus/artikel/abil-sudarman-and-assai-right-of-reply-seven-conditions-that-would-convince-me-and-what-i-do-not-ask). Bahasa Indonesia: [data hotspot tiba dalam gelombang](/kasus/artikel/abil-sudarman-dashboard-karhutla-pertanyaan-real-time-data-hotspot-tiba-dalam-gelombang-uji-8-7-jam).

## Why I tested this

The dashboard on screen ranks fire points so that a field team can decide which to handle first. A ranking like that is only as useful as the data under it is current. I could not see the data's timestamp on any frame I hold, so I tested what the free public sources can deliver.

## What NASA says

I opened NASA's FIRMS FAQ directly on 14 November 2026. Near real-time data is available within 3 hours of observation, on a best-effort basis. Real-time data comes within 30 minutes and ultra real-time within 5 minutes, for certain regions. The FIRMS map refreshes every 5 minutes, but the 24-hour, 48-hour and 7-day CSV files refresh every 60 minutes. Polar-orbiting satellites generally make two passes a day.

## My test

On 14 November 2026 at 02:46 UTC I downloaded the VIIRS NOAA-20 24-hour CSV for Southeast Asia. Inside the Indonesia bounding box there were 1,544 points. The newest observation was 13 November at 18:00 UTC, and the file had been updated on 14 November at 02:42 UTC, a gap of 8.7 hours. That does not break NASA's rule, because the next pass had simply not happened yet.

| Observation hour (UTC) | Points | Local time (WIB) |
| --- | --- | --- |
| 03:00 | 84 | about 10:00 |
| 05:00 | 937 | about 12:00 |
| 06:00 and 07:00 | 55 | about 13:00 and 14:00 |
| 16:00, 17:00 and 18:00 | 468 | about 23:00, 00:00 and 01:00 |

![Record card: hotspot observation hours over Indonesia from NOAA-20 on 14 November 2026](/img/arsip-abil-sudarman-karhutla-dashboard-real-time-question-hotspot-data-arrives-in-waves-an-8-7-hour-test-timeline.webp)

The pattern has two windows: 1,076 points between 03:00 and 07:00 UTC and 468 between 16:00 and 18:00 UTC. One satellite gives two pictures a day. I therefore describe this data as arriving in waves, and "real-time" does not fit it. At the very most a system on this data is near-real-time with batch processing, not a stream.

## A hotspot is not a fire

Two more points from the same FAQ. Not every hotspot is a vegetation fire: it can be a volcano or a gas flare, and the near-real-time data does not tell them apart. And the chance of detecting a fire under forest canopy is "unknown but likely very low".

## The three panels this touches

- **Growth.** A panel plots hotspots per day (H-6 to H-1) under a growth label. That count depends on how many passes there were and how much cloud or smoke covered the area. It is a weak proxy for how fast a fire spreads, yet it is presented like a direct measure.
- **Downwind population.** A panel reads about 179 thousand people downwind, smoke toward Watampone 34 km away, wind from the south at 8 km an hour (V2 0:45). As a first filter the idea is reasonable. As an exposure figure it is untested, because smoke depends on mixing height, wind shifts through the day and many sources at once. The population grid and the sector radius are not explained.
- **Counts.** At V2 0:42 the panel shows P1 134, P2 654, P3 2,887 and Verification 397, which adds to 4,072 points, with P1 about 3.3 percent. If the ranking is valid, a team looks at hundreds instead of thousands, which is a real benefit. The date and hour of the data are not shown, so I do not know whether 4,072 is a day, a pass or a mix.

## What I do not say

- **That the dashboard used stale data.** I do not know which feed it read.
- **That the speaker said "real-time".** The transcripts I hold do not.
- **That a ranking of waves of data is useless.** Waves can still be ranked well.

## Where I may be wrong

- **The dashboard may use a faster regional feed** than the CSV I tested, and I did not test every NASA product.
- **One day's file may not represent other days.** My test is a single 24-hour file.
- **My bounding box may differ from the one the dashboard uses.**

## What would settle it

A timestamp and a named source on each layer of the dashboard, shown on screen.

## How to reach me

Abil Sudarman, ASSAI or anyone acting for either can write to [redacted] or use the contact details on . Corrections are welcome at any time.

## Right of reply and correction policy

A substantive response may be published alongside this article, subject to reasonable editing for privacy, safety and relevance. If reliable evidence shows a factual statement here is wrong, I will correct it promptly and note the change.
 #AbilSudarman #Karhutla #NASAFIRMS #DevilsAdvocate #RightOfReply
