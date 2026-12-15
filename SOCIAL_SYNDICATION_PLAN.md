# Bison Media Club — Social Syndication Plan

> Hand-off spec for Claude Code. Goal: when a new post is published on the Bison Media Club blog (on the Bison Records website), automatically share it to **X, Instagram, Facebook, Bluesky**, and prepare a **Substack** draft — at little or no monthly cost.

---

## Decisions (2026-12-14) — these override the sections below

- **Same repo** (`bison-records-webpage`), written in **TypeScript**, not Python.
- **Trigger: a "Share" button in the admin post editor**, not a scheduled job. No GitHub Actions, no feed polling; the admin reads posts straight from Neon. Errors show on screen.
- **State lives in Neon** (a `syndication` table: post × platform → status, remote id, error), not a committed `state/posted.json` (Vercel redeploys on every push).
- **Cards:** 1200×630 via Next's `opengraph-image` (`next/og`); 4:5 Instagram card is a separate template. Hosted on Vercel Blob (`putMedia`).
- **Substack: monthly digest draft** (not weekly), built last. Its only library is Python-only (`python-substack`), so it may be a small Python step or skipped.
- **Telegram alerts:** wanted, but with a manual button there are no unattended failures to report. Revisit if the monthly digest or anything else runs on a schedule.
- No RSS feed is needed for syndication now (optional later, for readers).
- Posts have no tags field (only a category) and only a date (no time); Spanish versions have no URL of their own (language is a cookie), so all shared links point to the English page.
- Still open: brand assets (Phase 2), account handles (Phases 3–4), X-link fallback on Buffer's free plan (Phase 4).

---

## 0. Before writing code (Claude Code: do this first)

1. Inspect this repository and identify:
   - The site framework / CMS and how blog posts are stored (Markdown files, CMS, database).
   - Whether an **RSS/Atom feed** for the blog already exists, and its URL. If not, add one (title, link, published date, summary/excerpt, cover image URL, tags).
   - Where static assets live and how they get a public URL (needed for card images).
   - How the site is deployed (Vercel, Netlify, GitHub Pages, VPS…).
2. Report findings and confirm the open questions in §9 with me **before** implementing.

---

## 1. Principles

