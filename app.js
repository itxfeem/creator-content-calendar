'use strict';
/* Creator Content Calendar — browser UI. All logic lives in src/core.js. */
(function () {
  const C = window.CreatorCalendar;
  const $ = (id) => document.getElementById(id);
  const STORE_KEY = 'creator-content-calendar:v1';
  const THEME_KEY = 'creator-content-calendar:theme';

  let calendar = null;
  let posted = [];
  let genSeed = 3;

  /* ------------------------------ theme ------------------------------ */
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const btn = $('themeToggle');
    btn.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* private mode */ }
  }
  const savedTheme = (() => { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } })();
  applyTheme(savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('themeToggle').addEventListener('click', () =>
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

  /* --------------------------- persistence --------------------------- */
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ calendar, posted })); } catch (e) { /* storage full/blocked: app still works */ }
  }
  function restore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && data.calendar && Array.isArray(data.calendar.entries)) calendar = data.calendar;
      posted = C.normalisePosted(data && data.posted);
      if (calendar && calendar.config) fillForm(calendar.config);
    } catch (e) { calendar = null; posted = []; }
  }

  /* ------------------------------ helpers ---------------------------- */
  function esc(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function todayISO() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  }
  function showError(id, message) {
    const el = $(id);
    el.textContent = message || '';
    el.hidden = !message;
  }
  function download(filename, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function copyText(text, statusEl) {
    try {
      await navigator.clipboard.writeText(text);
      if (statusEl) statusEl.textContent = 'Copied ✓';
    } catch (e) {
      if (statusEl) statusEl.textContent = 'Copy blocked by the browser — select the text manually.';
    }
  }

  /* ------------------------------ planner ---------------------------- */
  function readForm() {
    return {
      niche: $('niche').value, goal: $('goal').value, platform: $('platform').value,
      language: $('language').value, startDate: $('startDate').value,
      cadence: $('cadence').value, focus: $('focus').value,
    };
  }
  function fillForm(cfg) {
    $('niche').value = cfg.niche; $('goal').value = cfg.goal; $('platform').value = cfg.platform;
    $('language').value = cfg.language; $('startDate').value = cfg.startDate;
    $('cadence').value = cfg.cadence || 'daily'; $('focus').value = cfg.focus || '';
  }

  function renderCalendar() {
    const box = $('calendar');
    const filter = $('calendarFilter').value;
    const entries = calendar ? calendar.entries : [];
    const visible = entries.filter((e) =>
      filter === 'all' || (filter === 'posted') === posted.includes(e.date));
    $('calendarEmpty').hidden = entries.length > 0;
    if (calendar && calendar.config) {
      const cfg = calendar.config;
      $('planSummary').textContent =
        entries.length + ' posts · ' + C.NICHES[cfg.niche].label + ' · ' + C.GOALS[cfg.goal].label +
        ' · ' + C.PLATFORMS[cfg.platform].label + ' · ' + C.LANGUAGES[cfg.language] +
        ' · starts ' + cfg.startDate + '. ' + (calendar.goalAngle || '');
    } else if (entries.length) {
      $('planSummary').textContent = entries.length + ' imported posts.';
    } else {
      $('planSummary').textContent = '';
    }
    box.innerHTML = visible.map((e) => {
      const done = posted.includes(e.date);
      return '<article class="day' + (done ? ' posted' : '') + '">' +
        '<div class="day-head"><span>Day ' + esc(e.day) + ' · ' + esc(e.weekday) + ' ' + esc(e.date) + '</span>' +
        '<span class="pill">' + esc(e.pillar) + '</span></div>' +
        '<h3>' + esc(e.title) + '</h3>' +
        '<p class="hook">“' + esc(e.hook) + '”</p>' +
        '<p class="meta">' + esc(e.format) + ' · Best time <strong>' + esc(e.bestTimePKT) + ' PKT</strong></p>' +
        '<p class="tags">' + esc((e.hashtags || []).join(' ')) + '</p>' +
        '<details><summary>Full caption</summary><pre>' + esc(e.caption) + '</pre></details>' +
        '<div class="row">' +
          '<label class="posted-check"><input type="checkbox" data-posted="' + esc(e.date) + '"' + (done ? ' checked' : '') + '> Posted</label>' +
          '<button type="button" data-copy="' + esc(e.id) + '">Copy caption</button>' +
          '<button type="button" data-repurpose="' + esc(e.id) + '">Repurpose →</button>' +
        '</div></article>';
    }).join('') || (entries.length ? '<p class="empty">Nothing matches this filter yet.</p>' : '');

    box.querySelectorAll('[data-posted]').forEach((input) =>
      input.addEventListener('change', () => {
        posted = C.togglePosted(posted, input.dataset.posted);
        save(); renderCalendar(); renderStreak();
      }));
    box.querySelectorAll('[data-copy]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const entry = entries.find((e) => e.id === btn.dataset.copy);
        if (entry) copyText(entry.caption, $('exportStatus'));
      }));
    box.querySelectorAll('[data-repurpose]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const entry = entries.find((e) => e.id === btn.dataset.repurpose);
        if (!entry) return;
        $('repurposeIdea').value = entry.title;
        runRepurpose();
        document.getElementById('repurpose').scrollIntoView({ behavior: 'smooth' });
      }));
  }

  $('planForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const cfg = readForm();
    const errors = C.validateConfig(cfg);
    if (errors.length) { showError('formError', errors.join(' ')); return; }
    showError('formError', '');
    calendar = C.generateCalendar(cfg);
    save(); renderCalendar();
    $('exportStatus').textContent = 'Calendar generated and saved in this browser ✓';
  });

  function loadSample() {
    calendar = C.samplePlan(todayISO());
    fillForm(calendar.config);
    showError('formError', '');
    save(); renderCalendar();
    $('exportStatus').textContent = 'Sample plan loaded: English speaking society, community goal, Instagram, mixed language.';
    document.getElementById('planner').scrollIntoView({ behavior: 'smooth' });
  }
  $('sampleBtn').addEventListener('click', loadSample);
  $('heroSample').addEventListener('click', loadSample);
  $('clearBtn').addEventListener('click', () => {
    calendar = null; posted = [];
    try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    renderCalendar(); renderStreak();
    $('exportStatus').textContent = 'Saved plan and streak cleared from this browser.';
  });
  $('calendarFilter').addEventListener('change', renderCalendar);

  /* ------------------------------ export ----------------------------- */
  function requireCalendar() {
    if (calendar && calendar.entries.length) return true;
    $('exportStatus').textContent = 'Generate or load a plan first, then export it.';
    return false;
  }
  $('exportCsv').addEventListener('click', () => {
    if (!requireCalendar()) return;
    download('content-calendar.csv', C.calendarToCSV(calendar), 'text/csv;charset=utf-8');
    $('exportStatus').textContent = 'CSV downloaded — opens in Excel / Google Sheets.';
  });
  $('exportJson').addEventListener('click', () => {
    if (!requireCalendar()) return;
    download('content-calendar.json', C.calendarToJSON(calendar, posted), 'application/json');
    $('exportStatus').textContent = 'JSON downloaded — import it here anytime to restore.';
  });
  $('printBtn').addEventListener('click', () => window.print());
  $('importJson').addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    file.text().then((text) => {
      const result = C.parseImportedJSON(text);
      if (!result.ok) { $('exportStatus').textContent = 'Import failed: ' + result.errors.join(' '); return; }
      calendar = result.calendar;
      posted = result.posted;
      if (calendar.config) fillForm(calendar.config);
      save(); renderCalendar(); renderStreak();
      $('exportStatus').textContent = 'Imported ' + calendar.entries.length + ' posts ✓';
    }).catch(() => { $('exportStatus').textContent = 'Could not read that file.'; });
    event.target.value = '';
  });

  /* ------------------------- hook generator -------------------------- */
  function runGenerator() {
    const topic = $('genTopic').value;
    const err = C.validateTopic(topic, 'Topic');
    if (err) { showError('genError', err); $('genOutput').hidden = true; return; }
    showError('genError', '');
    const made = C.generateCaption({
      topic, niche: $('niche').value, goal: $('genGoal').value,
      platform: $('platform').value, language: $('genLanguage').value, seed: genSeed,
    });
    $('genHook').textContent = made.hook;
    $('genCaption').textContent = made.caption;
    $('genOutput').hidden = false;
    $('copyStatus').textContent = '';
  }
  $('genForm').addEventListener('submit', (e) => { e.preventDefault(); runGenerator(); });
  $('genShuffle').addEventListener('click', () => { genSeed += 1; runGenerator(); });
  $('copyCaption').addEventListener('click', () => copyText($('genCaption').textContent, $('copyStatus')));

  /* ------------------------------ idea bank -------------------------- */
  function renderIdeas() {
    const ideas = C.searchIdeas($('ideaSearch').value, $('ideaNiche').value, $('ideaPlatform').value);
    $('ideaCount').textContent = ideas.length + ' idea' + (ideas.length === 1 ? '' : 's') + ' — click one to repurpose it into 5 formats.';
    $('ideaGrid').innerHTML = ideas.map((idea) =>
      '<article class="idea"><div><span class="pill">' + esc(idea.category) + '</span> ' +
      '<span class="pill">' + esc(C.PLATFORMS[idea.platform].label) + '</span></div>' +
      '<h3>' + esc(idea.title) + '</h3>' +
      '<p class="meta">' + esc(C.NICHES[idea.niche].label) + ' · Effort: ' + esc(idea.effort) + '</p>' +
      '<div class="row"><button type="button" data-idea="' + esc(idea.id) + '">Use this idea →</button></div></article>'
    ).join('') || '<p class="empty">No ideas match — try a shorter search.</p>';
    $('ideaGrid').querySelectorAll('[data-idea]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const idea = C.IDEA_BANK.find((i) => i.id === btn.dataset.idea);
        if (!idea) return;
        $('repurposeIdea').value = idea.title;
        $('genTopic').value = idea.title;
        runRepurpose();
        document.getElementById('repurpose').scrollIntoView({ behavior: 'smooth' });
      }));
  }
  ['ideaSearch', 'ideaNiche', 'ideaPlatform'].forEach((id) =>
    $(id).addEventListener('input', renderIdeas));

  /* ---------------------------- repurposing -------------------------- */
  function runRepurpose() {
    const idea = $('repurposeIdea').value;
    const err = C.validateTopic(idea, 'Idea');
    if (err) { showError('repurposeError', err); $('repurposeOutput').innerHTML = ''; return; }
    showError('repurposeError', '');
    const cfg = calendar && calendar.config ? calendar.config : readForm();
    const formats = C.repurpose(idea, { niche: cfg.niche, goal: cfg.goal, language: cfg.language });
    $('repurposeOutput').innerHTML = formats.map((f) =>
      '<article class="repurpose-card"><h3>' + esc(f.platformLabel) + '</h3>' +
      '<p class="meta">' + esc(f.format) + ' · ' + esc(f.bestTimePKT) + ' PKT</p>' +
      '<p class="hook">“' + esc(f.hook) + '”</p>' +
      '<ol>' + f.outline.map((step) => '<li>' + esc(step) + '</li>').join('') + '</ol>' +
      '<details><summary>Caption</summary><pre class="output">' + esc(f.caption) + '</pre></details></article>'
    ).join('');
  }
  $('repurposeForm').addEventListener('submit', (e) => { e.preventDefault(); runRepurpose(); });

  /* ------------------------------- streak ---------------------------- */
  function renderStreak() {
    const s = C.computeStreak(posted, todayISO());
    $('streakCurrent').textContent = s.current;
    $('streakLongest').textContent = s.longest;
    $('streakWeek').textContent = s.last7;
    $('streakTotal').textContent = s.total;
    $('markToday').textContent = s.postedToday ? 'Undo — today not posted' : 'Mark today as posted';
    $('streakDots').innerHTML = s.last14.map((d) =>
      '<span class="dot' + (d.posted ? ' done' : '') + (d.isToday ? ' today' : '') + '" title="' + esc(d.date) + '">' +
      '<i aria-hidden="true">' + (d.posted ? '✓' : '·') + '</i>' + esc(d.weekday) +
      '<span class="sr-only">' + (d.posted ? ' posted' : ' not posted') + '</span></span>'
    ).join('');
  }
  $('markToday').addEventListener('click', () => {
    posted = C.togglePosted(posted, todayISO());
    save(); renderStreak(); renderCalendar();
  });

  /* ---------------------------- best times --------------------------- */
  document.querySelector('#timesTable tbody').innerHTML = C.bestTimesTable().map((row) =>
    '<tr><th scope="row">' + esc(row.label) + '</th><td>' + esc(row.format) + '</td>' +
    '<td>' + esc(row.bestTimesPKT.join(', ')) + '</td><td>' + esc(row.bestDays) + '</td>' +
    '<td>' + esc(row.note) + '</td></tr>'
  ).join('');

  /* -------------------------------- init ----------------------------- */
  $('startDate').value = todayISO();
  restore();
  if (!$('startDate').value) $('startDate').value = todayISO();
  renderCalendar();
  renderIdeas();
  renderStreak();
})();
