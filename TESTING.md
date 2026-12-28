# Testing

## Automated tests

All business logic is in `src/core.js`, which has no DOM or network
dependencies and exports itself for both the browser
(`window.CreatorCalendar`) and Node (`module.exports`). The tests therefore
exercise the exact code the page runs.

```bash
npm test          # node --test tests/core.test.js   (Node >= 18, nothing to install)
```

`tests/core.test.js` covers:

- Catalogue shape: 4 niches, 4 goals, 5 platforms, ≥15 topics per niche.
- Daily calendar: 30 dated entries, correct start/end dates and weekdays,
  hook inside caption, LinkedIn hashtag limit, PKT time format, pillar rotation.
- Determinism (same config → identical plan) and focus-topic weaving.
- Cadences: weekdays-only, alternate days (15 posts), Mon/Wed/Fri.
- Validation: bad niche/goal/platform/language, impossible dates
  (`2027-02-30`), wrong date format, too-short / too-long focus topics.
- Every niche × language combination generates 30 posts; clinic captions
  always carry the educational disclaimer.
- English vs Roman Urdu vs Mixed (English hook + Roman Urdu body) output.
- Hashtag platform limits and de-duplication.
- Idea bank: 24 ideas, niche/platform filters, text search, empty result.
- Repurposing: exactly 5 platform formats with hooks, outlines, captions.
- Streaks: current/longest/total/last-7, "not posted yet today" grace,
  toggling, invalid dates ignored or rejected.
- CSV escaping (commas, quotes, newlines) and JSON export → import
  round-trip; malformed imports rejected with clear errors.
- Sample plan shape and best-times table completeness.
- UTC date helpers across month/leap-year boundaries.

## Manual checklist (browser)

1. Open `index.html` (or `npm start`) — no console errors, works offline.
2. **Load sample plan** → 30 Instagram cards for an English speaking society.
3. Change niche/goal/platform/language/cadence → **Generate** → plan updates;
   invalid start date or 1-character focus topic shows a clear error.
4. Tick **Posted** on a card → streak section updates; reload → plan and
   streak persist; **Clear saved plan** removes both.
5. Hook generator: enter a topic in each language, shuffle, copy caption.
6. Idea bank: search "speaking", filter by niche/platform, click an idea →
   repurposing planner shows 5 format cards.
7. Export CSV (open in Sheets/Excel), export JSON, clear, import the JSON →
   plan and posted ticks are restored.
8. Print preview → controls hidden, calendar prints cleanly.
9. Toggle dark mode; resize to phone width; tab through with the keyboard
   (skip link, visible focus, labelled controls).
