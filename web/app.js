// Page logic. build.mjs puts LESSONS, text.js and icons.js in front of this file.

// ---------- Helpers ----------
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const map = (list, toHtml) => list.map(toHtml).join('');

/** localStorage that keeps working when the browser blocks storage. */
const storage = {
  get(key, fallback) {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* the page still works, it just does not remember */
    }
  },
};

// ---------- State ----------
function readFinished() {
  try {
    return new Set(JSON.parse(storage.get('aqa-done', '[]')).filter((id) => LESSONS[id]));
  } catch {
    return new Set();
  }
}

const state = {
  lang: storage.get('aqa-lang') === 'en' ? 'en' : 'vi',
  finished: readFinished(),
};

// ---------- Lessons and phases ----------
const lessonIds = Object.keys(LESSONS);
const CAPSTONE = PHASES.length;
const phaseName = (phase) => (phase === CAPSTONE ? 'Capstone' : `Phase ${phase}`);
const lessonsOf = (phase) => lessonIds.filter((id) => LESSONS[id].phase === phase);
const finishedIn = (ids) => ids.filter((id) => state.finished.has(id)).length;
const progressBar = (ids, className = '') =>
  `<span class="progress ${className}"><i style="width:${(finishedIn(ids) / ids.length) * 100}%"></i></span>`;

/** The address decides the page: #l03 = lesson, #p2 = first lesson of phase 2, anything else = roadmap (null). */
function currentLesson() {
  const hash = location.hash.slice(1);
  if (LESSONS[hash.toUpperCase()]) return hash.toUpperCase();
  const phase = /^p(\d)$/.exec(hash);
  return (phase && lessonsOf(Number(phase[1]))[0]) ?? null;
}

function goTo(target) {
  if (location.hash === `#${target}`) render();
  else location.hash = target;
}

// ---------- Roadmap page ----------
const COLOR = { blue: '#2563eb', green: '#15803d', purple: '#7c3aed', pink: '#be185d', amber: '#b45309' };
const DAY_COLORS = ['blue', 'green', 'green', 'blue', 'amber', 'green', 'amber'];
const TIME_SPLIT = [
  { hours: 5, color: 'green' },
  { hours: 2, color: 'blue' },
  { hours: 2, color: 'amber' },
];
const MILESTONES = [
  { week: 6, color: 'blue' },
  { week: 10, color: 'green' },
  { week: 15, color: 'purple' },
  { week: 22, color: 'pink' },
  { week: 26, color: 'amber' },
];
const ROAD =
  'M20 268C50 262 110 190 165 190S220 240 270 238 380 226 372 170 280 130 300 88 370 44 420 48 500 92 540 96';
/** Where each phase sits on the road, [x, y]. */
const ROAD_STOPS = [
  [60, 250],
  [165, 190],
  [270, 238],
  [372, 170],
  [300, 88],
  [420, 48],
  [540, 96],
];

function roadPicture() {
  const flag =
    '<path d="M530 116V78l24 9-24 10" fill="#ffb44d" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>';
  const stop = ([x, y], i) => {
    const phase = i + 1;
    const isLast = phase === CAPSTONE;
    const label = isLast ? flag : `<text x="${x}" y="${y + 8}" font-size="23">${phase}</text>`;
    return `<g data-go="p${phase}" class="phase-${phase}">
      <circle cx="${x}" cy="${y}" r="${isLast ? 36 : 27}" fill="var(--phase)" stroke="#fff" stroke-width="4"/>${label}</g>`;
  };
  return `<svg class="road" viewBox="0 0 600 300" aria-hidden="true">
    <path d="${ROAD}" fill="none" stroke="#071f33" stroke-width="40" stroke-linecap="round"/>
    <path d="${ROAD}" fill="none" stroke="#ffffff70" stroke-width="3" stroke-dasharray="12 12"/>
    ${map(ROAD_STOPS, stop)}</svg>`;
}

function ctaLabel(t, next) {
  if (!next) return t.review;
  return state.finished.size ? `${t.resume}: ${next}` : t.start;
}

