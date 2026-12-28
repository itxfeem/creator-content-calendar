/*
 * Creator Content Calendar — core logic (no DOM, no network).
 * Works in the browser (window.CreatorCalendar) and in Node (module.exports)
 * so the exact code the page runs is the code the tests exercise.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.CreatorCalendar = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  /* ----------------------------- catalogue ----------------------------- */

  const NICHES = {
    developer: {
      label: 'Developer / AI Builder',
      audience: 'founders, students and small businesses who need apps or automation',
      pillars: ['Build in public', '60-second tutorial', 'Mistake & fix', 'Client proof', 'Tool of the week'],
      topics: [
        'the app feature I built today', 'a bug that took me 3 hours (and the 1-line fix)',
        'how I turn an idea into a working prototype', '5 prompts I use to build faster',
        'before vs after: a messy workflow, automated', 'what a client actually pays for (it is not code)',
        'my honest tech stack in 2026', 'a free tool that replaced a paid subscription',
        'how I test an app before sending it to a client', 'the landing page section that gets replies',
        'building a small AI assistant for a local business', 'what I learned shipping my first app',
        '3 mistakes beginners make with APIs', 'a 60-second demo of my latest build',
        'how I price a small app project', 'turning a spreadsheet into a real tool',
      ],
      hashtags: ['#BuildInPublic', '#WebDev', '#AIBuilder', '#AppDevelopment', '#IndieHacker', '#Coding', '#Automation', '#PakistanTech', '#FreelanceDeveloper', '#SaaS', '#JavaScript', '#Productivity'],
    },
    clinic: {
      label: 'Clinic / Healthcare',
      audience: 'patients and families looking for clear, trustworthy health guidance',
      pillars: ['Patient education', 'Prevention first', 'Doctor Q&A', 'Myth busting', 'Clinic trust'],
      topics: [
        '5 warning signs you should never ignore', 'how to prepare for your first clinic visit',
        'blood pressure: what the numbers really mean', 'a common myth about antibiotics',
        'simple habits that protect your heart', 'when a fever needs a doctor, not home remedies',
        'how to read your lab report basics', 'hydration in Pakistani summer heat',
        'questions to ask before any procedure', 'vaccination reminders for the family',
        'sleep, stress and your immune system', 'what happens during a routine check-up',
        'diabetes-friendly plate: a simple visual guide', 'why follow-up visits matter',
        'first aid at home: do this, not that', 'meet the team behind your care',
      ],
      hashtags: ['#HealthTips', '#PatientEducation', '#PreventiveCare', '#HealthyPakistan', '#ClinicCare', '#Wellness', '#DoctorAdvice', '#PublicHealth', '#HealthAwareness', '#FamilyHealth'],
      disclaimer: 'Educational only — not medical advice. Please consult your doctor for personal guidance.',
    },
    'english-teacher': {
      label: 'English Teacher / Speaking Society',
      audience: 'students and professionals who want spoken-English confidence',
      pillars: ['Speaking practice', 'Vocabulary in context', 'Grammar in 60 seconds', 'Confidence building', 'Community challenge'],
      topics: [
        'stop saying "very good" — say this instead', 'a 30-second speaking drill you can do daily',
        '5 phrases for polite disagreement', 'the mistake almost every learner makes with "since/for"',
        'how to introduce yourself in 20 seconds', 'shadowing: copy a native speaker for 1 minute',
        '10 words for your next job interview', 'think in English: a beginner-friendly routine',
        'one phrasal verb, three real examples', 'how our speaking society runs a session',
        'record yourself: the before/after challenge', 'small talk starters that actually work',
        'pronunciation pairs that change meaning', 'a weekly speaking challenge for the community',
        'from shy to speaking: a member story', 'answer "tell me about yourself" with confidence',
      ],
      hashtags: ['#LearnEnglish', '#SpokenEnglish', '#EnglishSpeaking', '#SpeakingPractice', '#EnglishTeacher', '#Vocabulary', '#Fluency', '#PakistanStudents', '#Confidence', '#LanguageLearning', '#IELTS', '#CommunicationSkills'],
    },
    freelancer: {
      label: 'Freelancer / Services',
      audience: 'clients who need reliable help and freelancers building a practice',
      pillars: ['Portfolio proof', 'Client problems', 'Process & trust', 'Pricing honesty', 'Behind the scenes'],
      topics: [
        'a client problem I solved this week', 'before/after: the deliverable that won repeat work',
        'my exact process from brief to delivery', 'what a good brief looks like (steal this template)',
        'how I handle revisions without drama', 'pricing honestly: what affects the quote',
        '3 red flags in a project brief', 'a testimonial and the story behind it',
        'tools that keep my client work organised', 'how I write a proposal that gets a reply',
        'a small win worth celebrating', 'what I would do with a tiny starter budget',
        'deadlines: how I never miss one', 'turning one happy client into three referrals',
        'my weekly review ritual', 'a service I offer that most people do not know about',
      ],
      hashtags: ['#Freelancer', '#FreelanceLife', '#ClientWork', '#RemoteWork', '#SmallBusiness', '#Portfolio', '#Fiverr', '#Upwork', '#PakistanFreelancers', '#DigitalServices', '#WorkFromHome', '#Entrepreneur'],
    },
  };

  const GOALS = {
    grow: {
      label: 'Grow reach & followers',
      angle: 'Shareable, save-worthy and easy to forward.',
      cta: { en: 'Follow for one practical idea every day — and share this with someone who needs it.', ru: 'Roz ek practical idea ke liye follow karein — aur ye kisi dost ko bhi bhej dein.' },
    },
    leads: {
      label: 'Get leads & inquiries',
      angle: 'Show the problem, the proof, then one clear next step.',
      cta: { en: 'Want this done for you? Send me a message with the word "START" and I will reply with details.', ru: 'Agar ye kaam aap ke liye karwana hai to message mein "START" likh kar bhejein, main details bhej dunga.' },
    },
    community: {
      label: 'Build community & comments',
      angle: 'Ask a real question and reply to every comment.',
      cta: { en: 'Your turn: what is your experience with this? Tell me in the comments.', ru: 'Ab aap ki bari: aap ka tajurba kya hai? Comments mein zaroor batayein.' },
    },
    authority: {
      label: 'Build authority & trust',
      angle: 'Teach one thing properly; depth beats hype.',
      cta: { en: 'Save this for later, and check my profile for the full series.', ru: 'Isay save kar lein, aur poori series ke liye meri profile dekhein.' },
    },
  };

  const PLATFORMS = {
    linkedin: { label: 'LinkedIn', format: 'Text post or document carousel', bestTimes: ['08:30', '12:30', '19:00'], bestDays: 'Tue–Thu', hashtagLimit: 5, note: 'Lead with a story or a number; keep paragraphs short.' },
    instagram: { label: 'Instagram', format: 'Reel or carousel', bestTimes: ['12:00', '19:30', '21:00'], bestDays: 'Mon, Wed, Fri–Sun', hashtagLimit: 12, note: 'Hook in the first 2 seconds / first slide; captions add context.' },
    tiktok: { label: 'TikTok', format: 'Short vertical video (30–60s)', bestTimes: ['18:00', '20:00', '22:00'], bestDays: 'Daily, evenings', hashtagLimit: 6, note: 'Say the hook out loud and put it on screen as text.' },
    'youtube-shorts': { label: 'YouTube Shorts', format: 'Short (under 60s)', bestTimes: ['12:30', '19:00', '21:30'], bestDays: 'Daily', hashtagLimit: 5, note: 'Loop-friendly ending; title carries the search keywords.' },
    x: { label: 'X (Twitter)', format: 'Single post or short thread', bestTimes: ['09:00', '13:00', '20:30'], bestDays: 'Weekdays', hashtagLimit: 3, note: 'One idea per post; threads earn saves when each post stands alone.' },
  };

  const LANGUAGES = { en: 'English', 'roman-urdu': 'Roman Urdu', mixed: 'Mixed (EN hook + Roman Urdu caption)' };
  const CADENCES = {
    daily: 'Every day (30 posts)',
    weekdays: 'Weekdays only (Mon–Fri)',
    alternate: 'Every other day',
    'three-weekly': '3× a week (Mon / Wed / Fri)',
  };

  const HOOKS = {
    en: [
      'Nobody tells you this about {topic} — until it costs you.',
      'I wish I had known this about {topic} a year ago.',
      'Stop scrolling: {topic}, explained in under a minute.',
      '3 things about {topic} that actually work (number 2 surprises people).',
      'The honest truth about {topic}, from someone who does it daily.',
      'If I had to start {topic} from zero, here is exactly what I would do.',
      'You are probably doing {topic} the hard way. Try this instead.',
      'A small change in {topic} that makes a big difference.',
    ],
    ru: [
      'Ye baat {topic} ke baray mein koi nahi batata — jab tak nuqsan na ho jaye.',
      'Kaash mujhe {topic} ki ye baat ek saal pehle pata hoti.',
      'Rukein! {topic} — sirf ek minute mein samjhein.',
      '{topic} ki 3 baatein jo waqai kaam karti hain (dusri wali sab ko hairan karti hai).',
      '{topic} ki asal haqeeqat, us shakhs se jo ye roz karta hai.',
      'Agar mujhe {topic} zero se shuru karna pare to main bilkul ye karunga.',
      'Aap shayad {topic} mushkil tareeqay se kar rahe hain. Ye try karein.',
      '{topic} mein ek chhoti si tabdeeli, lekin farq bohat bara.',
    ],
  };

  const CAPTION_BODIES = {
    en: [
      'Here is the simple version: start small, stay consistent, and measure what happens. Most people quit right before it starts working.',
      'What worked for me: one clear step at a time, no fancy tools, just showing up. Steal the process and make it yours.',
      'The part nobody posts about: it is boring in the middle. That is exactly where the results are made.',
    ],
    ru: [
      'Asaan alfaaz mein: chhota shuru karein, musalsal rahen, aur result note karein. Aksar log bilkul usi waqt ruk jate hain jab kaam banne wala hota hai.',
      'Mere liye jo kaam kiya: ek waqt mein ek clear step, koi fancy tool nahi, bas roz hazir hona. Ye tareeqa aap bhi apna sakte hain.',
      'Jo hissa koi post nahi karta: darmiyan mein ye boring lagta hai. Aur asal result wahin banta hai.',
    ],
  };

  /* ------------------------------ helpers ------------------------------ */

  function isPlainObject(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function cleanText(v, max) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max || 200);
  }
  function slugify(text) {
    return cleanText(text, 120).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'idea';
  }
  function parseISODate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [y, m, d] = value.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
    return date;
  }
  function toISODate(date) {
    const pad = (n) => String(n).padStart(2, '0');
    return date.getUTCFullYear() + '-' + pad(date.getUTCMonth() + 1) + '-' + pad(date.getUTCDate());
  }
  function addDays(iso, days) {
    const date = parseISODate(iso);
    if (!date) return null;
    date.setUTCDate(date.getUTCDate() + days);
    return toISODate(date);
  }
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function weekdayOf(iso) {
    const date = parseISODate(iso);
    return date ? WEEKDAYS[date.getUTCDay()] : '';
  }
  function titleCase(text) {
    const t = cleanText(text, 160);
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  }
  // Deterministic pick so regenerating the same plan gives the same plan.
  function pick(list, seed) { return list[Math.abs(seed) % list.length]; }

  /* ---------------------------- validation ----------------------------- */

  function validateConfig(input) {
    const errors = [];
    const cfg = isPlainObject(input) ? input : {};
    if (!NICHES[cfg.niche]) errors.push('Choose a niche: developer, clinic, english-teacher or freelancer.');
    if (!GOALS[cfg.goal]) errors.push('Choose a goal: grow, leads, community or authority.');
    if (!PLATFORMS[cfg.platform]) errors.push('Choose a platform: LinkedIn, Instagram, TikTok, YouTube Shorts or X.');
    if (!LANGUAGES[cfg.language]) errors.push('Choose a language: English, Roman Urdu or Mixed.');
    if (cfg.cadence != null && cfg.cadence !== '' && !CADENCES[cfg.cadence]) errors.push('Choose a valid posting cadence.');
    if (!parseISODate(cfg.startDate)) errors.push('Start date must be a real date in YYYY-MM-DD format.');
    const focus = cleanText(cfg.focus, 80);
    if (focus && focus.length < 3) errors.push('Focus topic is too short — use at least 3 characters, or leave it empty.');
    if (typeof cfg.focus === 'string' && cfg.focus.trim().length > 80) errors.push('Focus topic must be 80 characters or fewer.');
    return errors;
  }

  function validateTopic(topic, field) {
    const t = cleanText(topic, 200);
    if (t.length < 3) return (field || 'Topic') + ' needs at least 3 characters.';
    if (typeof topic === 'string' && topic.trim().length > 200) return (field || 'Topic') + ' must be 200 characters or fewer.';
    return null;
  }

  /* --------------------------- generators ------------------------------ */

  function langKey(language) { return language === 'roman-urdu' ? 'ru' : 'en'; }

  function generateHook(topic, language, seed) {
    const err = validateTopic(topic, 'Topic');
    if (err) throw new Error(err);
    const key = language === 'roman-urdu' ? 'ru' : 'en'; // mixed hooks stay English by design
    return pick(HOOKS[key], seed == null ? topic.length : seed).replace('{topic}', cleanText(topic, 160));
  }

  function generateHashtags(niche, platform, topic) {
    const base = (NICHES[niche] ? NICHES[niche].hashtags : []).slice();
    if (topic) {
      const words = cleanText(topic, 80).toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter((w) => w.length > 3).slice(0, 2);
      words.forEach((w) => base.unshift('#' + w.charAt(0).toUpperCase() + w.slice(1)));
    }
    const limit = PLATFORMS[platform] ? PLATFORMS[platform].hashtagLimit : 8;
    const seen = new Set();
    return base.filter((tag) => {
      const k = tag.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    }).slice(0, limit);
  }

  function generateCaption(options) {
    const opts = isPlainObject(options) ? options : {};
    const err = validateTopic(opts.topic, 'Topic');
    if (err) throw new Error(err);
    const niche = NICHES[opts.niche] ? opts.niche : 'freelancer';
    const goal = GOALS[opts.goal] ? opts.goal : 'grow';
    const platform = PLATFORMS[opts.platform] ? opts.platform : 'instagram';
    const language = LANGUAGES[opts.language] ? opts.language : 'en';
    const seed = opts.seed == null ? cleanText(opts.topic).length : opts.seed;
    const hook = generateHook(opts.topic, language, seed);
    const bodyKey = language === 'en' ? 'en' : 'ru'; // mixed: EN hook + Roman Urdu body
    const body = pick(CAPTION_BODIES[bodyKey], seed + 1);
    const cta = GOALS[goal].cta[bodyKey];
    const hashtags = generateHashtags(niche, platform, opts.topic);
    const parts = [hook, '', body, '', cta];
    if (NICHES[niche].disclaimer) parts.push('', NICHES[niche].disclaimer);
    parts.push('', hashtags.join(' '));
    return { hook, body, cta, hashtags, caption: parts.join('\n') };
  }

  function cadenceAllows(cadence, iso, dayIndex) {
    const dow = parseISODate(iso).getUTCDay(); // 0 Sun … 6 Sat
    switch (cadence) {
      case 'weekdays': return dow >= 1 && dow <= 5;
      case 'alternate': return dayIndex % 2 === 0;
      case 'three-weekly': return dow === 1 || dow === 3 || dow === 5;
      default: return true; // daily
    }
  }

  function generateCalendar(input) {
    const errors = validateConfig(input);
    if (errors.length) throw new Error(errors.join(' '));
    const cfg = {
      niche: input.niche, goal: input.goal, platform: input.platform,
      language: input.language, startDate: input.startDate,
      cadence: input.cadence || 'daily', focus: cleanText(input.focus, 80),
    };
    const niche = NICHES[cfg.niche];
    const platform = PLATFORMS[cfg.platform];
    const entries = [];
    let postNumber = 0;
    for (let dayIndex = 0; dayIndex < 30; dayIndex += 1) {
      const date = addDays(cfg.startDate, dayIndex);
      if (!cadenceAllows(cfg.cadence, date, dayIndex)) continue;
      postNumber += 1;
      const pillar = pick(niche.pillars, postNumber - 1);
      let topic = pick(niche.topics, (postNumber - 1) * 5 + Math.floor((postNumber - 1) / niche.topics.length));
      if (cfg.focus && postNumber % 5 === 0) topic = topic + ' — with a focus on ' + cfg.focus;
      const made = generateCaption({
        topic, niche: cfg.niche, goal: cfg.goal, platform: cfg.platform,
        language: cfg.language, seed: postNumber * 7 + dayIndex,
      });
      entries.push({
        id: 'day-' + (dayIndex + 1),
        day: dayIndex + 1,
        post: postNumber,
        date,
        weekday: weekdayOf(date),
        niche: cfg.niche,
        goal: cfg.goal,
        platform: cfg.platform,
        language: cfg.language,
        pillar,
        title: titleCase(topic),
        hook: made.hook,
        caption: made.caption,
        hashtags: made.hashtags,
        format: platform.format,
        bestTimePKT: pick(platform.bestTimes, postNumber - 1),
        cta: made.cta,
        status: 'planned',
      });
    }
    return { config: cfg, generatedFor: niche.label, goalAngle: GOALS[cfg.goal].angle, entries };
  }

  function samplePlan(startDate) {
    return generateCalendar({
      niche: 'english-teacher', goal: 'community', platform: 'instagram',
      language: 'mixed', startDate: parseISODate(startDate) ? startDate : '2027-01-04',
      cadence: 'daily', focus: 'speaking confidence for shy students',
    });
  }

  /* ------------------------------ idea bank ---------------------------- */

  const IDEA_BANK = [
    ['developer', 'instagram', 'Tutorial', 'Screen-record a 45-second fix for a common error'],
    ['developer', 'linkedin', 'Build in public', 'Weekly build log: shipped, stuck, next'],
    ['developer', 'x', 'Thread', '7 lessons from my first paying client project'],
    ['developer', 'youtube-shorts', 'Demo', 'Watch me automate a boring task in 60 seconds'],
    ['developer', 'tiktok', 'Myth busting', '"AI will replace developers" — my honest take'],
    ['developer', 'linkedin', 'Proof', 'Case study: problem, build, result, screenshot'],
    ['clinic', 'instagram', 'Education', 'Carousel: 5 numbers every adult should know'],
    ['clinic', 'tiktok', 'Q&A', 'Doctor answers one patient question in 40 seconds'],
    ['clinic', 'linkedin', 'Trust', 'How our clinic handles follow-ups and reports'],
    ['clinic', 'youtube-shorts', 'Prevention', 'One habit a week for a healthier family'],
    ['clinic', 'instagram', 'Myth busting', 'True or false? Common home-remedy myths'],
    ['clinic', 'x', 'Awareness', 'Seasonal health reminder thread for Lahore weather'],
    ['english-teacher', 'instagram', 'Challenge', '7-day speaking challenge with daily prompts'],
    ['english-teacher', 'tiktok', 'Vocabulary', 'One word, one sentence, one pronunciation tip'],
    ['english-teacher', 'youtube-shorts', 'Grammar', 'Grammar in 60 seconds: since vs for'],
    ['english-teacher', 'linkedin', 'Confidence', 'How shy students start speaking in week one'],
    ['english-teacher', 'x', 'Community', 'Daily speaking prompt — reply with a voice note'],
    ['english-teacher', 'instagram', 'Community', 'Member spotlight: before/after speaking clip'],
    ['freelancer', 'linkedin', 'Proof', 'Before/after deliverable with client permission'],
    ['freelancer', 'instagram', 'Process', 'Reel: my desk, my tools, my delivery checklist'],
    ['freelancer', 'x', 'Pricing', 'What actually goes into a fair freelance quote'],
    ['freelancer', 'tiktok', 'Behind scenes', 'A realistic day of client work, no glamour'],
    ['freelancer', 'youtube-shorts', 'Tutorial', 'The template I send every new client'],
    ['freelancer', 'linkedin', 'Leads', '"I have 2 slots this month" — with proof, not hype'],
  ].map((row, i) => ({
    id: 'idea-' + (i + 1), niche: row[0], platform: row[1], category: row[2], title: row[3],
    effort: i % 3 === 0 ? 'Low (15 min)' : i % 3 === 1 ? 'Medium (30 min)' : 'High (1 hr)',
  }));

  function searchIdeas(query, niche, platform) {
    const q = cleanText(query, 80).toLowerCase();
    return IDEA_BANK.filter((idea) => {
      if (niche && niche !== 'all' && idea.niche !== niche) return false;
      if (platform && platform !== 'all' && idea.platform !== platform) return false;
      if (!q) return true;
      return (idea.title + ' ' + idea.category + ' ' + NICHES[idea.niche].label).toLowerCase().includes(q);
    });
  }

  /* --------------------------- repurposing ----------------------------- */

  function repurpose(idea, options) {
    const err = validateTopic(idea, 'Idea');
    if (err) throw new Error(err);
    const opts = isPlainObject(options) ? options : {};
    const niche = NICHES[opts.niche] ? opts.niche : 'freelancer';
    const goal = GOALS[opts.goal] ? opts.goal : 'grow';
    const language = LANGUAGES[opts.language] ? opts.language : 'en';
    const topic = cleanText(idea, 160);
    const outlines = {
      linkedin: ['Open with the story or result in line one', '3 short paragraphs: problem → what you did → lesson', 'End with a question to invite comments'],
      instagram: ['Slide/Reel hook: the boldest line first', 'Show, do not tell: demo, screenshot or before/after', 'Caption adds context + save-worthy summary'],
      tiktok: ['Say the hook to camera in the first 2 seconds', 'One point, one example, fast cuts', 'End by teasing the next part / asking a question'],
      'youtube-shorts': ['Title carries the search keywords', 'Deliver the payoff before second 40', 'Loop the ending back into the opening line'],
      x: ['Post 1 is the whole idea in one line', 'Posts 2–4: evidence, example, mistake to avoid', 'Final post: summary + one clear call to action'],
    };
    return Object.keys(PLATFORMS).map((platform, i) => {
      const made = generateCaption({ topic, niche, goal, platform, language, seed: topic.length + i * 3 });
      return {
        platform,
        platformLabel: PLATFORMS[platform].label,
        format: PLATFORMS[platform].format,
        hook: made.hook,
        outline: outlines[platform],
        caption: made.caption,
        hashtags: made.hashtags,
        bestTimePKT: PLATFORMS[platform].bestTimes[1] || PLATFORMS[platform].bestTimes[0],
      };
    });
  }

  /* ------------------------------ streak ------------------------------- */

  function normalisePosted(posted) {
    if (!Array.isArray(posted)) return [];
    return Array.from(new Set(posted.filter((d) => parseISODate(d)))).sort();
  }

  function togglePosted(posted, date) {
    if (!parseISODate(date)) throw new Error('Posted date must be a real YYYY-MM-DD date.');
    const list = normalisePosted(posted);
    return list.includes(date) ? list.filter((d) => d !== date) : list.concat(date).sort();
  }

  function computeStreak(posted, today) {
    const list = normalisePosted(posted);
    const set = new Set(list);
    const todayIso = parseISODate(today) ? today : toISODate(new Date());
    let current = 0;
    let cursor = set.has(todayIso) ? todayIso : addDays(todayIso, -1);
    while (cursor && set.has(cursor)) { current += 1; cursor = addDays(cursor, -1); }
    let longest = 0; let run = 0; let prev = null;
    list.forEach((d) => {
      run = prev && addDays(prev, 1) === d ? run + 1 : 1;
      longest = Math.max(longest, run);
      prev = d;
    });
    const last7 = list.filter((d) => d > addDays(todayIso, -7) && d <= todayIso).length;
    const last14 = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = addDays(todayIso, -i);
      last14.push({ date: d, weekday: weekdayOf(d).slice(0, 3), posted: set.has(d), isToday: d === todayIso });
    }
    return { current, longest, total: list.length, last7, postedToday: set.has(todayIso), last14 };
  }

  /* ------------------------------ export ------------------------------- */

  function csvCell(value) {
    const text = Array.isArray(value) ? value.join(' ') : String(value == null ? '' : value);
    return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function calendarToCSV(calendar) {
    const entries = calendar && Array.isArray(calendar.entries) ? calendar.entries : [];
    const header = ['Day', 'Date', 'Weekday', 'Platform', 'Format', 'Best time (PKT)', 'Pillar', 'Title', 'Hook', 'Caption', 'Hashtags', 'Status'];
    const rows = entries.map((e) => [
      e.day, e.date, e.weekday, PLATFORMS[e.platform] ? PLATFORMS[e.platform].label : e.platform,
      e.format, e.bestTimePKT, e.pillar, e.title, e.hook, e.caption, e.hashtags, e.status || 'planned',
    ].map(csvCell).join(','));
    return [header.join(',')].concat(rows).join('\r\n') + '\r\n';
  }

  function calendarToJSON(calendar, posted) {
    return JSON.stringify({
      app: 'creator-content-calendar', version: 1,
      exportedAt: new Date().toISOString(),
      config: calendar ? calendar.config : null,
      entries: calendar ? calendar.entries : [],
      posted: normalisePosted(posted),
    }, null, 2);
  }

  function parseImportedJSON(text) {
    let data;
    try { data = JSON.parse(String(text || '')); } catch (e) { return { ok: false, errors: ['That file is not valid JSON.'] }; }
    if (!isPlainObject(data) || !Array.isArray(data.entries) || !data.entries.length) {
      return { ok: false, errors: ['JSON must contain a non-empty "entries" array (export one from this app first).'] };
    }
    const errors = [];
    data.entries.forEach((e, i) => {
      if (!isPlainObject(e) || !parseISODate(e.date) || !cleanText(e.title)) errors.push('Entry ' + (i + 1) + ' needs a valid date and title.');
    });
    if (errors.length) return { ok: false, errors: errors.slice(0, 5) };
    const config = isPlainObject(data.config) && !validateConfig(data.config).length ? data.config : null;
    return {
      ok: true, errors: [],
      calendar: { config, entries: data.entries },
      posted: normalisePosted(data.posted),
    };
  }

  function bestTimesTable() {
    return Object.keys(PLATFORMS).map((key) => ({
      platform: key, label: PLATFORMS[key].label, format: PLATFORMS[key].format,
      bestTimesPKT: PLATFORMS[key].bestTimes.slice(), bestDays: PLATFORMS[key].bestDays, note: PLATFORMS[key].note,
    }));
  }

  return {
    NICHES, GOALS, PLATFORMS, LANGUAGES, CADENCES, IDEA_BANK,
    validateConfig, validateTopic, generateCalendar, samplePlan,
    generateHook, generateCaption, generateHashtags, searchIdeas,
    repurpose, togglePosted, computeStreak, normalisePosted,
    calendarToCSV, calendarToJSON, parseImportedJSON, bestTimesTable,
    addDays, weekdayOf, parseISODate, toISODate, slugify, cleanText,
  };
});
