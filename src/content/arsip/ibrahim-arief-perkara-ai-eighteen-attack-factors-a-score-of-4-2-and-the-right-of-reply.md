---
title: "Ibrahim Arief and Perkara AI: Eighteen Attack Factors, a Score of 4.2, and the Right of Reply"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["perkara-ai","ibrahim-arief"]
trimmed: false
draft: false
---
![Header illustration: eighteen dots in six clusters, ten filled and eight outlined, beside the score 4.2 out of 10](/img/arsip-ibrahim-arief-perkara-ai-eighteen-attack-factors-a-score-of-4-2-and-the-right-of-reply-header.webp)

*Ibrahim Arief and Perkara AI: eighteen attack factors from public material, ten rated high, a score of 4.2 of 10, the best counterargument and how to reply.*

Part 7 of 7. Start at [the answer-first post](/kasus/artikel/ibrahim-arief-nadiem-makarim-perkara-ai-two-appeals-two-directions) if you arrived here first. This post sums up my October report on Perkara AI and says how to answer it.

An attack factor is a design or governance gap that could be exploited, or that defeats a promise the product makes. It is not proof that anyone has attacked. From public material alone I found eighteen, ten rated high and eight medium. I tested no system, opened no app and tried no access. I lead a technology company that could be seen as similar to Perkara AI and I am in a separate dispute with Ibrahim Arief (Ibam), so this is not a neutral review. Nearly all of it can be closed by decisions rather than new technology.

## The eighteen, in six groups

High means rated high risk and medium means rated medium risk in the October report. The numbers are that report's own factor numbers.

| Group | Factors | In one line |
|---|---|---|
| Doors and access | 01 high, 15 medium | The app's address shows on marketing material, and a technology scanner detected React, Firebase and Cloudflare. Every visible door is attack surface, the whole set of points an attacker can touch. The Security page does not mention multi-factor authentication, single sign-on, certification, independent penetration testing or an incident procedure. |
| Norms and legal system | 03 high, 16 medium, 17 high | The list of file types holds case documents only. A defender in a civil-law system works from norms, not precedent. Vindica for the United States and Perkara for Indonesia sit behind one door. |
| Data and jurisdiction | 04, 06, 07, all high | Files promised to be confidential run on a public cloud. The US CLOUD Act reaches US providers wherever the data is stored. "Stored in Indonesia" answers data at rest, not data in use while a model reads it. |
| Trial features | 08 high, 09 medium, 10 medium | Speaker recognition from voiceprints is biometric data, and as I read Supreme Court Regulation 5 of 2020, recording a hearing needs the judge's permission. A confidence score of 89 to 98 percent with no calibration against ground truth invites automation bias. A reported analysis of a 30-page witness file in about an hour sits against a claim of working while the hearing runs. |
| Ethics and governance | 02 medium, 11 high, 13 medium, 14 medium | Taking the defence side is legitimate. The question, as reported, is two opposing parties using one vendor, the defence paying and the prosecution free, so a defender may ask about a Chinese wall, the strict separation of one party's information from the other's. Prompt injection means hidden instructions in a document. AI output is a working lead, not evidence, and the chain of custody breaks if machine text replaces the original file. |
| Business and ownership | 05 high, 12 medium, 18 high | A reported US incorporation to be verified, dependence on one person (key-man risk), and a Perkara AI trademark that, on a database screenshot of 21 October, was recorded under an individual's name and not a company's, and was still in its announcement period. |

## The score

| Reviewer role (from outside) | Weight | Score |
|---|---|---|
| CTO | 25% | 5.2 |
| CEO | 30% | 4.4 |
| CRO | 30% | 3.2 |
| Attacker's view | 15% | 4.0 |
| Combined | | 4.18, rounded to 4.2 out of 10 |

0.25 x 5.2 + 0.30 x 4.4 + 0.30 x 3.2 + 0.15 x 4.0 = 4.18. I read this as a conditional pass with major corrections. It is an outside assessment on public material, not an audit and not a penetration test. The score can rise: if a control I list as not stated exists and is shown, the number changes.

## The repair path

| Within | What |
|---|---|
| 30 days | Invitation-based access instead of open sign-up. A limited-beta label on public material. A list of storage regions and data sub-processors. Mandatory multi-factor authentication and an incident-notification procedure. The trademark moved to the contracting legal entity. |
| 90 days | A versioned Indonesian norm corpus, with US case law kept separate. A Chinese wall and rules for prosecutors. A third-party penetration test with a public summary. A clear Indonesian entity and PSE registration. |
| 180 days | Client-held encryption keys (CMEK or EKM). An on-premise option for the most sensitive case class. The confidence score calibrated against labelled ground truth. An ethics board of advocates, retired judges and victims. |

## The strongest counterargument

I should test my own case, so here is the best one against it.

1. The problem is real. Defenders, small ones especially, face a state with far more resources, and a defendant who builds his own tool shows how real the need is.
2. Many design decisions are right.
3. Criminal case files are generally not state secrets, and no rule requires a private business to run its own physical servers.
4. Most gaps may already be closed behind the scenes. What is missing is public evidence, which is why the score has room to rise and the right of reply is open.

A student write-up from the Berkeley Law AI Initiative (23 November, read through a page summary) says the tool was built in about six weeks during city detention, hallucinated at first, was weak in Indonesian, and mapped 8,900 witness statements. Those impact claims come from Ibam without independent verification, and the piece's note that the Supreme Court was still pending is out of date after 30 November. I use it as the other side's best case, not as verified fact.

## What I did not check or find

- The first-instance, appeal and cassation judgments.
- The full text of the Kompas archive article, the paid Tempo article and the e27 article.
- Whether the outputs shown in the 19 July posts are accurate.
- Whether the same judge sat on both appeal panels; the surname is spelled two ways.
- Whether Ibam's side asked for extra witnesses on appeal, and whether Nadiem Makarim's team used AI.
- Whether all five judges agreed that Ibam took no benefit.
- Either side's appeal memorandum, the exact date of Nadiem Makarim's first-instance verdict, and the cassation outcome for Nadiem Makarim.

"Not found" means not in the sources I read. It does not mean it did not happen.

## Limits and right of reply

This is an outside assessment on public material. Some articles were read through summaries and several are paid, and the official texts of cited rules need to be checked before anyone quotes them. The score and the factor ratings are my judgments, not findings of fact. The presumption of innocence applies to everyone named while a verdict is not final and binding, and I am not a lawyer.

Three kinds of reply would change this series. First, from the Perkara AI team or Ibrahim Arief: show which of the unnamed controls exist and publish them. Second, a labelled test with a published error rate ([post 5](/kasus/artikel/ibrahim-arief-perkara-ai-not-proven-is-not-failed-three-positions-six-traps-and-the-evidence-ladder) explains why that matters most). Third, from counsel or anyone who has read the full judgments: corrections to any figure, date or wording. A substantive reply is published as written, edited only for privacy, safety and relevance. If reliable evidence shows a statement here is wrong, I will correct it and note the change.
 #IbrahimArief #PerkaraAI #AttackFactor #LegalAI #RightOfReply
