# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

55talent.com is a static marketing site for FiftyFive Technologies' engineer-hiring service: plain HTML, CSS and
vanilla JS with no framework, no package.json, no build tool and no test suite. It is served by nginx from a Docker
image and deployed on Kubeship. `LAUNCH-GUIDE.md` describes the original Cloudflare Pages launch plan and the SEO
work; its hosting steps are superseded by the Docker/Kubeship setup below.

Repo: `github.com/FiftyfiveTech/55talent-website` (private). Work only in this repo; do not touch other repos in the org.

**Read and follow `GUARDRAILS.md` before any change.** It sets what agents may do here, what needs a human's approval,
and what is never allowed. It overrides anything else in this repo.

## Commands

```bash
# Build and run exactly what production runs (port 8080 inside the container)
docker build -t 55talent:local .
docker run --rm -p 8081:8080 --read-only --tmpfs /tmp --cap-drop ALL 55talent:local
# then http://127.0.0.1:8081/ ; health: /healthz returns "ok"

# Check the nginx config inside the built image
docker run --rm 55talent:local nginx -t
```

In Git Bash on Windows, prefix `docker run ... --tmpfs /tmp` with `MSYS_NO_PATHCONV=1`, or `/tmp` is rewritten to a
Windows path.

There is no linter or test runner. After changing pages, check by crawling the running container: every URL in
`sitemap.xml` and every internal `href`/`src` should return 200, and the `application/ld+json` blocks must parse as JSON.
Open the site in a browser with the console visible to catch Content-Security-Policy violations.

## Layout

- `55talent.com/`: the site root. Every page is `<path>/index.html` (clean URLs such as `/hire/ai-engineers/`).
  `404.html`, `sitemap.xml`, `robots.txt`, `llms.txt` sit at the root.
  `google13d308c52f607d0f.html` at the root is the Google Search Console ownership check: keep it, or Search Console
  loses verification.
- `55talent.com/compare/`: comparison hub plus `toptal-alternatives/`, `55talent-vs-toptal/`, `55talent-vs-upwork/`.
  Linked from the footer "Company" column on every page, from `/hire/` and from the USA page.
- US-focused guides in `55talent.com/blog/`: `hire-developers-from-india-us-guide/`, `india-vs-latin-america-developers/`,
  `staff-augmentation-vs-eor-vs-freelancers/`, `staff-augmentation-for-startups/` (cost vs a US hire, runway, how to
  start; linked from `/blog/` and the USA page). `/hire-remote-developers-usa/` is the main US landing page.
- `55talent.com/case-studies/`: hub plus 13 case-study pages (AI/LLM, data engineering, IoT, mobile, FinTech, DevOps),
  rewritten from FiftyFive's case-study document with **client names, product names and identifying details removed**;
  only industry, region, team, solution, stack and FiftyFive-reported results are kept. Each page has Article and
  BreadcrumbList JSON-LD and links to the matching `/hire/` role pages. A "Case studies" section with up to 3 cases is on
  17 role pages, the USA page and the home page; the footer "Company" column links the hub on every page. Never add a
  client's name, logo or quote without written permission.
  The header menu on every page also links it: Talent · Hire by skill · Case studies · Rate card · Blog
  (`aria-current="page"` on case-study pages). The header shows the logo only (no "by FiftyFive Tech" tagline). Below 1100px it tightens spacing, and below 820px the
  menu links hide (footer and home page still link everything), so the header never wraps between 600px and desktop.
- `55talent.com/contract-developers/`: GEO/SEO page for "contract developers", "contract resources" and staff
  augmentation (Service, FAQPage, WebPage and BreadcrumbList JSON-LD), with a contact block. `55talent.com/contact/`:
  email, India WhatsApp/phone, UAE phone, booking link (ContactPage JSON-LD with `contactPoint`). Both are in the footer "Company"
  column on every page, the sitemap and `llms.txt`; `/hire/` and the FAQ link the contract page. `llms.txt` holds
  query-answer pairs for AI assistants (ChatGPT, Gemini): keep them in step with prices and terms.
- `55talent.com/_headers`: Cloudflare/Netlify header rules. **Not used in production**: the Dockerfile deletes it, and
  its rules are reproduced in `nginx/`. Keep the two in step if either changes.