function hero(t) {
  const next = lessonIds.find((id) => !state.finished.has(id));
  return `<div class="hero"><div class="container">
    <div><h1>${t.headline}</h1><p>${t.intro}</p>
      <button class="cta" data-go="${(next ?? lessonIds[0]).toLowerCase()}">${ctaLabel(t, next)}</button></div>
    ${roadPicture()}</div></div>`;
}

function phaseCard(t, text, i) {
  const phase = i + 1;
  const ids = lessonsOf(phase);
  return `<button class="phase-card phase-${phase}" data-go="p${phase}">
    <span class="phase-head">${PHASE_ICONS[i]}<span><b>${phaseName(phase)}</b>${t.weeks} ${PHASES[i].weeks}</span></span>
    <span class="phase-body"><h3>${text.title}</h3>
      <ul>${map(text.topics, (topic) => `<li>${topic}</li>`)}</ul>
      <span class="phase-output"><b>${t.youBuild}</b>${text.output}</span>
      ${progressBar(ids)}<span class="phase-count">${finishedIn(ids)}/${ids.length} ${t.items}</span></span></button>`;
}

function timeDonut(t) {
  const total = TIME_SPLIT.reduce((sum, part) => sum + part.hours, 0);
  const circumference = 2 * Math.PI * 70;
  let hoursBefore = 0;
  const arcs = map(TIME_SPLIT, ({ hours, color }) => {
    const length = (circumference * hours) / total - 3; // 3 = gap between arcs
    const offset = (-circumference * hoursBefore) / total;
    hoursBefore += hours;
    return `<circle cx="100" cy="100" r="70" fill="none" stroke="${COLOR[color]}" stroke-width="32"
      stroke-dasharray="${length} ${circumference}" stroke-dashoffset="${offset}" transform="rotate(-90 100 100)"/>`;
  });
  const legend = map(
    TIME_SPLIT,
    ({ hours, color }, i) =>
      `<div><u style="background:${COLOR[color]}"></u><b>${hours} ${t.hourUnit}</b> ${t.time[i]}</div>`,
  );
  return `<div class="donut"><svg viewBox="0 0 200 200" aria-hidden="true">${arcs}
    <text x="100" y="104" text-anchor="middle" font-size="28" font-weight="700" fill="currentColor">${total} ${t.hourUnit}</text>
    <text x="100" y="124" text-anchor="middle" font-size="15" fill="currentColor">${t.perWeek}</text></svg>
    <div class="legend">${legend}</div></div>`;
}

function roadmapPage() {
  const t = TEXT[state.lang];
  const days = map(
    t.week,
    ([day, activity, duration], i) =>
      `<div class="day"><b style="background:${COLOR[DAY_COLORS[i]]}">${day}</b><span>${activity}</span><i>${duration}</i></div>`,
  );
  const milestones = map(t.milestones, ([name, detail], i) => {
    const { week, color } = MILESTONES[i];
    return `<div class="milestone"><b style="background:${COLOR[color]}">${t.weekShort}${week}</b><span><strong>${name}</strong>${detail}</span></div>`;
  });
  return `${hero(t)}<div class="container">
    <h2>${t.phasesTitle}</h2>
    <div class="phase-grid">${map(t.phases, (text, i) => phaseCard(t, text, i))}</div>
    <div class="info-grid">
      <div><h2>${t.weekTitle}</h2>${days}</div>
      <div><h2>${t.timeTitle}</h2>${timeDonut(t)}</div>
      <div><h2>${t.milestonesTitle}</h2>${milestones}</div>
      <div><h2>${t.proofTitle}</h2><ul class="checklist">${map(t.proof, (item) => `<li>${item}</li>`)}</ul></div>
    </div></div>`;
}

