# Decision log — Character Catalog (Task 2)

## 2026-12-19 — Feature 1: project setup review

- **Did:** Reviewed the starter setup. Vite `react-ts`, Oxlint, Oxfmt and Husky (pre-commit runs harness check + lint + format) are already configured, and dependencies are installed. No code changed.
- **Options considered:** None. The tooling was already in place, so there was no design choice to make.
- **Decision & justification:** Unresolved (not student's call). There was nothing to choose; the setup came with the starter.
- **Concepts explained:** Linter vs formatter. The student explained that a linter checks code against configured plugin rules and a formatter enforces style (quotes, tab width) from config. Coach added that lint rules catch likely bugs and bad patterns (unused variables, hook rules), while the formatter only changes how the code looks, never what it does.
- **TODO:** Student to run `pnpm lint`, `pnpm format`, `pnpm test`, `pnpm build` and report the results. Student still owes an answer on why the checks run in a pre-commit hook rather than only in CI.
- **Update (same day):** The student ran `pnpm lint`, `pnpm format`, `pnpm test` and `pnpm build`, and all passed on the starter. On Husky, the student explained that the hook stops untested, unverified code from reaching CI. Coach added that it also gives faster feedback locally than waiting for a CI run.

## 2026-12-19 — Router choice

- **Did:** Chose the router library. No code yet.
- **Options considered:** React Router vs TanStack Router. Criteria: the API this app needs (nested layout + `Outlet`, path params, search params), data-loading model, bundle size and learning cost, and how it pairs with later state/query library choices. Reading: `docs/router.md` (Getting Started / API Reference), the TanStack Router official docs.
- **Decision & justification:** TanStack Router. The student has used React Router before and wants to learn something new, and TanStack Router's typed search params feel safer to them.
- **Concepts explained:** —
- **TODO:** Decide on the URL schema.

## 2026-12-19 — Route definition style (TanStack Router)

- **Did:** Chose how routes are declared. No code yet.
- **Options considered:** File-based routing (Vite plugin generates the route tree from `src/routes/`) vs code-based routing (`createRootRoute` / `createRoute` / `addChildren`). Criteria: visibility of the nested structure, moving parts (plugin, generated file, lint/format impact), how type safety is obtained, ease of rendering routes in RTL tests. Reading: TanStack Router docs → Routing → File-Based / Code-Based Routing, Search Params.
- **Decision & justification:** Code-based routing, with the tree built using `createRoute`. The student prefers having all route config in one place rather than split across files. (Justification given 2026-12-20.)
- **Concepts explained:** Husky vs CI (see the setup entry above).
- **TODO:** —

## 2026-12-20 — URL schema (page, search, selected character)

- **Did:** Picked a URL shape. No code yet.
- **Options considered:** (A) everything in search params `/?page=2&search=rick&details=5`; (B) page/search as search params, character in the path `/character/5?page=2&search=rick`; (C) everything in the path `/2/5?search=rick`. Criteria: shareable links, back/forward behaviour, a real child route with a param rendered through `Outlet` (Feature 4), validation of bad values via `validateSearch`, resetting the page to 1 on search change. Reading: TanStack Router docs → Search Params, Path Params; `docs/router.md` → Basic Routing, Hooks.
- **Decision & justification:** A: everything in search params. The student liked how clean B's URL looks, but chose A because it keeps all the list state, including the always-present `page`, together as search params. (The coach first misread this as a misunderstanding; the student clarified, and the choice is confirmed.)
- **Concepts explained:** Path params vs search params: both can be present on the same URL.
- **TODO:** Before Feature 4, the student must explain how A meets "detail view (route with a param) beside the list, rendered via `Outlet`".

## 2026-12-20 — Feature 2: route tree plan (in progress)

- **Did:** The student sketched the route tree: `/characters`, `/about`, `/not-found`. The root layout holds a nav with links to the list and About. The list renders characters from the `page`/`search` params, and the detail shows beside the list. No code yet.
- **Options considered:** Code-based route tree (`createRootRoute`, `createRoute`, `addChildren`), `notFoundComponent` for 404s, and where `validateSearch` lives. Reading: TanStack Router docs → Code-Based Routing, Outlets, Not Found Errors.
- **Decision & justification:** 404 via `notFoundComponent` on the root route. `validateSearch` goes on the specific route, because each route's search params can differ.
- **Concepts explained:** —
- **TODO:** Three open questions from coach review: (1) the URL schema used `/?page=…` but the list is now at `/characters`, so what does `/` do? (2) Is a `/not-found` route needed when `notFoundComponent` already catches unmatched URLs? (3) Where is the detail in the tree?
- **Update (same day), the student answered the three questions:**
  - The list lives at `/`, which matches the chosen URL schema.
  - There is no `/not-found` route. The root's `notFoundComponent` handles every unmatched path.
  - The detail is a child route of the list, rendered in the list's `<Outlet />`.
- **Resulting tree:** root (nav + `<Outlet />`, `notFoundComponent`) → `/` list (`validateSearch`, `<Outlet />`) → detail child; and `/about`.
- **TODO:** A child route with a param puts the character id in the **path**, so this departs from schema A (`?details=5`). The student needs to restate the detail URL shape and update the URL-schema decision before Feature 4. Also: do `page`/`search` survive when the detail opens?

## 2026-12-20 — Feature 2: router + nested layout (first implementation, reviewed)

- **Did:** The student installed `@tanstack/react-router` and wrote a code-based tree in `src/router/router.tsx`: root route (`Layout`: nav + `<Outlet />`, `notFoundComponent`) → `/` list (`<Outlet />`) → `$id` detail (param parsed to a positive integer), plus `/about`. Placeholder pages are in `src/pages/`, `main.tsx` renders `RouterProvider`, and the `Register` declaration is added. `src/App.tsx` and `src/App.test.tsx` were removed.
- **Options considered:** — (implementation of the logged route-tree plan)
- **Decision & justification:** The detail URL is `/$id` (e.g. `/5?page=2`). This revises the URL schema from `?details=` to a path param. The student has not yet given a reason for revising the schema; justification owed.
- **Concepts explained:** Review findings: `addChildren` must mirror `getParentRoute`; `params.parse` returning `false` makes `/xyz` fall through to the 404; there are no test files left, so `pnpm test` fails; `docs/router.md` had an accidental edit.
- **Verified:** lint, format and build pass. In the browser, `/5` renders List + Detail nested, while `/xyz` and `/xyz/abc` render Not found. `pnpm test` fails ("No test files found").
- **Skills used:** /review
- **TODO:** Fix the `addChildren` nesting, restore a test file, revert the `docs/router.md` edit, give a reason for the `/$id` schema change, and explain what `Register` does.

## 2026-12-21 — Feature 2: review fixes

- **Did:** The student fixed the tree so the detail is a real child of the list (`listRoute.addChildren([detailRoute])`). They moved the list from `/` to `/characters` and added an index route at `/` whose `beforeLoad` throws `redirect({ to: '/characters' })`. They renamed the 404 component (now `NotFountPage`) and restored `App.tsx` + `App.test.tsx` temporarily so `pnpm test` passes.
- **Options considered:** — (review fixes)
- **Decision & justification:** List moved to `/characters`, with `/` redirecting to it. The student says nesting the detail under the list required moving the list off `/`. They still owe an explanation of _why_ the move was needed. The URL schema is now `/characters/$id?page=…&search=…`; the reason for switching from `?details=` to a path param is still owed.
- **Concepts explained:** Index route (`/`) vs a route that has children; `redirect` thrown from `beforeLoad`.
- **Verified:** lint, format, build and test (1 smoke test) pass.
- **Skills used:** /review
- **TODO:** Revert `docs/router.md` (still modified). Fix the typo `NotFountPage` → `NotFoundPage`. Replace the smoke test on the unused `App` with router tests. Explain why the list had to leave `/`, the reason for `/$id`, and what `Register` does. For Feature 3: the redirect to `/characters` carries no `?page=1`.

## 2026-12-21 — Feature 2: explanations + URL schema finalised

- **Did:** The student reverted `docs/router.md` and renamed the 404 component to `NotFoundPage`. The build passes.
- **Options considered:** URL schema revisited: `?details=5` (search param) vs `/characters/$id` (path param on a child route).
- **Decision & justification:** The URL schema is now `/characters/$id?page=…&search=…`. In the student's words: Feature 4 needs the list to render an `Outlet` with a child route and a param; `?details=5` would have no separate route or `Outlet` and might not count as meeting the requirement.
- **Concepts explained:**
  - The student explained `Register` in their own words: it registers the route tree with the router type so `Link`, `useNavigate` and `useParams` are type-safe.
  - The student said the list left `/` because a `/$id` detail stopped working there. The coach clarified that paths like `/5` are valid in TanStack Router (the earlier `/5` check rendered List + Detail). The real constraint is that a route with path `/` is the **index route**, which is a leaf and cannot take children. A list with children needs its own path segment, or a layout route.
- **TODO:** Add `page` to the `/` redirect in Feature 3. Replace the `App` smoke test with router tests.

## 2026-12-21 — Feature 2: unit-test strategy

- **Did:** Planned the routing unit tests. No test code yet.
- **Options considered:** (A) the real `routeTree` in a fresh `createRouter` + `createMemoryHistory`; (B) a test-only route tree; (C) page components rendered without a router. Criteria: does the test exercise the real config or a copy that can drift; per-test starting URL and isolation; which components need router context (`Link`, `Outlet`); whether it stays useful once data fetching arrives. Reading: `docs/README.md` → Vitest / RTL; TanStack Router docs → History Types, Testing.
- **Decision & justification:** A: the real `routeTree` in a fresh router per test. In the student's words: it follows the TanStack docs' recommendation and gives real coverage of the actual config.
- **Planned cases (student's list):** unknown URL → 404; `/characters/<non-number>` → 404; `/` redirects to `/characters`; `/characters` renders the list; `/about` renders; the nav is present on every page.
- **Concepts explained:** —
- **TODO:** Coach suggested adding: detail renders _inside_ the list on `/characters/5`, and clicking a nav link navigates. The student still owes an answer on why the module-level router singleton is a problem in tests.
- **Update (same day):** Plan to export `routeTree` and add a `createAppRouter` factory, so each test builds its own router with separate state. On the singleton question, the student's answer is "to separate structures". The coach asked them to name exactly what would leak between tests.

## 2026-12-21 — Feature 2: router factory + first routing tests (reviewed)

- **Did:** The student exported `routeTree` and added `createAppRouter(history?)`. The app instance is created with the default browser history, and `Register` now uses `ReturnType<typeof createAppRouter>`. They wrote `src/router/router.test.tsx` (6 tests: 404 for an unknown URL, 404 for a non-numeric id, detail at `/characters/5`, `/` → `/characters` redirect, About, plus a default render) using a `renderAt(url)` helper with a memory history per test, and deleted `App.tsx` and `App.test.tsx`.
- **Options considered:** — (implements the logged test strategy)
- **Decision & justification:** The factory takes an optional history, so the app and the tests share one function without branching on the environment (student's design).
- **Concepts explained:** Review findings:
  - Test 1 uses browser history, not memory history, so it isn't isolated.
  - A test title is copy-pasted and wrong.
  - The detail test doesn't assert that the list is also present.
  - The nav-click and nav-everywhere cases are missing.
  - `vi.resetAllMocks` is unused.
  - The `scrollTo` "Not implemented" noise comes from jsdom.
  - Line 41 is uncovered (id `0`).
  - Only `router.tsx` shows in the coverage report.
- **Verified:** lint, format and build pass. 6/6 tests pass; coverage is 96.66% statements, 83.33% branches.
- **Skills used:** /review
- **TODO:** Address the review findings. The student still owes a concrete answer to the singleton question.

## 2026-12-21 — Feature 2: test review fixes

- **Did:** The student fixed the earlier findings:
  - removed the non-isolated default-history test and the unused `vi.resetAllMocks`;
  - corrected the misleading test title;
  - the detail test now asserts the Detail heading _inside_ the List region (`aria-labelledby` on the list section);
  - added a parameterised "nav on every page" test (list, About, 404) and a `userEvent` nav-click test that checks the About heading and `pathname`;
  - wrapped the nav links in `<nav>`.
- **Options considered:** — (review fixes)
- **Decision & justification:** — (no new decision)
- **Concepts explained:** Asserting nesting with `within(region)`; landmark roles (`navigation`, `region`).
- **Verified:** lint, format and build pass. 9/9 tests pass; 96.66% statements.
- **Skills used:** /review
- **TODO:** `userEvent` is imported from an internal path (`@testing-library/user-event/dist/cjs/...`); switch to the package entry. Still open from the last review: line 41 uncovered, coverage lists only `router.tsx`, `scrollTo` noise, the 404/About tests still use `findByText`. The singleton answer is still owed.

## 2026-12-21 — Feature 2: complete

- **Did:** The student made the final fixes:
  - `userEvent` is imported from the package entry;
  - the 404 and About tests query by heading role;
  - a new test covers `/characters/0` → 404 (line 41 is now covered);
  - the layout wraps the `<Outlet />` in `<main>`.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** Correction from the coach: the earlier finding "coverage only lists `router.tsx`" was wrong. The pages and `Layout` were always counted, but the text reporter hides files at 100%. The JSON summary confirms all 6 source files are included. No config change was needed.
- **Verified:** lint, format and build pass. 10/10 tests pass. Coverage is 100% statements, branches, functions and lines.
- **Skills used:** /review
- **TODO:** The singleton question (what router state would leak between tests) was asked three times and not answered. The concept is left unconfirmed. `scrollTo` jsdom noise is optional to fix.

## 2026-12-21 — Feature 3: data-loading model + search-param schema

- **Did:** Made the two Feature 3 decisions. No code yet.
- **Options considered:** (1) Data fetching: (A) route `loader` + `loaderDeps` with `pendingComponent`/`errorComponent`, vs (B) fetching inside `List` (`useEffect`/custom hook) with its own loading/error state. Criteria: where loading/error UI lives, who refetches when `page` changes, how the network is mocked in tests, fit with later query-library choices. (2) What `validateSearch` returns for missing, non-numeric, negative and out-of-range `page`, and how `page` is kept in the URL. Reading: TanStack Router docs → Data Loading (`loader`, `loaderDeps`, `pendingComponent`), Search Params (`validateSearch`).
- **Decision & justification:**
  - (1) A: route `loader` with `loaderDeps` on `page` and `search`. In the student's words: one data model across the app, and a URL change refetches automatically without a `useEffect`, so the URL and the visible page can't drift apart.
  - (2) Missing `page` → 1. `abc` → 1 (not a number). `-3` → 1 (only integers ≥ 1 are valid). Past the last page: the last page is only known from the API, so show "Characters not found" with a link to page 1. `page` is always set on `Link`s and is required in search. A valid URL without `page` redirects to `/characters?page=1`.
- **Concepts explained:** The student's reason (1) says the detail route "already loads in a loader", but it has no loader yet, so the consistency argument is about the planned design, not existing code. `validateSearch` normalises the _value_ the app reads, not the URL itself: an explicit redirect/navigate is still needed for the address bar to show `page=1`.
- **TODO:** Decide whether `?page=abc` / `?page=-3` are also rewritten in the URL or only read as 1. Decide the default for `search`. For the tests: decide how `fetch` is mocked.
- **Update (same day), the student resolved the open TODOs:**
  - **Invalid `page` values** (`abc`, `-3`) are rewritten in the URL by the list route's `beforeLoad`, so bad values never stay in history.
  - **API "nothing here":** `?page=999` and a no-match `?name=` both return `{"error": "There is nothing here"}`. The student will treat that as an empty result and keep `errorComponent` for real failures such as a 500.
  - **`search`** is optional and appears in the URL only when it has a value.
  - **Coach notes:** keeping bad values out of history depends on the redirect _replacing_ the entry, not pushing a new one; the API signals "nothing here" with HTTP status 404, which is more robust to check than the error string.
- **TODO:** How `fetch` is mocked must be decided before step 3 (the loader).
- **Update (same day):** The student confirmed in the Network tab that both "nothing here" cases return HTTP 404.
- **Update (same day):** The fetch function will treat HTTP **404** as an empty result. In the student's words: the status code is more stable than the message text, which the API authors could reword or translate.
- **TODO:** How the fetch function handles other non-OK statuses (500, 429), given that `fetch` doesn't reject on HTTP errors. How `fetch` is mocked in tests.

## 2026-12-21 — Feature 3, step 1: search validation + URL rewrite (reviewed)

- **Did:** The student added `src/search/characterSearch.ts` (`CharacterSearch` type, `parsePage`, `validateCharacterSearch`, which trims `search` and omits it when empty) with unit tests. The list route has `validateSearch` plus a `beforeLoad` that redirects (`replace: true`) when the URL's `page` differs from the validated one, keeping `location.pathname` so a detail URL is preserved. The `/` redirect and the nav `List` link now carry `page: 1`. Router tests cover the rewrite of a missing, `abc` or `-3` page, and that the search is kept. The student also added an `.oxlintrc.json` override that turns off `max-lines-per-function` for test files.
- **Options considered:** — (implements the logged schema decisions)
- **Decision & justification:** Lint override for test files: no reason given yet; justification owed.
- **Concepts explained:** The review found that coverage shows the `beforeLoad` redirect (lines 36–37) never runs, yet the rewrite tests pass. A throwaway probe (deleted afterwards) showed the URL is already canonicalised on load (`?page=abc` → `?page=1`, single history entry) before that branch runs. It also showed `?page=2&search=%20%20` stays in the URL even though the validated search drops it.
- **Verified:** lint, format and build pass; tests pass; coverage is 94.87% statements.
- **Skills used:** /review
- **TODO:** The student must find out what rewrites the URL and whether the `beforeLoad` is needed. A whitespace-only `search` stays in the URL. Untested: a valid URL is left alone, and Back after a rewrite. The `href` assertion would also match `page=10`. The fetch-mocking choice is still owed.

## 2026-12-21 — Feature 3, step 1: review fixes

- **Did:**
  - Removed the list route's `beforeLoad` redirect.
  - `validateCharacterSearch` now returns `search: undefined` for a blank search, so it drops out of the URL.
  - `renderAt` accepts several history entries.
  - Added tests: a valid URL is left unchanged; an invalid page becomes exactly `page=1`; a blank search is removed from the URL; Back after a rewrite does not return to the invalid URL.
- **Options considered:** Keep, change or remove the `beforeLoad` redirect, given the evidence that it never ran.
- **Decision & justification:**
  - Removed `beforeLoad`. In the student's words: the router already writes the validated search back into the URL itself.
  - Lint override for tests: the student hit the line limit, and splitting one route's tests across files doesn't make sense.
- **Concepts explained:** The router canonicalises the URL from the `validateSearch` output on load, replacing the history entry. Returning `undefined` for a key removes it from the URL.
- **Verified:** lint, format and build pass; all tests pass; coverage is 100% on every measure.
- **Skills used:** /review
- **TODO:** The old `href toContain('page=1')` assertion is now redundant. The fetch-mocking choice is owed before step 3.

## 2026-12-21 — Feature 3: network mocking strategy

- **Did:** Chose how `fetch` is mocked in unit tests. No code yet.
- **Options considered:** (A) `vi.stubGlobal('fetch', …)`, (B) `vi.spyOn(globalThis, 'fetch')`, (C) MSW. Criteria: which layer is faked (function vs HTTP), setup cost and dependencies, realism (404 with a JSON body, 500, slow responses), clean-up and isolation between tests, reuse for E2E. Reading: `docs/README.md` → Vitest (Mocking, `vi.stubGlobal`, `vi.spyOn`), MSW docs.
- **Decision & justification:** B: `vi.spyOn(globalThis, 'fetch')`. In the student's words: no extra dependency and easy to restore.
- **Concepts explained:** —
- **TODO:** Make sure spies are restored between tests (`mockRestore` / `restoreMocks`). Step 2: a typed list fetch function, with 404 → empty result and other non-OK statuses → throw, plus tests.

## 2026-12-21 — Feature 3, step 2: typed list fetch (reviewed)

- **Did:** The student added `src/api/characters.ts`:
  - `Character` (id, name, status, species, image) and `CharacterPage` (`characters`, `totalPages`) types, plus `EMPTY_PAGE`;
  - `fetchCharacters(params, signal)` builds the query with `URLSearchParams` (`page` always, `name` only when searching), returns `EMPTY_PAGE` on 404, and throws a readable error with the status on other non-OK responses;
  - network failures get a readable error, while an abort rethrows the original error;
  - a light runtime check on the JSON (`isRecord`/`isCharacter`, `info.pages` is a number, `results` is an array) rejects bad shapes and filters out malformed characters.

  13 tests use `vi.spyOn(globalThis, 'fetch')`. Committed as `feat: add typed fetch for the character list`.

- **Options considered:** Cast vs light runtime check at the API boundary.
- **Decision & justification:** Light runtime check. In the student's words: the type and the fields of pages and characters are checked, and a wrong shape is rejected with a readable error.
- **Concepts explained:** Review findings:
  - Spies are never restored (no `afterEach`, no `restoreMocks`), although "easy restore" was the reason for choosing `spyOn`.
  - Silently filtering out malformed characters is a design choice that needs a reason.
  - `EMPTY_PAGE` is a shared mutable object.
  - `status` could be a union type.
- **Verified:** lint, format and build pass. 40/40 tests pass; coverage is 100%.
- **Skills used:** /review
- **TODO:** Add mock restoring. Justify filtering vs rejecting malformed characters. Optional: make `EMPTY_PAGE` readonly; type `status` as a union.

## 2026-12-21 — Feature 3, step 2: review fixes + step 3 plan

- **Did:**
  - Added `restoreMocks: true` to the Vitest config.
  - `CharacterPage` fields are now `readonly`, and `EMPTY_PAGE` is frozen.
  - `status` is now the union type `CharacterStatus` (`Alive` | `Dead` | `unknown`), checked at runtime in `isCharacter`.
- **Options considered:** Malformed characters: filter them out vs reject the whole response.
- **Decision & justification:**
  - Filter. In the student's words: skip broken characters so they don't block the others.
  - Mock restoring is project-wide (`restoreMocks: true`), so every spy is restored before each test.
- **Step 3 plan (student):** `loaderDeps` returns only `page` and `search`. The `signal` comes from the loader context, and the router aborts it.
- **Concepts explained:** The runtime union check plus filtering means a character with a status the API adds later would be silently dropped.
- **Verified:** lint, format and build pass. 41/41 tests pass; coverage is 100%.
- **Skills used:** /review
- **TODO:** Step 3: loader, list rendering, pagination controls, and tests with a mocked `fetch`.

## 2026-12-21 — Feature 3, step 3: loader, list, pagination (reviewed)

- **Did:** The student built the list page:
  - **Route:** the list route has `loaderDeps` (`page`, `search`), a `loader` that calls `fetchCharacters` with `abortController.signal`, `pendingComponent` (`ListPending`, an `<output>` with "Loading characters…") and `errorComponent` (`ListError`, `role="alert"` with the message and a "Try again" button that calls `router.invalidate()`).
  - **`List`:** reads data via `getRouteApi('/characters')`. It renders character `Link`s to `/characters/$id` that keep `page` and `search`. When the list is empty it shows "Characters not found" with "Go to page 1" (when page > 1) or "Clear search".
  - **`Pagination`:** a `<nav aria-label="Pagination">` with Previous/Next as `Link`s that keep the search; they are hidden at the edges, and the whole nav is hidden when there is only one page.
  - **Tests:** `createAppRouter` takes optional router options so tests can set `defaultPendingMs: 0`. The router tests now stub `fetch` in `beforeEach`. The new `List.test.tsx` has 8 tests: rendering, Next via the URL, search kept, no pagination while loading, 404 past the end, clear search, 500 error UI, character link keeps `page`/`search`.
- **Options considered:** Pagination as `Link` vs `useNavigate`; hide vs disable controls at the edges; pending flash (`pendingMs`).
- **Decision & justification:** The student used `Link`s for pagination and _hid_ Previous/Next at the edges. No reason given for either yet; justification owed.
- **Concepts explained:** A throwaway probe (deleted afterwards) confirmed that opening a detail does not refetch the list (1 fetch call), which matches the `loaderDeps` reasoning. The app keeps the default `pendingMs` (1000 ms), so the loading indicator only appears for slow loads.
- **Verified:** lint, format and build pass; all tests pass. Coverage is 97.46% statements. Uncovered: `Pagination.tsx:10` (Previous link), `ListStates.tsx:13` (Try again click).
- **Skills used:** /review
- **TODO:** Test Previous and Try again. Justify the `Link` and hide choices. "Clear search" shows on page 1 even with no search. Inconsistent export style (`List` is named, the other pages are default).

## 2026-12-21 — Feature 3, step 3: review fixes

- **Did:** Committed as `fix: cover pagination and retry, refine empty state and pending timing`.
  - **Empty-state action** moved into `EmptyAction`: "Go to page 1" when page > 1, "Clear search" only when a search exists, and no link otherwise.
  - **List route** now sets `pendingMs: 200` and `pendingMinMs: 400`.
  - **New tests:** Previous keeps the search; Try again refetches and shows the list (2 fetch calls, alert gone); an empty page 1 without a search shows no link.
- **Options considered:** —
- **Decision & justification:** Pending timing 200 / 400 ms, chosen by the student. No reason given for these values, for `Link` vs `useNavigate`, or for hiding vs disabling the edge controls; justification owed.
- **Concepts explained:** —
- **Verified:** lint, format and build pass. 52/52 tests pass. Coverage: 100% statements/lines/functions, 98.14% branches.
- **Skills used:** /review
- **TODO:** Export style is still mixed (named: `List`, `Pagination`, `ListStates`; default: `About`, `Details`, `NotFoundPage`, `Layout`). Three justifications are owed (above). Feature 3's "search change resets page to 1" lands with Feature 5.

## 2026-12-21 — Feature 3: justifications + Feature 4 plan

- **Did:** The pages now use named exports. Feature 3 is complete, except for "search change resets page", which lands with Feature 5.
- **Options considered:** (see the step 3 entry)
- **Decision & justification (student's words):**
  - Pagination uses `Link` because the pages are real, shareable addresses.
  - Edge controls are hidden because links can't be disabled, and "Page X of Y" shows the position.
  - 200 / 400 ms pending timing: no flash, and readable when shown.
  - Next up: Feature 4. Close links to `/characters` with the same `page` and `search`.
- **Concepts explained:** —
- **TODO:** `Layout.tsx` still uses `export default`. Feature 4: the detail loader, the loading indicator, the close control, and tests.

## 2026-12-21 — Feature 4: detail view (reviewed)

- **Did:** The student added the detail view:
  - **Types:** moved to `src/api/types.ts`; `CharacterDetails` adds gender, origin and location.
  - **API:** a shared `getJson` (404 → `null`), plus `fetchCharacter` + `parseCharacterDetails` with a runtime check.
  - **Route:** the detail loader throws `notFound()` for a missing character. It has `DetailPending`, `DetailError` and `DetailNotFound`, with 200/400 ms pending timing.
  - **UI:** `Details` shows the name, an image with alt, and a definition list. `CloseDetailsLink` keeps `page` and `search`.
  - **Tests:** 6 detail tests and 5 `fetchCharacter` tests.
- **Options considered:** Missing character: an empty state in the detail, the full-page `NotFoundPage`, or a thrown `notFound()` handled by the detail route's `notFoundComponent`; also an error. Reading: TanStack Router docs → Not Found Errors (`notFound()`, `notFoundComponent`).
- **Decision & justification:** A missing character throws `notFound()` and shows "Character not found" with Close next to the list. In the student's words: only the detail is missing, not the page. A malformed URL (`/characters/abc`) still shows the full 404.
- **Concepts explained:**
  - **Review findings:** Try again on the detail is untested; Close from the not-found and error states is untested; switching between characters is untested.
  - **Coach note:** `router.invalidate()` also refetches the list.
  - **Smaller points:** a duplicate import from `@tanstack/react-router`; the loading test queries by text instead of role; `gender` could be a union.
- **Verified:** lint, format and `tsc` pass; 63/63 tests pass. Coverage not yet run.
- **Skills used:** /review
- **TODO:** Address the findings above, run `pnpm coverage`, then decide between Feature 5 (search input) and starting E2E.
- **Update (same day):** Detail Try again keeps `router.invalidate()`, which reloads all active route data, including the list. In the student's words: it costs one extra list request after a failure, which is rare, and it keeps the code simple.
- **Coach note:** If that extra list request fails, the list's error UI replaces the whole list region, including the detail.

## 2026-12-22 — Feature 4: review fixes (complete)

- **Did:** The student fixed the review findings:
  - **New tests:** switching characters (only the `id` changes: Morty's region appears, Rick's is gone, and the list is requested once); Try again on the detail (2 detail calls, the region appears); Close from the not-found state (keeps `page` and `search`); Close from the error state.
  - **Fixes:** merged the duplicate `@tanstack/react-router` import; the loading test now queries `role="status"`; `gender` is now a union (`GENDERS`), checked at runtime.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** The student explained, in their own words, why the detail loader re-runs: the `id` is a path param, so a different id creates a new route match and TanStack runs the loader for each new match; `loaderDeps` is only needed for search-param dependencies.
- **Verified:** lint, format and build pass; all tests pass. Coverage: 100% statements, lines and functions; 97.33% branches (only the non-`Error` fallback message in the two error components is uncovered).
- **Skills used:** /review
- **TODO:** Feature 4 is complete. Next: Feature 5 (search input; resetting the page to 1 on search change also closes Feature 3).

## 2026-12-22 — Feature 5: search input design

- **Did:** Designed the search input. No code yet.
- **Options considered:** When the URL updates: on submit vs on every keystroke vs debounced. Where the input's value lives (local state vs derived from the URL). Where the page reset happens. Criteria: history entries, number of API calls, test complexity, the URL staying the source of truth on Back/Forward and shared links. Reading: TanStack Router docs → Search Params (writing search params, `navigate({ search })`); `docs/router.md` → Hooks.
- **Decision & justification (student's words):**
  - **On submit:** one search is one history entry, so a single Back undoes it. It's one API call per search instead of one per keystroke or debounce window. Tests stay simple: type, press Enter, check the URL, with no fake timers.
  - **Input value:** local state while typing, initialised from `?search=`. The form has `key={search}`, so when the URL's search changes from outside (Back/Forward, a shared link, Clear search), React remounts it and the input shows the URL's value. The URL stays the source of truth for what is searched.
  - **Page reset:** the submit handler navigates with `search: { page: 1, search }`, the one place that changes the search. Empty or spaces-only input removes `search` from the URL, the same rule as `validateSearch`.
- **Concepts explained:** Coach raised three edge cases: does the `key` remount drop keyboard focus after a submit; does searching while a detail is open keep or close the detail; does resubmitting the same search create a duplicate history entry.
- **TODO:** The student answers those three edge cases, then implements Feature 5 and its tests.
- **Update (same day), the student revised the design after the edge-case questions:**
  - **Focus:** dropped `key={search}`, because a remount would destroy the input and drop focus to the page, which is bad for keyboard and screen-reader users. It is replaced by React's "adjust state when a prop changes" pattern: the form stores the last URL search it synced and updates the text during render when the URL's search changes. The input element survives, so focus stays in it, and a test will check that.
  - **Detail on search:** a search always navigates to `/characters`, so an open detail closes, because that character may not be in the new results.
  - **Same search again:** when the search is unchanged and the page is already 1, submit does nothing, so there is no duplicate history entry. From page 3, the same search still goes to page 1.

## 2026-12-22 — Feature 5: search input (reviewed)

- **Did:** Committed as `feat: add search form with page reset and minimal styles`.
  - **`SearchForm`:** a `<search>` element with a `<form>`, a labelled `type="search"` input and a submit button. The text lives in local state, re-synced from `?search=` during render through the "adjust state when a prop changes" pattern.
  - **Submit:** navigates to `/characters` with `{ page: 1, search }`; a blank input removes `search`; the same search on page 1 doesn't navigate.
  - **Tests:** 8 tests: URL with page 1, reset from page 3, blank submit, pre-fill, Back restores URL and text, focus kept, detail closed, no duplicate history entry.
  - **Styles:** a global `src/index.css` (plain CSS) places the detail in a second column beside the list.
- **Options considered:** — (implements the logged Feature 5 design)
- **Decision & justification:** — (logged in the design entry)
- **Concepts explained:** A throwaway probe (deleted afterwards) with a 1 s search response showed that once the list's `pendingMs` (200 ms) passes, `ListPending` replaces the list. The search box stops being visible or queryable while the original input is kept, hidden, and still holds focus; after the load, the same input is visible and focused again. The focus test passes only because the mocked fetch resolves before `pendingMs`, so the slow path is untested.
- **Verified:** lint, format and build pass; 75/75 tests pass. Coverage: 100% statements, lines and functions; 97.7% branches.
- **Skills used:** /review
- **TODO:** The student decides how the search box should behave during a slow list load. Features 3 and 5 are otherwise complete.

## 2026-12-22 — Feature 5: search box survives slow loads

- **Did:** Moved `SearchForm` from `List` into `Layout`, rendered only while `/characters` is matched (`useMatch({ from: '/characters', shouldThrow: false })`). `SearchForm` now reads search with `useSearch({ strict: false })`. New test: the search response is held, then the test checks that "Loading characters…" and the focused searchbox are on screen together, releases the response, and checks the results.
- **Options considered:** Where `SearchForm` lives (inside the pending-replaced `List` vs a component pending doesn't touch); keep the old results visible while loading; accept the current behaviour. Reading: TanStack Router docs → Data Loading (`pendingComponent`, `pendingMs`).
- **Decision & justification:** Moved into `Layout`. In the student's words: `pendingComponent` replaces the `List` but never the `Layout`, so the search box stays visible and focused while results load.
- **Concepts explained:** Coach note: `useSearch({ strict: false })` widens the types (`page` becomes `number | undefined`), even though `Layout` already resolves the `/characters` match by id.
- **Verified:** lint, format and build pass; 76/76 tests pass. Coverage: 100% statements, lines and functions; 97.75% branches.
- **Skills used:** /review
- **TODO:** Optional: justify `strict: false` or switch back to the typed route API. Next: Features 6/7 polish, then Feature 9 (E2E).
- **Update (same day):** `SearchForm` is back on `getRouteApi('/characters').useSearch()`. In the student's words: `Layout` only renders it while the `/characters` match exists, so the typed API finds the match, and `page`/`search` are typed by the list route's schema again. Verified: `tsc` passes and 76/76 tests pass.

## 2026-12-22 — Features 6 & 7: About + 404 link

- **Did:** Committed as `feat: complete About page and add a link back from 404`.
  - **About:** a labelled section with author info, a GitHub link and a link to the RS School React course.
  - **`NotFoundPage`:** a clear message plus a "Back to the character list" `Link` to `/characters?page=1`.
  - **Tests:** About shows the author info and the course link (with `href`); the 404 link leads back to the list.
- **Options considered:** Where the 404 link points (`/` and its redirect vs `/characters?page=1` directly).
- **Decision & justification:** `/characters?page=1`. In the student's words: the URL follows the same "page is always in the URL" rule, and the user lands on page 1 of the list without a redirect.
- **Concepts explained:** —
- **Verified:** all tests pass.
- **TODO:** —

## 2026-12-22 — Feature 9: E2E scope, network and structure

- **Did:** Planned the Playwright E2E suite. No specs yet.
- **Options considered:**
  - **Scope:** which journeys need a real browser and the built app vs what stays in RTL.
  - **Network:** the real Rick & Morty API vs `page.route()` with fixtures.
  - **Structure:** page-object helpers vs inline locators.
  - **Reading:** `docs/README.md` → Playwright; `playwright.config.ts` (runs `pnpm build && pnpm preview`).
- **Decision & justification (the student's written decisions):**
  - **Scope:** only journeys that need a real browser and the built app: paginating with the URL updating, opening and closing a detail, a search resetting the page to 1, Back after navigation, direct visits and reloads of nested URLs, and an unknown URL showing the 404 (proving the SPA fallback in preview). Validation edge cases and error states stay in RTL, where they're faster.
  - **Network:** mocked with `page.route()` and fixed JSON fixtures, so specs are fast, don't break when the public API is slow or its data changes, and can assert exact names and page counts.
  - **Structure:** one small page-object helper for the characters page (search box, list links, pagination, detail region), because every spec uses the same locators, so a markup change is fixed in one place. Assertions stay in the specs, so each test reads as a user story.
- **Concepts explained:** Coach raised two limits of these choices: `vite preview` serves its own SPA fallback, so a passing reload test doesn't prove the _deployed_ host's fallback; and mocked fixtures don't catch changes in the real API's contract.
- **TODO:** Student explains in their own words what `page.route()` intercepts and how they'll cover the deployed fallback. Then write the specs (by the student), and remove `e2e/example.spec.ts` when replaced.
- **Update (same day):** The student accepts that fixtures can drift from the real API. In their words: the runtime check in `parseCharacterPage` would catch a changed shape in the live app with a readable error, and the E2E tests are about the app's behaviour, not about the API.
- **Update (same day), the student answered the two open questions:**
  - **`page.route()`:** in their words, it catches the browser's network requests, not a function in their code. The app runs in a separate browser that Playwright controls, so every request it sends, to any domain, goes through Playwright first. `vi.spyOn` only replaces `fetch` inside the test's own process, and in E2E the app isn't in that process.
  - **Deployed fallback:** after deploying, they add the host's fallback config, open `/characters/5?page=2` directly on the live site and reload it. If the app shows instead of the host's 404, the fallback works.
- **TODO:** Also check an unknown URL on the live site shows the app's 404, not the host's. Then write the E2E specs.

## 2026-12-22 — Feature 9: Playwright E2E specs (reviewed)

- **Did:** The student wrote the E2E suite:
  - **`e2e/support/charactersPage.ts`:** a locators-only page object (search box, list region, character links, detail region, Close, Next/Previous inside the pagination nav).
  - **`e2e/support/mockApi.ts`:** one `page.route('**/api/character**')` handler that tells detail, search and list requests apart and returns 404 like the real API.
  - **`e2e/support/fixtures.ts`:** fixtures with data-URI images, so no external image requests are made.
  - **`e2e/support/url.ts`:** a `pageParam` regex helper.
  - **Specs:** pagination, open and close a detail, search resets to page 1, Back, a nested URL on a direct visit and reload, 404 with a link back. `e2e/example.spec.ts` was removed.
- **Options considered:** — (implements the logged E2E decisions)
- **Decision & justification:** — (logged in the E2E design entry)
- **Concepts explained:** Review findings:
  - `tsconfig.json` `include` covers only `src`, `vitest.setup.ts` and `vite.config.ts`, so `tsc --noEmit` (in `pnpm build`) never type-checks `e2e/` or `playwright.config.ts`. Playwright strips types without checking them.
  - Some locators aren't scoped: the Earth (C-137) text and the Close link are searched page-wide, not within the detail region.
- **Verified:** lint, format and `tsc` pass. `pnpm e2e` (with `CI=1`, headless, against `pnpm build && pnpm preview`): 6/6 pass in 3.2 s.
- **Skills used:** /review
- **TODO:** Bring `e2e/` under type-checking. Optional: scope the detail assertions. Then deploy (with the SPA fallback config), run the live checks, and reconcile the decision log before the PR.

## 2026-12-22 — E2E fixes + end-of-session reconciliation

- **Did:**
  - `tsconfig.json` now includes `e2e` and `playwright.config.ts`, with `node` types, so `tsc` (and `pnpm build`) type-checks the E2E code.
  - The page object's `closeDetail` is now scoped to the detail region.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** —
- **Verified:**
  - lint, format and `tsc` pass;
  - 78/78 unit tests pass; coverage is 100% statements, lines and functions, 97.75% branches;
  - `pnpm e2e` (headless, built app): 6/6 pass.
- **Reconciliation of the decision points:**
  - **Router:** TanStack Router, justified.
  - **Data vs declarative mode:** React Router–specific, so not applicable. The TanStack equivalent (route `loader` vs component fetching) was decided and justified.
  - **URL schema:** `/characters/$id?page=…&search=…`, justified (Feature 4 needs a child route with a param).
  - **Testing strategy:** real `routeTree` in a fresh router per test, plus `vi.spyOn(fetch)`; justified.
  - **E2E scope and structure:** justified.
  - **Every "justification owed" marker above was answered in a later entry.**
  - **Still open:** the concept question "what router state would leak between tests with a shared router?" (asked three times, never answered).
- **TODO:** Deploy with the host's SPA fallback; check a nested-URL reload and an unknown URL on the live site; open the PR into `routing` with the live link.
  <<<<<<< HEAD
  \=======
- **Update (same day):** The open concept question is now answered. In the student's words: with a shared router, test B would start on `/about`, because the router keeps `router.state.location` from test A, so B wouldn't be testing the URL it set up. That is why each test builds its own router with `createAppRouter(memoryHistory)`. No decision points remain open.

> > > > > > > 4eceb87 (test: type-check E2E code and scope detail assertions)
