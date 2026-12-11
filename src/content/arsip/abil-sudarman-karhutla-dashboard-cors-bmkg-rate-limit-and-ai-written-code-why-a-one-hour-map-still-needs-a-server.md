---
title: "Abil Sudarman's Karhutla Dashboard: CORS, the BMKG Rate Limit and AI-Written Code, and Why a One-Hour Map Still Needs a Server"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["abil-sudarman"]
trimmed: false
draft: false
---
![Header illustration: CORS, the BMKG rate limit and the server behind the karhutla dashboard of Abil Sudarman](/img/arsip-abil-sudarman-karhutla-dashboard-cors-bmkg-rate-limit-and-ai-written-code-why-a-one-hour-map-still-needs-a-server-header.webp)

*This post tests one question about a dashboard like the one in Abil Sudarman's two promotional videos: does it need a server, and what comes with one? It judges the technology, not the person. I am in a dispute with Abil Sudarman and am the complainant in a separate matter ([Complaint No. 068](/kasus/artikel/aduan-068-abil-sudarman-reported-party-english)), and my company, the author's company, sells cloud and AI services, so weigh what follows with both facts in mind. I have not seen the dashboard's code. This is my record and my opinion, not a finding by any court. It alleges no offence, and I am not a lawyer.*

Other posts in this series: [the claims and the evidence](/kasus/artikel/abil-sudarman-assai-karhutla-dashboard-videos-one-hour-no-code-no-budget-and-what-the-evidence-supports), [hotspot data arrives in waves](/kasus/artikel/abil-sudarman-karhutla-dashboard-real-time-question-hotspot-data-arrives-in-waves-an-8-7-hour-test), [what already exists](/kasus/artikel/abil-sudarman-karhutla-dashboard-sipongi-spartan-and-bmkg-nowcast-what-already-exists-and-whether-residents-are-warned), [LLM scoring, cost and the evidence ladder](/kasus/artikel/abil-sudarman-karhutla-dashboard-llm-scoring-versus-weighted-score-the-cost-scenarios-and-the-evidence-ladder), [ASSAI and the paid-program pitch](/kasus/artikel/assai-id-the-company-behind-the-karhutla-dashboard-videos-the-paid-program-pitch-and-what-this-series-does-not-say) and [right of reply and seven conditions](/kasus/artikel/abil-sudarman-and-assai-right-of-reply-seven-conditions-that-would-convince-me-and-what-i-do-not-ask). Bahasa Indonesia: [CORS, batas laju BMKG dan kode hasil AI](/kasus/artikel/abil-sudarman-dashboard-karhutla-cors-batas-laju-bmkg-dan-kode-hasil-ai-mengapa-peta-satu-jam-tetap-butuh-server).

## The question

Did the maker already have API access to every data source before the hour began, and does "one hour, no code" mean a system with no server in the middle? In the second video one voice says the agencies already hold all the sensor data (V2 0:06). No field sensor appears as data on any frame I hold, and only a rain panel labelled BMKG names its source.

## What CORS is and is not

CORS is a rule enforced by the **browser**. A page from one origin may read data from another origin only if the other server allows it with a header. A program running on a server is not bound by this rule. So "is there no CORS in the system?" aims slightly wrong: CORS is not a property of a dashboard, it is a property of each data provider as seen by a browser.

## My test

On 14 November 2026 I ran a local page in Chrome that called `fetch()` on four public sources.

| Source | Result | What I saw |
| --- | --- | --- |
| NASA FIRMS, VIIRS 24-hour CSV | Failed | `TypeError: Failed to fetch`, no Access-Control-Allow-Origin header |
| BMKG, village weather forecast | Failed | Preflight allowed, but the plain GET reply carried no CORS header |
| BMKG, autogempa (comparison) | Worked | `access-control-allow-origin: *` |
| Open-Meteo, forecast (comparison) | Worked | `access-control-allow-origin: *` |

![Record card: the cross-origin fetch results and the BMKG limit](/img/arsip-abil-sudarman-karhutla-dashboard-cors-bmkg-rate-limit-and-ai-written-code-why-a-one-hour-map-still-needs-a-server-timeline.webp)

One technical note: the BMKG preflight allowed the request, but the plain GET reply carried no CORS header, and for the browser the GET reply decides. Providers change behaviour, so date your own test.

## So there is a server

To use the FIRMS file and the BMKG forecast, a dashboard needs an intermediary on a server that fetches the data on a schedule, stores it and serves it through its own API. AI can write that code in minutes, I accept. But the server still exists, and so does the responsibility for it.

## A correction to my own objection

Because CORS applies only in browsers, a maker with a server can fetch all of this without any CORS obstacle. So the existence of CORS does not prove that one hour is impossible. It proves that there is a server. The strength of my objection lies in what a server carries: cost, upkeep, security and accountability.

## BMKG's limit

BMKG's official documentation, which I opened directly on 14 November 2026, describes forecasts per kelurahan and village: 3 days, 8 data points a day, updated twice a day, a limit of 60 requests a minute per IP, and a duty to credit BMKG as the source. One call returns one village. To give every hotspot a 48-hour rain forecast, a dashboard must map each point's coordinates to a village code, which needs boundary data this API does not provide.

| Unique villages | Time at 60 requests a minute |
| --- | --- |
| 1,000 | 16.7 minutes |
| 2,000 | 33.3 minutes |
| 4,072 (one per point, the upper bound) | 67.9 minutes |

This arithmetic does not prove one hour impossible. It shows that pulling forecasts for every point takes tens of minutes, and that the answer is to store the results (a cache), since the source changes only twice a day.

## Code written by AI

The Veracode 2025 report tested 80 programming tasks across more than 100 LLMs. AI-generated code carried vulnerabilities in 45 percent of cases, and in 86 percent of the cross-site scripting cases it was not secured. It is a vendor report from a seller of scanning tools, and the figures belong to its own test tasks.

The lesson is that a public dashboard holding API keys needs review. A key such as the FIRMS MAP_KEY belongs on the server, dependencies should be pinned and scanned, input cleaned against XSS, and rate limits and a cache put in place. None of that is visible in the videos, and in my view none of it comes by itself from a one-hour prompt.

## My assessment

Access before the hour: for open sources, possible. For "all the sensors", not shown. CORS: present on the main sources, no obstacle for a server, but it makes sure a server exists. What weakens the claim most are three things that are not on screen: a timestamp on the data, the score weights and validation. I rate this objection partly strong.

## What I do not say

- **That the dashboard has a security hole.** I have not seen the code.
- **That a server is a defect.** Every operational system has one.
- **That one hour of work could not produce a working prototype.**

## Where I may be wrong

- **The maker may hold a key or a data agreement I do not know about.**
- **Provider behaviour may have changed since 14 November 2026.**
- **My village counts are illustrative,** not measured from the dashboard.

## How to reach me

Abil Sudarman, ASSAI or anyone acting for either can write to [redacted] or use the contact details on . Corrections are welcome at any time.

## Right of reply and correction policy

A substantive response may be published alongside this article, subject to reasonable editing for privacy, safety and relevance. If reliable evidence shows a factual statement here is wrong, I will correct it promptly and note the change.
 #AbilSudarman #Karhutla #CORS #DevilsAdvocate #RightOfReply