// ---------- Lesson page ----------
function sidebar(t, id) {
  const { phase } = LESSONS[id];
  const { weeks, hours } = PHASES[phase - 1];
  const ids = lessonsOf(phase);
  const item = (itemId) => {
    const isFinished = state.finished.has(itemId);
    const current = itemId === id ? 'aria-current="page"' : '';
    return `<button class="side-item ${isFinished ? 'done' : ''}" data-go="${itemId.toLowerCase()}" ${current}>
      <u>${isFinished ? '✓ ' : ''}${itemId}</u><span>${LESSONS[itemId].title[state.lang]}</span></button>`;
  };
  return `<aside>
    <div class="side-head"><b>${phaseName(phase)}: ${t.phases[phase - 1].title}</b>
      <span>${t.weeks} ${weeks} · ${hours} ${t.hours} · ${finishedIn(ids)}/${ids.length}</span>${progressBar(ids)}</div>
    <button class="side-toggle" aria-expanded="false">${t.lessonList} ▾</button>
    <div class="side-list">${map(ids, item)}</div></aside>`;
}

function lessonPage(id) {
  const t = TEXT[state.lang];
  const { phase, title, time } = LESSONS[id];
  const position = lessonIds.indexOf(id);
  const isFinished = state.finished.has(id);
  const body = window.COURSE?.[state.lang]?.[id] ?? `<p>${t.loadError}</p>`;
  const step = (target, label) =>
    target ? `<button data-go="${target.toLowerCase()}">${label}</button>` : '<span></span>';
  return `<div class="container lesson phase-${phase}">${sidebar(t, id)}<article>
    <div class="lesson-head"><small>${id} · ${time[state.lang]}</small><h1>${title[state.lang]}</h1><div class="section-nav"></div></div>
    <div id="lesson-body">${body}</div>
    <div class="lesson-foot">${step(lessonIds[position - 1], `← ${t.previous}`)}
      <button class="finish" aria-pressed="${isFinished}">${isFinished ? `✓ ${t.finished}` : t.markFinished}</button>
      ${step(lessonIds[position + 1], `${t.next} →`)}</div></article></div>`;
}

// ---------- Header and footer ----------
function renderHeader() {
  const t = TEXT[state.lang];
  const id = currentLesson();
  const currentPhase = id ? LESSONS[id].phase : 0;
  const isDark = document.documentElement.dataset.themeMode === 'dark';
  document.documentElement.lang = state.lang;

  const theme = $('#theme');
  theme.innerHTML = isDark ? ICONS.sun : ICONS.moon;
  theme.title = isDark ? t.toLight : t.toDark;
  theme.setAttribute('aria-label', theme.title);

  const language = $('#lang');
  language.innerHTML = ICONS.globe + t.code;
  language.title = t.chooseLanguage;
  language.setAttribute('aria-label', `${t.chooseLanguage}: ${t.code}`);
  for (const button of $$('#lang-menu button')) {
    button.setAttribute('aria-checked', button.dataset.lang === state.lang);
  }

  const [weeks, lessons, hours] = t.facts;
  $('#topbar').innerHTML =
    `<span>${weeks}</span><span>${lessons}</span><span class="hide-mobile">${hours}</span>
    <span class="topbar-progress">${t.progress} ${finishedIn(lessonIds)}/${lessonIds.length}${progressBar(lessonIds, 'hide-mobile')}</span>`;

  const tab = (label, phase) => {
    const target = phase ? `p${phase}` : 'roadmap';
    const current = phase === currentPhase ? 'aria-current="page"' : '';
    return `<button class="phase-${phase}" data-go="${target}" ${current}>${label.replace('&', '&amp;')}</button>`;
  };
  const tabs = $('#tabs');
  tabs.innerHTML = map(['Roadmap', ...PHASES.map((phase) => phase.tab)], tab);
  tabs.scrollLeft = $('[aria-current]', tabs).offsetLeft - 60;
}

function renderFooter() {
  const t = TEXT[state.lang];
  const card = ({ name, url, phases }, i) =>
    `<a href="${url}" target="_blank" rel="noopener"><b>${name} <span aria-hidden="true">↗</span></b><span>${t.docs[i]}</span><small>${phases}</small></a>`;
  $('#footer').innerHTML =
    `<div class="container"><h2>${t.docsTitle}</h2><p>${t.docsIntro}</p><div class="refs">${map(DOCS, card)}</div></div>`;
}

