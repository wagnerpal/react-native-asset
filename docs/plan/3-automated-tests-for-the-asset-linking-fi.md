---
reference: "3"
title: "Automated tests for the asset-linking fix in react-native-asset"
summary: "Cover the fixed behaviour of react-native-asset with automated tests, so the fix is checked by the test suite run by yarn test and by Travis CI. The repository today has only a placeholder test in li…"
depends_on: []
---

# 3 Automated tests for the asset-linking fix in react-native-asset

Cover the fixed behaviour of react-native-asset with automated tests, so the fix is checked by the test suite run by yarn test and by Travis CI. The repository today has only a placeholder test in lib/index.test.js. Scope: unit tests for the manifest module and its migrations, for the config lookup, and for the link/unlink flow in lib/index.js. Out of scope: changing the library code itself, and new features. Architecture: react-native-asset is a CommonJS Node.js library (no build step) in JavaScript on Node 8, using fs-extra, lodash, plist and xcode. Its entry point lib/index.js links and unlinks assets per platform, using lib/get-config.js to find the iOS and Android project paths, lib/manifest/index.js (with lib/manifest/migartion/0.js and 1.js) to read and write link-assets-manifest.json, and lib/copy-assets/ and lib/clean-assets/ (ios.js and android.js) to copy and remove files. Tests run with Jest 22 through yarn test; lint runs with ESLint 4 (airbnb-base) through yarn run lint:error; both run in Travis CI on Node 8. Contracts are the existing function signatures; tests must not change them.

## Acceptance criteria

- yarn test runs the Jest 22 suite with the new test files and exits with code 0
- yarn run lint:error exits with code 0 for all test files added by this epic

## Expected tests

- Running yarn test on the repository finishes with all suites passing and no failing tests