- **The blog is the source of truth.** Social posts are teasers that link back to the blog (that's where ads, affiliate links and SEO value live).
- **No full-post mirroring on Substack** — avoid duplicate content competing with the blog in Google. Substack gets teasers / a weekly digest.
- **Lean:** free tiers only, no new monthly subscriptions unless I approve one.
- **Idempotent:** a post must never be shared twice to the same platform, even if the job re-runs or crashes halfway.
- **Safe by default:** `--dry-run` mode, and Substack is **draft-only** (I publish manually).

---

## 2. Architecture

```
Blog publishes post → RSS feed updates
        │
GitHub Actions (cron, hourly) — or a deploy webhook if the host supports it
        │
syndicate.py
  ├─ fetch & parse feed → find posts not yet in state
  ├─ generate social card image(s) for each new post
  ├─ X + Instagram + Facebook  → Buffer API (one call per channel)
  ├─ Bluesky                   → AT Protocol directly (atproto SDK)
  ├─ Substack                  → python-substack → create DRAFT only
  └─ update state file (per-post, per-platform status)
```

Why this split:
- **Buffer free plan** = 3 channels, 10 queued posts per channel, 1 API key. Use those 3 channels for **X, Instagram, Facebook** (the three with painful native APIs: X is pay-per-use, Meta requires app review).
- **Bluesky** has a free, simple native API (app passwords) — no need to spend a Buffer slot on it.
- **Substack** has no official write API; `python-substack` (unofficial, logs in with my account) is used for drafts only, so a breakage never publishes anything wrong.

> ⚠️ Claude Code: verify current Buffer API docs/endpoints and free-plan limits before implementing — don't rely on memory. Also verify whether X posts containing a link work on Buffer's free plan; if not, flag it and propose options (e.g. link in a reply, or a paid top-up).

---

## 3. Tech stack

- **Python 3.12**, single package/folder `syndication/` in the repo (or a separate repo if the site repo is unsuitable — ask).
- Libraries: `feedparser`, `httpx`, `Pillow`, `atproto`, `python-substack`, `pydantic` (config), `python-dotenv` (local dev).
- Scheduler: **GitHub Actions** cron (`0 * * * *`) + `workflow_dispatch` for manual runs.
- Secrets: GitHub Actions secrets; `.env` locally (git-ignored). Provide `.env.example`.

---

## 4. Components

### 4.1 Feed reader
- Parse the blog feed; normalize to a `Post` model: `id` (guid or URL), `title`, `url`, `published_at`, `excerpt`, `cover_image_url`, `tags`.
- Ignore posts older than a configurable cutoff (`SYNDICATE_SINCE`, default = first run date) so the back-catalog isn't blasted on day one.
- Add UTM params to shared links per platform (`?utm_source=bluesky&utm_medium=social&utm_campaign=syndication`).

### 4.2 State / idempotency
- `state/posted.json`: `{ post_id: { platform: { status, remote_id, timestamp, error } } }`.
- Commit the state file back to the repo from the workflow (with `[skip ci]`), or use another durable store if better suited — propose.
- Retry only failed platforms on the next run; max 3 attempts, then mark `gave_up` and notify.

### 4.3 Card image generator
- Pillow template producing:
  - **1080×1350** (4:5) for Instagram/Facebook.
  - **1200×630** for link previews (can double as the post's Open Graph image if the site doesn't have one).
- Layout: cover image (cropped/darkened), post title, "Bison Media Club" wordmark, accent color. Brand fonts/colors in `syndication/brand/` (ask me for assets; use placeholders until then).
- Cards must have a **public URL** (Buffer/Instagram fetch images by URL). Options to evaluate: commit cards into the site's static folder at build time, or upload to existing storage. Propose the cleanest for this stack.

### 4.4 Caption builder
Per-platform templates in a config file (`captions.yaml`), e.g.:
- **X** (≤280 chars incl. link): title + 1 short hook + link + 1–2 hashtags.
- **Bluesky** (≤300 chars): title + hook + link card embed (external embed with thumbnail blob).
- **Facebook:** title + excerpt + link.
- **Instagram:** title + excerpt + "Link in bio" + up to ~10 hashtags from post tags. No clickable link.
- Truncate safely at word boundaries; never cut a URL.

### 4.5 Publishers
- `BufferPublisher` → X, Instagram, Facebook (channel IDs from config).
- `BlueskyPublisher` → `atproto` client with handle + **app password**; post text with facets for the link + external embed card.
- `SubstackPublisher` → see §5.
- Common interface: `publish(post, card) -> Result`. Each wrapped so one platform failing doesn't block the others.

### 4.6 Notifications
- On any failure (or `gave_up`), send me a message. Simplest options: a Telegram bot message, or let the GitHub Actions run fail visibly. Propose; Telegram preferred.

---

## 5. Substack

Two modes, configurable (`SUBSTACK_MODE`):
- **`per_post`**: create a draft for each new post — title, excerpt, cover, "Read the full post on Bison Media Club →" button/link.
- **`weekly_digest`** *(default)*: every Friday, create one draft "This week at Bison Media Club" with 3–5 teasers from that week's posts.

Rules:
- **Never publish or send emails automatically.** Drafts only; I review and publish.
- Auth via env secrets; if login/cookies fail, notify me and skip — don't retry aggressively.
- Optional later: post a Substack Note per post (only if reliable).

---

## 6. Configuration

`syndication/config.yaml` (non-secret):
```yaml
feed_url: https://bisonrecords.co/<blog-feed-path>   # confirm
since: 2026-12-15
platforms:
  x:         { enabled: true,  via: buffer, channel_id: "..." }
  instagram: { enabled: true,  via: buffer, channel_id: "..." }
  facebook:  { enabled: true,  via: buffer, channel_id: "..." }
  bluesky:   { enabled: true,  via: native }
  substack:  { enabled: true,  mode: weekly_digest, digest_day: friday }
utm: true
dry_run: false
```

Secrets (`.env.example` / GitHub secrets):
```
BUFFER_API_KEY=
BLUESKY_HANDLE=
BLUESKY_APP_PASSWORD=
SUBSTACK_EMAIL=
SUBSTACK_PASSWORD=          # or SUBSTACK_COOKIES
SUBSTACK_PUBLICATION_URL=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

---

## 7. CLI

```
python -m syndication run [--dry-run] [--only bluesky,x] [--post <id-or-url>]
python -m syndication card <post-url>          # render card locally for preview
python -m syndication digest [--dry-run]       # build Substack weekly digest draft
python -m syndication status                   # show state table
```
`--dry-run` prints captions, saves cards to `./out/`, calls nothing external.

---

## 8. Phases & acceptance criteria

**Phase 1 — Foundation**
- Feed reader, `Post` model, state file, CLI skeleton, dry-run.
- ✅ `run --dry-run` lists new posts and prints per-platform captions.

**Phase 2 — Cards**
- Pillow templates (both sizes), public URL hosting decided and working.
- ✅ `card <url>` produces good-looking images for 3 real posts (long title, short title, no cover image).

**Phase 3 — Bluesky**
- Native publisher with link card.
- ✅ Real post appears on Bluesky with correct preview; re-running does not duplicate.

**Phase 4 — Buffer (X, Instagram, Facebook)**
- ✅ One test post lands on each channel (or in Buffer's queue) with correct image/caption; X link behavior on free plan confirmed and documented.

**Phase 5 — Substack drafts**
- ✅ Weekly digest draft appears in Substack dashboard, unpublished, links correct.

**Phase 6 — Automation**
- GitHub Actions workflow (hourly + manual), secrets wired, state commit-back, Telegram failure alerts.
- ✅ Publishing a new blog post results in all platforms updated within ~1 hour with zero manual steps (except Substack publish).

**Phase 7 — Docs**
- `syndication/README.md`: setup (getting each credential), config, how to add a platform, how to re-run or skip a post.

Tests: unit tests for caption truncation, UTM building, state transitions, feed parsing (fixture feed). Publishers mocked in tests.

---

## 9. Open questions (confirm with me before building)

1. Site framework, feed URL, and deploy host (see §0).
2. Same repo as the website, or a separate `bison-syndication` repo?
3. Post language(s): English, Spanish, or both? (Bilingual captions?)
4. Brand assets for cards: logo, fonts, colors.
5. Account handles/IDs: X, Instagram (Creator/Business?), Facebook Page, Bluesky handle, Substack URL.
6. Substack mode default: `weekly_digest` OK?
7. Telegram for alerts, or something else?
8. If Buffer's free plan can't post X links, which fallback: paid top-up, X API pay-per-use (~$0.20/link post), or link-in-reply?

---

## 10. Out of scope (for now)

- Auto-publishing on Substack or sending newsletter emails.
- Instagram Reels/Stories, TikTok, Threads, LinkedIn (easy to add later via Buffer if channels allow).
- Analytics dashboards.
- Republishing the back catalog (maybe later as an "evergreen resharing" feature).
