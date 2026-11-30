# Joox.vc — the site

One-page landing for the investment company Joox.vc (founder: Sergey Osipov),
plus a privacy page and a 404. Plain HTML, CSS and JS — no framework, no npm,
no generator. Every page is hand-written. It is a sibling of the Naturally
Artificial site (`../sergey-osipov-site/`, https://naturallyartificial.com) and
borrows its type, colours, buttons and form — but it is a separate project
with its own repository. Never edit or push anything in `sergey-osipov-site/`
from here.

## Publishing

The site is published by Netlify (project `joox`, https://joox.netlify.app)
from the GitHub repository `Naturally-Artificial/Joox.vc`, exactly as
committed: there is no build step, and **a push to `main` is a deploy**, live
in under a minute. So preview locally first and ask the person before pushing
anything that changes what visitors see.

The remote is `git@github-joox:Naturally-Artificial/Joox.vc.git`;
`github-joox` is an SSH host alias for a deploy key that belongs to this
repository only. Commits are authored as `Joox.vc <noreply@joox.vc>` — the
repository is public, so no personal address goes into it.

The domain is joox.vc (DNS at the registrar: `A @ 75.2.60.5`,
`CNAME www -> joox.netlify.app`). Before touching DNS, ask whether the domain
carries mail. Never change MX records. Do not sign in to the person's
accounts — they do that themselves.

## Previewing

    python3 dev.py serve

then open http://localhost:8126. It answers clean URLs (`/privacy` serves
`privacy.html`) the way Netlify does. The pitch form only sends on the
deployed site; locally it validates and shows its success state.

## The site's address

`SITE_URL` at the top of `dev.py` is the one place the address lives. To move
the site, change it there and run

    python3 dev.py url

which rewrites the canonical links, Open Graph tags, JSON-LD, `robots.txt`
and `sitemap.xml` to match.

## Design rules

- Colours: black `#101010`, blue `#4BBAFF`, white, grey `#7B7A7D`. The page is
  black with light text, the same as Naturally Artificial. (It was first
  built on white; the person rejected that on 2026-11-30 — do not go back.)
- The decoration is the blue slab with black type on it (`.chip`,
  `.btn--primary`, the slab behind the portrait). Black on the blue is 8.8:1.
  No floral shapes, no illustrations, no icons.
- The one **white** slab (`.band`) is the call to founders, "Founders, send us
  your pitch". It is the heading of the pitch form and sits directly on top of
  it; the form has no second heading of its own. The slab used to carry Zubr
  Capital (a title, a button and the logo); on 2026-11-30 the person asked
  not to accent Zubr and to address founders there instead.
- Zubr Capital is mentioned once, small: the muted line "Limited partner in
  Zubr Capital" under the hero sentence, with a text link. No block, no logo,
  no button — do not make it bigger unasked.
- One image only: Sergey's cut-out portrait in "Meet Sergey Osipov"
  (`assets/img/sergey.jpg` + `sergey-mask.png`, copied from the Naturally
  Artificial home page — a JPEG plus a PNG alpha mask applied with CSS
  `mask`).
- The snippet picture (`assets/og-image.png`, 1200x630) is the first screen as
  a card, chosen by the person on 2026-11-30: black, the logo, "Founder turned
  investor" in three lines, "Investment company led by Sergey Osipov", and the
  same cut-out of Sergey straight on the black, no blue slab. It is a
  screenshot of `../joox-vc-screenshots/og-image-source.html` (headless Chrome,
  window 1200x630, `--allow-file-access-from-files`). When the picture
  changes, raise `?v=` on `og:image` / `twitter:image` in both pages —
  messengers remember a preview by the picture's address.
- The favicon is the "Aloe Pixelata" shape from the Naturally Artificial brand
  guide — a circle with a pixel staircase for an edge — in the brand blue,
  alone on a transparent ground (on the site's black for the iOS icon). The
  person pointed at this exact element on 2026-11-30 after rejecting letter
  marks ("j", "oo", "jx"); it is the one borrowed shape on the site. The files
  are written by `../joox-vc-screenshots/favicon-source.py <dir>`, which
  rounds every step to a whole pixel at each size. When they change, raise
  `?v=` on the icon links in all three pages.
- Type: **Boldonse** for the wordmark and titles, **Inter** for reading, both
  self-hosted in `assets/fonts/`. The logo is the word **`joox.vc`, all
  lowercase**, set in Boldonse — there is no logo image. In running text the
  company is still written "Joox.vc" / "Joox VC".
- Boldonse is tall (capitals 1.2em, descenders 0.3em): multi-line titles need
  `line-height` of at least 1.5, or the "p" of one line lands on the next.
- The first screen (chosen by the person from three mock-ups, 2026-11-30): a
  slim top bar with the logo and a small "Pitch your startup" button; one very
  large claim, "Founder turned investor", as the `h1`; under it one sentence on
  who leads the company (with the small Zubr line) and the two buttons; then
  the facts as a line of
  specifications (`.specs`: Since, Stage, Sectors, Founder). Earlier versions —
  a giant logo, a small logo with a paragraph beside it, tilted sector slabs —
  were all tried and dropped; do not bring them back unasked.
- In "Meet Sergey Osipov" the text is on the left and the photograph on the
  right, against the page edge. On phones the photograph comes first.
- Block order: top bar · hero · Meet Sergey Osipov · the white call to
  founders with the pitch form under it (`#pitch`) · footer.
- The "Meet Sergey Osipov" paragraph was dictated by the person (2026-11-30)
  and repeats the `h1` on purpose of theirs — do not reword it unasked.
- The copy is in English, and paragraphs end without a full stop.
- The only thing loaded from a third party is Google's tag, and only after the
  visitor presses Accept on the cookie bar (see "Analytics and cookie
  consent"). No third-party fonts, embeds or other trackers. The privacy page
  describes exactly this; adding anything else means rewriting that page.
- Bump `?v=` on `css/site.css` and `js/main.js` in the pages when either file
  changes.

## Search engines and AI assistants

- Every fact about the company is said in plain HTML text on the home page,
  so a crawler needs no JavaScript to read it. The same facts are repeated in
  three more places that must be kept in step when one changes: the JSON-LD
  in `index.html` (Organization, Person, WebSite, WebPage, tied by `@id`),
  the meta description (kept under 160 characters) and `llms.txt`.
- `llms.txt` is the site in a few lines of Markdown for language models
  (llmstxt.org layout). Only the facts listed under "Facts" below go in it.
- `robots.txt` allows everyone and names the AI crawlers (GPTBot, ClaudeBot,
  PerplexityBot, Google-Extended and the rest) in a group of their own, so
  the permission is explicit.
- Sergey's `sameAs` in the JSON-LD — his page on Naturally Artificial and his
  LinkedIn — is copied from the Naturally Artificial site's own markup.
- When the home page changes, set `dateModified` in its JSON-LD and
  `lastmod` in `sitemap.xml` to that day.
- `b93761e7b96ede3dfeb9ccab15af64a0.txt` in the root is the IndexNow key (Bing, Yandex). To tell them
  a page changed: `curl "https://api.indexnow.org/indexnow?url=https://joox.vc/&key=b93761e7b96ede3dfeb9ccab15af64a0"`
  — ask the person before the first ping.
- Google Search Console and Bing Webmaster Tools are the person's accounts;
  they verify the domain and submit `sitemap.xml` themselves.

## Analytics and cookie consent

- The person sent Google's snippet for the tag `GTM-5PR2ZHL6` on 2026-11-30;
  it carries the Google Analytics counter `G-22TX2YL723`. The Analytics
  account is theirs — never sign in to it. Naturally Artificial has a tag and
  a counter of its own; the two are not shared.
- `js/main.js` (loaded on all three pages) shows a bar with Decline / Accept
  the first time. Nothing is requested from Google and no cookie is set until
  Accept; the answer is kept in `localStorage` under `joox-cookie-consent`.
  The privacy page has a "Change my cookie choice" button
  (`#consent-reset`). The mechanism and the bar's look are Naturally
  Artificial's.
- The loader is Google's own snippet (`gtag('js', …)` plus
  `gtm.js?id=GTM-…`) with one addition: a consent default that grants
  `analytics_storage` and denies the three advertising signals, because the
  bar asks about counting visits only. If the person ever wants advertising
  features, that line, the bar's text and the privacy page change together.
- What the counter records, checked on 2026-11-30: page views, scrolls,
  outbound clicks and the fact that the form was started or sent (form name
  and field names — never what was typed). The privacy page says so; keep it
  true if the tag's settings change.
- To change the tag, edit `ANALYTICS_ID` in `js/main.js` and raise `?v=` on
  the script in all three pages. Emptying it switches analytics off but keeps
  the bar — then take the bar and the privacy section out too.
- Previews on localhost share cookies between ports, so `_ga…` cookies seen
  there may belong to the Naturally Artificial preview.

## The pitch form

A Netlify form named `pitch` (`data-netlify`, hidden `form-name`, honeypot
`bot-field`), sent as multipart by `js/main.js`. On wide screens the fields
sit on a six-column grid (name, email, company in a row; message; link and
PDF in a row); on phones they stack in that same order. The PDF is capped at 7 MB
because Netlify caps the whole request at 8. Who receives the submissions is
a Netlify dashboard setting (Forms → notifications), not code. No email
address is published anywhere on the site; contact is through the form only.

## Facts

Only these are known about the company; do not add numbers, fund sizes or
portfolio names: an investment company, working since 2014; Sergey Osipov is
its founder and leads it — **do not call him CEO**: he is not officially
appointed yet (2026-11-30), so the title was taken off the page and out of the
JSON-LD; a founder turned investor with 30 years in his own startups;
mostly later-stage; AI automation, AI roll-ups, MarTech, PropTech, AutoTech;
a limited partner in Zubr Capital; legal entity Joox LTD (British Virgin
Islands).
