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
