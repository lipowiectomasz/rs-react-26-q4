# Decision log — Weather Dashboard (Task 1)

## 2026-12-14 — Feature 1: verify project setup

- **Did:** The student checked the template setup against Feature 1 instead of assuming it was complete. They found that `@ts-ignore` was not blocked and added `typescript/ban-ts-comment: "error"` to `.oxlintrc.json`. They confirmed that `core.hooksPath` points to `.husky/_` and that the pre-commit hook blocks a commit with a lint error. They deleted a stray `package-lock.json` left by an npm install (the repo uses pnpm) and renamed the branch to `functional-components_lipowiectomasz` to match the required format.
- **Options considered:** Rule scope for TS directive comments: keep the `ban-ts-comment` defaults (also flags `@ts-nocheck`, and `@ts-expect-error` without a description), or configure it to ban only `@ts-ignore`. Reading: Oxlint `ban-ts-comment` rule docs; `docs/TASK.md` Feature 1.
- **Decision & justification:** Keep the `ban-ts-comment` defaults. In the student's words: "I won't use ts-nocheck in code, because I will try to not silence errors, but try to keep code strict and in proper quality."
- **Concepts explained:** In the student's words: "tsconfig is responsible for compilation and linter only scans the code to check quality based on rules. Ts-ignore is command for compilator and it is not blocked by strict, cause strict only enables stricter type checks." A Husky hook only runs if git's `core.hooksPath` points to it, and a test commit is what proves it blocks.
- **TODO:** Commit the `.oxlintrc.json` change.
- **Skills used:** /debug-coach
