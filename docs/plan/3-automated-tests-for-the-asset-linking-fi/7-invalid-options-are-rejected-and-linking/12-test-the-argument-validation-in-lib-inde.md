---
reference: "12"
title: "Test the argument validation in lib/index.js"
summary: "Create lib/index.validation.test.js in JavaScript on Node.js (CommonJS), tested with Jest 22. Mock lib/copy-assets/ios.js, lib/copy-assets/android.js, lib/clean-assets/ios.js and lib/clean-assets/and…"
depends_on: ["8"]
---

# 12 Test the argument validation in lib/index.js

Create lib/index.validation.test.js in JavaScript on Node.js (CommonJS), tested with Jest 22. Mock lib/copy-assets/ios.js, lib/copy-assets/android.js, lib/clean-assets/ios.js and lib/clean-assets/android.js with jest.mock so no file is touched. Cover the three throws in lib/index.js: rootPath not a directory, shouldUnlink not boolean, platforms assets not arrays. Each test passes a temporary folder as rootPath and expects toThrow with the message text. Do not change lib/index.js.

## Acceptance criteria

- yarn test runs lib/index.validation.test.js and it passes
- passing a file path as rootPath makes the call throw an error whose message contains rootPath
- passing shouldUnlink 'yes' makes the call throw an error whose message contains shouldUnlink

## Expected tests

- rootPath pointing at a file throws
- shouldUnlink non-boolean throws
- platform assets not an array throws

## Depends on

- 8 Make ESLint 4 (airbnb-base) accept Jest test files
