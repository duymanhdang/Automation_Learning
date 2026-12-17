# C1 | Brief and rules | Read before week 25
@project
### Brief
Build a regression test suite for **one business rule** of the application you work on, starting from an **empty folder**. Suggested scope: the "required field" rule, 12-15 cases chosen from your manual test cases.

If you cannot access your company environment, use the Sauce Demo purchase flow, combined with Restful Booker for the API part.

### Rules
1. You write the code. The mentor asks questions, gives hints and reviews.
2. You may **read** an existing framework, but you may not copy files. If you reuse an idea, you must be able to explain it in your own words.
3. Do not use AI to generate code. You may use it to ask about concepts and to challenge your design.
4. Use your own test data, prepared in advance. The suite checks the preconditions before it writes anything.
5. Every configuration change must be restored.

### Scoring (100)

| Item | Points | Evidence |
|---|---|---|
| Structure and design decisions | 15 | Design document, defense |
| Page objects and components | 15 | Code review |
| Tests and assertions | 15 | Correct, independent, honest |
| Shared functions and types | 10 | No needless `any`, no duplication |
| Data and login | 10 | Runs with a second configuration, no leaked secrets |
| Debugging | 15 | Fix 3 planted bugs, live |
| Maintenance and extension | 10 | Add a new requirement in 60 minutes |
| Git, CI and documentation | 10 | Someone else can run it from the README |

**You pass with 80 points or more.**

# C2 | Week 25: design and foundation | 9 hours
@goal
- Have a design approved before you write any test.
- Have an empty project that runs and logs in with two roles.
@project
### Step 1: choose the scope (2 hours)
Make a table for 12-15 cases:

| Column | Example |
|---|---|
| Case ID | REQ-03 |
| What it must prove | A missing required field cannot be submitted |
| Layer | UI |
| Data needed | A form with a required field |
| Positive control | With all fields filled, submit works |

Write down clearly what you will **not** do, and why.

### Step 2: design (2 hours)
One page that answers:
1. The folder tree and the job of each layer.
2. The list of page objects and components, and the boundaries between them.
3. How do you prepare and restore the configuration?
4. How many workers can run? Why?
5. The three biggest risks and how you reduce them.

### Step 3: foundation (5 hours)
- `package.json`, `tsconfig.json` (with `strict` on), ESLint, `.gitignore`, `.env.example`.
- A module that reads the configuration and reports a clear error when something is missing (L28).
- A setup project that logs in with two roles (L29).
- One test: open the main page and confirm you are logged in.
@gate
**Design review session.** The mentor will ask:
- Why is this one a component and that one a page?
- If a label changes, how many places do you edit?
- If the suite stops halfway, what state is the configuration left in?
- Which case has the highest risk of a false PASS?

# C3 | Week 26: page objects and the first 6 cases | 9 hours
@goal
- Have a smoke test and 6 stable cases.
- Someone else can clone the repo and run it.
@project
### Suggested order
1. Write **one** complete test first, even if the code is not pretty.
2. Extract a page object from that test (L23).
3. Write the second test. When you see repetition, extract a component or a flow (L24, L25).
4. Create a fixture when the preparation repeats (L27).
5. Finish the 6 cases.

Going from real code to abstraction helps you avoid building things nobody needs.

### Self-check list
- No `waitForTimeout`, and no selectors in a spec.
- Every test can run alone with `-g`.
- `--repeat-each=5` has no failing run, except for product bugs you have already recorded.
- Every case has a **before** state and an **after** state.
- Test names contain the manual case ID.
@gate
**Code review 1.** The mentor clones the repo into a new folder and follows the README exactly. If they have to ask you anything, the README is not good enough.

# C4 | Week 27: API, data and negative cases | 9 hours
@goal
- Prepare and restore the configuration with the API.
- Reach 12-15 cases, including negative cases that have real value.
@project
### What to do
1. A typed API client, with errors that carry context (L32).
2. Check the preconditions in **read-only** mode before you write. If something is missing, report BLOCKED with instructions.
3. Turn on the needed settings through the API, record the baseline state, and restore it after the run.
4. Move similar cases to data-driven (L30).
5. Negative cases: have a positive control, and have a sign that "processing has finished".

### Try to break your own tests
| How to break it | Expected result |
|---|---|
| Turn off the rule in the environment | The related cases must FAIL |
| Flip one expectation | The test must FAIL |
| Remove a required value from the config | BLOCKED, with a clear message |
| Delete the login session file | A message says you need to run setup again |

A test that still PASSES after you break it does not protect anything.
@gate
**Code review 2 and a bug drill.** The mentor plants 3 bugs: one in a locator, one in a wait, one in the data. You have 60 minutes to find the causes and explain your evidence.

# C5 | Week 28: report, CI and defense | 9 hours
@goal
- An honest report, a working pipeline, and enough documentation.
- Be able to defend every technical decision.
@project
### Finish up (6 hours)
1. A report with PASS, FAIL, BLOCKED, INCONCLUSIVE, and every case in scope (L39).
2. Pipeline: type check, lint, smoke. If the runner cannot reach the environment, run the demo-page part and write down clearly how to run the rest.
3. README: purpose, 5 steps to run, how to add a case, how to handle common errors.
4. A list of known limits. Being honest here earns extra points.

### Defense (3 hours)
1. **Demo** (15 minutes): run the suite and read the report.
2. **Explanation** (45 minutes): the mentor picks any 5 pieces of code. For each one: what does it do, why does it exist, and which alternatives did you reject?
3. **Live change** (60 minutes): take a new requirement and do it yourself, from branch to MR.
4. **Look back** (30 minutes): if you did it again, what would you change?
@gate
You complete the path when you can answer "yes" to all eight questions:
- I can design a project structure myself.
- I can write page objects and components myself.
- I can write tests that prove something valuable.
- I can write shared functions with clear types.
- I can manage data and login.
- I can debug a failing test myself.
- I can maintain and extend the framework.
- I can explain why I did things the way I did.

**After graduation:** use AI again. Now you are the one who makes decisions, and AI is the one who writes the first draft.
