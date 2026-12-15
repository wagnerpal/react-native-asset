---
reference: "9"
title: "Test the manifest read and write in lib/manifest/index.js"
summary: "Create lib/manifest/index.test.js in JavaScript on Node.js (CommonJS), tested with Jest 22, using fs-extra to make and remove a temporary folder per test. Cover: write(data) then read() returns data;…"
depends_on: ["8"]
---

# 9 Test the manifest read and write in lib/manifest/index.js

Create lib/manifest/index.test.js in JavaScript on Node.js (CommonJS), tested with Jest 22, using fs-extra to make and remove a temporary folder per test. Cover: write(data) then read() returns data; the file link-assets-manifest.json holds migIndex equal to the last migration index; read() on a file with no migIndex runs the migrations. Do not change lib/manifest/index.js.

## Acceptance criteria

- yarn test runs lib/manifest/index.test.js and it passes
- after write(data), read() returns an object equal to data
- the written link-assets-manifest.json contains migIndex 1 for the current two migrations

## Expected tests

- write then read round trip equals the input data
- migIndex written equals 1
- read of a manifest without migIndex returns the migrated data

## Depends on

- 8 Make ESLint 4 (airbnb-base) accept Jest test files
