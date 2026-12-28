# Decision log — Mini-shop (Task 3)

## 2026-12-22 — State library

- **Did:** Reviewed the task and starter, and agreed on a build order. No app code yet.
- **Options considered:** Redux Toolkit or Zustand, weighed on structure, selective subscriptions, immutability, tooling, testing and the Task 4 pairing. Reading: `docs/state-management.md` (_Theory_, _Questions to weigh_).
- **Decision & justification:** Deferred by student — provisionally chose Redux Toolkit and wants to read more before giving a reason. Revisit before the store is set up.
- **Concepts explained:** None yet; the student has used a store before.
- **TODO:** Confirm the choice with a one-line reason.

## 2026-12-22 — Store shape

- **Did:** Chose the outline of the store. No app code yet.
- **Options considered:** Cart item as product id + quantity, or a product copy + quantity; products in their own slice, or one shared shop slice. Criteria: price changes, rendering after a reload, who reads the data, stored or derived values. Reading: Redux Essentials, Choosing the State Structure.
- **Decision & justification:** Chose product id + quantity for cart items and a separate products slice. Justification: Unresolved (not student's call) — a reason was only invited as optional; to be asked directly next.
- **Concepts explained:** None yet.
- **TODO:** Add a one-line reason for each choice; sketch the state types, actions and selectors.

## 2026-12-28 — Library and store shape confirmed

- **Did:** Gave reasons for the open choices and moved products from a hand-written slice to RTK Query. No app code yet.
- **Options considered:** For products: own slice, one shared shop slice, React state, local `products.json`, or RTK Query (raised by the student). Criteria: who reads products, loading and error states, overlap with Task 4, where totals are combined, testing. Reading: Redux Essentials, RTK Query Overview.
- **Decision & justification:**
  - Redux Toolkit: "it is ready toolset that contains all required elements for efficient work with Redux".
  - Cart item as id + quantity: "that's minimum of data that we need to have in cart to keep and to finalize the buy and count the prices at the end"; other product data can be found by id.
  - RTK Query for products: "it is dedicated for getting data from API. It caches results, supports loading and error catching".
- **Concepts explained:** What a slice is; adding to the cart doesn't change product data; RTK Query keeps its cache in the Redux store under its own reducer.
- **TODO:** Decide where quantities and prices are combined into totals; sketch the types, cart actions and selectors.

## 2026-12-28 — Cart slice

- **Did:** Student added Redux Toolkit and React Redux, the product and cart types, and the cart slice (add, remove, set quantity, clear) with unit tests. Reviewed by the AI: type check, lint, format and tests pass.
- **Options considered:** Cart items as an array, or an object keyed by product id. Criteria: finding an item, adding a duplicate, keeping order, saving to `localStorage`. Reading: Redux Essentials part 2, `createSlice` docs.
- **Decision & justification:**
  - Array of `{ productId, quantity }`: "it keeps the order items were added and saves to localStorage as plain JSON; with a few items, finding one by id is cheap".
  - Quantity of 0 or less removes the item, handled in the `setQuantity` reducer "so a 0 can never stay in the state".
- **Concepts explained:** None new; asked the student to explain why Immer makes the reducer code safe.
- **TODO:** Handle `NaN` in `setQuantity` (found in review); decide where totals are calculated; write the selectors.

## 2026-12-28 — Cart fix and totals

- **Did:** Student made `setQuantity` ignore non-finite quantities, added a test, and moved the repeated filter into a helper. Reviewed by the AI: type check and tests pass; lint reports one warning about a long test function.
- **Options considered:** Total price in a selector over the cart and the RTK Query cache, or in a component / custom hook using the query hook. Criteria: loading behaviour, testing, re-renders. Reading: Deriving Data with Selectors.
- **Decision & justification:** Item count is a plain cart selector; the total uses `createSelector` over the cart and the RTK Query cache, "because it stays in one place, is easy to test and returns null while products load".
- **Concepts explained:** Student explained Immer: `createSlice` gives the reducer a draft and builds a new state from it; in a component the same line would mutate real state and React wouldn't re-render. AI explained that reading the RTK Query cache in a selector doesn't start a request.
- **TODO:** Clear the lint warning; decide what keeps products loaded for the total, and what it returns on an error or unknown product id; set up the store and API.

## 2026-12-28 — Store and products API

- **Did:** Student added the RTK Query products API with response validation and tests, the store, typed hooks and the `Provider`. Reviewed by the AI: type check, tests and build pass; the lint warning about a long test function remains.
- **Options considered:** Endpoints: full list, one per product, or both. Store: one exported store, or a function that creates one. Criteria: pages needed, what the total looks up, a clean cart and API cache per test. Reading: RTK Query Quick Start, Redux Toolkit TypeScript Quick Start, Writing Tests.
- **Decision & justification:**
  - Only `getProducts`: "because the total needs every product's price".
  - `makeStore` factory: "so each test gets a clean cart and API cache".
  - Loading products for the total: "a selector alone would stay null forever, so the cart summary will call useGetProductsQuery itself and use isLoading/isError to tell loading from failure".
- **Concepts explained:** None new.
- **TODO:** Clear the lint warning; write the selectors and decide how the total treats an unknown product id; choose how tests mock the products API.

## 2026-12-28 — Cart selectors and test mocking

- **Did:** Student wrote selectors for item count, quantity by product and cart total, with tests, and cleared the lint warning. Reviewed by the AI: type check, lint, format and tests pass.
- **Options considered:** Mocking products in component tests: Mock Service Worker, stubbing `fetch`, or filling the cache with `upsertQueryData`. Criteria: how much real code runs, testing loading and errors, setup. Reading: Writing Tests, Vitest Mocking Requests.
- **Decision & justification:**
  - Unknown product: "the total adds only products with a known price and returns the missing ids", so the summary can show the total with a note and the cart line can offer Remove.
  - Component tests use `vi.spyOn(globalThis, 'fetch')`: "because it runs the real RTK Query endpoint and parseProducts, and a 500 or a slow response is one line". Selector tests use `upsertQueryData`, "where a network isn't the point".
- **Concepts explained:** A `Response` body can be read only once, so each stubbed request needs a new one.
- **TODO:** Student to explain what `createSelector` adds in each selector; build the product list and decide which component subscribes to the cart.

## 2026-12-28 — Product list and partial updates

- **Did:** Student built the product list with loading, error and retry states, product cards with "Add to cart", an in-cart quantity, and component tests. Student also turned off `max-lines-per-function` for test files. Reviewed by the AI: type check, lint, format, tests and build pass; `fetch` spies are never restored between tests.
- **Options considered:** Which component reads the cart: the whole list, each product card, or a smaller component inside the card. Criteria: what re-renders when product 1 is added, checked with the React DevTools Profiler. Reading: `useSelector` docs.
- **Decision & justification:** A small `InCartQuantity` in each card, "so adding product 1 re-renders only that one". Profiler result reported by the student: only `InCartQuantity` for product 1 rendered; the list and all cards did not.
- **Concepts explained:** Student explained `createSelector`: no difference for the count because it is a number, but a plain total selector would return a new object each time and cause a re-render on every store update.
- **TODO:** Restore `fetch` spies after each test; choose the router; build the cart summary.

## 2026-12-28 — Router and layout plan

- **Did:** Student set `restoreMocks: true` in the Vitest config and added an `h2` section heading above the product list. Reviewed by the AI: type check, lint, format and tests pass. No routing code yet.
- **Options considered:** React Router, TanStack Router, or no router. Criteria: showing and testing that the cart persists across navigation, setup, existing knowledge, fit with the stack. Reading: `docs/router.md`, TanStack Router overview.
- **Decision & justification:**
  - TanStack Router: "cause I know it from Task 2, including memory history for tests".
  - Two pages: `/` for products and `/cart` for cart items.
  - Cart summary in the layout, next to the nav and above the `Outlet`, "so it stays mounted when the page changes"; the Redux `Provider` wraps the `RouterProvider`.
- **Concepts explained:** None new.
- **TODO:** Build the routes, layout and summary; decide what the summary shows on `/cart`; then build the cart page.

## 2026-12-28 — Routes, layout and cart summary

- **Did:** Student built the routes, layout, not-found page, cart summary and styles, with routing and summary tests using memory history. Reviewed by the AI: type check, lint, format, tests and build pass.
- **Options considered:** What the layout summary shows on `/cart`, so the total isn't repeated.
- **Decision & justification:** The header summary stays on every page and is "the only place with the grand total"; the cart page will show lines and line totals, "so the total never appears twice". Each test gets its own router with memory history and its own `makeStore`. Profiler result reported by the student: adding a product re-rendered only `CartSummary` and that product's `InCartQuantity`.
- **Concepts explained:** Student explained that clicking through tests client-side navigation, while starting on `/cart` with a preloaded store only tests rendering a given state, and that the count is announced through an `output` element. AI pointed out that the current test shows the state survives, but not that the summary stays mounted.
- **TODO:** Replace the `querySelector` fallback in the nav test; choose the quantity control and build the cart lines; check button contrast in the dark palette during the theme step.

## 2026-12-28 — Cart page and quantity control

- **Did:** Student built the cart page with cart lines, quantity control, line totals, Remove, and empty, loading, error and missing-product states, with tests. The routing test now checks that the summary element is the same one after navigation. Reviewed by the AI: type check, lint, format, tests and build pass.
- **Options considered:** Quantity control: − / + buttons, a number input, or both. Criteria: large changes, an empty field while retyping, keyboard use and labels. Also: focus after Remove, and which lines re-render.
- **Decision & justification:**
  - Both buttons and input, "so 1 to 12 is one edit". The input only dispatches whole numbers from 1 up, "because Number('') is 0 and my reducer removes items at 0"; − is disabled at 1, "so only Remove deletes a line".
  - After Remove, focus moves to the "Your cart" heading and a status message says what was removed.
  - Profiler result reported by the student: + on one line re-rendered only that `CartLine`, its `QuantityControl` and `CartSummary`.
- **Concepts explained:** Refs and `focus()` are normal React, but the task's DOM rule names only the theme attribute as an exception.
- **TODO:** Student to confirm with the course whether `focus()` through a ref is allowed; fix the review findings (nav link test, stray `routing` file, duplicate test helper, focus when − becomes disabled, retry on the cart page error); choose the cart persistence approach.

## 2026-12-28 — Cart persistence

- **Did:** Student fixed the cart page review findings, then added saving and loading of the cart with validation and tests. Reviewed by the AI: type check, lint, format, tests and build pass.
- **Options considered:** Store-level saving (subscription or listener middleware) with `preloadedState`, a persistence library, or a custom hook. Criteria: where the saving code lives, loading before or after the first render, clean carts in tests, invalid saved data. Reading: `configureStore` and `createListenerMiddleware` docs.
- **Decision & justification:**
  - Listener middleware saves after cart actions and the app store starts from the saved cart, "so the saving code lives in one place for every page and the cart is there before the first render". Persistence is off by default in `makeStore`, so tests don't save to storage.
  - Broken JSON or a wrong shape gives an empty cart; invalid or duplicate items are skipped, "like in parseProducts".
- **Concepts explained:** Importing `store.ts` creates the app store, so it reads storage even in tests.
- **TODO:** Student to consider how a future cart action would be saved; confirm the `focus()` question with the course; decide Context vs store for the theme and write the rationale.

## 2026-12-28 — Context vs store, and theme design

- **Did:** Student changed the persistence listener to save whenever `state.cart` changes and moved the real store to `main.tsx`, so tests don't read storage. Wrote the Context-vs-store rationale and planned the theme. No theme code yet, apart from the dark palette already in the CSS. Reviewed by the AI: type check, lint, format, tests and build pass.
- **Options considered:** Context or store, weighed on how often the value changes, how many components read it, and Context having no selective subscription. Starting theme: always light, system preference, or last choice. Also: provider position and how the control announces its state. Reading: `docs/context-api.md` (_Understanding Context API_).
- **Decision & justification:**
  - Rationale (student's words): "the theme changes rarely, maybe once per visit, while the cart changes on every click. Context has no selective subscription, so every component reading it re-renders when its value changes. With the cart in Redux, the Profiler showed that adding a product re-rendered only that product's InCartQuantity and the CartSummary; in Context, every card, cart line and the summary would re-render on each 'Add to cart'. For the theme that cost doesn't matter, because it changes rarely and only the toggle reads it."
  - Starting theme: the last choice from `localStorage`, otherwise the system preference.
  - Provider: wraps the whole app in `main.tsx`; only components that call `useTheme` re-render, "because the rest is passed as children and the colours switch through data-theme on html and CSS variables".
  - Control: a "Dark mode" button with `aria-pressed`, "so a screen reader announces it as a toggle and says whether it's on".
- **Concepts explained:** AI pointed out that in Context the components reading the cart would re-render (every `InCartQuantity`), not necessarily each whole card.
- **TODO:** Build the theme; keep the system preference separate from a saved choice; fix dark button contrast; plan the E2E tests.

## 2026-12-29 — Theme with Context

- **Did:** Student built the theme context, provider, `useTheme` hook and toggle, with tests, and changed dark-mode buttons to dark text. Reviewed by the AI: type check, lint, format, tests and build pass.
- **Options considered:** When to save the theme, how to handle an invalid saved value or a missing provider, and whether a flash on first paint is acceptable.
- **Decision & justification:**
  - Saved "only when the user toggles it, so the OS preference is never stored"; invalid values are ignored; `useTheme` without a provider throws.
  - First paint: CSS covers users whose system is dark; a short flash remains when the saved choice differs from the system, accepted "because DOM changes are allowed only in useEffect".
  - The toggle is labelled with its action ("Switch to light mode"), replacing the planned `aria-pressed`. No reason given for the change yet.
  - Profiler result reported by the student: toggling re-rendered only `ThemeProvider` and `ThemeToggle`.
- **Concepts explained:** Student corrected the rationale: with the cart in Context, every `InCartQuantity`, every cart line and the summary would re-render on each add, though only one `InCartQuantity` and the summary change.
- **TODO:** Check how the colour transition affects the first-paint flash; decide E2E scope, network handling and structure; confirm the `focus()` question with the course.

## 2026-12-29 — E2E plan

- **Did:** Student checked the first-paint flash, added `color-scheme` so native controls follow the theme, and planned the E2E tests. No specs yet. Reviewed by the AI: type check, lint, format and unit tests pass.
- **Options considered:** Which journeys to cover beyond the four the task names; stubbing the API with `page.route` or calling the real one; page-object helpers or locators in each spec. Criteria: CI reliability, what a passing test proves, repetition and readability. Reading: Playwright Best Practices, Mock APIs, Page Object Models.
- **Decision & justification:**
  - Journeys: add to cart and see the summary update; change quantity with + and by typing; remove until the cart is empty; the summary survives navigation; the cart survives a reload, "which tests the loadCart and listener wiring in main.tsx"; the theme toggles and survives a reload.
  - Network: `page.route` with fixed data, "because the public FakeStore API is slow and can change, and the specs are about my app's behaviour, not the API".
  - Structure: a small page object with locators only, "because every spec uses the same buttons and summary"; assertions stay in the specs "so each one reads as a user story".
  - Toggle label (open from the theme step): "a fixed 'Dark mode' label didn't tell sighted users what the button would do".
  - First-paint flash: the transition makes it a visible 0.4s fade; accepted "since it only happens when the saved choice differs from the OS".
- **Concepts explained:** Playwright runs TypeScript without type-checking it, and `e2e/` isn't in the `tsconfig.json` `include` list.
- **TODO:** Write the specs; confirm the `focus()` question with the course; choose hosting.

## 2026-12-29 — E2E specs

- **Did:** Student wrote six Playwright specs for the planned journeys, with a locator-only page object, fixed product data and an API stub applied to every test. Reviewed by the AI: all six pass headlessly against a fresh build; type check, lint, format and unit tests pass.
- **Options considered:** How to apply the API stub to every spec, and how to type-check the specs.
- **Decision & justification:**
  - The stub is an automatic fixture, "so every spec gets it without remembering"; product images are data URIs, "so nothing goes to the network".
  - Experiment reported by the student: with `persistCart` set to `false`, the reload spec failed after the reload (expected "2 items", received "Your cart is empty") and passed again once restored.
  - Limits of the stub (student's words): the real API "could be slow or down, change its response shape or image URLs, or block my domain, and every E2E test would stay green".
- **Concepts explained:** None new.
- **TODO:** Type-check the specs: the student reported adding `e2e` and `playwright.config.ts` to `tsconfig.json`, but the change isn't in the repository yet. Choose hosting; confirm the `focus()` question with the course.
