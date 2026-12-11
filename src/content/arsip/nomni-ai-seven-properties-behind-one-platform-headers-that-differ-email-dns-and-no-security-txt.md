---
title: "Nomni AI: Seven Properties Behind One Platform, Headers That Differ, Email DNS and No security.txt"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["nomni-formerly-liven"]
trimmed: false
draft: false
---
![Header illustration: one central circle joined to seven smaller circles, with the words 7 properties and one platform](/img/arsip-nomni-ai-seven-properties-behind-one-platform-headers-that-differ-email-dns-and-no-security-txt-header.webp)

*Nomni AI says "one platform", but from outside I count at least seven properties with different security headers; the main site and the product console send few, SPF and DMARC are in monitoring mode, and there is no security.txt or public status page.*

Part 8 of 9. Start at the [answer-first post](/kasus/artikel/nomni-ai-a-visitor-review-thirteen-mismatches-twenty-findings-and-what-holds-up) if you arrived here first. This post covers architecture, headers, DNS and openness: A-01 and A-02 on the properties and the platform, S-02 and S-03 on response headers, S-04 on email DNS, S-05 and E-04 on openness, S-07 on where the legal text lives and S-10 on what I did not test. Everything here is read from public responses. I did not log in or open anything beyond what any visitor receives.

Method: a clean Chrome profile, no login, no forms, no question sent to the AI assistant, read on 10 December 2026. Details are in [Part 9](/kasus/artikel/nomni-ai-scorecard-5-10-out-of-10-four-scenarios-what-holds-up-and-the-right-of-reply).

## Who wrote this

I am a party to a labor dispute with PT Nomnie Technologies Indonesia, the company that runs Nomni AI and was formerly called Liven. A demand letter (somasi) is dated 1 July 2026, and on 8 September 2026 I filed a complaint at Polda Metro Jaya. My side is told in [the case summary](/kasus/artikel/rahmat-wibowo-vs-pt-nomnie-technologies-indonesia-nomni-ai-formerly-liven-love) and [the complaint post](/kasus/artikel/i-filed-a-police-complaint-against-nomni-ai-heres-what-happened). So I am not a neutral reader. This review uses public pages only, with no internal document and nothing from the dispute, and it should be judged on what the screenshots show, not on who wrote it.

## What holds up first

A fair security reading starts with the good. I searched 20 JavaScript modules and four pages for 14 kinds of secret, among them cloud keys, tokens, webhooks, JWTs and private keys, and found none. The main site sends HSTS for one year and nosniff. Email and a DMARC record exist. The help centre sends a Content-Security-Policy, X-Frame-Options DENY and a Referrer-Policy. The robots.txt file opens every page and points only at the sitemap, so it leaks no hidden paths. My honest reading is that there is no urgent hole, and a lot of small things that pile up.

## A-01: "One platform" and at least seven properties

The site sells one platform. From outside I count at least seven properties: the marketing site on Framer, the product console on an alias of another domain behind Cloudflare, the help centre on Intercom, content and files on HubSpot, a store on Shopify, legal documents on ClickUp, and the old brand domain that redirects. Email runs on Google and DNS on Route 53. What sits behind the console, such as databases, hosting and data paths between properties, I did not guess.

That is normal for a company formed from several products. What is less visible from outside is an ownership map and a single security baseline, because the headers differ widely.

| Host | Content-Security-Policy | X-Frame-Options | Referrer-Policy | HSTS |
|---|---|---|---|---|
| Main site (Framer) | none | none | none | 1 year, no includeSubDomains or preload |
| Console (Cloudflare) | none | "ALLOW-FROM *" | strict-origin-when-cross-origin | 1 year, no includeSubDomains or preload |
| Help centre (Intercom) | present | DENY | strict-origin-when-cross-origin | 180 days with includeSubDomains and preload |

The Shopify store is also strict. Permissions-Policy appeared on none of the hosts I checked. Security standards seem to be set by each vendor, not by one internal policy. **Best defence:** that is the direct result of choosing the right vendor for each function.

## S-02 and S-03: The main site and the console

These are two ordinary HEAD requests, one per host, copied as they came and only sorted to the security headers.

![Two terminal captures of response headers: the main site with HSTS and nosniff and a list of absent headers, and the console host with an x-frame-options value of ALLOW-FROM star circled in red](/img/arsip-nomni-ai-ev-headers.webp)

*S-02 and S-03: HEAD responses of the main site (left) and the console host (right). The value "ALLOW-FROM *" is circled. Screenshot from my review of the public page, 10 December 2026.*

The main site has HSTS for one year and nosniff, and no Content-Security-Policy, X-Frame-Options, Referrer-Policy or Permissions-Policy. The console, which is the product login page, sends X-Frame-Options with the value "ALLOW-FROM *". That value is obsolete and ignored by modern browsers, so protection against clickjacking is practically absent, and the console sends no Content-Security-Policy either.

