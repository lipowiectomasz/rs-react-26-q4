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
