'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');

const base = { niche: 'developer', goal: 'leads', platform: 'linkedin', language: 'en', startDate: '2027-01-04', cadence: 'daily' };

test('catalogue covers 4 niches, 4 goals, 5 platforms', () => {
  assert.deepEqual(Object.keys(C.NICHES).sort(), ['clinic', 'developer', 'english-teacher', 'freelancer']);
  assert.equal(Object.keys(C.GOALS).length, 4);
  assert.deepEqual(Object.keys(C.PLATFORMS), ['linkedin', 'instagram', 'tiktok', 'youtube-shorts', 'x']);
  for (const niche of Object.values(C.NICHES)) assert.ok(niche.topics.length >= 15);
});

test('daily calendar = 30 dated entries with hooks, captions, hashtags, PKT times', () => {
  const cal = C.generateCalendar(base);
  assert.equal(cal.entries.length, 30);
  assert.equal(cal.entries[0].date, '2027-01-04');
  assert.equal(cal.entries[29].date, '2027-02-02');
  assert.equal(cal.entries[0].weekday, 'Monday');
  for (const e of cal.entries) {
    assert.ok(e.title && e.hook && e.caption.includes(e.hook));
    assert.ok(e.hashtags.length >= 1 && e.hashtags.length <= 5, 'LinkedIn hashtag limit');
    assert.match(e.bestTimePKT, /^\d{2}:\d{2}$/);
    assert.equal(e.status, 'planned');
  }
  // Pillars rotate rather than repeating one pillar forever.
  assert.ok(new Set(cal.entries.map((e) => e.pillar)).size >= 4);
});

test('generation is deterministic and focus topic is woven in', () => {
  const a = C.generateCalendar({ ...base, focus: 'AI chatbots for shops' });
  const b = C.generateCalendar({ ...base, focus: 'AI chatbots for shops' });
  assert.deepEqual(a, b);
  assert.ok(a.entries.some((e) => e.title.toLowerCase().includes('ai chatbots for shops')));
});

test('cadences filter the 30-day window correctly', () => {
  const weekdays = C.generateCalendar({ ...base, cadence: 'weekdays' }).entries;
  assert.ok(weekdays.every((e) => !['Saturday', 'Sunday'].includes(e.weekday)));
  assert.equal(C.generateCalendar({ ...base, cadence: 'alternate' }).entries.length, 15);
  const three = C.generateCalendar({ ...base, cadence: 'three-weekly' }).entries;
  assert.ok(three.every((e) => ['Monday', 'Wednesday', 'Friday'].includes(e.weekday)));
  assert.ok(three.length >= 12 && three.length <= 14);
});

test('validation rejects bad niche/goal/platform/language/date/focus', () => {
  assert.ok(C.validateConfig({ ...base, niche: 'chef' }).length);
  assert.ok(C.validateConfig({ ...base, goal: 'viral' }).length);
  assert.ok(C.validateConfig({ ...base, platform: 'myspace' }).length);
  assert.ok(C.validateConfig({ ...base, language: 'fr' }).length);
  assert.ok(C.validateConfig({ ...base, startDate: '2027-02-30' }).length);
  assert.ok(C.validateConfig({ ...base, startDate: '04/01/2027' }).length);
  assert.ok(C.validateConfig({ ...base, focus: 'x' }).length);
  assert.ok(C.validateConfig({ ...base, focus: 'x'.repeat(81) }).length);
  assert.deepEqual(C.validateConfig(base), []);
  assert.throws(() => C.generateCalendar({ ...base, niche: 'chef' }), /niche/i);
});

test('every niche × language generates; clinic captions carry a disclaimer', () => {
  for (const niche of Object.keys(C.NICHES)) {
    for (const language of Object.keys(C.LANGUAGES)) {
      const cal = C.generateCalendar({ ...base, niche, language });
      assert.equal(cal.entries.length, 30, niche + '/' + language);
    }
  }
  const clinic = C.generateCalendar({ ...base, niche: 'clinic' });
  assert.ok(clinic.entries.every((e) => e.caption.includes('not medical advice')));
});

test('Roman Urdu hooks/captions differ from English; mixed = EN hook + RU body', () => {
  const en = C.generateCaption({ topic: 'speaking confidence', niche: 'english-teacher', goal: 'community', platform: 'instagram', language: 'en', seed: 3 });
  const ru = C.generateCaption({ topic: 'speaking confidence', niche: 'english-teacher', goal: 'community', platform: 'instagram', language: 'roman-urdu', seed: 3 });
  const mixed = C.generateCaption({ topic: 'speaking confidence', niche: 'english-teacher', goal: 'community', platform: 'instagram', language: 'mixed', seed: 3 });
  assert.notEqual(en.hook, ru.hook);
  assert.equal(mixed.hook, en.hook);
  assert.notEqual(mixed.body, en.body);
  assert.ok(ru.caption.includes('comments') || ru.cta.length > 10);
  assert.throws(() => C.generateHook('ab', 'en'), /at least 3/);
});

