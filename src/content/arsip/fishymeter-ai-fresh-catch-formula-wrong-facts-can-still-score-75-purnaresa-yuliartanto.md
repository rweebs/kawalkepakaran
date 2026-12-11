---
title: "Fishymeter.ai: Content with Accuracy 0 Can Still Score 75 and Earn \"Fresh Catch\", the Formula Explained"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["purnaresa-yuliartanto","fishymeter-ai"]
trimmed: false
draft: false
---
![Header illustration: a score bar chart where accuracy 0 still reaches 75 and a Fresh Catch label](/img/arsip-fishymeter-ai-fresh-catch-formula-wrong-facts-can-still-score-75-purnaresa-yuliartanto-header.webp)

*A walk through the published scoring formula of Fishymeter.ai, built by Purnaresa Yuliartanto, using only arithmetic on public numbers. It shows how a piece rated fully wrong can still receive a good label, and what would fix it.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Disclosure

I am in a dispute with people connected to AWS Indonesia, documented elsewhere on this site, and I am not a neutral writer. Weigh this accordingly. Everyone named here is presumed to have acted in good faith, and building a product alone, then publishing its methodology, deserves respect.

## The published formula

The Methodology v1.1 document on Fishymeter.ai states the overall score as a weighted sum, rounded to the nearest multiple of 5:

**overall = 0.25 accuracy + 0.20 attribution + 0.15 consistency + 0.15 bias + 0.15 transparency + 0.10 originality**

Labels: 90-100 is A "Rare Catch", 75-89 is B "Fresh Catch", 60-74 is C "Yesterday's Catch", 40-59 is D "Dead Fish", 0-39 is F "Rotten Fish".

The Methodology also says that if the facts are wrong, the rest does not save the piece, and that an A needs strong accuracy and attribution.

## What the arithmetic gives

Take a piece whose other five dimensions all score 100.

| Accuracy | Overall | Label |
|---|---|---|
| 100 | 100 | A, Rare Catch |
| 60 ("Mixed") | 90 | A, Rare Catch |
| 40 | 85 | B, Fresh Catch |
| **0** | **75** | **B, Fresh Catch** |
| 0, and attribution 0 as well | 55 | D, Dead Fish |

![Bar chart of the formula: accuracy 0 still gives 75, a Fresh Catch](/img/arsip-fishymeter-ai-03-formula-gaming-en.webp)

The weights add up so that the other five dimensions are worth 75 points. Accuracy is worth at most 25. So a piece judged entirely wrong starts at 75, which is already a B.

I also recomputed a real public catch from its displayed dimensions (75, 75, 90, 60, 90, 70). The result is 76.75, rounded to 75, the same as the displayed score. The formula is applied exactly as published, which is the reason the result above is reliable.

## Why this matters

The formula contradicts the two claims the Methodology makes about itself. There is no veto rule and no cap on the label when accuracy is low. A reader sees "Fresh Catch" and a letter grade, not the dimension that was zero.

## Is this realistic?

It needs the other dimensions to be high for content that is wrong. That can happen: a well-written, well-referenced, signed and honest-sounding piece can still be factually mistaken, and the Methodology says transparency and attribution are credited on their own. I did not find or test such a case. This is a property of the formula, not an accusation about any real piece.

## What would fix it

1. **Gating.** If accuracy is below 60, cap the maximum label at D.
2. **Min or geometric aggregation.** Let the weakest dimension pull the score down instead of averaging it away.
3. **Show the weak dimension next to the label,** so a reader cannot miss it.

Fixes like these are cheap, and the owner can adopt them without changing the product's idea.

## What I cannot show

- **That any real piece was wrongly graded** because of this. I show the formula, not a victim.
- **That the owner is unaware.** The Methodology is public and candid about other limits.
- **That AWS Indonesia is connected to the formula.** I have no evidence of that.

## Right of reply

Purnaresa Yuliartanto and AWS Indonesia are invited to send a response, correction or context. I will publish it in full beside this post and correct anything shown to be wrong. Reach me through .

*This is my own assessment, not legal or security-audit advice.*
 #PurnaresaYuliartanto #FishymeterAI #AWSIndonesia #AIScoring #RightOfReply