An important limit: I read the headers of one request. I did not open the login page further, did not try to sign in and did not test clickjacking. The real impact depends on whether the page holds any sensitive action, which I do not know. **Best defence:** the platform limits header control on the marketing site, and that site holds no session. For the console the fix is one line, replacing ALLOW-FROM with a frame-ancestors rule that names the origins allowed to embed it. With 30 outside hosts and a tag manager (see [Part 7](/kasus/artikel/nomni-ai-trackers-before-consent-thirty-outside-hosts-and-a-privacy-policy-that-names-fewer)), a Report-Only content policy is a realistic start.

## S-04: Email DNS in monitoring mode

Read from public DNS through the 1.1.1.1 resolver:

- Mail (MX) is active and points to Google.
- SPF names Google and HubSpot but ends in `~all`, a softfail, which means mail that claims to come from the domain can still be accepted.
- DMARC exists but is `p=none`, which only monitors, and it has no reporting address, so nobody receives the results.
- There is no CAA record and no DNSSEC.
- I could not check DKIM from outside without the selector name.

The domain is moving between the Nomni and Nomnie spellings, and the site's own FAQ asks "Will I start receiving emails from a new address?". In a rebrand, customers expect mail from new addresses, so sender authentication matters more than usual. **Best defence:** these are common starting settings, and DMARC must be raised in steps so that legitimate mail is not blocked.

## S-05 and E-04: Openness about security and status

The standard path for reporting a vulnerability, security.txt under RFC 9116, returns 404, and there is no security page. PCI DSS, ISO 27001 and SOC 2 appear on none of the 81 pages I read, although the product processes restaurant payments. The privacy policy mentions "regular security testing, monitoring and audits" without a reference. Uptime claims of 99.9% to 100% (see [Part 3](/kasus/artikel/nomni-ai-four-uptime-numbers-a-contract-with-none-a-75-percent-card-that-says-90-and-a-pricing-page-without-prices)) come with no public status page I could find: the status subdomain does not exist and the site links to no status page.

**Best defence.** A payments partner may be certified and named in the contract, and a status page may be shared only with customers. What is missing is public evidence on the site. The fix is cheap: one security.txt, and one security page that names certified partners and a reporting address.

## S-07: Legal text inside a vendor document frame

The Privacy Policy, Terms, Disputes page, Master Service Agreement and the Menulog notice are loaded through a ClickUp document inside a frame. In the screenshots the "Get ClickUp Free" interface shows, and one page shows an error (see Part 4).

**Best defence.** The legal team can update text without waiting for a site release. The consequences: a change to legal text happens without a release and without version history on the site side, search engines and archives may not read the frame's content, and anyone with edit rights to the document changes the legal text that is live. Access control and audit trail in ClickUp are not visible from outside, so I mark them as unknown.

## S-10 and what I did not test

The site offers "Ask AI about Nomni" and claims "Nomni Voice" and "Nomni AI". Sending a question to the assistant is an interaction beyond reading pages, so I did not do it. Its behaviour, including invented answers, prompt injection and leakage of context, is untested, and only an independent test can close that. I also did not test clickjacking on the console, authentication, authorisation or API endpoints, and no finding behind the console is in my numbers.

## What would settle it

Four answers only the owner has: whether the console's login page holds any sensitive action and whether its headers can be changed, who owns the property map and when old portals retire, who publishes tags and edits the legal documents, and whether a status page exists for customers. Cheap fixes: security.txt and a security page, a frame-ancestors rule on the console, staged SPF and DMARC, and a Report-Only content policy.

## What I did not say

- That the console is vulnerable to clickjacking. I read one header and tested nothing.
- That anyone could spoof the company's email today. I read the records, not how receivers treat mail.
- That the company lacks security certifications. I only found none stated on the site.
- That any of this was exploited. Nothing here involves an attempt on any system.

Next: [the scorecard, what holds up, what I did not say and the right of reply](/kasus/artikel/nomni-ai-scorecard-5-10-out-of-10-four-scenarios-what-holds-up-and-the-right-of-reply).

Indonesian edition: baca dalam bahasa Indonesia.

## Right of reply

Nomni AI, PT Nomnie Technologies Indonesia and anyone who works there can write to [redacted]. If a number, quote or label above is wrong, or has a reason I could not see from outside, send the page or document that shows it. I will correct the post, say what changed, and add the reason beside the finding. If you fix something, tell me the date: I will note the fix and leave the finding in place, so the record shows what was there and when it changed.

#NomniAI #PTNomnieTechnologiesIndonesia #RightOfReply
