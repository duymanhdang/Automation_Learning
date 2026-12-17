// Page side of the exam: starts a worker per check and answers its UI requests with the sample application.

const CHECK_TIMEOUT = 15_000;
const ACTION_TIMEOUT = 1500;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------- Finding elements ----------
const ROLE_SELECTORS = {
  button: 'button, input[type=button], input[type=submit]',
  link: 'a[href]',
  heading: 'h1, h2, h3, h4, h5, h6',
  textbox: 'input:not([type]), input[type=text], input[type=email], textarea',
  checkbox: 'input[type=checkbox]',
  combobox: 'select',
  list: 'ul, ol',
  listitem: 'li',
  region: 'section[aria-label]',
};
const squash = (text) => (text ?? '').replace(/\s+/g, ' ').trim();
const isVisible = (element) => element.isConnected && element.getClientRects().length > 0;
const labelOf = (element) => {
  const label = element.labels?.[0];
  if (!label) return '';
  const copy = label.cloneNode(true);
  copy.querySelectorAll('input, select, textarea').forEach((field) => field.remove());
  return squash(copy.textContent);
};
/** Roles that take their name from their text. */
const NAMED_BY_TEXT = ['button', 'link', 'heading'];
const nameOf = (element, role) =>
  element.getAttribute('aria-label') ??
  (labelOf(element) || (NAMED_BY_TEXT.includes(role) ? squash(element.textContent) : ''));

function textMatches(actual, wanted, exact) {
  if (wanted === undefined) return true;
  if (wanted instanceof RegExp) return wanted.test(actual);
  return exact
    ? actual === squash(wanted)
    : actual.toLowerCase().includes(squash(String(wanted)).toLowerCase());
}

function findStep(root, step) {
  const all = (selector) => [...root.querySelectorAll(selector)];
  switch (step.by) {
    case 'role': {
      const native = ROLE_SELECTORS[step.role];
      const elements = all(`${native ? `:is(${native}):not([role]), ` : ''}[role="${step.role}"]`);
      return elements.filter(
        (el) => isVisible(el) && textMatches(nameOf(el, step.role), step.name, step.exact),
      );
    }
    case 'label':
      return all('input, select, textarea, [aria-label]').filter((el) =>
        textMatches(el.getAttribute('aria-label') ?? labelOf(el), step.text, step.exact),
      );
    case 'text':
      // the smallest element that contains the text
      return all('*').filter(
        (el) =>
          !el.closest('head, style') &&
          textMatches(squash(el.textContent), step.text, step.exact) &&
          ![...el.children].some((child) => textMatches(squash(child.textContent), step.text, step.exact)),
      );
    case 'placeholder':
      return all('[placeholder]').filter((el) => textMatches(el.placeholder, step.text, step.exact));
    case 'testid':
      return all(`[data-testid="${step.text}"]`);
    default:
      return all(step.selector);
  }
}

function findAll(root, chain) {
  return chain.reduce(
    (found, step) => {
      if (step.by === 'nth') return found.slice(step.index, step.index === -1 ? undefined : step.index + 1);
      if (step.by === 'filter')
        return found.filter(
          (el) =>
            textMatches(squash(el.textContent), step.hasText) &&
            (!step.has || findAll(el, step.has).length > 0),
        );
      return [...new Set(found.flatMap((element) => findStep(element, step)))];
    },
    [root],
  );
}

function findOne(root, chain) {
  const found = findAll(root, chain);
  if (found.length > 1)
    throw new Error(`strict mode violation: the locator matches ${found.length} elements`);
  return found[0];
}

async function retry(timeout, attempt) {
  const end = Date.now() + timeout;
  for (;;) {
    try {
      return attempt();
    } catch (error) {
      // more than one match does not become right by waiting for an action
      if (Date.now() > end) throw error;
    }
    await pause(20);
  }
}

// ---------- Actions and assertions ----------
const typeInto = (element, value) => {
  element.value = value;
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
};
const ELEMENT_ACTIONS = {
  click: (el) => el.click(),
  fill: (el, value) => typeInto(el, value),
  check: (el) => el.checked || el.click(),
  uncheck: (el) => el.checked && el.click(),
  selectOption: (el, value) => typeInto(el, value),
  press: (el, key) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })) && undefined,
};
const ELEMENT_READS = {
  innerText: (el) => el.innerText,
  textContent: (el) => el.textContent,
  inputValue: (el) => el.value,
  isEnabled: (el) => !el.disabled,
  isChecked: (el) => el.checked,
};

function performAction(root, { action, chain, args }) {
  if (action === 'count') return findAll(root, chain).length;
  if (action === 'allInnerTexts') return findAll(root, chain).map((el) => el.innerText);
  if (action === 'allTextContents') return findAll(root, chain).map((el) => el.textContent);
  if (action === 'isVisible') return !!findOne(root, chain) && isVisible(findOne(root, chain));
  return retry(ACTION_TIMEOUT, () => {
    const element = findOne(root, chain);
    if (action === 'waitFor') {
      const state = args[0]?.state ?? 'visible';
      const visible = !!element && isVisible(element);
      if (visible !== (state === 'visible' || state === 'attached'))
        throw new Error(`waitFor ${state}: timeout`);
      return undefined;
    }
    if (!element) throw new Error(`${action}: no element found`);
    if (ELEMENT_READS[action]) return ELEMENT_READS[action](element);
    if (!isVisible(element)) throw new Error(`${action}: the element is not visible`);
    if (element.disabled) throw new Error(`${action}: the element is disabled`);
    ELEMENT_ACTIONS[action](element, ...args);
    return undefined;
  });
}

