# Implementation plan

## Approach

The goal is a Jest 22 test file, `lib/manifest/migartion/migrations.test.js`, that proves migration 1 prefixes paths with `./` and keeps sha1, that the migrations index exports `[mig0, mig1]` in order, and that migration 0 produces the `{path, sha1}` list its source builds. The migration files stay unchanged.

Way chosen: plain Jest tests that call the three exported functions directly. Migration 0 hashes real files, so the test writes a temporary file and computes its expected sha1 with Node's `crypto`. That needs no service and no mock of `sha1-file`, and it checks the real hashing.

Other ways weighed:
- Mocking `sha1-file` with `jest.mock`. Rejected: it would not prove that the hash the migration writes is the real sha1 of the file.
- Hard-coding a sha1 for a fixture file. Rejected: the fixture would have to be committed, and the computed hash is equally checkable.

No question to the person is needed. The work item's way is the way I chose.

## Documents

- `docs/plan/3-automated-tests-for-the-asset-linking-fi/5-the-link-manifest-is-read-and-written-co/10-test-the-manifest-migrations-in-lib-mani.md`: the work item. Its `depends_on` is item 8 (ESLint 4 accepting Jest test files). `.eslintrc:16-28` already sets `env.jest` for `*.test.js`, so that dependency is already met in the checkout.
- `codoryx/guides/proofs.md`: the three criteria are `[logic]` (data and rules, no screen). No `, seen` or `, fixtures` is needed.
- No document in the repository describes the output of `0.js`. Its documented output is therefore the output its source produces (`lib/manifest/migartion/0.js:3-19`).

## Already there

Nothing in the criteria is already met: no test file exists for the migrations. `lib/index.test.js` is the placeholder and proves nothing about them.

## Files and components

- `lib/manifest/migartion/migrations.test.js` (new): the test file, CommonJS, using `describe`, `it`, `expect` (Jest globals are allowed by `.eslintrc:16-28`). It requires `./0`, `./1` and `./index`, plus `fs`, `os`, `path` and `crypto` from Node.

No other file changes.

## Leave as it is

- `lib/manifest/migartion/0.js`, `1.js`, `index.js`: do not change them (the work item says so).
- `lib/manifest/index.js`: covered by item 9, not this item.
- `lib/index.test.js`, `package.json`, `.eslintrc`: not touched.
- No generated output, no `node_modules` changes.

## Steps

1. Run `yarn install` if `node_modules` is absent, so that `sha1-file` and `jest` are available (`package.json:37-49`).
2. Write `lib/manifest/migartion/migrations.test.js` with the three `describe` groups below.
3. Run `yarn test` and confirm the new suite passes and the existing `lib/index.test.js` still passes.
4. Run `yarn run lint:error` and confirm the new file has no error (the lint must accept Jest globals, `.eslintrc:16-28`).

## Acceptance tests

1. `[logic]`: yarn test runs lib/manifest/migartion/migrations.test.js and it passes
   - Test file: `lib/manifest/migartion/migrations.test.js`
   - Test: the whole file, run by `yarn test` (`package.json:12`, which runs `jest`). Passing means every `it` below passes.

2. `[logic]`: migration 1 turns an asset with path 'ios/a.ttf' into path './ios/a.ttf' with the same sha1
   - Test file: `lib/manifest/migartion/migrations.test.js`
   - Test: `migration 1 prefixes path with ./ and keeps sha1 for ios/a.ttf`
   - Calls `mig1([{ path: 'ios/a.ttf', sha1: 'abc123' }])` and expects `[{ path: './ios/a.ttf', sha1: 'abc123' }]`. The source is `lib/manifest/migartion/1.js:1-5`.

3. `[logic]`: the migrations index exports exactly two migrations in order
   - Test file: `lib/manifest/migartion/migrations.test.js`
   - Test: `migrations index exports exactly [mig0, mig1] in order`
   - Expects `migrations` to have length 2, `migrations[0]` to be the function required from `./0`, and `migrations[1]` the function required from `./1`. Source is `lib/manifest/migartion/index.js:1-7`.

## Tests

Test file `lib/manifest/migartion/migrations.test.js` contains, in addition to the three items above:

- `migration 1 on a one-asset list returns the prefixed path and same sha1`: the expected tests item. Input one asset, output one entry with `./` prefixed and sha1 unchanged. This is the same check as the criterion item above, with a one-element list; keep both.
- `migration 1 maps every asset and keeps the order`: two assets in, two entries out in the same order, each prefixed. Source `1.js:1-5`.
- `migration 1 returns an empty list for an empty list`: `mig1([])` returns `[]`. Source `1.js:1`.
- `migration 0 output matches the shape its source produces`: write a temporary file with `fs.writeFileSync` under `os.tmpdir()`, with known content. Call `mig0([tmpFile])`. Expect exactly `[{ path: tmpFile, sha1: <hex> }]`, where `<hex>` is `crypto.createHash('sha1').update(content).digest('hex')`. Source `0.js:3-19`: each path is kept as given, and `sha1` is the value `sha1-file` returns. Delete the temp file in `afterEach` or at the end of the test.
- `migration 0 skips a path that cannot be read`: call `mig0([tmpFile, missingPath])` where `missingPath` is a path inside the temp directory that was never created. Expect only the first entry. Source `0.js:12-13`: the `catch` returns the accumulator unchanged.
- `migration 0 returns an empty list for an empty list`: `mig0([])` returns `[]`. Source `0.js:4` and `0.js:15`.

Use only `fs`, `os`, `path` and `crypto` (Node built-ins); no fakes or services are needed.

## Assumptions

- `sha1-file` (`package.json:42`) is installed in `node_modules` and returns the lowercase hex SHA-1 of the file's contents. Implement checks this by running the `migration 0` test: if the expected hex from `crypto` does not match, the test fails and Implement stops and reports it rather than changing the expected value. (The Jest 22 version is in `package.json:49`; Implement reads the installed version with `node -e "console.log(require('jest/package.json').version)"`.)
- Jest 22 default `testMatch` picks up `*.test.js` under `lib/`. Implement confirms with `yarn test` output that the new file is listed.

## Deviations

- The test file requires `fs-extra` (the project's dependency, `package.json:38`) instead of Node's `fs` for `mkdtempSync`, `writeFileSync` and `removeSync`. Reason: `lib/manifest/index.test.js` already uses `fs-extra` for the same temporary-directory work, so the two tests follow one style. Node's built-ins are otherwise as the plan says.
- The `@jest-environment node` docblock is added at the top of the file, as in `lib/manifest/index.test.js:1-3`. Reason: Jest 22's default jsdom environment throws for opaque origins (`.codoryx/troubleshooting.md`, note `jsdom-localstorage-opaque-origin`).
