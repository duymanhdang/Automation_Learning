// Runs the learner's code in a Web Worker, one worker per check, so an endless loop can be stopped.
// build.mjs puts the bundled libraries in front of this file: Vendor.transform (sucrase) and Vendor.load (js-yaml).
// The page (runner.js) sends one job and gets back: log lines, UI requests and one "done" message.

const EXPECT_TIMEOUT = 1000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const show = (value) => {
  if (typeof value === 'string') return value;
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (typeof value === 'function') return `[function ${value.name}]`;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
};

// ---------- Requests to the page ----------
let nextId = 0;
const waiting = new Map();
/** Asks the page to do something in the sample application. */
function ask(request) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject, label: request.action ?? request.type });
    postMessage({ kind: 'ui', id, ...request });
  });
}

/** Gives a clear message instead of "x is not a function" for parts of Playwright that the exam does not have. */
const withClearErrors = (target, name) =>
  new Proxy(target, {
    get(object, key) {
      if (key in object || typeof key === 'symbol' || key === 'then' || key === 'toJSON') return object[key];
      throw new Error(`${name}.${key} is not available in this exam`);
    },
  });

// ---------- A small part of the Playwright API ----------
const steps = {
  getByRole: (role, { name, exact } = {}) => ({ by: 'role', role, name, exact }),
  getByLabel: (text, { exact } = {}) => ({ by: 'label', text, exact }),
  getByText: (text, { exact } = {}) => ({ by: 'text', text, exact }),
  getByPlaceholder: (text, { exact } = {}) => ({ by: 'placeholder', text, exact }),
  getByTestId: (text) => ({ by: 'testid', text }),
  locator: (selector) => ({ by: 'css', selector }),
};
const ACTIONS = [
  ...['click', 'fill', 'check', 'uncheck', 'press', 'selectOption', 'waitFor'],
  ...['innerText', 'textContent', 'inputValue', 'count', 'isVisible', 'isEnabled', 'isChecked'],
  ...['allInnerTexts', 'allTextContents'],
];

function createLocator(chain) {
  const extend = (step) => createLocator([...chain, step]);
  const locator = { chain };
  for (const [name, toStep] of Object.entries(steps)) locator[name] = (...args) => extend(toStep(...args));
  for (const action of ACTIONS)
    locator[action] = (...args) => ask({ type: 'action', action, chain, args: args.map(plain) });
  locator.filter = ({ hasText, has }) => extend({ by: 'filter', hasText, has: has?.chain });
  locator.nth = (index) => extend({ by: 'nth', index });
  locator.first = () => extend({ by: 'nth', index: 0 });
  locator.last = () => extend({ by: 'nth', index: -1 });
  locator.toString = () => describe(chain);
  return withClearErrors(locator, 'locator');
}
const plain = (value) => (typeof value === 'function' ? String(value) : value);

function describe(chain) {
  return chain
    .map((step) => {
      if (step.by === 'role')
        return `getByRole('${step.role}'${step.name ? `, { name: ${show(String(step.name))} }` : ''})`;
      if (step.by === 'css') return `locator('${step.selector}')`;
      if (step.by === 'nth') return `nth(${step.index})`;
      if (step.by === 'filter') return 'filter(…)';
      return `${step.by}=${step.text}`;
    })
    .join('.');
}

const page = {
  goto: () => ask({ type: 'reload' }),
  reload: () => ask({ type: 'reload' }),
  waitForTimeout() {
    throw new Error('waitForTimeout is a fixed wait: wait for a condition instead');
  },
};
for (const [name, toStep] of Object.entries(steps))
  page[name] = (...args) => createLocator([toStep(...args)]);

// ---------- expect ----------
let expectCalls = 0;

function isEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (b instanceof AnyOf) return b.matches(a);
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Date && b instanceof Date) return +a === +b;
  if (a instanceof Map && b instanceof Map) return isEqual([...a], [...b]);
  if (a instanceof Set && b instanceof Set) return isEqual([...a], [...b]);
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((key) => isEqual(a[key], b[key]));
}
const contains = (a, part) =>
  typeof part === 'object' && part && !(part instanceof AnyOf)
    ? typeof a === 'object' && !!a && Object.keys(part).every((key) => contains(a[key], part[key]))
    : isEqual(a, part);
class AnyOf {
  constructor(type) {
    this.type = type;
  }
  matches(value) {
    return value !== undefined && value !== null && Object(value) instanceof this.type;
  }
}

