// Exam pages: start screen, running exam and result. app.js calls ExamPage.show() for the addresses #e1 … #e6.

const PASS_SCORE = 80;
const KNOWLEDGE_POINTS = 30;
const escapeText = (text) =>
  String(text).replace(
    /[&<>"]/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char],
  );
/** Exam text is plain text with `code` and line breaks. */
const toHtml = (text) =>
  escapeText(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');

const shuffled = (length) => {
  const order = [...Array(length).keys()];
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
};

/** ctx = { storage, lang(), lessonTitle(id), onScore() }, given once by app.js. */
function createExamPage(ctx) {
  let timer;
  let busy = false;
  /** What the page shows now: { root, phase, exam, attempt }. */
  let view;

  const attemptKey = (phase) => `aqa-exam-${phase}`;
  const t = () => EXAM_TEXT[ctx.lang()];
  /** Exam text is { vi, en }, or one string when both languages are the same (code). */
  const say = (text) => (typeof text === 'string' ? text : text[ctx.lang()]);

  // ---------- Attempt: { end, questionOrder, optionOrder, answers, code, result } ----------
  function readAttempt(phase) {
    try {
      const attempt = JSON.parse(ctx.storage.get(attemptKey(phase), 'null'));
      const { questions } = EXAMS[phase];
      const isCurrent = attempt?.optionOrder?.length === questions.length;
      return isCurrent ? attempt : null;
    } catch {
      return null;
    }
  }
  const save = () => ctx.storage.set(attemptKey(view.phase), JSON.stringify(view.attempt));

  function begin() {
    const { exam } = view;
    view.attempt = {
      end: Date.now() + exam.minutes * 60_000,
      questionOrder: shuffled(exam.questions.length),
      optionOrder: exam.questions.map(({ options }) => shuffled(options.length)),
      answers: {},
      code: {},
      result: null,
    };
    save();
    draw();
    scrollTo(0, 0);
  }

  // ---------- Screens ----------
  function startScreen({ exam, phase }) {
    const best = ctx.bestScore(phase);
    return `<div class="exam-start"><p>${t().about}</p>
      <ul>${t()
        .rules.map((rule) => `<li>${rule(exam)}</li>`)
        .join('')}</ul>
      ${exam.tasks.some(({ app }) => app) ? `<p>${t().uiNote}</p>` : ''}
      <p><b>${t().best}:</b> ${best === undefined ? t().noScore : `${best}/100`}</p>
      <button class="exam-main" data-exam="begin">${t().begin}</button></div>`;
  }

  function questionHtml(index, number) {
    const { exam, attempt } = view;
    const { text, options } = exam.questions[index];
    const option = (i) => `<label class="exam-option">
      <input type="radio" name="q${index}" value="${i}" ${attempt.answers[index] === i ? 'checked' : ''}>
      <span>${toHtml(say(options[i]))}</span></label>`;
    return `<fieldset class="exam-question"><legend>${number}. ${toHtml(say(text))}</legend>
      ${attempt.optionOrder[index].map(option).join('')}</fieldset>`;
  }

  function taskHtml(task, i) {
    const code = view.attempt.code[task.id] ?? say(task.starter);
    const app = task.app
      ? `<p class="exam-note">${t().appUnderTest}</p><iframe title="${t().appUnderTest}" class="exam-app"></iframe>`
      : '';
    return `<div class="exam-task" data-task="${task.id}">
      <h4>${i + 1}. ${toHtml(say(task.title))} <small>${task.points} ${t().points}</small></h4>
      <p>${toHtml(say(task.text))}</p>${app}
      <textarea spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" rows="${Math.min(30, code.split('\n').length + 3)}"
        aria-label="${t().editor}: ${escapeText(say(task.title))}">${escapeText(code)}</textarea>
      <div class="exam-buttons"><button data-exam="run">${t().run}</button>
        <button data-exam="reset" class="quiet">${t().reset}</button><span>${t().editorHint}</span></div>
      <div class="exam-output" role="status"></div></div>`;
  }

  function runningScreen({ exam, attempt }) {
    const part = (type) =>
      exam.tasks
        .filter((task) => task.type === type)
        .map(taskHtml)
        .join('');
    return `<div class="exam-bar"><span>${t().timeLeft} <b class="exam-clock"></b></span>
        <button class="exam-main" data-exam="submit">${t().submit}</button></div>
      <h3>${t().knowledge} <small>${KNOWLEDGE_POINTS} ${t().points}</small></h3>
      ${attempt.questionOrder.map((index, i) => questionHtml(index, i + 1)).join('')}
      <h3>${t().code}</h3>${part('code')}<h3>${t().bug}</h3>${part('bug')}
      <button class="exam-main" data-exam="submit">${t().submit}</button>`;
  }

  function checksHtml({ results, logs = [] }, note = '') {
    const row = ({ name, passed, error }) => `<li class="${passed ? 'pass' : 'fail'}">
      <b>${passed ? t().passed : t().failed}</b> ${toHtml(say(name))}
      ${error ? `<pre>${escapeText(error === 'mustFail' ? t().mustFail : error)}</pre>` : ''}</li>`;
    return `<b>${t().checks}</b><ul>${results.map(row).join('')}</ul>${note && `<p class="exam-note">${note}</p>`}
      ${logs.length ? `<b>${t().console}</b><pre>${escapeText(logs.join('\n'))}</pre>` : ''}`;
  }

  function resultScreen({ exam, attempt }) {
    const { result, answers, code } = attempt;
    const isPassed = result.total >= PASS_SCORE;
    const wrong = attempt.questionOrder.filter((index) => answers[index] !== exam.questions[index].answer);
    const taskOf = (id) => exam.tasks.find((task) => task.id === id);
    const weakTasks = result.tasks.filter(({ id, points }) => points < taskOf(id).points);
    const lessons = [
      ...new Set([
        ...wrong.map((i) => exam.questions[i].lesson),
        ...weakTasks.map(({ id }) => taskOf(id).lesson),
      ]),
    ].sort();
    const lessonLink = (id) =>
      `<button class="exam-lesson" data-go="${id.toLowerCase()}">${id} · ${escapeText(ctx.lessonTitle(id))}</button>`;
    const wrongHtml = (index) => {
      const { text, options, answer, why } = exam.questions[index];
      const chosen = answers[index] === undefined ? t().noAnswer : say(options[answers[index]]);
      return `<div class="exam-question"><p><b>${toHtml(say(text))}</b></p>
        <p class="fail-text">${t().yourAnswer}: ${toHtml(chosen)}</p>
        <p class="pass-text">${t().rightAnswer}: ${toHtml(say(options[answer]))}</p><p>${toHtml(say(why))}</p></div>`;
    };
    const taskResult = ({ id, points, results }) => {
      const task = taskOf(id);
      return `<details class="exam-task"><summary>${toHtml(say(task.title))}: <b>${points}/${task.points}</b></summary>
        ${checksHtml({ results })}<b>${t().yourCode}</b><pre>${escapeText(code[id] ?? say(task.starter))}</pre></details>`;
    };
    const sum = (type) =>
      result.tasks
        .filter(({ id }) => taskOf(id).type === type)
        .reduce((total, { points }) => total + points, 0);
    const max = (type) =>
      exam.tasks.filter((task) => task.type === type).reduce((total, { points }) => total + points, 0);
    return `<div class="exam-result ${isPassed ? 'pass' : 'fail'}"><strong>${result.total}/100</strong>
        <span>${isPassed ? t().resultPassed : t().resultFailed}</span></div>
      ${result.timeUp ? `<p>${t().timeUp}</p>` : ''}
      <ul><li>${t().knowledge}: ${result.knowledge}/${KNOWLEDGE_POINTS}</li>
        <li>${t().code}: ${sum('code')}/${max('code')}</li><li>${t().bug}: ${sum('bug')}/${max('bug')}</li></ul>
      <h3>${t().reviewTitle}</h3>${lessons.length ? lessons.map(lessonLink).join('') : `<p>${t().reviewNone}</p>`}
      ${wrong.map(wrongHtml).join('')}${result.tasks.map(taskResult).join('')}
      <button class="exam-main" data-exam="begin">${t().again}</button>`;
  }

  // ---------- Drawing ----------
  function draw() {
    clearInterval(timer);
    const { root, attempt } = view;
    const isRunning = attempt && !attempt.result;
    const body = isRunning ? runningScreen(view) : attempt ? resultScreen(view) : startScreen(view);
    root.innerHTML = body;
    if (!isRunning) return;
    for (const frame of root.querySelectorAll('.exam-app')) drawShop(frame.contentDocument, '');
    // the clock stays visible below the sticky page header
    root.querySelector('.exam-bar').style.top = `${document.querySelector('header').offsetHeight}px`;
    tick();
    timer = setInterval(tick, 1000);
  }

  function tick() {
    const { root, attempt } = view;
    if (!root.isConnected) {
      clearInterval(timer); // the reader opened another page; the end time is saved
      return;
    }
    const seconds = Math.max(0, Math.ceil((attempt.end - Date.now()) / 1000));
    const clock = root.querySelector('.exam-clock');
    if (clock) {
      clock.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      clock.classList.toggle('low', seconds < 300);
    }
    if (!seconds) {
      clearInterval(timer);
      submit({ timeUp: true });
    }
  }

  // ---------- Actions ----------
  const taskOfElement = (element) => {
    const box = element.closest('.exam-task');
    return {
      box,
      task: view.exam.tasks.find(({ id }) => id === box.dataset.task),
      editor: box.querySelector('textarea'),
      frame: box.querySelector('iframe'),
    };
  };

  async function run(element) {
    if (busy) return;
    busy = true;
    const { box, task, editor, frame } = taskOfElement(element);
    const output = box.querySelector('.exam-output');
    output.textContent = t().running;
    let outcome;
    try {
      outcome = await runTask(task, editor.value, { includeHidden: false, frame });
    } finally {
      busy = false;
    }
    if (!box.isConnected) return;
    if (frame) drawShop(frame.contentDocument, '');
    const hasHidden = task.checks.some(({ hidden }) => hidden);
    output.innerHTML = checksHtml(outcome, hasHidden ? t().hiddenNote : '');
  }

  async function submit({ timeUp = false } = {}) {
    const { exam, attempt, root, phase } = view;
    const blank = exam.questions.filter((_, i) => attempt.answers[i] === undefined).length;
    if (!timeUp && !confirm(t().confirmSubmit(blank))) return;
    clearInterval(timer);
    const right = exam.questions.filter(({ answer }, i) => attempt.answers[i] === answer).length;
    const knowledge = Math.round((KNOWLEDGE_POINTS * right) / exam.questions.length);
    root.innerHTML = `<p class="exam-grading" role="status">${t().grading}</p><iframe class="exam-app" aria-hidden="true" tabindex="-1"></iframe>`;
    const frame = root.querySelector('iframe');
    const tasks = [];
    for (const task of exam.tasks) {
      const code = attempt.code[task.id] ?? say(task.starter);
      const { results, points } = await runTask(task, code, { includeHidden: true, frame });
      if (!root.isConnected) return; // not saved as graded: opening the page again grades it again when time is up
      tasks.push({ id: task.id, points, results });
    }
    const total = knowledge + tasks.reduce((sum, { points }) => sum + points, 0);
    attempt.result = { knowledge, tasks, total, timeUp };
    ctx.storage.set(attemptKey(phase), JSON.stringify(attempt));
    ctx.saveScore(phase, total);
    draw();
    scrollTo(0, 0);
  }

  function reset(element) {
    const { task, editor } = taskOfElement(element);
    if (!confirm(t().confirmReset)) return;
    editor.value = say(task.starter);
    delete view.attempt.code[task.id];
    save();
  }

  const actions = { begin, run, reset, submit: () => submit() };

  function onInput({ target }) {
    const { attempt } = view;
    if (target.type === 'radio') attempt.answers[Number(target.name.slice(1))] = Number(target.value);
    else if (target.matches('textarea')) attempt.code[taskOfElement(target).task.id] = target.value;
    save();
  }

  let leaveEditor = false;
  function onKeydown(event) {
    const editor = event.target;
    if (!editor.matches('textarea')) return;
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      run(editor);
    } else if (event.key === 'Tab' && !event.shiftKey && !leaveEditor) {
      event.preventDefault();
      editor.setRangeText('  ', editor.selectionStart, editor.selectionEnd, 'end');
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const line = editor.value.slice(0, editor.selectionStart).split('\n').at(-1);
      const indent = /^\s*/.exec(line)[0] + (/[{([]\s*$/.test(line) ? '  ' : '');
      editor.setRangeText(`\n${indent}`, editor.selectionStart, editor.selectionEnd, 'end');
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    }
    leaveEditor = event.key === 'Escape';
  }

  /** Shows the exam of a phase inside root. */
  function show(root, phase) {
    view = { root, phase, exam: EXAMS[phase], attempt: readAttempt(phase) };
    root.addEventListener('input', onInput);
    root.addEventListener('keydown', onKeydown);
    root.addEventListener('click', (event) => {
      const button = event.target.closest('[data-exam]');
      if (button) actions[button.dataset.exam](button);
    });
    draw();
  }

  return { show };
}
window.createExamPage = createExamPage;
/** For the tests of this site: one task and the function that grades it. */
window.examForTests = (phase, id) => ({
  task: EXAMS[phase].tasks.find((task) => task.id === id),
  run: runTask,
});