test('hashtags respect platform limits and de-duplicate', () => {
  assert.ok(C.generateHashtags('developer', 'x', 'developer tools').length <= 3);
  assert.ok(C.generateHashtags('english-teacher', 'instagram', 'speaking').length <= 12);
  const tags = C.generateHashtags('freelancer', 'instagram', 'freelancer life');
  assert.equal(new Set(tags.map((t) => t.toLowerCase())).size, tags.length);
});

test('idea bank search + filters', () => {
  assert.equal(C.IDEA_BANK.length, 24);
  assert.ok(C.searchIdeas('', 'clinic', 'all').every((i) => i.niche === 'clinic'));
  assert.ok(C.searchIdeas('', 'all', 'tiktok').every((i) => i.platform === 'tiktok'));
  assert.ok(C.searchIdeas('speaking', 'all', 'all').length >= 2);
  assert.equal(C.searchIdeas('zzzz-nothing', 'all', 'all').length, 0);
});

test('repurposing turns 1 idea into exactly 5 platform formats', () => {
  const out = C.repurpose('how I built a booking app for a clinic', { niche: 'developer', goal: 'leads', language: 'mixed' });
  assert.equal(out.length, 5);
  assert.deepEqual(out.map((o) => o.platform), Object.keys(C.PLATFORMS));
  for (const o of out) {
    assert.ok(o.hook && o.caption && o.outline.length === 3 && o.format);
    assert.match(o.bestTimePKT, /^\d{2}:\d{2}$/);
  }
  assert.throws(() => C.repurpose('x', {}), /at least 3/);
});

test('streak: current, longest, last7, toggle, invalid dates ignored', () => {
  const posted = ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-05', '2027-01-06', 'bogus', '2027-01-06'];
  const s = C.computeStreak(posted, '2027-01-06');
  assert.equal(s.current, 2);
  assert.equal(s.longest, 3);
  assert.equal(s.total, 5);
  assert.equal(s.postedToday, true);
  assert.equal(s.last14.length, 14);
  // Streak survives "not posted yet today" (counts through yesterday).
  assert.equal(C.computeStreak(posted, '2027-01-07').current, 2);
  assert.equal(C.computeStreak(posted, '2027-01-10').current, 0);
  assert.deepEqual(C.togglePosted(['2027-01-06'], '2027-01-06'), []);
  assert.deepEqual(C.togglePosted([], '2027-01-06'), ['2027-01-06']);
  assert.throws(() => C.togglePosted([], '06-01-2027'), /YYYY-MM-DD/);
});

test('CSV export escapes commas, quotes and newlines', () => {
  const cal = C.generateCalendar(base);
  cal.entries[0].title = 'Hello, "world"';
  const csv = C.calendarToCSV(cal);
  assert.ok(csv.startsWith('Day,Date,Weekday,Platform'));
  assert.ok(csv.includes('"Hello, ""world"""'));
  assert.ok(csv.split('\r\n').length >= 31);
});

test('JSON export/import round-trips; bad imports are rejected', () => {
  const cal = C.generateCalendar(base);
  const json = C.calendarToJSON(cal, ['2027-01-04']);
  const back = C.parseImportedJSON(json);
  assert.equal(back.ok, true);
  assert.equal(back.calendar.entries.length, 30);
  assert.deepEqual(back.posted, ['2027-01-04']);
  assert.equal(C.parseImportedJSON('not json').ok, false);
  assert.equal(C.parseImportedJSON('{"entries":[]}').ok, false);
  assert.equal(C.parseImportedJSON('{"entries":[{"date":"nope","title":"x"}]}').ok, false);
});

test('sample plan is a full English-society community month', () => {
  const sample = C.samplePlan('2027-01-04');
  assert.equal(sample.entries.length, 30);
  assert.equal(sample.config.niche, 'english-teacher');
  assert.equal(sample.config.goal, 'community');
  assert.equal(C.samplePlan('garbage').entries[0].date, '2027-01-04');
});

test('best-times table covers all platforms in PKT-friendly slots', () => {
  const table = C.bestTimesTable();
  assert.equal(table.length, 5);
  for (const row of table) assert.ok(row.bestTimesPKT.length >= 3 && row.note);
});

test('date helpers handle month/leap boundaries in UTC', () => {
  assert.equal(C.addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(C.addDays('2027-12-31', 1), '2028-01-01');
  assert.equal(C.weekdayOf('2027-01-04'), 'Monday');
  assert.equal(C.parseISODate('2027-02-29'), null);
});
