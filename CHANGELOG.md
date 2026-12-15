# Decision log — Weather Dashboard (Task 1)

## 2026-12-14 — Feature 1: verify project setup

- **Did:** The student checked the template setup against Feature 1 instead of assuming it was complete. They found that `@ts-ignore` was not blocked and added `typescript/ban-ts-comment: "error"` to `.oxlintrc.json`. They confirmed that `core.hooksPath` points to `.husky/_` and that the pre-commit hook blocks a commit with a lint error. They deleted a stray `package-lock.json` left by an npm install (the repo uses pnpm) and renamed the branch to `functional-components_lipowiectomasz` to match the required format.
- **Options considered:** Rule scope for TS directive comments: keep the `ban-ts-comment` defaults (also flags `@ts-nocheck`, and `@ts-expect-error` without a description), or configure it to ban only `@ts-ignore`. Reading: Oxlint `ban-ts-comment` rule docs; `docs/TASK.md` Feature 1.
- **Decision & justification:** Keep the `ban-ts-comment` defaults. In the student's words: "I won't use ts-nocheck in code, because I will try to not silence errors, but try to keep code strict and in proper quality."
- **Concepts explained:** In the student's words: "tsconfig is responsible for compilation and linter only scans the code to check quality based on rules. Ts-ignore is command for compilator and it is not blocked by strict, cause strict only enables stricter type checks." A Husky hook only runs if git's `core.hooksPath` points to it, and a test commit is what proves it blocks.
- **TODO:** Commit the `.oxlintrc.json` change.
- **Skills used:** /debug-coach

## 2026-12-14 — Feature 2: plan layout, search input & units selector

- **Did:** The student planned the component structure, with no code yet. `App` holds the layout with a search area and a results area. `SearchBar` is a form with a city input, a units select and a Search button, and calls `onSearch({ city, units })` on submit. `App` stores the submitted query in state, and the Feature 3/6 fetch will run in a `useEffect` that depends on it. The results area will use tabs (placeholder for now); saved locations will live in a separate place.
- **Options considered:** Where the input/units state lives: local to `SearchBar`, or lifted to `App`. Effect re-runs on an identical query: refetch, or skip. Submit trigger: button `onClick` vs form `onSubmit`. Empty input: send it, or block it. Reading: `docs/hooks.md` → `useEffect` (how dependencies are compared).
- **Decision & justification:**
  - State lives in `SearchBar`: "App need full query not every key passed to input so it stay in SearchBar."
  - An identical repeated query is not refetched: "I will use construction to not repeat the request for optymalization." The student noted that users may want fresh data.
  - Submit through the form's `onSubmit` (so Enter works) with `preventDefault`.
  - Trim the city, and don't send the search if it's empty.
- **Concepts explained:** `preventDefault` on a form submit stops the browser's default full page reload/navigation. Effect dependencies are compared by reference (`Object.is`), so whether a repeated query re-runs depends on how the query is stored.
- **Follow-up (same day):**
  - The effect depends on `query.city` and `query.units` separately: "query.units and query.city are strings so Object.is will compare values and do not make another call again."
  - Correction: there are no tabs. It is a single results area, with the current result on top and saved locations below.
- **Built (same day):** The student wrote `src/types.ts` (`Units`, `SearchQuery`), `src/components/SearchBar.tsx` (a form with a controlled input and select, trim plus empty check, and `onSearch` on submit) and a layout in `App.tsx` with a search section and a results placeholder. Lint, format, tests and build pass. Review findings: the input and select have no accessible labels (placeholder only); the button reads "Submit"; the results placeholder shows "Searching..." permanently after the first search; the units `onChange` maps any unknown value to `metric` silently; there are no tests for `SearchBar` behavior yet.
- **Review response (same day):**
  - The student removed the stale starter comment block from `App.tsx`.
  - Planned fixes: wrap each control in a visible `<label>` ("City", "Units"); have the results placeholder show the last query instead of "Searching..."; rename the button to "Search".
  - On the units ternary vs `as Units`, in the student's words: "as Units only tell TS to trust the value, so unexpected value will go as an invalid Units, by default it is always valid one."
  - `SearchBar` behavior tests: Deferred by student to Feature 8.
  - Concept check, in the student's words: the input "gets the accessible name 'City' from the label's text", and a test finds it with `screen.getByRole('textbox', { name: 'City' })`.
- **TODO:** Apply the planned fixes for labels, placeholder text and button name. Decide whether the current result needs its own refresh, or whether refetch on saved items (Feature 4) is enough. Write `SearchBar` behavior tests in Feature 8.
- **Skills used:** /review

## 2026-12-15 — Feature 2 wrap-up: refresh strategy for the current result

- **Did:** The student committed the layout and `SearchBar` (`93ed983`), with visible labels on the city input and units select. As of this entry, the button still reads "Submit" and the results placeholder still shows "Searching...". Those two planned fixes are still open.
- **Options considered:** Fresh data for an already-searched query: add a refresh to the current result, or rely on refetch of saved items (Feature 4).
- **Decision & justification:** Rely on saved-item refetch. In the student's words: "If I want fresh data I can save and refetch or change something. We are keeping the current result simple."
- **Concepts explained:** A single `<select>` has a different ARIA role from `textbox` (the student will look it up). A string `name` in `getByRole` matches exactly, while a regex tolerates wording changes.
- **TODO:** Rename the button to "Search" and replace the "Searching..." placeholder. Then plan Feature 3.

## 2026-12-15 — Feature 3: plan fetch, loading & error

