---
title: "Abhi Fabhian, ByteDance Southeast Asia: Hard-Coded Database Credentials in a Public GitHub Repository, What the Record Shows"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["abhi-fabhian"]
trimmed: false
draft: false
---
![Header illustration: a code file with a redacted password line and an open padlock](/img/arsip-abhi-fabhian-bytedance-hardcoded-database-credentials-public-github-what-the-record-shows-header.webp)

*A Case Record record about hard-coded secrets in public code, in a person who now works as a Solutions Architect. It separates what two screenshots show from what I infer, and it gives him a right of reply.*

**RAHMAT WIBOWO | 28 NOVEMBER 2026**

---

## Disclosure before anything else

I am not a neutral reader. In May 2026 three accusations about me were posted or re-posted on X, and in my assessment they came from an account of Abhi Fabhian. I wrote about that in [my hak jawab](/kasus/artikel/hak-jawab-reply-to-accusations-spread-on-x-may-2026). He is presumed innocent of anything alleged there. This post is **not** about that dispute. It is about one narrow, checkable engineering habit, and the dispute is the reason you should weigh my selection of it with care.

## Summary

- A public GitHub repository, whose name contains "awsome3" and whose committer shows as "fabhian", has an `app.js` that opens a connection to a Microsoft SQL Server database on Amazon RDS. The database user, password, host and database name are written **directly in the source file**. The last commit message reads "update db".
- A LinkedIn profile card for **Abhi Fabhian** lists him as **Solutions Architect at ByteDance**, full-time, hybrid, Southeast Asia, from October 2026.
- I have verified, by means I do not publish here, that the repository is his. That is my assessment, not something a reader can check from this post, and I say below how it could be wrong.
- Hard-coding a secret in a personal project is poor practice. It is **not**, in itself, a crime and it is not proof of anything about his employer.

## What the two screenshots show

1. **Profile card.** Name "Abhi Fabhian", title "Solutions Architect", an experience entry "Solutions Architect, ByteDance, Full-time, Oct 2026 to present, Southeast Asia, Hybrid".
2. **Source file.** A 107-line `app.js` (2.82 KB) in a public repository whose name contains "awsome3", commit message "update db". GitHub's public metadata shows the repository created on 9 February 2024 under an account named `rfa435`, and the commit made with the author name `rfabhian`, linked by GitHub to an account named `fabhian`. The first lines load Express and the `mssql` package. A `config` object then holds `user`, `password`, `server`, `database` and `port`, with `encrypt: false` in its options. The server value is an Amazon RDS hostname in the ap-southeast-1 region. The password is a short, simple string.

**What I have deliberately left out:** the password, the hostname, the database name, the repository URL and the account's profile picture. Repeating a live-looking credential would publish the very mistake I am describing, and I do not want anyone to be able to use it. I also did **not** try to connect to that database or test the credential. Doing so would be unauthorised access, whatever the file says.

## What the record does not show

- **Whether the credential ever worked, or still works.** The database may be deleted, its password changed, or the instance may not be reachable from the internet. I do not know.
- **Whether the data was real.** It may be an empty practice database.
- **When the commit was made.** The screenshot does not show a date, but GitHub's public record does: the commit was made on **11 February 2024**, roughly two years and eight months **before** the October 2026 role on his profile card. It is a single-line change, and the repository's last push is the same day. It therefore says nothing about his work at ByteDance, and I make no claim that it does.
- **Whether the repository is still public today.**
- **The basis of my identification.** The public metadata alone does not name him: the repository owner account and the commit author name use different spellings, and neither reads "Abhi Fabhian". I identify him through verification I do not publish. Only he can confirm or deny it, and the invitation to do so is below.
- **Anything about ByteDance.** Nothing here shows that the repository relates to his employer, that it uses employer data, or that ByteDance knew of it. This post accuses ByteDance of nothing. He is named with his employer only because his own public profile lists it.
- **Any link to AWS as an employer.** The repository name and the RDS hostname show that he used AWS services. They do not show that he works for AWS, and I do not claim it.

## Why it matters for a Solutions Architect

A Solutions Architect is paid to tell customers how to build safely. Secrets handling is one of the first things such a person is expected to teach, so a public example of the opposite is relevant to a professional reader, even when the code is a personal project. Three points, none of them a claim about his intent:

1. **A credential in source is a credential in history.** Deleting the line in a later commit does not remove it from earlier commits, forks or clones. The only safe response is to **rotate the secret**, then optionally clean the history.
2. **`encrypt: false`** sends the session, and the login, without transport encryption by the driver's own setting. For a database reachable over the internet that is a second weakness on top of the first.
3. **The cost of the fix is tiny.** AWS itself offers Secrets Manager and Systems Manager Parameter Store for this, and environment variables are the minimum. GitHub also offers secret scanning and push protection. Not using any of them in a public file is a choice, or an oversight, and either is worth noting.

The fair counterpoint: many engineers have committed a secret early in their careers, and some have done so in throwaway code. A single old file does not define a person's current competence. I record it because it is public, specific and checkable, and because he can answer it.

## How to avoid the same mistake

1. Never write a password, key or token in source. Read it from the environment or a secrets service at runtime.
2. Add `.env` to `.gitignore` **before** the first commit, and commit a `.env.example` with fake values.
3. Turn on push protection and secret scanning in the repository settings.
4. If a secret was ever committed, **rotate it first**. Then rewrite history if you wish.
5. Do not expose a database port to the whole internet. Restrict the security group and use TLS.
6. Use a least-privilege database user, not `admin`.

## Where I may be wrong

- My verification may be mistaken, and the repository may belong to someone else. The public metadata alone does not settle it.
- The repository is from 2024 and may be a course exercise with a dead database.
- I may be reading too much into one file. A screenshot is a slice.
- My dispute with him may colour what I chose to look at. I have tried to say only what the images show.

## Right of reply and correction policy

Abhi Fabhian is invited to send a response, correction or added context, for example that the repository is old, that the credential is dead, that the account is not his, or that it has since been fixed. A substantive response may be published alongside this article, subject to reasonable editing for privacy, safety and relevance. If reliable evidence shows that any factual statement here is wrong, or that the identification is mistaken, I will correct it promptly and note the change. If he removes or rotates the credential, I will say so here. Requests to remove personal data will be considered in good faith.

This post is my account and my opinion. It is not a finding by any court, regulator or employer.
 #AbhiFabhian #ByteDance #GitHub #SecretsManagement #RightOfReply