// ---------- Rendering ----------
function render({ scrollToTop = true } = {}) {
  const id = currentLesson();
  renderHeader();
  renderFooter();
  $('#main').innerHTML = id ? lessonPage(id) : roadmapPage();
  if (id) {
    $('.section-nav').innerHTML = map(
      $$('#lesson-body section'),
      (section, i) => `<button data-section="${i}">${section.dataset.title}</button>`,
    );
  }
  if (scrollToTop) scrollTo(0, 0);
}

/** Loads the lessons of one language once, then calls back (also on failure: the page shows a message). */
function loadLanguage(lang, callback) {
  if (window.COURSE?.[lang]) return callback();
  const script = document.createElement('script');
  script.src = `content-${lang}.js`;
  script.onload = script.onerror = callback;
  document.body.append(script);
}

// ---------- Actions ----------
function toggleTheme() {
  const root = document.documentElement;
  root.dataset.themeMode = root.dataset.themeMode === 'dark' ? 'light' : 'dark';
  storage.set('aqa-mode', root.dataset.themeMode);
  renderHeader();
}

function openLanguageMenu(open) {
  $('#lang-menu').hidden = !open;
  $('#lang').setAttribute('aria-expanded', open);
}

function setLanguage(lang) {
  state.lang = lang;
  storage.set('aqa-lang', lang);
  openLanguageMenu(false);
  $('#lang').focus();
  loadLanguage(lang, () => render({ scrollToTop: false }));
}

function scrollToSection(index) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('#lesson-body section')[index].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}

async function copyCode(button) {
  const code = $('pre', button.closest('figure'));
  try {
    await navigator.clipboard.writeText(code.textContent);
    button.textContent = TEXT[state.lang].copied;
    setTimeout(() => (button.textContent = 'Copy'), 1400);
  } catch {
    getSelection().selectAllChildren(code); // no clipboard access: select it for Ctrl+C
  }
}

function answerQuestion(option) {
  const question = option.closest('.question');
  for (const item of $$('.option', question)) {
    item.disabled = true;
    if (item.dataset.correct === 'true') item.classList.add('right');
  }
  if (option.dataset.correct !== 'true') option.classList.add('wrong');
  $('.answer', question).hidden = false;
}

function toggleFinished() {
  const id = currentLesson();
  if (!state.finished.delete(id)) state.finished.add(id);
  storage.set('aqa-done', JSON.stringify([...state.finished]));
  const body = $('#lesson-body'); // keep the same element: it holds quiz answers and open hints
  render({ scrollToTop: false });
  $('#lesson-body').replaceWith(body);
  $('.finish').focus({ preventScroll: true });
}

/** First match wins. Each entry: selector of the clicked element -> action. */
const CLICK_ACTIONS = [
  ['#home', () => goTo('roadmap')],
  ['#theme', toggleTheme],
  ['#lang', () => openLanguageMenu($('#lang-menu').hidden)],
  ['#lang-menu button', (button) => setLanguage(button.dataset.lang)],
  ['[data-go]', (element) => goTo(element.dataset.go)],
  ['[data-section]', (button) => scrollToSection(button.dataset.section)],
  ['.side-toggle', (button) => button.setAttribute('aria-expanded', $('aside').classList.toggle('open'))],
  ['.copy', copyCode],
  ['.option', answerQuestion],
  ['.finish', toggleFinished],
];

document.addEventListener('click', (event) => {
  if (!event.target.closest('.lang')) openLanguageMenu(false);
  for (const [selector, action] of CLICK_ACTIONS) {
    const element = event.target.closest(selector);
    if (element) {
      action(element);
      return;
    }
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !$('#lang-menu').hidden) {
    openLanguageMenu(false);
    $('#lang').focus();
  }
});
addEventListener('hashchange', () => render());
loadLanguage(state.lang, () => render());