const needOne = (matches) => (found, wanted) => {
  if (found.length > 1)
    throw new Error(`strict mode violation: the locator matches ${found.length} elements`);
  return found.length === 1 && matches(found[0], wanted);
};
const asText = (exact) => (found, wanted) => {
  const compare = (el, text) => textMatchesCase(squash(el.textContent), text, exact);
  if (!Array.isArray(wanted)) return needOne(compare)(found, wanted);
  return found.length === wanted.length && found.every((el, i) => compare(el, wanted[i]));
};
/** toHaveText and toContainText are case sensitive, unlike getByText. */
const textMatchesCase = (actual, wanted, exact) => {
  if (wanted instanceof RegExp) return wanted.test(actual);
  return exact ? actual === squash(wanted) : actual.includes(squash(wanted));
};
const ASSERTIONS = {
  toBeVisible: needOne(isVisible),
  toBeHidden: (found) => found.length === 0 || needOne((el) => !isVisible(el))(found),
  toBeEnabled: needOne((el) => !el.disabled),
  toBeDisabled: needOne((el) => el.disabled),
  toBeChecked: needOne((el) => el.checked),
  toHaveText: asText(true),
  toContainText: asText(false),
  toHaveCount: (found, wanted) => found.length === wanted,
  toHaveValue: needOne((el, wanted) =>
    wanted instanceof RegExp ? wanted.test(el.value) : el.value === wanted,
  ),
};

function performAssertion(root, { matcher, chain, args, negate, timeout }) {
  return retry(timeout, () => {
    const found = findAll(root, chain);
    if (ASSERTIONS[matcher](found, args[0]) !== negate) return undefined;
    const received = found.length === 1 ? `"${squash(found[0].textContent)}"` : `${found.length} elements`;
    const wanted = args.length ? ` expected ${JSON.stringify(String(args[0]))},` : '';
    throw new Error(`${negate ? 'not.' : ''}${matcher}:${wanted} received ${received}`);
  });
}

// ---------- Running checks ----------
let workerUrl;
function startWorker() {
  workerUrl ??= URL.createObjectURL(new Blob([EXAM_WORKER], { type: 'text/javascript' }));
  return new Worker(workerUrl);
}

/** Runs one check. Returns { error } (undefined = passed) and the console lines. */
function runJob(job, frame) {
  return new Promise((resolve) => {
    const logs = [];
    const worker = startWorker();
    const draw = () => frame && drawShop(frame.contentDocument, job.bug ?? '');
    const finish = (error, stopped = false) => {
      clearTimeout(timer);
      worker.terminate();
      resolve({ error, logs, stopped });
    };
    const timer = setTimeout(
      () =>
        finish(`Stopped after ${CHECK_TIMEOUT / 1000} s: endless loop, or a promise that never ends?`, true),
      CHECK_TIMEOUT,
    );
    worker.onerror = (event) => finish(event.message);
    worker.onmessage = async ({ data }) => {
      if (data.kind === 'log') {
        if (logs.length < 200) logs.push(data.text);
        return;
      }
      if (data.kind === 'done') {
        finish(data.error);
        return;
      }
      const answer = { kind: 'answer', id: data.id };
      try {
        const root = frame?.contentDocument.body;
        if (data.type === 'reload') draw();
        else if (!root) throw new Error('This task has no page');
        else if (data.type === 'action') answer.value = await performAction(root, data);
        else await performAssertion(root, data);
      } catch (error) {
        answer.error = error.message;
      }
      worker.postMessage(answer);
    };
    draw();
    worker.postMessage({ kind: 'start', job });
  });
}

/**
 * Runs the checks of a task. A check with mustFail passes when the learner's tests fail (they found the planted bug).
 * gate: must pass, but earns nothing (the starter code already passes it).
 */
async function runTask(task, code, { includeHidden, frame }) {
  const results = [];
  let logs = [];
  let stopped; // after an endless loop the other checks would only cost time
  for (const check of task.checks) {
    if (check.hidden && !includeHidden) continue;
    const job = {
      code,
      language: task.language,
      exports: task.exports ?? [],
      run: check.run,
      bug: check.bug,
    };
    const outcome = stopped ?? (await runJob(job, task.app ? frame : undefined));
    if (outcome.stopped) stopped = outcome;
    if (!results.length) logs = outcome.logs;
    const failed = outcome.error !== undefined;
    const passed = !outcome.stopped && failed === !!check.mustFail;
    const error = passed ? undefined : (outcome.error ?? 'mustFail');
    results.push({ name: check.name, passed, gate: !!check.gate, error });
  }
  return { results, logs, points: taskPoints(task, results) };
}

function taskPoints(task, results) {
  if (results.some(({ gate, passed }) => gate && !passed)) return 0;
  const scored = results.filter(({ gate }) => !gate);
  return Math.round((task.points * scored.filter(({ passed }) => passed).length) / scored.length);
}
