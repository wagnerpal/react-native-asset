---
reference: "13"
title: "Replace the placeholder test with the link and unlink flow test in lib/index.test.js"
summary: "In JavaScript on Node.js (CommonJS), tested with Jest 22. Replace the placeholder content of lib/index.test.js (describe('exampole test') with 1===1) with tests of the link flow: using a temporary pr…"
depends_on: ["8"]
---

# 13 Replace the placeholder test with the link and unlink flow test in lib/index.test.js

In JavaScript on Node.js (CommonJS), tested with Jest 22. Replace the placeholder content of lib/index.test.js (describe('exampole test') with 1===1) with tests of the link flow: using a temporary project with an android folder and a list of asset files, mock lib/copy-assets/android.js, lib/copy-assets/ios.js, lib/clean-assets/android.js and lib/clean-assets/ios.js with jest.mock; run the module once and assert the copy mock got the new asset paths; run it again with shouldUnlink true after a file was removed and assert the clean mock got the old path; assert link-assets-manifest.json was written with the asset. Do not change lib/index.js or the manifest module. Leaves out the validation throws, covered by the validation task.

## Acceptance criteria

- yarn test runs lib/index.test.js and the placeholder 1===1 test is gone
- after a run with a new asset, the mocked copy step is called with that asset's absolute path
- after an asset is removed from the list and the run repeats with shouldUnlink true, the mocked clean step is called with that asset's path
- after a run, link-assets-manifest.json exists in the platform folder and lists the asset path

## Expected tests

- first run calls copy with new asset
- second run with removed asset calls clean with old path
- manifest file lists asset after run

## Depends on

- 8 Make ESLint 4 (airbnb-base) accept Jest test files
