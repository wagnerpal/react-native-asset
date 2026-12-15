---
reference: "4"
title: "The test suite runs and lints cleanly on the repository"
summary: "Behaviour for the maintainer: yarn test and yarn run lint:error both run on the repository and pass with the new test files. Covers the lint and Jest setup that every test file below depends on. Leav…"
depends_on: []
---

# 4 The test suite runs and lints cleanly on the repository

Behaviour for the maintainer: yarn test and yarn run lint:error both run on the repository and pass with the new test files. Covers the lint and Jest setup that every test file below depends on. Leaves out the test content itself, which the other stories cover.

## Acceptance criteria

- yarn test exits with code 0 on the repository and reports Jest 22 suites
- yarn run lint:error exits with code 0 for a test file that uses the Jest globals describe, it and expect

## Expected tests

- Running yarn test and yarn run lint:error on the repository both exit with code 0