const VALUE_MATCHERS = {
  toBe: (a, b) => Object.is(a, b),
  toEqual: isEqual,
  toStrictEqual: isEqual,
  toMatchObject: contains,
  toContain: (a, b) => a.includes(b),
  toContainEqual: (a, b) => a.some((item) => isEqual(item, b)),
  toHaveLength: (a, b) => a.length === b,
  toHaveProperty: (a, key, ...rest) => key in a && (!rest.length || isEqual(a[key], rest[0])),
  toBeCloseTo: (a, b, digits = 2) => Math.abs(a - b) < 10 ** -digits / 2,
  toBeGreaterThan: (a, b) => a > b,
  toBeGreaterThanOrEqual: (a, b) => a >= b,
  toBeLessThan: (a, b) => a < b,
  toBeLessThanOrEqual: (a, b) => a <= b,
  toBeTruthy: (a) => !!a,
  toBeFalsy: (a) => !a,
  toBeDefined: (a) => a !== undefined,
  toBeUndefined: (a) => a === undefined,
  toBeNull: (a) => a === null,
  toMatch: (a, b) => (b instanceof RegExp ? b.test(a) : a.includes(b)),
  toBeOK: (a) => a.ok(),
  toThrow(fn, message) {
    try {
      fn();
      return false;
    } catch (error) {
      if (message === undefined) return true;
      return message instanceof RegExp ? message.test(error.message) : error.message.includes(message);
    }
  },
};
const LOCATOR_MATCHERS = [
  ...['toBeVisible', 'toBeHidden', 'toBeEnabled', 'toBeDisabled', 'toBeChecked'],
  ...['toHaveText', 'toContainText', 'toHaveCount', 'toHaveValue'],
];

function valueMatchers(actual, negate, label) {
  const result = {};
  for (const [name, matches] of Object.entries(VALUE_MATCHERS)) {
    result[name] = (...expected) => {
      if (matches(actual, ...expected) === negate)
        throw new Error(
          `${label ? `${label}: ` : ''}${negate ? 'not.' : ''}${name}: expected ${show(expected[0] ?? '')}, received ${show(actual)}`,
        );
    };
  }
  return result;
}

function expect(actual, label) {
  expectCalls++;
  const isLocator = typeof actual === 'object' && actual !== null && 'chain' in actual;
  const build = (negate) => {
    if (!isLocator) return valueMatchers(actual, negate, label);
    const result = {};
    for (const matcher of LOCATOR_MATCHERS) {
      result[matcher] = (...args) => {
        const last = args.at(-1);
        const hasOptions = args.length > 0 && Object.getPrototypeOf(Object(last)) === Object.prototype;
        const timeout = (hasOptions && last.timeout) || EXPECT_TIMEOUT;
        return ask({
          type: 'expect',
          matcher,
          chain: actual.chain,
          args: hasOptions ? args.slice(0, -1) : args,
          negate,
          timeout,
        });
      };
    }
    return result;
  };
  const rejection = (negate) => ({
    async toThrow(message) {
      let error;
      try {
        await (typeof actual === 'function' ? actual() : actual);
      } catch (caught) {
        error = caught;
      }
      const thrower = () => {
        if (error) throw error;
      };
      valueMatchers(thrower, negate, label).toThrow(message);
    },
  });
  return withClearErrors(
    Object.assign(build(false), {
      not: withClearErrors(build(true), 'expect.not'),
      rejects: rejection(false),
    }),
    'expect(…)',
  );
}
expect.any = (type) => new AnyOf(type);
expect.poll = (read, { timeout = EXPECT_TIMEOUT } = {}) => {
  expectCalls++;
  const build = (negate) =>
    Object.fromEntries(
      Object.keys(VALUE_MATCHERS).map((name) => [
        name,
        async (...expected) => {
          const end = Date.now() + timeout;
          for (;;) {
            try {
              return valueMatchers(await read(), negate)[name](...expected);
            } catch (error) {
              if (Date.now() > end) throw error;
            }
            await sleep(30);
          }
        },
      ]),
    );
  return Object.assign(build(false), { not: build(true) });
};

// ---------- test, hooks and fixtures ----------
const registered = [];
const beforeEach = [];
const afterEach = [];

