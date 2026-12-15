# Implementation plan

## Approach

Replace the placeholder in `lib/index.test.js` with a Jest 22 test file, running in the node environment, that drives the exported link function against a temporary project: one run with two PNG assets, then a second run after one asset is removed from the list and from disk, with `shouldUnlink` true. The four `lib/copy-assets` and `lib/clean-assets` modules are mocked with `jest.mock` factories. `lib/index.js` and `lib/manifest/index.js` stay unchanged.

Other ways weighed:
- Run the real copy and clean modules against the temp folder. Rejected: the work item asks for the mocks, and the test should check the calls, not file operations.
- Call `jest.resetModules()` between the two runs. Rejected: `lib/index.js` keeps no state between calls, so one `require` at the top is enough and the mock references stay the same.
- Add validation-throw tests. Left out: the work item excludes them and task #12 covers them.

## Documents

- `docs/plan/3-automated-tests-for-the-asset-linking-fi/7-invalid-options-are-rejected-and-linking/13-replace-the-placeholder-test-with-the-li.md`: the work item's words, criteria and expected tests (this plan follows them; no conflict found).
- `.codoryx/runbook.md`: `test` runs `lib/manifest/index.test.js` only and `observe` is empty. This item does not change it; `yarn test` runs all Jest files, which is what the first criterion needs.
- `.codoryx/troubleshooting.md` (note `jsdom-localstorage-opaque-origin`, conditions Node 8, Jest 22, jsdom default): this file failed under jsdom before. The plan adds the `@jest-environment node` docblock, as `lib/manifest/index.test.js` already does. Note followed.

## Already there

None. The only test in `lib/index.test.js` is the placeholder (`lib/index.test.js:1-5`).

## Files and components

- `lib/index.test.js` (changed, rewritten):
  - Docblock `/** @jest-environment node */`.
  - Imports: `fs-extra`, `os`, `path`, and the module under test via `require('./index')`, as `lib/manifest/index.test.js:8` does (the test file sits in `lib/`, so no `../` path).
  - `jest.mock('./copy-assets/android', () => jest.fn())`, and the same for `./copy-assets/ios`, `./clean-assets/android` and `./clean-assets/ios`. Factories are needed because the mocked modules are plain function exports (`lib/copy-assets/android.js:4`, `lib/clean-assets/android.js:4`).
  - Mocks are obtained with `require` at the top and cleared in `beforeEach`.
  - `console.log` is silenced with `jest.spyOn(console, 'log').mockImplementation(() => {})`, because `lib/index.js:191-192` prints the config.
  - `beforeEach`: create a temp dir with `fs.mkdtempSync(path.join(os.tmpdir(), 'link-flow-test-'))`. Create `android/` (the platform folder; `lib/get-config.js:29-31` reports `android.exists` from it) and `images/a.png`, `images/b.png` with distinct contents (`sha1File` reads real files, `lib/index.js:86`).
  - `afterEach`: `fs.removeSync` of the temp dir and restore the spy.
  - Helper `runLink(assets, shouldUnlink)` calls `require('./index')({ rootPath: tmp, shouldUnlink: true, platforms: { ios: { assets: [] }, android: { assets } } })`. No `ios` folder exists, so the iOS platform is skipped (`lib/index.js:292`).
  - One `describe('link and unlink flow')` with three `it` blocks (see Acceptance tests). The old `describe('exampole test')` and `1===1` are removed.

## Leave as it is

- `lib/index.js`, `lib/manifest/index.js` and its migrations, `lib/get-config.js`, the four copy and clean modules, `lib/manifest/index.test.js`, `lib/get-config.test.js`.
- `package.json`, `.codoryx/runbook.md`, `yarn.lock`. Tests use only `jest`, `fs-extra` and `os`, all present.

## Steps

1. Read `lib/index.test.js` once more before the rewrite, to confirm it is still the 5-line placeholder (`lib/index.test.js:1-5`).
2. Write the new `lib/index.test.js` as described under Files and components. Asset paths in the list are absolute (`path.join(tmp, 'images', 'a.png')`), so `lib/index.js:78` keeps them as they are.
3. Run 1: `runLink([aPath, bPath], true)`. Expected in code: `lib/index.js:136-141` calls the PNG group copy with `[aPath, bPath]` (order kept by `clearDuplicated`, `lib/index.js:96`). The manifest is written to `tmp/android/link-assets-manifest.json` (`lib/index.js:145`, `lib/manifest/index.js:8`).
4. Between runs: `copy.mockClear()`, `clean.mockClear()`. Then delete `images/b.png` from disk and run 2: `runLink([aPath], true)`. Expected: `lib/index.js:124-131` calls the PNG clean with `[bPath]`, since the previous manifest path `images/b.png` resolves to `tmp/images/b.png` (`lib/index.js:62-70`, `:126-129`).
5. Check `fs.readJsonSync(path.join(tmp, 'android', 'link-assets-manifest.json'))` after run 1. Its `data` entries have `path` `'images/a.png'` and `'images/b.png'` (`lib/index.js:145-156`, POSIX relative paths).
6. Run `yarn test` (or `node_modules/.bin/jest`). Expected: `lib/index.test.js` passes with three tests, and `lib/manifest/index.test.js` still passes. Also run `node_modules/.bin/jest --listTests` to confirm `lib/index.test.js` is listed.