- **Did:** The student planned Feature 3; no code yet.
  - **Request flow:** two requests per search, the Open-Meteo geocoding API first (city → latitude/longitude), then the forecast API with those coordinates.
  - **State:** a single `status` field (`idle | loading | success | error`), as in TASK.md.
  - **Errors:** "city not found" gets its own message; any other failure shows that the service has a problem and to try again later.
- **Options considered:** Effect cleanup for superseded searches: `AbortController` (cancel the request) or an ignore flag (let it finish, discard the result). Criteria: what happens to the network request, how aborted requests interact with error handling and a clean console, and behavior under `StrictMode` double-invoked effects. Reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`, fetching and cleanup).
- **Decision & justification:** `AbortController`. In the student's words: "because it actually cancels the requests and there are no duplicates."
- **Follow-up:**
  - On abort, in the student's words: "abort() makes fetch rejects and throw AbortError so we can catch."
  - The whole search state is modeled as one object holding `status` and data.
- **Concepts explained:** Open-Meteo forecast needs coordinates, so geocoding comes first. "City not found" may arrive as a successful response with no results, not as an HTTP error.
- **TODO:**
  - Settle what the `catch` does with an `AbortError`: keep it out of the error state and the console.
  - Decide where the error message lives in the search state.
  - Check the geocoding response for an unknown city.
  - Fix the button label and the placeholder (from Feature 2).
  - Build Feature 3.

## 2026-12-15 — Feature 3: fetch, loading & error (built, reviewed)

- **Did:** The student built Feature 3.
  - **`src/api/openMeteo.ts`:** `geocodeCity` and `fetchWeather` with an `AbortSignal`. Network failures and HTTP errors are mapped to readable messages. "City not found" is detected from missing `results`. Aborts are re-thrown untouched.
  - **`SearchState`:** a discriminated union (`idle | loading | success | error`). The error message exists only in the `error` variant, and data only in `success`.
  - **`App`:** the effect depends on `city` and `units` with `AbortController` cleanup, and the `catch` ignores aborted requests. `handleSearch` skips identical queries and sets `loading`.
  - **Components:** `SearchResults` switches on `status` (with `output` and `role="alert"`). `WeatherCard` shows the result.
  - **Feature 2 leftovers:** the button now reads "Search". The Feature 2 commit is now `69865a9`, not `93ed983` as noted earlier.
  - **Checks:** lint, format, tests and build pass.
- **Options considered:** none new. This step implements the decisions above.
- **Decision & justification:** The student modeled the error inside the union so a stale error can't coexist with `success` (how the TODO was resolved in code).
- **Concepts explained:** Review findings:
  - The identical-query guard also blocks retrying the same city after an error.
  - `res.json() as Promise<T>` trusts unvalidated data, so a malformed response surfaces a raw `TypeError` message.
  - `Weather` uses `temperature` while the fixed `SavedLocation.weather` shape uses `tempC`.
  - The raw weather code is shown to the user.
- **TODO:** The student picks which review findings to address. Commit Feature 3.
- **Skills used:** /review

## 2026-12-15 — Feature 3: plan fixes for the review findings

- **Did:** The student planned the fixes; no code yet.
- **Options considered:** Each review finding from the previous entry.
- **Decision & justification:**
  - **#1, retry after an error:** the guard skips only when the query is the same and `state.status !== 'error'`. Because identical strings won't re-run the effect, an attempt counter in state is bumped only when retrying the same query and is added to the effect's dependencies.
  - **#2, unvalidated response:** response types become optional, and `fetchWeather` checks the fields and throws a readable error if they're missing.
  - **#4, raw weather code:** a small WMO code → description lookup.
  - **#3, `temperature` vs `tempC`:** Deferred by student to Feature 4.
  - **#5, setting `loading` in the handler**, in the student's words: "loading is set in the handler because the user's click causes it, and the effect still drives the success/error transitions from its async callbacks."
- **Concepts explained:** An effect re-runs only when a dependency changes by `Object.is`, so an identical retry needs a dependency that changes (the attempt counter).
- **TODO:**
  - Implement fixes #1, #2 and #4.
  - Consider the same field check for geocoding results.
  - Commit Feature 3.
  - Settle #3 in Feature 4.

## 2026-12-15 — End of session: deadline reached, self-assessment & open decisions

- **Did:** The student committed Feature 3 with its fixes (`79f6413`): retry after an error, response field checks, and a WMO code lookup (`src/weatherCodes.ts`).
  - **Deviation from the logged plan:** the effect now depends on the whole `query` object instead of `city`/`units` plus an attempt counter. Each submit creates a new object, so a retry re-runs the effect, and `handleSearch` alone skips identical successful queries. The plan was changed in code without a new logged justification.
  - **Self-assessment against `docs/TASK.md`:** Features 1–3 done; Feature 6 partly done (search fetch only); Features 4, 5, 7 and 8 not started.
  - **Checks:** coverage is 22% statements, 4.8% branches, 23.5% functions, 23.3% lines (only the starter smoke test). No `any`/`ts-ignore`/class/DOM/library violations found. No deployment found on this branch.
- **Options considered:** none new.
- **Decision & justification:** End-of-session reconciliation of the task's decision points:
  - **`useEffect` correctness:** decided, `AbortController` (logged 2026-12-15).
  - **`useState` vs `useReducer` for saved locations:** Unresolved (not student's call). Not reached before the deadline.
  - **Custom-hook boundary (`useLocalStorage`):** Unresolved (not student's call). Not reached.
  - **Error Boundary design:** Unresolved (not student's call). Not reached.
  - **Testing strategy:** Unresolved (not student's call). Not reached; `SearchBar` tests were Deferred by student to Feature 8.
  - **`Weather.temperature` vs `tempC` (review #3):** Deferred by student to Feature 4.
- **Concepts explained:** How the task's points and penalties apply to the current state.
- **TODO:**
  - Features 4, 5, 7 and 8, and the per-item refetch part of 6.
  - Tests to meet the coverage thresholds.
  - Deployment, and a PR into `functional-components` with the live link.
  - The justification for switching to the `[query]` dependency.

## 2026-12-15 — Feature 8: testing strategy (after the deadline)

- **Did:** Work continues **after the deadline**. The deadline snapshot is commit `0dadc9e`, pushed. The student was advised to confirm with their mentor whether late work is graded. The student decided the testing strategy; no tests written yet.
- **Options considered:**
  - **What to test:** user-visible behavior vs implementation details.
  - **Network mocking:** Vitest mocks (`vi.spyOn(globalThis, 'fetch')` or `vi.mock` of the API module) vs MSW. Criteria: how much real code runs, how easy failures are to fake, setup and dependencies.
  - **Queries:** `getByRole` + `userEvent`, and `findBy` vs `getBy` for async UI.
  - Reading: Vitest (mocking) and RTL (queries, `userEvent`) via `docs/README.md`.
- **Decision & justification:**
  - **Test:**
    - `weatherCodes`: a known code returns its description, an unknown one returns "Unknown".
    - `openMeteo`: readable errors (city not found, network down, HTTP error, malformed response) and a successful result.
    - `SearchBar`: typing, picking units, submitting different inputs.
    - Results states after submit.
  - **Leave out:** internal state values and how many renders happen.
  - **Network mocking:** `vi.spyOn(globalThis, 'fetch')`. In the student's words: "Real getJson and error mapping still run, failure are easy to fake and needs no extra deps."
  - **Queries:** `getByRole` with name, `userEvent` for interactions, `findBy` for elements shown after async work.
  - **Order:** `weatherCodes` → `openMeteo` → `SearchBar` → `SearchResults` → `App`.
- **Concepts explained:** `findBy…` waits for async UI, while `getBy…` throws immediately if the element isn't there.
- **TODO:** Write `weatherCodes` tests first, then send them for review. Restore `fetch` spies between tests.
- **Progress:** The student wrote `src/weatherCodes.test.ts`: a known code gives "Overcast", an unknown one gives "Unknown". Both tests pass and lint is clean. Review findings: `pnpm format` fails on the file (quote style, indentation, missing semicolons and final newline), so the pre-commit hook would block it. Explicit `vitest` imports are inconsistent with the `globals: true` style of `App.test.tsx`.
- **Follow-up:**
  - **Formatting:** fixed; format now passes. The student added a code `0` edge-case test (3 tests pass).
  - **Coach's hint corrected by the student.** The review suggested a code `0` test would catch a `??` → `||` swap; that was wrong. In the student's words: "The ??/|| checks the looked-up value WMO[0], which is the non-empty string 'Clear sky', not the code 0 itself. || would only differ from ?? if a description were an empty string, and none is."
  - **Import style:** explicit `vitest` imports were kept.
  - Committed as `919978e`.
- **`openMeteo` test plan (11 cases), drafted by the student:**
  - **`getJson`:** fetch rejects, request aborted, response not ok.
  - **`geocodeCity`:** valid result, `results` missing, `results` empty, lat/long not numbers, missing name.
  - **`fetchWeather`:** metric, imperial, missing `current`.
  - The student's reasoning on HTTP errors: a single `!res.ok` case suffices, with no case per status code.
  - Gaps raised in review:
    - Each side of the `||` in the coordinate check and the forecast field check.
    - `current` present but with a field missing.
    - How to assert the units (the request URL) and `fetchedAt`.
    - How to make the abort test take the `signal.aborted` path.
- **Plan refined by the student:**
  - Separate cases for each side of both `||` checks.
  - Units asserted from the URL the spy recorded.
  - The abort test uses a pre-aborted signal and expects the original error unchanged.
  - `fetchedAt` stubbed with `vi.spyOn(Date, 'now')`. In the student's words: "That proves the value comes from Date.now(), while expect.any(Number) would only prove it's a number."
- **Built:** `src/api/openMeteo.test.ts` with 13 tests, all passing; `openMeteo.ts` is 100% covered. Lint and format are clean. Overall coverage is now 60.3% statements, 52.4% branches, 47.1% functions, 61.7% lines (was 22% / 4.8% / 23.5% / 23.3%).
- **Review findings:**
  - No test checks that the `signal` is actually passed to `fetch`, so dropping `{ signal }` would break cancellation with every test still green.
  - Invalid JSON (`res.json()` throwing) is not handled in the code, so a raw `SyntaxError` message would reach the user.
- **Decisions on the findings:**
  1. **Invalid JSON (#2, first):** shows `BAD_DATA`. Caught in `getJson` around `res.json()`; if the signal was aborted, the original error is rethrown.
  2. **Signal check (#1):** add a `toHaveBeenCalledWith` assertion that the signal reaches `fetch`.
  3. **`cause` (#3):** not asserted. In the student's words: "cause is only for debug."
- **Built:** `getJson` now does `await res.json()` inside `try`/`catch`. Invalid JSON throws `BAD_DATA`; if the signal was aborted, the original error is rethrown. New tests cover invalid JSON and a `toHaveBeenCalledWith(…, expect.objectContaining({ signal }))` check, 15 tests in total, all passing. Lint and format are clean. `openMeteo.ts` is at 96.9% statements and 95% branches: the abort-during-JSON rethrow (line 29) is untested.
- **Committed:** The student added a test for the abort-during-JSON branch, bringing `openMeteo.ts` to 100% branches. They committed in two separate commits: `406228d` (fix: readable error for invalid JSON) and `b8c96d1` (test: openMeteo coverage). Overall coverage is now 62.5% statements, 54.5% branches, 47.1% functions, 63.5% lines.
- **`SearchBar` test plan, drafted by the student:**
  - **Setup:** `vi.fn()` as `onSearch`, and `userEvent.setup()` in each test.
  - **Queries:** textbox "City", combobox "Units", button "Search".
  - **Eight cases:**
    1. Click submit.
    2. Enter submit.
    3. Input is trimmed.
    4. Spaces only: not sent.
    5. Empty: not sent.
    6. Imperial.
    7. Imperial, then Metric (covers the other side of the ternary).
    8. Typed text appears in the input (controlled).
  - **Click vs Enter, in the student's words:** "two different ways the user can submit, and Enter only works because I used a form."
  - **Missing `await`, in the student's words:** "the assertion can run before typing or clicking is done, so the test becomes unreliable and React can warn about act()."
- **Built:** `src/components/SearchBar.test.tsx` covers all 8 cases.
  - Names are matched by regex for City and Units, exactly for Search.
  - `toHaveBeenCalledTimes(1)` is used on the submit tests, and units are asserted through `onSearch`.
  - 28 tests pass in total and format is clean. `SearchBar.tsx` is fully covered.
  - Overall coverage is now 72.2% statements, 63.6% branches, 64.7% functions, 73.0% lines.
- **Review findings:**
  - 4 Oxlint warnings: `require-unicode-regexp` twice in `SearchBar.test.tsx`, and `max-lines-per-function` on the `describe` blocks in `SearchBar.test.tsx` and `openMeteo.test.ts`.
  - Case 8 reads `input.value` directly instead of using the `toHaveValue` matcher.
  - `toHaveBeenCalledTimes` is used inconsistently across the tests.
- **Decision on `max-lines-per-function`:** Options were to restructure the tests into nested `describe` blocks, or to add a config override for test files. The student chose an `.oxlintrc.json` override that turns the rule off for `*.test.ts`/`*.test.tsx`. In the student's words: "Describe is just a group of short tests, so its length isn't a real problem, and every future test file would hit the same false alarm."
- **Fixes:** The student reports findings #2 (`toHaveValue`) and #3 (consistent call-count checks) solved. The two `require-unicode-regexp` warnings were then fixed; `pnpm lint` reports no warnings.
- **Committed:** `4a80b5a`, a single commit with the `SearchBar` tests, the lint override and the regex fixes.
- **`SearchResults`/`WeatherCard` test plan, drafted by the student:**
  - **Approach:** render `SearchResults` directly with hand-built `state` objects. In the student's words: "it only turns a state into what's on screen, so I can test each state without any network. The full flow with a mocked fetch belongs in an App test."
  - **Seven cases:**
    1. Idle text, found with `getByText`.
    2. Loading, found with `getByRole('status')`.
    3. Error, found with `getByRole('alert')` + `toHaveTextContent`.
    4. Success heading with the city name.
    5. °C for metric.
    6. °F for imperial.
    7. The weather description instead of the raw code.
- **Built:** `src/components/SearchResults.test.tsx` covers all 7 cases, with temperatures matched as the whole text (`'12.5°C'`).
  - 35 tests pass. Lint and format are clean.
  - `SearchResults.tsx` and `WeatherCard.tsx` are fully covered.
  - Overall coverage: 79.2% statements (0.8 short of 80%), 75% branches, 70.6% functions, 81.0% lines. Only `App.tsx` remains uncovered.
  - Review finding: `queryByText('3')` matches only an element whose entire text is "3", so it would not catch a regression to text like "Weather code: 3". The `getByText('Overcast')` assertion already guards the behavior.
  - The student decided to remove line 47. In the student's words: "getByText('Overcast') already catches a regression to the raw code, so the extra check adds nothing."
- **`App` test plan, drafted by the student:**
  - **Mocking:** `vi.spyOn(globalThis, 'fetch')` with two `mockResolvedValueOnce` calls (geocoding, then forecast).
  - **Six cases:**
    1. Loading shown on submit while `fetch` never resolves (`getByRole`, because loading is set synchronously).
    2. Success: heading, temperature, description.
    3. City not found → alert.
    4. Network error → alert.
    5. Retry of the same query after an error succeeds.
    6. Repeating a successful search is skipped (`fetch` called twice in total).
  - **`findBy`** is used in cases 2–5. In the student's words: "the result or error only appears after the mocked promises resolve."
- **Committed:** `dc297a3` (`SearchResults`/`WeatherCard` tests). **Review finding:** the committed test removed the `getByText('Overcast')` assertion and kept `queryByText('3')`. That is the opposite of the logged decision, and the test now proves almost nothing.
- **Built:** `src/App.test.tsx` replaces the starter smoke test.
  - It covers all 6 planned cases, plus a 7th: a superseded search is aborted (the mock `fetch` rejects on its signal's `abort`), Berlin is shown, and no alert appears.
  - The repeated-search case waits for the first result, then asserts 2 `fetch` calls, no loading status, and the heading still shown.
  - 41 tests pass. Lint and format are clean.
  - **Coverage: 100% statements, 97.7% branches, 100% functions, 100% lines. All thresholds met.** The only uncovered branch is the non-`Error` fallback in `App.tsx:26`.
  - Review nits: the abort test repeats the render/user setup instead of using `renderApp`; the degree sign is written as a Unicode escape (backslash-u-00B0) in `App.test.tsx` and as a literal ° in `SearchResults.test.tsx`.
- **Decisions on the findings:**
  1. **Wrong line removed:** the test will check that "Overcast" is shown, which is what its name says. To be committed as a test-only fix with the `test:` prefix.
  2. **Abort test setup:** the repetition stays. In the student's words: "the helper is built for one search, so making it more general would only complicate the other tests."
  3. **Degree sign:** the Unicode escape (backslash-u-00B0) in both files. In the student's words: "so the tests don't depend on typing a special character."
  4. **`'Something went wrong.'` fallback:** left untested on purpose. In the student's words: "The API module always throws an Error, so it is only a safety net for TypeScript narrowing."
- **Committed:**
  - `7a05eb8`: the `SearchResults` test now asserts "Overcast".
  - `c716dbc`: the degree-sign escape, with the same message as `7a05eb8`.
  - `f78e3c2`: the `App` tests.
  - Not yet pushed; the remote is at `0dadc9e`.
- **Skills used:** /review

## 2026-12-15 — Feature 4: saved locations — choosing the state tool (after the deadline)

- **Did:** Started Feature 4; no code yet.
- **Options considered:** `useState` vs `useReducer` for the saved-locations collection plus its per-item `idle → loading → success/error` lifecycle. The `SavedLocation` shape is fixed by TASK.md.
  - **Criteria:**
    - How add / remove / refetch stay consistent as the collection changes.
    - How each item's lifecycle is expressed.
    - How the update logic can be unit-tested in isolation (Feature 8).
  - **Reading:** `docs/hooks.md` → _Basic Hooks_ (`useState`) and _Advanced Hooks_ (`useReducer`).
- **Decision & justification:**
  - **`useReducer`.** In the student's words: "The list changes in several different ways (add, remove, and refetch start, success and failure for one item), and a reducer keeps all of that logic in one pure function. I can test it without rendering anything by calling the reducer with a state and an action and checking the result. If a refetch finishes for an item that was already removed, the reducer just doesn't find that id and returns the state unchanged."
  - **`tempC` (deferred from Feature 3):** it holds the temperature in the location's own units (°F for imperial), because the fetch uses the selected units. When saving, `temperature` is mapped to `tempC`, and the card picks the symbol from the location's `units`. The name comes from the fixed TASK.md shape.
- **Concepts explained:** A reducer is a pure function `(state, action) → newState`, so its logic is testable by calling it directly.
- **Plan, drafted by the student:**
  - **Actions:**
    - `add`: id, location, units and weather (with `temperature` mapped to `tempC`); the item starts as `success`.
    - `remove`: id.
    - `refetchStart`: id; sets `loading` and clears the error.
    - `refetchSuccess`: id and weather.
    - `refetchError`: id and message; keeps the cached weather.
  - **Ids:** created in the click handler with `crypto.randomUUID()` and passed in the action. `fetchedAt` arrives with the weather. In the student's words: "the reducer must stay pure… so the reducer only copies values."
  - **Duplicates:** the same latitude, longitude and units are rejected (state unchanged); the same city with different units is allowed. In the student's words: "because they show different values."
  - **Where the list lives:** `useReducer` in `App`, because `App` holds the current result. `SavedLocations` displays the list with `onRemove`/`onRefetch` callbacks. Persisted via `useLocalStorage` in Feature 5.
  - **Refetch (Feature 6):** each item is rendered by a `SavedLocationItem` with its own effect.
    - Clicking Refetch dispatches `refetchStart`.
    - The effect runs when the item's status is `loading`, using its own `AbortController`, and dispatches success or error.
    - When an item is removed, it unmounts, the cleanup aborts the request, and the abort is ignored.
    - A late action for a missing id leaves the state unchanged.
- **Follow-up decisions:**
  - **Effect dependencies:** `dispatch` is passed straight to `SavedLocationItem`, not callbacks created in `App`. The effect depends on id, status, latitude, longitude, units and `dispatch`. In the student's words: "React guarantees dispatch keeps the same identity between renders… Typing in the search box re-renders App, but none of these values change, so a running request is not aborted."
  - **Persisted `loading` after a reload:** it resumes, because on mount the effect sees `loading` and refetches. In the student's words: "That matches what the user was waiting for, and it needs no extra code in the reducer or the hook."
- **Concepts explained:** `dispatch` keeps the same identity across renders. A callback created inline gets a new identity on every render and would restart effects that depend on it.
- **TODO:** Build the reducer and its tests first, then `/review`.
- **Built:**
  - `src/state/savedLocations.ts`: the action union; `updateItem`/`addItem` helpers; the duplicate check on lat/long/units; unknown ids return the same state reference; the error key is removed on `refetchStart`/`refetchSuccess`; a `never` exhaustiveness check in `default`.
  - `src/state/savedLocations.test.ts`: 9 tests covering add, duplicate, different units, remove, unknown id, refetch start/success/error, and an action for a removed item.
  - `src/types.ts`: `Status`, `SavedWeather`, `SavedLocation`.
  - 50 tests pass. Lint and format are clean.
- **Review findings:**
  - **`pnpm build` fails with 7 type errors.** `SavedWeather` declares `temperature`, while the tests (and the fixed TASK.md shape) use `tempC`. Vitest strips types without checking them, so the tests pass anyway. The pre-commit and pre-push hooks don't type-check; CI (`pnpm build`) would fail.
  - The `default`/`never` branch (lines 73–74) is uncovered, which is expected for unreachable code.
- **Decisions on the findings:**
  - **Type fix:** fix `types.ts`, not the tests. In the student's words: "SavedLocation's shape is fixed in TASK.md with tempC, and my tests and my logged decision already follow it, so the type was the only thing that was wrong."
  - **Routine:** run `pnpm build` before each commit. In the student's words: "because Vitest strips types without checking them and only tsc catches type errors."
- **Coach's premise corrected by the student:** the review implied that `SearchResults` already gets an exhaustiveness guarantee. It doesn't. In the student's words: "SearchResults has no explicit return type and noImplicitReturns is off, so a missing case would compile and render nothing." The student offered to add the `never` default there.
- **Exhaustiveness in `SearchResults`:** options were a `never` default, an explicit return type, or `noImplicitReturns` in tsconfig. The student chose the `never` default. In the student's words: "It matches the pattern I already use in the reducer, so both switches over a union work the same way, and it doesn't touch the rest of the project like noImplicitReturns could."
- **Type-check in a hook:** options were running `pnpm build` manually or adding it to a Husky hook. The student keeps it manual for now. In the student's words: "Adding it to the hook is safer but slower, and I can add it later if I forget."
- **Saved-list UI plan, drafted by the student:**
  - **Save button:** shown only next to a successful result. When the place and units are already saved, it is disabled and labelled "Saved", "so the user sees why nothing happens"; the reducer still ignores duplicates as a second safety net.
  - **Mapping:** `App` converts `temperature` → `tempC` with a small helper when dispatching `add`.
  - **`SavedLocationItem`:** always shows the name and units. Success shows the temperature and description. Loading keeps the cached weather and shows a "Refreshing" status. Error keeps the cached weather and shows an alert.
  - **Button names:** `aria-label`s like "Refetch Paris (metric)" and "Remove Paris (metric)". The units are included because Paris can be saved in both units. Tests can query by name or use `within()`.
  - **Empty list:** "No saved locations yet."
- **Custom-hook boundary (decided by the student):** search logic moved from `App` into `useWeatherSearch` (query, state, fetch effect, search handler). In the student's words: "It is one self-contained piece of logic with its own state and effect, and App now only wires components together. My App tests pass unchanged, because they test what the user sees, not where the logic lives."
- **Built (UI, step 1 of 2):**
  - `SavedLocations` (file named `SavedLocations.tsx`) and `SavedLocationItem`, with a per-item refetch effect and an `AbortController`.
  - Refetch is disabled while loading, and the `aria-label`s include the city and units.
  - A Save/Saved button is in `SearchResults`, which also gained the `never` default.
  - Shared helpers: `isSaved` (used by the reducer and `App`), `toSavedWeather` (in `savedLocations.ts`, not `App` as planned), and `formatTemperature` (`src/format.ts`, reused by `WeatherCard` and the item).
  - Build, lint and format are clean; 50 tests pass.
- **Review findings:**
  - **Effect dependencies** are `[item, dispatch]`, not the logged id/status/lat/long/units. Any new object for that item while it is loading would abort and restart the request.
  - **Coverage** fell to 79.7% statements and 78.8% lines (item and list tests not written yet). CI runs `pnpm coverage`.
  - **File name** `SavedLocations.tsx` doesn't match the component `SavedLocations`.
  - **Mixed change:** the refactor and the feature are in one uncommitted change.
- **Decisions on the findings:**
  1. **Effect dependencies:** the effect now depends on id, name, latitude, longitude, units, status and `dispatch`. `refetchItem` receives a small object built from those values. In the student's words: "A new item object with the same values, like after reading from localStorage, will not abort the request."
  2. **Coverage:** no push until new tests bring coverage back above 80%.
  3. **File name:** renamed to `SavedLocations.tsx`.
  4. **Commit split:** the refactor and the feature go in one `feat:` commit. In the student's words: "App.tsx contains both the hook extraction and the saved list, so splitting it cleanly would mean staging parts of one file." Keep them separate from now on.
- **Status check:** build, lint and format are clean. 59 tests pass (`SavedLocations.test.tsx` added, `App.test.tsx` changed; not yet reviewed). Coverage is 96.1% statements, 93.9% branches, 100% functions, 96.2% lines.
- **Note:** `CHANGELOG.md` was edited directly, outside the AI-maintained record. Every `SaveLocations.tsx` in the previous entry became `SavedLocations.tsx`, most likely from a project-wide rename. As a result, the file-name finding above now reads "`SavedLocations.tsx` doesn't match the component `SavedLocations`". The original finding was that the file was named `SaveLocations.tsx`.
- **Tests reviewed:**
  - **`SavedLocations.test.tsx`:** 7 tests through a `useReducer` harness with the real reducer. They cover the empty list, a row's weather, remove, Refetch disabled plus "Refreshing", refetch success, refetch error keeping the cached weather, and an abort on remove mid-refetch.
  - **`App.test.tsx`:** adds Save → Saved (disabled), with the item appearing in the "Saved locations" list. It also adds a saved-item alert coexisting with the search alert (2 alerts; `within(list)` picks the right one). Both previously owed cases are now covered.
  - 59 tests pass. Coverage: 96.1% statements, 93.9% branches, 100% functions, 96.2% lines.
- **Review findings (minor):**
  - The reason for including units in the labels (two Paris rows) has no test.
  - Save after Remove is not tested.
  - The `handleSave` guard (`App.tsx:13`) is unreachable and uncovered, like the other defensive fallbacks.
- **Decisions on the findings:**
  - **Two Paris rows:** test added. It refetches only the imperial row and checks that only that row is disabled and only one Fahrenheit request goes out.
  - **Save after Remove:** test added (Save is enabled again).
  - **`handleSave` guard:** left uncovered on purpose. In the student's words: "the guard only exists so TypeScript narrows the state, and the Save button is never shown outside success."
- **Committed:** `658e708` (feature) and `0938930` (the two extra tests, which reuse the same message). 61 tests pass. Not yet pushed; the remote is at `0dadc9e`.
- **Skills used:** /review

## 2026-12-15 — Feature 5: persistence with `useLocalStorage` — planning (after the deadline)

- **Did:** Planning only. The student listed the risks of reading the list back from storage:
  - invalid JSON (`JSON.parse` throws),
  - valid JSON of the wrong shape (old version or another app),
  - localStorage unavailable, or throwing (private mode, quota when writing),
  - very old cached weather (`fetchedAt`),
  - items coming back as `error` with an old message, or as `loading` (already decided: resume).

  In the student's words: "In all these cases the app should not crash. It should fall back to an empty list, or skip the invalid items."

- **Options considered:**
  - **A.** A `useState`-like `useLocalStorage` with the reducer applied through `setValue`.
  - **B.** Keep `useReducer`, with the hook only reading the initial value and writing in an effect.
  - **C.** A reducer-aware `useLocalStorageReducer`.

  **Criteria:** `dispatch` identity (the item effect depends on it), reusability, write timing (effect vs setter, `StrictMode`), where validation lives, and testability with `renderHook`. **Reading:** `docs/hooks.md` → _Custom Hooks_ and _Advanced Hooks_ (`useReducer`, lazy initialization).

- **Decision & justification:** **A.** `useLocalStorage(key, initial, validate)` returns `[value, setValue]`. `App` builds `dispatch = useCallback(action => setValue(prev => savedLocationsReducer(prev, action)), [setValue])`.
  - **Stable `dispatch`:** in the student's words, "dispatch stays stable, because the hook's setValue is memoized and useCallback only depends on it, so a running refetch is not aborted by re-renders."
  - **Reusable:** "The hook knows nothing about the reducer, so I could reuse it for the last chosen units without changes."
  - **Write timing:** writes happen in an effect when the value changes. "In StrictMode the effect may run twice, but writing the same value twice is harmless."
  - **Validation:** the caller passes `validate`, "because a generic hook can't know what a SavedLocation looks like." Invalid JSON or a non-array falls back to the empty list. Invalid items are skipped individually, "so one bad item doesn't wipe the whole list."
  - **Tests (`renderHook`):** read a stored value, fall back on invalid JSON, write after `setValue`, and don't crash when `getItem`/`setItem` throw (`vi.spyOn(Storage.prototype, …)`).
- **TODO:**
  - Settle where the "is it an array / skip items" logic lives, given that the hook is meant to be generic.
  - Check that `setValue` really is stable.
  - Decide whether reading uses a lazy initializer.
  - Push Feature 4.
- **Built:**
  - **`useLocalStorage(key, initial, parse)`:**
    - It reads once through a lazy `useState` initializer and writes in an effect on `[key, value]`.
    - It returns React's own setter, with a test proving it stays the same object between renders.
    - It falls back to `initial` on missing data, invalid JSON, or a rejected parse, and when `getItem`/`setItem` throw.
    - It has no array knowledge: `parse` returns `T | null`.
  - **`parseSavedLocations`** (in `savedLocations.ts`) does the array check and filters out invalid items with `isSavedLocation`/`isSavedWeather` type guards.
  - **`App`** builds `dispatch` with `useCallback` over `setSaved`.
  - **Tests:** 8 `renderHook` tests. 69 tests pass; build, lint and format are clean.
- **Review findings:**
  - `parseSavedLocations` and its guards have no tests yet (`savedLocations.ts` lines 89–117 uncovered; that file's branch coverage is 43%).
  - No `App`-level test shows the list surviving a remount.
  - `writeStorage` returns `false` in one path and nothing in the other.
  - Duplicate ids in stored data are not filtered (React key collision).
  - Feature 4 is still not pushed.
- **Decisions on the findings:**
  1. **Validator tests** added: not an array, invalid items dropped while valid ones are kept, wrong units, wrong status, broken weather, missing weather (allowed).
  2. **Remount test** added to `App`: save Paris, `cleanup()`, render again, and Paris is still listed. In the student's words: "localStorage.clear() in afterEach is enough, because every test then starts with empty storage, and the reload test only reads what it wrote itself."
  3. **Duplicate ids** are handled: `parseSavedLocations` keeps the first item per id, with its own test. In the student's words: "so React never gets duplicate keys and updateItem can't change two items."
  4. **`writeStorage`** returns `true`/`false` in both paths.
- **Verified:** the student checked in the browser that the list survives a reload. Build, lint and format are clean; 75 tests pass. Coverage: 96.9% statements, 94.5% branches, 100% functions, 96.9% lines. The only uncovered lines in `savedLocations.ts` are the `never` default (intentional).
- **TODO:** Commit and push Features 4–5.

## 2026-12-15 — Feature 7: Error Boundary — design (after the deadline)

- **Did:** Design only; no code yet.
- **Options considered:**
  - **Placement:** around the whole app, around each area, or both.
  - **Fallback and recovery:** a retry that resets the boundary, a page reload, or a reset of the area.
  - **Logging vs what the user sees.**
  - **How the test button throws during rendering.**
  - **Reading:** `docs/README.md` → React, _Catching rendering errors with an Error Boundary_.
- **Decision & justification:**
  - **Placement:** an outer boundary around the whole app as a last resort, plus one each around the search results and the saved list. In the student's words: "If the saved list crashes, the search still works, and the other way round."
  - **Fallback:** "Something went wrong in this section" with a Try again button that resets the boundary's error state, with no page reload. The outer fallback offers a page reload, "because there is nothing left around it to keep working."
  - **Logging:** `componentDidCatch` logs the error and the component stack with `console.error`. The user only sees the friendly message, never the error text or stack.
  - **Test button:** "Throw test error" inside the results boundary. It sets a flag, and a child throws during render while the flag is on. In the student's words: "a boundary only catches errors thrown while React renders its children. An error inside a click handler happens later, outside rendering, so React can't connect it to a boundary."
- **Concepts explained:** The Error Boundary is the one allowed class component, because hooks can't catch render errors.
- **TODO:**
  - Decide where the test flag lives relative to the boundary, so that Try again doesn't throw again.
  - Decide between one reusable boundary class and separate classes.
  - Handle expected `console.error` output in tests.
- **Built:**
  - **Boundary:** one reusable `ErrorBoundary` class takes a `fallback` component that receives `reset`, plus an optional `onReset`. `getDerivedStateFromError` sets `hasError`, and `componentDidCatch` logs the error and the component stack.
  - **Fallbacks:** `SectionFallback` ("Try again") and `AppFallback` ("Reload page"), plus a `SectionBoundary` wrapper (all in `Fallbacks.tsx`).
  - **Placement:** the outer boundary is in `main.tsx`; section boundaries wrap the results and the saved list.
  - **Test flag:** it lives in `App`, above the boundary, and `onReset` clears it, so Try again doesn't throw again. The "Throw test error" button sits outside the boundary.
  - **`useSavedLocations` hook:** extracted from `App` (storage, reducer, `dispatch`).
  - **Tests:** 5 `ErrorBoundary` tests, with `console.error` silenced by a spy that also checks the log. The `App` test shows the saved list and the search input still working while results show the fallback, and Try again recovering.
  - **Checks:** 81 tests pass. Build, lint, format and the harness check are clean. Coverage: 96.7% statements, 94.7% branches, 98.5% functions, 96.7% lines.
- **Review findings:**
  - Features 4–5 are still not pushed (the remote is at `0dadc9e`).
  - The saved-list boundary has no `onReset` and no test. A crash caused by the list's own data would throw again on Try again.
  - The logging test checks the error but not the component stack.
  - The Reload button click is untested (`Fallbacks.tsx:19`).
  - `Fallbacks.tsx` also holds `SectionBoundary`.
  - The `useSavedLocations` extraction has no logged reason yet.
- **Decisions on the findings:**
  - **`useSavedLocations` (custom-hook boundary):** in the student's words, "it is one piece of logic with one job, keeping the list in storage and giving a stable dispatch. App only needs the list and dispatch, not how they are stored. It also brought App back under 50 lines."
  - **Saved-list boundary reset:** accepted as is. In the student's words: "The stored data is validated by parseSavedLocations before it ever reaches the list, so a crash there is very unlikely… Reloading from storage on reset would not help, because it would load the same data." The search-keeps-working direction is not tested at `App` level ("no realistic way to make the saved list crash in an App test without mocking a component"); the student relies on the `ErrorBoundary` unit tests.
  - **Component stack:** the log test now also asserts the third argument (`expect.any(String)`).
  - **Reload click:** left untested on purpose. In the student's words: "jsdom can't reload a page."
  - **File organisation:** `SectionBoundary` moved into `ErrorBoundary.tsx`.
- **Status:** build and lint are clean; 81 tests pass. **Still not pushed:** the remote is at `0dadc9e`, and Features 4–5 (`658e708`, `0938930`, `b2384bf`) and Feature 7 (uncommitted) exist only locally.
- **Pushed:** the remote now matches local at `9a9ecd0`. The whole Feature 7 (Error Boundary, fallbacks, test button, `useSavedLocations`, tests, and this log) went into that commit under the message "test: check logged component stack in ErrorBoundary", which describes only a small part of it. The history is already pushed and is not rewritten. CI result: not yet confirmed (checked on GitHub by the student).

## 2026-12-16 — Styling approach (after the deadline)

- **Did:** Chose how to organise styles; no CSS written yet.
- **Options considered:** one global stylesheet imported in `main.tsx`, CSS Modules per component, or a mix. Criteria:
  - class-name collisions as the app grows,
  - keeping styles next to components,
  - the number of components,
  - tests still passing with `css: true`.

  Constraints: no component libraries; no styling through DOM access; check with the mentor before using a utility framework.

- **Decision & justification:** One global stylesheet imported in `main.tsx`. In the student's words: "because the app has only a few components and plain element selectors keep it simple without class name collisions."
- **Concepts explained:** Keep visible labels, keep a visible keyboard focus (`:focus-visible`), keep error text readable. Role-based tests don't depend on class names.
- **TODO:** Write the stylesheet and commit it separately. Confirm CI. Decide on deployment.