/** Names in the first parameter, as Playwright reads them: async ({ page, cart }) => … */
const fixtureNames = (fn) => {
  const inside = /^[^(]*\(\s*\{([^}]*)\}/.exec(String(fn))?.[1] ?? '';
  return inside
    .split(',')
    .map((name) => name.split(':')[0].trim())
    .filter(Boolean);
};

function createTest(fixtures) {
  const test = (title, ...rest) => registered.push({ title, body: rest.at(-1), fixtures });
  test.describe = (...args) => args.at(-1)();
  test.beforeEach = (...args) => beforeEach.push(args.at(-1));
  test.afterEach = (...args) => afterEach.push(args.at(-1));
  test.step = (title, body) => body();
  test.extend = (more) => createTest({ ...fixtures, ...more });
  return withClearErrors(test, 'test');
}

/** Builds the fixtures a function asks for, runs it, then lets every fixture clean up in reverse order. */
async function runTest({ body, fixtures }, builtIn) {
  const ready = { ...builtIn };
  const cleanups = [];
  const prepare = async (name) => {
    if (name in ready) return;
    const definition = Array.isArray(fixtures[name]) ? fixtures[name][0] : fixtures[name];
    if (definition === undefined) throw new Error(`Unknown fixture "${name}"`);
    if (typeof definition !== 'function') {
      ready[name] = definition;
      return;
    }
    for (const needed of fixtureNames(definition)) await prepare(needed);
    await new Promise((resolve, reject) => {
      let finish;
      const untilTestEnds = new Promise((done) => (finish = done));
      let used = false;
      const running = definition(ready, (value) => {
        used = true;
        ready[name] = value;
        resolve();
        return untilTestEnds;
      });
      Promise.resolve(running).then(() => {
        if (!used) reject(new Error(`Fixture "${name}" never called use()`));
      }, reject);
      cleanups.push(async () => {
        finish();
        await running;
      });
    });
  };
  const call = async (fn) => {
    for (const name of fixtureNames(fn)) await prepare(name);
    await fn(ready);
  };
  const errors = [];
  const attempt = async (action) => {
    try {
      await action();
    } catch (error) {
      errors.push(error);
    }
  };
  await attempt(async () => {
    for (const hook of beforeEach) await call(hook);
    await call(body);
  });
  for (const hook of afterEach) await attempt(() => call(hook));
  for (const cleanup of cleanups.reverse()) await attempt(cleanup);
  if (errors.length) throw errors[0];
}

// ---------- A fake order API for the API exam ----------
/**
 * POST /login {user, password}        200 {token}   401
 * GET  /orders?status=new             200 [orders]
 * GET  /orders/:id                    200 order     404
 * POST /orders {product, quantity}    201 order     400   401 (no token)
 * DELETE /orders/:id                  204           401   403 (customer)   404
 * Accounts: customer / secret, admin / secret. bug = the mistake that this copy of the API contains.
 */
function createApi(bug = '') {
  const calls = [];
  let lastId = 2;
  const orders = [
    { id: 1, product: 'Mug', quantity: 2, total: 30, status: 'paid' },
    { id: 2, product: 'Lamp', quantity: 1, total: 45, status: 'new' },
  ];
  const PRICES = { Mug: 15, Lamp: 45, Desk: 120 };

  function handle(method, url, data, headers) {
    const { pathname, searchParams } = new URL(url, 'https://shop.test');
    const authorization = Object.entries(headers).find(
      ([name]) => name.toLowerCase() === 'authorization',
    )?.[1];
    const user = /^Bearer token-(customer|admin)$/.exec(authorization ?? '')?.[1];
    const id = Number(/^\/orders\/(\d+)$/.exec(pathname)?.[1]);
    const order = orders.find((item) => item.id === id);

    if (method === 'POST' && pathname === '/login') {
      const isValid = ['customer', 'admin'].includes(data?.user) && data?.password === 'secret';
      return isValid ? [200, { token: `token-${data.user}` }] : [401, { error: 'Wrong user or password' }];
    }
    if (method === 'GET' && pathname === '/orders') {
      const status = searchParams.get('status');
      return [200, orders.filter((item) => !status || item.status === status)];
    }
    if (method === 'GET' && id) return order ? [200, order] : [404, { error: 'Not found' }];
    if (method === 'POST' && pathname === '/orders') {
      if (!user && bug !== 'no-auth') return [401, { error: 'Log in first' }];
      const quantityOk = Number.isInteger(data?.quantity) && data.quantity >= (bug === 'zero' ? 0 : 1);
      if (!PRICES[data?.product] || !quantityOk) return [400, { error: 'Invalid order' }];
      const total = PRICES[data.product] * (bug === 'total' ? 1 : data.quantity);
      const created = { id: ++lastId, product: data.product, quantity: data.quantity, total, status: 'new' };
      if (bug !== 'not-saved') orders.push(created);
      return [201, created];
    }
    if (method === 'DELETE' && id) {
      if (!user) return [401, { error: 'Log in first' }];
      if (user !== 'admin' && bug !== 'no-role') return [403, { error: 'Admins only' }];
      if (!order) return [404, { error: 'Not found' }];
      if (bug !== 'not-deleted') orders.splice(orders.indexOf(order), 1);
      return [204, undefined];
    }
    return [404, { error: 'Not found' }];
  }

  const send =
    (method) =>
    async (url, { data, headers = {}, params } = {}) => {
      const target = params ? `${url}?${new URLSearchParams(params)}` : url;
      calls.push({ method, url: target, data, headers });
      await sleep(5);
      const [status, body] = handle(method, target, data, headers);
      const text = body === undefined ? '' : JSON.stringify(body);
      return withClearErrors(
        {
          status: () => status,
          ok: () => status >= 200 && status < 300,
          json: async () => JSON.parse(text),
          text: async () => text,
          headers: () => ({ 'content-type': 'application/json' }),
          url: () => target,
        },
        'response',
      );
    };
  const request = withClearErrors(
    { get: send('GET'), post: send('POST'), put: send('PUT'), delete: send('DELETE') },
    'request',
  );
  return { request, calls, orders };
}

// ---------- Running one check ----------
/** Loads the learner's code and returns the names the check needs. */
async function load(code, names) {
  const { code: script } = Vendor.transform(code, { transforms: ['typescript', 'imports'] });
  const returned = names.map((name) => `${name}: typeof ${name} === 'undefined' ? undefined : ${name}`);
  const AsyncFunction = (async () => {}).constructor;
  const run = new AsyncFunction('exports', 'require', `${script}\n;return { ${returned.join(', ')} };`);
  const modules = { '@playwright/test': { test: createTest({}), expect } };
  const result = await run({}, (name) => {
    if (!modules[name]) throw new Error(`Cannot find module '${name}' in this exam`);
    return modules[name];
  });
  for (const name of names) if (result[name] === undefined) throw new Error(`"${name}" is not defined`);
  return result;
}

/** run is the source of a check function: (learner's exports, tools) => void, it throws when the check fails. */
async function runCheck({ code, language, exports, run }) {
  const check = new Function(`return (${run})`)();
  const examPage = withClearErrors(page, 'page');
  /** Runs a body with the learner's own test object (and so with the learner's fixtures). */
  const runWith = (learnerTest, body, builtIn = {}) => {
    learnerTest('check', body);
    return runTest(registered.pop(), { page: examPage, ...builtIn });
  };
  const tools = { expect, page: examPage, sleep, createApi, runWith };
  const learner = language === 'yaml' ? { yaml: Vendor.load(code), text: code } : await load(code, exports);
  await check(learner, tools);
  assertNothingPending();
}

/** Runs the learner's own tests against the application or API that contains the given bug. */
async function runTests({ code, bug }) {
  await load(code, []);
  if (!registered.length) throw new Error('No test found: write test(…)');
  for (const item of registered) {
    await ask({ type: 'reload' });
    try {
      await runTest(item, { page: withClearErrors(page, 'page'), request: createApi(bug).request });
      assertNothingPending();
    } catch (error) {
      throw new Error(`"${item.title}": ${error.message}`);
    }
  }
  if (!expectCalls) throw new Error('The tests never call expect(…)');
}

function assertNothingPending() {
  if (waiting.size)
    throw new Error(`"${[...waiting.values()][0].label}" was still running at the end: is an await missing?`);
}

for (const level of ['log', 'info', 'warn', 'error'])
  console[level] = (...values) => postMessage({ kind: 'log', text: values.map(show).join(' ') });

let unhandled;
addEventListener('unhandledrejection', (event) => {
  event.preventDefault();
  unhandled = event.reason;
});

onmessage = async ({ data }) => {
  if (data.kind === 'answer') {
    const { resolve, reject } = waiting.get(data.id);
    waiting.delete(data.id);
    if (data.error) reject(new Error(data.error));
    else resolve(data.value);
    return;
  }
  let error;
  try {
    await (data.job.run === 'tests' ? runTests(data.job) : runCheck(data.job));
    await sleep(0);
    if (unhandled) throw unhandled;
  } catch (caught) {
    error =
      caught instanceof Error
        ? `${caught.name === 'Error' ? '' : `${caught.name}: `}${caught.message}`
        : show(caught);
  }
  postMessage({ kind: 'done', error });
};