## Acceptance tests

1. [logic] yarn test runs lib/index.test.js and the placeholder 1===1 test is gone — `lib/index.test.js`, all of `describe('link and unlink flow')`. Checked by running `yarn test` (its output lists `lib/index.test.js` as PASS, with 3 tests in it) and by the file having no `exampole test` or `1===1` text.
2. [logic] after a run with a new asset, the mocked copy step is called with that asset's absolute path — `lib/index.test.js`, `first run calls the copy step with the new asset's absolute path`. Runs `runLink([aPath, bPath], true)` with the mocks in place; checks that the flattened first arguments of `copy` calls contain `aPath` (absolute, `path.join(tmp, 'images', 'a.png')`), and that `copy` was called with `[aPath, bPath]` in the PNG group.
3. [logic] after an asset is removed from the list and the run repeats with shouldUnlink true, the mocked clean step is called with that asset's path — `lib/index.test.js`, `run with shouldUnlink true after an asset is removed calls the clean step with its old path`. Runs the second time with `[aPath]` and `shouldUnlink: true`; checks `clean` was called with `[bPath]` (absolute), `expect.anything()` for config and options.
4. [logic] after a run, link-assets-manifest.json exists in the platform folder and lists the asset path — `lib/index.test.js`, `after a run link-assets-manifest.json in the android folder lists the asset path`. Checks the file `tmp/android/link-assets-manifest.json` exists, and that its `data` contains an entry with `path` `'images/a.png'`.

## Leaves out

- The validation throws of `lib/index.js:165-173` are left out, by this work item's own words (`docs/plan/3-automated-tests-for-the-asset-linking-fi/7-invalid-options-are-rejected-and-linking/13-replace-the-placeholder-test-with-the-li.md:10`: "Leaves out the validation throws, covered by the validation task"). They are: `rootPath` not a directory (`lib/index.js:165-167`), `shouldUnlink` not a boolean (`lib/index.js:168-170`), and a platform's `assets` not an array (`lib/index.js:171-173`). Covered by work item #12, "Test the argument validation in lib/index.js" (`docs/plan/3-automated-tests-for-the-asset-linking-fi/7-invalid-options-are-rejected-and-linking/12-test-the-argument-validation-in-lib-inde.md`). No acceptance criterion of this item is left out.

## Changes shipped behaviour

None. The placeholder was not a shipped criterion (`codoryx/shipped-criteria.md` lists none for #13).

## Tests

- No other tests change. `lib/manifest/index.test.js` and `lib/get-config.test.js` stay as they are.

## Assumptions

- Mocked modules use factory form. Jest 22 hoists `jest.mock` calls above the `require`s, so the test file's `require('./index')` gets the mocked copy and clean modules. Implement confirms by running the test.
- Lint (`yarn run lint:error`) is not a criterion here. If it fails on the new file's Jest globals, that is task #8's concern. Implement reports it and does not add disables.
- `sha1-file` and `fs-extra` are installed (listed in `package.json:38-42`). Implement confirms with `yarn test`.

## Manual work

None.

## Deviations

- The entries under Files and components that the finish check reported as missing (`lib/manifest/index.test.js:8`, `copy-assets/ios`, `clean-assets/android`, `clean-assets/ios`, `lib/copy-assets/android.js:4`, `lib/clean-assets/android.js:4`, `lib/index.js:86`, `lib/index.js:191-192`, `lib/index.js:292`, `lib/get-config.js:29-31`) are references to existing code, given with their lines for the reader. Nothing is to be created for them. `images/a.png` and `images/b.png` are not repository files: the test writes them into a temporary folder at run time. The only file this change writes is `lib/index.test.js`.
- The `describe('link and unlink flow')` block holds the three `it` tests named in Acceptance tests 2 to 4; the block itself is not a test.
