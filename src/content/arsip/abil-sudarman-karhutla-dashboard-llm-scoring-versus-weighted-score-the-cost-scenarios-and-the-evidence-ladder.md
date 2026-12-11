---
title: "Abil Sudarman's Karhutla Dashboard: LLM Scoring Versus a Weighted Score, the Cost Scenarios and the Evidence Ladder"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["abil-sudarman"]
trimmed: false
draft: false
---
![Header illustration: LLM scoring, cost and the evidence ladder for the karhutla dashboard of Abil Sudarman](/img/arsip-abil-sudarman-karhutla-dashboard-llm-scoring-versus-weighted-score-the-cost-scenarios-and-the-evidence-ladder-header.webp)

*This post asks what the word "AI" does in Abil Sudarman's two promotional videos, what an LLM would cost if it were used to score fire points, and what evidence exists. It judges the design and the claims, not the person. I am in a dispute with Abil Sudarman and am the complainant in a separate matter ([Complaint No. 068](/kasus/artikel/aduan-068-abil-sudarman-reported-party-english)), and my company, the author's company, sells cloud and AI services, so weigh what follows with both facts in mind, the cost section above all. I have not seen the dashboard's code. This is my record and my opinion, not a finding by any court. It alleges no offence, and I am not a lawyer.*

Other posts in this series: [the claims and the evidence](/kasus/artikel/abil-sudarman-assai-karhutla-dashboard-videos-one-hour-no-code-no-budget-and-what-the-evidence-supports), [hotspot data arrives in waves](/kasus/artikel/abil-sudarman-karhutla-dashboard-real-time-question-hotspot-data-arrives-in-waves-an-8-7-hour-test), [CORS, the BMKG limit and AI-written code](/kasus/artikel/abil-sudarman-karhutla-dashboard-cors-bmkg-rate-limit-and-ai-written-code-why-a-one-hour-map-still-needs-a-server), [what already exists](/kasus/artikel/abil-sudarman-karhutla-dashboard-sipongi-spartan-and-bmkg-nowcast-what-already-exists-and-whether-residents-are-warned), [ASSAI and the paid-program pitch](/kasus/artikel/assai-id-the-company-behind-the-karhutla-dashboard-videos-the-paid-program-pitch-and-what-this-series-does-not-say) and [right of reply and seven conditions](/kasus/artikel/abil-sudarman-and-assai-right-of-reply-seven-conditions-that-would-convince-me-and-what-i-do-not-ask). Bahasa Indonesia: [skor LLM, biaya dan tangga bukti](/kasus/artikel/abil-sudarman-dashboard-karhutla-skor-llm-lawan-skor-berbobot-skenario-biaya-dan-tangga-bukti).

## What the screen shows

A **weighted score**, a sum of weighted factors. The legend says, in its own spelling, that all the factors are combined by weight, and the colour of a point is its priority level: P1 Segera, P2 Tinggi, P3 Pantau, plus one Verification tier. Numeric scores read from about 0.84 down to about 0.32. A point in West Nusa Tenggara with about 0.66 is still P1, so the P1 threshold sits near that figure.

That is not LLM output. What does not appear is the weight of each factor, the threshold of each tier, and how factors in different units are normalised. Without open weights, no one else can audit the ranking.

## Three jobs for "AI"

The videos say "AI" and never name a model or a function. In the second video the voice says to use AI "buat think", to decide which opponent to take down first (V2 0:17). The word covers three jobs that differ in how workable they are.

1. **Writing code,** at build time. The claim "without writing a line" points here. Reasonable, with review and security testing.
2. **Narrating numbers,** at run time. Fine if the numbers are already computed and the narration is held to templates.
3. **Computing a score for each point,** at run time. This is the one I think does not fit.

The screen shows neither job 2 nor job 3, so I do not accuse anyone of job 3. My objection is conditional: it applies if and only if an LLM is actually used to compute the scores.

## Weighted score versus an LLM per point

A weighted score gives the same output for the same input, its weights can be read and tested, and it costs almost nothing per point. An LLM per point can answer differently between calls, its reasons are hard to audit, and every call costs money. For triage that must be answerable, determinism and readability are features. If the dashboard uses a weighted score, that is the better choice and my objection does not apply to it.

## What the literature says