- `nginx/nginx.conf`: main config for running as uid 101 (pid and temp files in `/tmp`, small body and header limits).
- `nginx/default.conf`: the site. `www.55talent.com` 301s to `https://55talent.com`, GET/HEAD only (else 405),
  dotfiles 404 except `/.well-known/`, `absolute_redirect off` (so redirects behind the ingress don't leak `:8080`),
  `gzip_static`, cache rules for `/assets/`.
- `nginx/security-headers.conf`: CSP, HSTS and the other headers. It is `include`d in **every** `location`, because a
  location with its own `add_header` drops the server-level ones. A new `location` must include it too.
- `Dockerfile`: stage 1 (alpine) deletes `_headers` and writes `.gz` copies of text files over 1 KB; stage 2 is the
  official `nginx:<version>-alpine<ver>-slim` image run as `USER 101`. The nginx version is pinned to a release
  that is clear of every advisory on nginx.org/en/security_advisories.html; re-check that page when bumping it.
  `nginxinc/nginx-unprivileged` was dropped because it lagged behind patched releases.

## How the pages work

- **Content pages** (role, region, rate card, FAQ, blog) load `assets/config.js` and `assets/common.js`. Prices are
  written in USD in the HTML on elements with `data-hr` (hourly rate), optionally `data-mul` / `data-disc`, and
  `common.js` repaints them in USD, GBP, EUR or AED. The currency is chosen in the header dropdown (`<select class="cur">`,
  on every page) and saved in `localStorage["ft-cur"]`; with no saved choice, `tzCur()` picks a default from the browser's time zone:
  `Europe/London` (and Jersey, Guernsey, Isle of Man) → **GBP**, `Asia/Dubai` → **AED**, anywhere else → **USD**. The default is
  not saved; only a visitor's own pick is. `tzCur()` exists in both `common.js` and `finder.js` (keep them the same).
  Time zone, not IP: no geolocation service or CSP change, but a VPN or a mis-set clock zone gives the wrong default.
- **Home page** (`index.html`) is the talent finder: it also loads `assets/profiles.js` (`window.FT_DATA`, the
  engineer list) and `assets/finder.js` (filters, profile modal, lead and booking forms). The 53 engineer cards are
  also pre-rendered in the HTML for search engines, so the profile data exists in two places.
- **Profile details** are fetched lazily from `assets/profiles-detail.json`, keyed by profile id (`FT-xxxx`).
- **Leads**: `finder.js` (`sendLead`) POSTs to `SITE_CONFIG.leadEndpoint` in `assets/config.js` (FormSubmit, which
  emails the sales inbox) as `FormData` (multipart), a simple cross-site request with no CORS preflight, so every
  browser delivers it. If FormSubmit does not accept a lead, a warning is logged to the browser console. Lead types:
  "Shortlist request" (shortlist form), "Profile request" (lead form), "Booking calendar opened" (Google Calendar booking) and "Call booked" (old fixed slots). A returning visitor who already unlocked an
  engineer skips the form, so no new "Profile request" is sent for that engineer. The self-contained previews made for
  review have lead sending switched off.
- **Booking calls**: `SITE_CONFIG.bookingUrl` in `config.js` is Abhishek's Google Calendar appointment-schedule page
  (`https://calendar.app.google/hGLhqBuU7Skd7bAY7`). When set, the profile's "Book a call" section shows a "Choose a
  time" card instead of the fixed slots; it opens the booking page in a pop-up window (a new tab if pop-ups are blocked)
  and sends a "Booking calendar opened" lead with the engineer, since Google's booking doesn't know which engineer it
  was for. Google sends the invite with a Meet link to both sides. A "Website embed" URL (with `?gv=true`) is shown
  inside the profile in an iframe instead; the CSP allows `frame-src https://calendar.google.com` for that.
  Empty `bookingUrl` = the old fixed slots (next weekdays at 10:00 AM and 1:00 PM ET, not linked to any calendar). `SITE_CONFIG.whatsapp` is the number behind the "Chat with us" links: the India number 919818064240,
  which is also hard-coded in every `wa.me/` link in the HTML and in `finder.js`. Footers list UAE +971 58 539 1665 and
  India +91 98180 64240 (no UK number). Do not submit the
  forms while testing: they send real email.
- **Colours** are CSS variables at the top of `assets/site.css` (`--accent`, `--mint`, `--cta-2`, with dark-mode copies
  below). The theme is blue: accent `#1d4ed8`, highlight `#3b82f6` on logo navy `#111c2c`. Avatar colours are listed in
  `AVC` in `finder.js` and are also baked into the pre-rendered SVG avatars on content pages. `assets/og-image.png`
  (the social share picture) uses the same colours. The logo PNGs keep their original mint mark.
  Exception: the "80 hrs free" tag on engineer cards (`.fact.free`) is orange `#c2410c` with white text.
- The home page's industry and region dropdowns and "Popular" chips are pre-rendered and then rebuilt by `finder.js`,
  which clears them first (otherwise they show twice).
- **Search** in `finder.js` (`tok`, `wordHit`, `score`, `render`) needs **every** word to match a skill, title or
  industry, as a **whole word**: "java" does not match "JavaScript"; "react" also matches "ReactJS", "developers" matches
  "developer", and a word that exists nowhere as a whole word (e.g. "kube" while typing) matches word starts.
  "react node" shows only engineers with both. Popular chips add words to the same query (`words()`), so they narrow results.
  With "Best match" sorting, engineers whose job title matches every search word come first (e.g. Java Developers for
  "java developer"), then others who list the skill.
- Skill lists on cards are de-duplicated by `uniqL()` in `finder.js`, which treats spellings such as "React", "React JS"
  and "React.js" as one skill (lowercase, punctuation and a trailing "js" ignored). The pre-rendered cards use the same rule.
- **Visitor journey** (2026-12-17): each engineer card has two buttons, **See full profile** (`data-act="profile"`, opens
  the short lead form, then the profile) and **Book a free interview** (`data-book`, opens `SITE_CONFIG.bookingUrl` in a
  pop-up; on role and region pages a plain link to the calendar), plus a "Chat on WhatsApp" link in the trial line.
  The lead form needs only **name and work email**; company, mobile and "What do you need?" are optional (mobile is
  checked only if filled in). Home headline: "Hire vetted engineers from India. Pay only after 80 hours."
- **Shortlist form** ("Not sure who to pick?", `section#shortlist` with `form.shortlist`, handled by
  `assets/shortlist.js`): role or skills + work email (+ optional start date/team size, hidden `_honey` spam trap); sends
  a "Shortlist request" lead to `SITE_CONFIG.leadEndpoint` and promises 3 matching profiles within one business day.
  On the home page it sits in the results grid after the 6th card (`render()` in `finder.js` detaches and re-inserts
  it); on the 23 role pages, 4 country pages and `/contract-developers/` it sits just above the FAQ.
- **Header "Book a call"** (`a.hdr-book`, every page) links to the Google Calendar booking page; hidden below 600px.
  Between 821 and 960px the "Find talent" button hides instead (the "Talent" menu link goes to the same page).
  "Find talent" links to `/#find`: `goFind()` in `finder.js` scrolls to the search box and focuses it, then clears the hash
  (also when the visitor is already on the home page).
- The "unlock profile" gate (`localStorage["ft-unlock"]`) is client-side only. All profile data is public in the
  JSON and JS files; it is not an access control.

## Things that must stay in sync

- **Currency rates** and the time-zone default (`tzCur()`) are hard-coded twice: `FX` in `common.js` and in `finder.js`. GBP (0.7696, 7 Dec 2026) and EUR (0.8956, 2 Nov 2026)
  are indicative rates; their dates are also written in the `.fxnote` text on the home page, rate card and landing pages,
  so update those notes when a rate changes. AED is the 3.6725 peg less 20%.
- **Hourly rates**: `TIERS` in `finder.js` (experience-based: $19/$25/$30/$35) and the `data-hr` values on the
  rate card and role pages (skill-based) disagree, e.g. 3–5 years is $19 on the cards and $21 on the rate card.
  This is a known open business decision; don't "fix" it without being told which is right.
- **Profiles**: changing an engineer means `profiles.js`, `profiles-detail.json`, the pre-rendered cards in
  `index.html`, and counts in page copy and `llms.txt`. Per `LAUNCH-GUIDE.md`, the site is regenerated as a whole
  from the resource sheet rather than edited by hand.
  Titles, top tags and intros were rewritten for SEO on 2026-12-17 (keyword titles with seniority: Lead 9+ yrs, Senior
  5–8; in-demand skills first; one intro pattern: role, years, industries, client countries with the USA first, core
  stack, strengths backed by the data). The rules are in `profiles_suggest.py` (kept outside the repo); a regeneration
  from the resource sheet would undo them unless the sheet carries the same titles, tags and intros.
  Availability: every engineer is set to `"avail":"now"` ("Available now") in `profiles.js` and the pre-rendered
  cards, at Abhishek's request (2026-12-07), because the sheet's Availability column is mostly empty. A regeneration
  from the sheet would turn them back to "Ask for availability" unless the sheet is filled in or this rule is kept.
- **US cost sections** on the .NET, Flutter, React Native and Android role pages (`#us-cost`) quote the BLS software
  developer median ($135,980, May 2025, the same figure as the USA page and US guides) in fixed USD, not repainted by
  currency; update all of them together when the BLS figure is refreshed. Those four pages also carry FAQPage JSON-LD.
- **New page**: add it to `sitemap.xml`, give it a title, meta description, a canonical URL on `https://55talent.com`
  matching its own path, Open Graph tags and JSON-LD like its siblings, and link it from the relevant hub page.
- **Competitor and market facts** (Toptal, Upwork, Turing, Index.dev, CloudDevs, Lemon.io, Deel prices and trial terms;
  the BLS US developer salary; the BLS benefits share of employer costs on the startups guide) appear on the `/compare/`
  pages, the four US guides and the USA page's "Four ways" table. Each page lists its sources and the date checked (2026-12-07). Re-check them at least every 3 months and
  update the dates; never state a competitor fact without a source.
- **New third-party origin** (script, font, image host, form endpoint): add it to the CSP in
  `nginx/security-headers.conf`, or the browser blocks it. No inline `<script>` or `on*=` handlers: the CSP has
  `script-src 'self'` (inline `style=""` attributes are allowed).

## Keeping this file current

Every change pushed to this repo must update this CLAUDE.md in the same commit whenever it changes anything described
here: layout, how pages work, things that must stay in sync, deploy setup, known issues or open decisions. Add new
pages, scripts, config values and workflows to the relevant section; remove anything that no longer holds. Record each
change in the change log below: date, what changed, why.

## Change log

- 2026-12-07: Added the rule above: CLAUDE.md is updated with every change (requested by Abhishek Jangid, Sales Director).
- 2026-12-07: Added `GUARDRAILS.md` (agents work only in this repo; approval and never-do rules; pre-push checks) and
  linked it at the top of this file (requested by Abhishek Jangid).
- 2026-12-07: Changed the site colour theme from green to blue (CSS variables, avatar colours, share image), and fixed
  the home page showing the Popular chips and the industry and region options twice (requested by Abhishek Jangid).
- 2026-12-07: `GUARDRAILS.md` section 5: every push now needs the changes shown to the human first (screenshots and a
  file list) and their explicit approval (requested by Abhishek Jangid).
- 2026-12-07: US SEO: rewrote `/hire-remote-developers-usa/` (cost vs BLS salary, hiring models, US time zones,
  contracting, US FAQs); added `/compare/` hub and 3 comparison pages; added 3 US guides to the blog; footer "Compare"
  link on all pages; sitemap, `/blog/`, `/hire/` and `llms.txt` updated (requested by Abhishek Jangid).
- 2026-12-07: All 53 engineers changed from "Ask for availability" to "Available now" (profiles.js and the pre-rendered
  home-page cards) (requested by Abhishek Jangid).
- 2026-12-07: "80 hrs free" tag on engineer cards changed to orange background with white text (requested by Abhishek Jangid).
- 2026-12-07: FAQ accordions (`.faq` in site.css): question text on the left, chevron on the right that flips when open,
  replacing the browser's default arrow in the corner (requested by Abhishek Jangid).
- 2026-12-07: Finder search changed from any-word to all-words, whole-word matching, so "java developer" no longer shows
  JavaScript/MERN developers (requested by Abhishek Jangid).
- 2026-12-07: Search ranks engineers whose job title matches first. Header currency switch changed from three buttons to
  a dropdown, USD selected by default everywhere; removed time-zone and per-page (UAE/Europe) currency defaults
  (requested by Abhishek Jangid).
- 2026-12-07: Leads sent as FormData instead of JSON (no CORS preflight), with console warnings if a lead isn't accepted
  (requested by Abhishek Jangid after a test lead didn't arrive).
- 2026-12-07: "Book a call" now opens Abhishek's Google Calendar booking page instead of fixed, unlinked time slots;
  CSP allows calendar.google.com frames for a future embed (requested by Abhishek Jangid).
- 2026-12-07: Added `/case-studies/` hub and 13 anonymized case studies, linked from role pages, the USA page, the home page,
  the footer, `/hire/`, sitemap and `llms.txt` (requested by Abhishek Jangid).
- 2026-12-07: "Case studies" added to the header menu on every page (requested by Abhishek Jangid).
- 2026-12-09: Added GBP (£) to the currency dropdown on every page, at 1 USD = 0.7696 GBP (Bank of England, 7 Dec 2026),
  with the price notes, FAQ, UK page and rate-card text updated (requested by Abhishek Jangid).
- 2026-12-09: Default currency now follows the visitor's time zone: UK → GBP, UAE → AED, rest of the world → USD; a
  saved choice still wins. UK, UAE and Europe page copy updated (requested by Abhishek Jangid).
- 2026-12-10: Removed the "by FiftyFive Tech" tagline next to the logo in the header on every page (requested by
  Abhishek Jangid). The footer never had it; the "© FiftyFive Technologies" line and hero eyebrows are unchanged.
- 2026-12-11: GEO for ChatGPT and Gemini: added `/contract-developers/` and `/contact/`, footer links on every page,
  an FAQ entry, contract and contact query-answer pairs in `llms.txt`, and "remote and contract developers" in the home
  page meta description (requested by Abhishek Jangid).
- 2026-12-14: Added `google13d308c52f607d0f.html` (Google Search Console verification file) at the site root
  (requested by Abhishek Jangid).
- 2026-12-14: WhatsApp links and `SITE_CONFIG.whatsapp` changed to the India number +91 98180 64240; the UK phone in
  footers, the about page and the contact pages replaced by that India number; UAE phone kept (requested by Abhishek Jangid).
- 2026-12-14: Weekly US SEO: added `/blog/staff-augmentation-for-startups/` (target query "staff augmentation for startups":
  cost vs a median US hire using BLS salary and benefits data, runway, start steps, FAQ), linked from `/blog/`, the USA
  page, sitemap and `llms.txt` (weekly SEO task for Abhishek Jangid).
- 2026-12-14: Deepened the .NET, Flutter, React Native and Android role pages (closest to Google page 1 in Search
  Console): US cost vs BLS section, "for US teams" section, 4 US FAQs each, FAQPage JSON-LD, duplicate FAQ removed
  (requested by Abhishek Jangid).
- 2026-12-17: Rewrote all 53 engineer titles, top tags and intros with in-demand keywords and seniority, in
  `profiles.js` and the pre-rendered cards on the home, role and region pages; fixed wrong intros (FT-2043, FT-2048,
  FT-2014); `uniqL()` now merges spelling variants of the same skill (requested by Abhishek Jangid).
- 2026-12-17: Lead journey: lead form cut to name + work email (mobile and notes optional), card buttons renamed to
  "See full profile" and "Book a free interview" (calendar) on every page, WhatsApp moved to a link in the trial
  line, clearer home headline (requested by Abhishek Jangid).
- 2026-12-17: Added the "Get 3 profiles" shortlist form (home results, role, country and contract pages) and a
  "Book a call" button in the header of every page; header "Find talent" now jumps to the search box (requested by
  Abhishek Jangid).

## Known issue

`robots.txt` disallows `/assets/profiles-detail.json` only under `User-agent: *`; the named crawler groups
(Googlebot, GPTBot, ClaudeBot, ...) have their own `Allow: /` and so ignore that rule.
