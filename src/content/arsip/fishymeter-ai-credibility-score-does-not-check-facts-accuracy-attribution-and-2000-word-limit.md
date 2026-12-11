---
title: "Fishymeter.ai: A Credibility Score That Does Not Check Facts, Accuracy, Attribution and the 2,000-Word Limit"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["fishymeter-ai"]
trimmed: false
draft: false
---
![Header illustration: a document cut at 2,000 words with the lower part marked as not scored](/img/arsip-fishymeter-ai-credibility-score-does-not-check-facts-accuracy-attribution-and-2000-word-limit-header.webp)

*What the Fishymeter.ai credibility score measures and what it does not, read from its own Methodology. Fishymeter.ai is built by Purnaresa Yuliartanto. This post covers four limits the Methodology states or implies, and gives small fixes.*

**RAHMAT WIBOWO | 29 NOVEMBER 2026**

---

## Disclosure

I am in a dispute with people connected to AWS Indonesia, documented elsewhere on this site, and I am not a neutral writer. Weigh this accordingly. Everyone named here is presumed to have acted in good faith, and building a product alone, then publishing its methodology, deserves respect.

## 1. Accuracy is the model's belief, not verification

The Methodology says there is no external fact-check: accuracy is judged on "what the model knows", and if the model holds an incorrect belief it may rate a false claim as accurate. Claims made after the model's knowledge cutoff cannot be assessed. The product's tagline invites users to check credibility before trusting a piece. A reader may reasonably take "credibility" to include fact-checking, which this score does not.

**Fix:** rename the dimension, for example "consistency with model knowledge", or add retrieval-based checking.

## 2. Attribution rewards the presence of references

Without a web lookup, a numbered reference is credited whether or not the link exists or supports the claim. One public catch is credited for "numbered references [1]-[12] tied to AWS documentation". I did not check whether each one resolves, and the score does not either.

**Fix:** resolve links and DOIs and match quotes before awarding credit.

## 3. Transparency rewards self-declaration

A byline, a date, "AI-assisted" or "this is my opinion" raise the score. They are easy to add to any text. Goodhart's law applies: once a criterion is published, it can be gamed.

## 4. Only the first 2,000 words are scored

Content longer than 2,000 words is truncated, and the score reflects the beginning only. The catch page shows a word count, but I did not see an explicit "N words were not scored" notice.

![Diagram: a document truncated at word 2,000, with the remainder not scored but the label still shown](/img/arsip-fishymeter-ai-06-truncation-2000-en.webp)

A credible opening followed by a false or harmful passage after word 2,000 would still be shown with the label earned by the opening.

**Fix:** show "N of M words scored" next to the label, or score long documents in sections.

## Other limits the Methodology shows

- **One scorer, one pass,** with no ensemble and no uncertainty interval. Scores are rounded to multiples of 5 and cluster in the public feed.
- **No published validation.** Version 1.1 says three definitions were sharpened to fix scoring that was too harsh in predictable ways. I found no benchmark against human raters or known misinformation.
- **Images and PDFs are "read as-is":** no image forensics, provenance data or reverse image search. The home page's promise to check "any image" is broader than that.
- **Sources are deleted after 30 days,** while scores and explanations remain, so old scores cannot be reproduced or audited.

## What is good

The Methodology states most of these limits openly. That candour is rare and is why this post can cite its own text.

## What I cannot show

- **That any score is wrong in practice.** I did not submit content to the analyzer.
- **That the owner has not already planned these changes.**
- **That AWS Indonesia has any role in these design choices.**

## Right of reply

Purnaresa Yuliartanto and AWS Indonesia are invited to send a response, correction or context. I will publish it in full beside this post and correct anything shown to be wrong. Reach me through .

*This is my own assessment, not legal or security-audit advice.*
 #PurnaresaYuliartanto #FishymeterAI #AWSIndonesia #LLMEvaluation #RightOfReply