Tan, Merrill, Gupta, Althoff and Hartvigsen (NeurIPS 2024, Spotlight, arXiv:2406.16964) tested three LLM-based time-series forecasting methods. Removing the LLM component, or replacing it with an ordinary attention layer, did not lower accuracy and often raised it. The limit: the claim of the study is narrow, and the authors do not say an LLM will never be useful.

Ramesh and colleagues (Natural Hazards, 2025) compared WildfireGPT, a chatbot built on GPT-4 and RAG, with the tabular model TabNet on predicting Fire Radiative Power. TabNet reached an R squared of 0.405 and a MAPE of 2.97 percent. WildfireGPT reached an R squared of 0 and a MAPE of 171.6 percent. The authors conclude the chatbot is unsuited to quantitative forecasting. The limits: one study, a use outside WildfireGPT's design purpose, and an R squared of only 0.405 even for TabNet.

For a fair comparison, Gruver and colleagues (2023) report that LLMs can be competitive zero-shot forecasters on some datasets. That is from the literature and I did not reopen it. WildfireGPT was evaluated by its own authors on ten expert case studies, which is early evidence and not independent. So the evidence is mixed. What I did not find is an independent study showing that an LLM improves wildfire-handling decisions.

## What it would cost

The official pricing page on 14 November 2026 listed, per million tokens: Haiku 5.5 at 0.10 dollars in and 0.50 out (prompts up to 100 thousand tokens), Sonnet 5.5 at 2 dollars in and 10 out, and Opus 5.5 at 4 dollars in and 20 out. These are one provider's prices and can change.

My assumption, which you can replace: each point triggers one call with 1,500 tokens in (structured data) and 300 tokens out (a short narration), eight rounds a day.

| Scenario | Calls a day | Haiku a month | Sonnet a month | Opus a month |
| --- | --- | --- | --- | --- |
| A: all 4,072 points | 32,576 | about $293 | about $5,864 | about $11,727 |
| B: only the 134 P1 points | 1,072 | about $10 | about $193 | about $386 |

![Record card: the LLM cost scenarios and where the real cost sits](/img/arsip-abil-sudarman-karhutla-dashboard-llm-scoring-versus-weighted-score-the-cost-scenarios-and-the-evidence-ladder-timeline.webp)

If built as an agent with tool calls, tokens can be ten times higher, and so is the cost. I must be straight here, because it corrects my own first guess: the price of an LLM call is not the biggest problem in the narrow scenario. The cost argument has to move from price per call to two other things.

## The real cost

First, the cost of **proving** the benefit. Validation matches scores to real events, and it is the largest and least counted job. Second, the cost if the output is **wrong**. Beyond those sit the time of the person steering the AI, servers and map tiles, upkeep (SiPongi+ itself swapped the SNPP satellite for NOAA-21 in November 2026), the security of AI-written code, and who answers for it. "Without a single rupiah of budget" at best covers part of the second group.

## The evidence ladder

At the bottom is the demo. Above it come a technical test, validation against past events, a field pilot with metrics, and finally measured impact. The videos stand on the rung of the demo. That does not make them wrong. It makes them untested, and the burden of proof sits with whoever makes the claim.

## My assessment

As a design principle, the objection to an LLM scoring each point is strong, with strong but narrow evidence. As an accusation against this video it is weak, because the screen shows a weighted score, until the code is shown. "No evidence yet" is strong. It is not evidence that an LLM can never be useful.

## What I do not say

- **That the dashboard uses an LLM to score points.** The screen does not show that.
- **That an LLM has no use here.** Writing code, summarising field reports and translating technical warnings into plain language are reasonable uses, with a human check.
- **That my cost scenarios are a quote for any system.** They are arithmetic on my assumptions.

## Where I may be wrong

- **My token assumptions may be far off** for the real design.
- **Prices may have changed since 14 November 2026,** and other providers charge differently.
- **There may be evidence I did not find.** Not finding it does not mean it is absent, and I will revise if it appears.

## How to reach me

Abil Sudarman, ASSAI or anyone acting for either can write to [redacted] or use the contact details on . Corrections are welcome at any time.

## Right of reply and correction policy

A substantive response may be published alongside this article, subject to reasonable editing for privacy, safety and relevance. If reliable evidence shows a factual statement here is wrong, I will correct it promptly and note the change.
 #AbilSudarman #Karhutla #LLM #DevilsAdvocate #RightOfReply
