---
title: "ISO 27001 vs SLA: What a Certificate and a Contract Each Say About Uptime (Alfian, IDCloudHost)"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["alfian-pamungkas-sakawiguna"]
trimmed: false
draft: false
---
![Header illustration: ISO 27001 versus SLA, and who actually promises the uptime](/img/arsip-iso-27001-vs-sla-what-a-certificate-and-a-contract-each-say-about-uptime-alfian-idcloudhost-exchange-header.webp)

*An ISO 27001 certificate and an SLA are often mixed up when a certified provider goes down. This explainer grew out of a Threads exchange on 26 November 2026 with the account alfian.saka, which I identify as Alfian Pamungkas Sakawiguna of IDCloudHost. It stands on its own, and nothing in it is a statement about IDCloudHost's service. It is my reading of the standard and of how SLAs work, not legal or audit advice.*

Other posts in this series: [the Threads reply and the post that became "Post not available"](/kasus/artikel/alfian-sakawiguna-idcloudhost-threads-reply-on-iso-and-uptime-and-a-post-not-available-what-the-record-shows) and [how I link the Threads account to the LinkedIn profile, and right of reply](/kasus/artikel/alfian-sakawiguna-idcloudhost-how-i-link-the-threads-account-to-the-linkedin-profile-and-right-of-reply). Versi Indonesia: [ISO 27001 vs SLA, apa kata sertifikat dan kontrak tentang uptime](/kasus/artikel/iso-27001-vs-sla-apa-kata-sertifikat-dan-kontrak-tentang-uptime-pertukaran-alfian-idcloudhost).

## The short answer

An ISO/IEC 27001 certificate tells you that an independent auditor found a company running an information security management system (ISMS) to the standard. An SLA tells you what service level the provider promises you, how it is measured, and what you get if it is missed. Only the SLA carries an uptime number.

| | ISO/IEC 27001 certificate | SLA |
|---|---|---|
| What it is | The result of an independent audit | A term of the contract between provider and customer |
| What it covers | A documented risk assessment, chosen controls, internal audit and management review, run consistently | A measured service level, how it is measured, and the remedy if it is missed |
| Does it set an uptime number? | No | Yes, for example 99.9% a month |
| What you get if service fails | Nothing contractual, unless the contract says so | Usually a remedy such as a service credit |

## What 99.9% means in minutes

| Monthly uptime promised | Downtime allowed in a 30-day month |
|---|---|
| 99% | about 7.2 hours |
| 99.9% | about 43 minutes |
| 99.99% | about 4.3 minutes |

A 30-day month has 43,200 minutes. One tenth of one percent of that is 43.2 minutes. A provider that promises 99.9% has not broken the promise by being down for 40 minutes.

## What ISO 27001 does say about availability

In my Threads reply I wrote that ISO certification has "nothing to do" with a system being up or down. That is slightly too strong.

ISO/IEC 27001 treats availability as one of three properties of information security, alongside confidentiality and integrity. The 2022 edition of its Annex A includes controls that bear on keeping a service running: capacity management (8.6), information backup (8.13), redundancy of information processing facilities (8.14) and ICT readiness for business continuity (5.30). A certified provider has had to assess its risks, decide which controls apply, document them and run them consistently, and an auditor has checked that.

What the certificate does not do is set a number. It does not say 99.9%, and it does not promise it. It is also an audit of a management system, with periodic follow-up audits. It is not a live reading of the servers.

So two statements are both wrong:

- "A certificate guarantees uptime."
- "A certificate has nothing to do with uptime."

A fair statement sits between them. A company that has to document and audit its backup, redundancy and capacity controls can be expected to cope with failures better than one that does not. That is an expectation, not a promise.

## What an outage at a certified provider shows, and what it does not

An outage does not show that the certificate is worthless. It also does not show that the provider broke its certification. Outages happen to certified and uncertified providers alike. The Threads post I replied to makes much the same point, and on that point it is right.

To judge a particular outage, read three things: the SLA, the incident report, and whether the remedy was paid.

## How to read a hosting SLA

1. **The number and the window.** 99.9% of what period? A month is common. A year hides a long outage.
2. **What counts as downtime.** Full outage only, or partial too? Measured from where?
3. **The exclusions.** Scheduled maintenance, events outside the provider's control, and problems caused by the customer are commonly excluded. Read how long the maintenance windows may be.
4. **How to claim.** Is there a deadline, and is the credit automatic or on request?
5. **The remedy and its cap.** Service credits are usually a share of the monthly fee, and often the only remedy.
6. **Who measures.** The provider's monitoring or yours. If only the provider's, ask how you can check it.

## Limits of this post

I did not have the text of the standard in front of me. The control numbers come from published guidance on the 2022 edition, and the standard itself is the authority. The downtime table is simple arithmetic. This explainer does not say anything about the uptime or the SLA of any provider, IDCloudHost included, and it is not audit or legal advice.

## References

- ISO/IEC 27001:2022, *Information security, cybersecurity and privacy protection: Information security management systems, Requirements*. https://www.iso.org/standard/27001
 #AlfianSakawiguna #IDCloudHost #FairRecord
