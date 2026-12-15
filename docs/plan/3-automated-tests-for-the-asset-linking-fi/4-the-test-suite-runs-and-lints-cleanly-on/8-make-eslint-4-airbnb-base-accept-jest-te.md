---
reference: "8"
title: "Make ESLint 4 (airbnb-base) accept Jest test files"
summary: "In JavaScript on Node.js (CommonJS), linted with ESLint 4 (airbnb-base), tested with Jest 22. Edit the existing .eslintrc to add the jest environment (env: { jest: true }) so the Jest globals describ…"
depends_on: []
---

# 8 Make ESLint 4 (airbnb-base) accept Jest test files

In JavaScript on Node.js (CommonJS), linted with ESLint 4 (airbnb-base), tested with Jest 22. Edit the existing .eslintrc to add the jest environment (env: { jest: true }) so the Jest globals describe, it, expect and beforeEach are known to lint. Also check .eslintignore does not hide lib/**/*.test.js. Do not change any rule other than what the Jest environment needs. Replace the placeholder test in lib/index.test.js only if needed to lint; otherwise leave it for the later task. Scaffold for every test-file task in this plan.

## Acceptance criteria

- yarn run lint:error exits with code 0 on the repository after the change
- a test file with describe, it and expect and no import lints with no error about undefined globals

## Expected tests

- Run yarn run lint:error on the repository and get exit code 0
- Run yarn test on the existing placeholder suite and get exit code 0
