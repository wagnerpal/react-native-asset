---
reference: "10"
title: "Test the manifest migrations in lib/manifest/migartion/"
summary: "Create lib/manifest/migartion/migrations.test.js in JavaScript on Node.js (CommonJS), tested with Jest 22. Cover lib/manifest/migartion/1.js: it maps each asset {path, sha1} to path './<path>' and ke…"
depends_on: ["8"]
---

# 10 Test the manifest migrations in lib/manifest/migartion/

Create lib/manifest/migartion/migrations.test.js in JavaScript on Node.js (CommonJS), tested with Jest 22. Cover lib/manifest/migartion/1.js: it maps each asset {path, sha1} to path './<path>' and keeps sha1. Cover lib/manifest/migartion/index.js: it exports the list [mig0, mig1] in order. Cover 0.js by reading it first and asserting its documented output. Do not change the migration files.

## Acceptance criteria

- yarn test runs lib/manifest/migartion/migrations.test.js and it passes
- migration 1 turns an asset with path 'ios/a.ttf' into path './ios/a.ttf' with the same sha1
- the migrations index exports exactly two migrations in order

## Expected tests

- migration 1 on a one-asset list returns the prefixed path and same sha1
- migrations index length is 2
- migration 0 output matches the shape its source produces

## Depends on

- 8 Make ESLint 4 (airbnb-base) accept Jest test files
