# Creator Content Calendar 📅

**30 days of content, planned in about a minute — free, offline, no sign-up.**

Pick a niche, goal and platform and get a dated 30-day calendar where every post
already has a hook, a ready-to-edit caption, platform-sized hashtags and a
Pakistan-time (PKT) posting slot. Built for creators who post in **English,
Roman Urdu, or a mix of both**.

![Vanilla JS](https://img.shields.io/badge/vanilla-JS-f7df1e) ![Offline](https://img.shields.io/badge/works-offline-047857) ![License: MIT](https://img.shields.io/badge/license-MIT-blue) ![Tests](https://img.shields.io/badge/tests-node%3Atest-6d28d9)

## Who it is for

| Niche | Example pillars |
|---|---|
| 💻 **Developer / AI Builder** | Build in public, 60-second tutorials, mistake & fix, client proof |
| 🏥 **Clinic / Healthcare** | Patient education, prevention, doctor Q&A, myth busting (with disclaimer) |
| 🗣️ **English Teacher / Speaking Society** | Speaking practice, vocabulary, grammar in 60s, community challenges |
| 🧑‍💻 **Freelancer / Services** | Portfolio proof, client problems, process & trust, pricing honesty |

Goals: **grow reach · get leads · build community · build authority** — the goal
changes the call-to-action on every caption.

Platforms: **LinkedIn · Instagram · TikTok · YouTube Shorts · X**, each with its
own format guidance, hashtag limit and best-time suggestions in PKT.

## Features

- **30-day calendar generator** — niche × goal × platform × language
  (English / Roman Urdu / Mixed), start date, cadence (daily, weekdays,
  alternate days, 3×/week) and an optional focus topic woven into every 5th post.
  Generation is deterministic: the same settings always produce the same plan.
- **Hook / caption / hashtag generator** — one topic in, a scroll-stopping hook,
  full caption and de-duplicated, platform-limited hashtags out. Shuffle for
  another version, copy in one click.
- **Idea bank** — 24 ready ideas, searchable and filterable by niche/platform.
- **Repurposing planner** — 1 idea → 5 platform formats, each with its own hook,
  3-step outline, caption and posting time.
- **Posting streak tracker** — tick posts as done; current/longest streak,
  last-7-days count and a 14-day view. A streak survives "not posted yet today".
- **Export / import** — CSV (Excel/Sheets-ready, properly escaped), JSON
  (round-trippable restore), and a print stylesheet for PDF.
- **Sample plan** — one click loads a full month for an English speaking society
  (community goal, Instagram, mixed language).
- **Offline & private** — vanilla HTML/CSS/JS, zero dependencies, zero network
  calls. Your plan and streak live in `localStorage` on your device only.
- **Accessible & responsive** — semantic landmarks, labels, `aria-live`
  status updates, visible focus, skip link, light/dark themes
  (respects `prefers-color-scheme`), works from phone to desktop.

## Honest notes

- Hooks and captions are **local templates**, not an AI service. They are a
  starting draft — always edit into your own voice and check facts.
- Clinic captions automatically include an educational disclaimer; they are
  **not medical advice**.
- Best-time suggestions are general PKT starting points. After 2–3 weeks,
  your own platform analytics are the better guide.

## Run it

No build step. Either open `index.html` in a browser, or serve the folder:

```bash
npm start          # serves on http://localhost:4173 (uses npx serve)
# …or any static server, e.g.:
python3 -m http.server 8000
```

### GitHub Pages

This repo is Pages-ready as-is: **Settings → Pages → Deploy from a branch →
`main` / root**. `index.html` sits at the repository root and all asset paths
are relative, so it works under `https://<user>.github.io/creator-content-calendar/`.

## Tests

Pure logic lives in [`src/core.js`](src/core.js) (no DOM), so the exact code
the page runs is tested in Node with the built-in test runner — no packages
to install:

```bash
npm test           # node --test tests/core.test.js
```

Coverage includes calendar generation for every niche × language, cadence
filtering, validation, Roman Urdu vs English vs mixed output, hashtag limits,
idea-bank search, 1→5 repurposing, streak maths, and CSV/JSON round-trips.
See [TESTING.md](TESTING.md).

## Project structure

```
creator-content-calendar/
├── index.html        # page structure & content
├── styles.css        # responsive light/dark themes + print styles
├── app.js            # browser UI wiring (DOM, localStorage, downloads)
├── src/core.js       # pure logic: generators, streak, export (browser + Node)
├── tests/core.test.js
├── package.json
└── README.md · TESTING.md · LICENSE
```

## About the author

Built by **Faheem** — a developer and freelancer in Lahore who also organises
English-speaking practice for students. This is the tool I wanted for planning
a month of posts for my own projects and society without paying for a
scheduler or staring at a blank calendar.

## License

[MIT](LICENSE) © 2026 Faheem — fork it, swap in your own niche templates, and ship your 30 days.
