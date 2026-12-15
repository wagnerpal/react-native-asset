# Implementation plan

## Approach
The goal is a Jest 22 test file that covers the three argument checks in `lib/index.js` (rootPath not a directory, shouldUnlink not boolean, platform assets not arrays), with the four side-effecting modules mocked so nothing is copied, cleaned or written. The target already has the three throws, so the plan only adds the test file and changes no library code.

The way: one new test file, `lib/index.validation.test.js`, using `jest.mock` factories for the four asset modules, the `node` test environment, and `fs.mkdtempSync` for a real temporary folder. Each test calls the exported function and checks the error text. The three throws run before any module is read or written, so no further mocking is needed.

Other ways weighed:
- Automock the four modules (`jest.mock(path)` without a factory): rejected, because automock loads the real modules to build the mock. A factory `jest.fn()` is simpler and touches nothing.
- Use jsdom (Jest 22's default): rejected, because the placeholder `lib/index.test.js` fails under jsdom with an opaque-origin localStorage error (`.codoryx/troubleshooting.md`, note `jsdom-localstorage-opaque-origin`). The `@jest-environment node` docblock avoids it, as `lib/manifest/index.test.js` already does.

## Documents
- `.codoryx/troubleshooting.md` (note `jsdom-localstorage-opaque-origin`): the test file must set the node environment. Followed here: the conditions hold (Jest 22, jsdom default).
- `package.json`: `"test": "jest"`, `"devDependencies": { "jest": "^22.1.4" }`. Jest 22 is the runner.

## Already there
None. The three throws are not called already there: they were read in `lib/index.js:165-173`, not measured, so they are checked by Step 1.

Nothing is confirmed here yet; the three throws are measured in Step 1.

## Files and components
- `lib/index.validation.test.js` (new): the test file, described under Acceptance tests and Tests below.
- `lib/index.js`: not changed.
- `lib/index.test.js`: not changed (placeholder owned by work item #13).

## Leave as it is
- `lib/index.js`: must not change (work item text).
- `lib/index.test.js`: placeholder; it fails under jsdom and is replaced by #13. Left alone.
- `lib/copy-assets/*.js`, `lib/clean-assets/*.js`, `lib/manifest/*`, `lib/get-config*`: not touched; the first two groups are mocked, the rest are not reached by the three throws.
- No generated output.

## Steps
1. Measure the three throws on the running code: with the four mocks in place and the other options valid, call the exported function (a) with a file in the temp folder as rootPath, (b) with shouldUnlink 'yes', (c) with `platforms.ios.assets` set to 'x'. Record each error message. The source gives the expected text: (a) contains the file path (`lib/index.js:165-167`), (b) contains `'shouldUnlink' must be a boolean` (`lib/index.js:168-170`), (c) contains `must be an array` (`lib/index.js:171-173`). A case the measurement does not confirm is written as a step of its own and fixed before its test is written.
2. Create `lib/index.validation.test.js` with the docblock `/** @jest-environment node */` as the first lines.
3. At the top of the file, add `jest.mock('./copy-assets/ios', () => jest.fn());`, and the same for `./copy-assets/android`, `./clean-assets/ios` and `./clean-assets/android`. The paths are relative to `lib/`, the same as the `require` calls in `lib/index.js:3-6`.
4. Require `fs`, `os`, `path`, and the module under test: `const linkAssets = require('./index');`.
5. In a `beforeEach`, create a temporary folder with `fs.mkdtempSync(path.join(os.tmpdir(), 'rna-'))` and keep its path; in an `afterEach`, remove the folder and any file in it. Use `fs.writeFileSync` for the file test.
6. Add the three tests below.
7. Run `node_modules/.bin/jest lib/index.validation.test.js` and check it passes 3/3 (partial check). After #13 is merged, run `yarn test` and record its exit code and that `lib/index.validation.test.js` is in the suite list: that is the proof of criterion 1.

## Acceptance tests
- [logic] yarn test runs lib/index.validation.test.js and it passes: `yarn test` run after #13 is merged, its result recorded (exit code 0 and the suite list including `lib/index.validation.test.js`), with the three tests below as its contents. Before #13, `node_modules/.bin/jest lib/index.validation.test.js` is run only as a partial check and is not the proof of this criterion.
- [logic] passing a file path as rootPath makes the call throw an error whose message contains rootPath: `lib/index.validation.test.js` `rootPath pointing at a file throws`. Creates a file inside the temp folder, calls `linkAssets({ rootPath: filePath, shouldUnlink: true, platforms: { ios: { assets: [] }, android: { assets: [] } } })`, and expects `toThrow` with the file path text (`toThrow(filePath)`), which checks that the message contains rootPath.
- [logic] passing shouldUnlink 'yes' makes the call throw an error whose message contains shouldUnlink: `lib/index.validation.test.js` `shouldUnlink non-boolean throws`. Calls with rootPath = the temp folder, `shouldUnlink: 'yes'`, valid platforms; expects `toThrow("'shouldUnlink' must be a boolean")`.
- Expected test "platform assets not an array throws": `lib/index.validation.test.js` `platform assets not an array throws`. Calls with rootPath = the temp folder, `shouldUnlink: true`, `platforms: { ios: { assets: 'x' }, android: { assets: [] } }`; expects `toThrow("must be an array")`.

## Leaves out
None. The three criteria and the three expected tests are all covered. The other work-item criteria (manifest, copy/clean flow) belong to other items and are out of this item's scope.

## Changes shipped behaviour
None.

## Tests
- `lib/index.validation.test.js` (new): the three tests above, using the docblock, four factory mocks, and the temp folder with cleanup. No test touches real asset files: the throws come before any read or write.
- No other tests added or changed.

## Assumptions
- Decision (a person's answer, criterion 1 kept as written): whole `yarn test` exits 1 today because of `lib/index.test.js` (jsdom localStorage error, `.codoryx/troubleshooting.md`, note `jsdom-localstorage-opaque-origin`). Work item #13 replaces that placeholder and is waited for (wait_for). Implement runs `yarn test` after #13 is merged and records its result as the proof of criterion 1. Until then the file's own result (`node_modules/.bin/jest lib/index.validation.test.js`) is recorded as a partial check only. The placeholder is not edited in this item.
- The asset-module paths `lib/copy-assets/ios.js` etc. exist: they are required by `lib/index.js:3-6`. Implement confirms with `find_files` before writing the mocks.
- Node version: notes say Node 8 for the runner. `fs.mkdtempSync` and `os.tmpdir()` are available there. Implement checks `node -v` once.
- Lint is not a criterion of this item; no lint change is planned.

## Questions and answers

- **Acceptance criterion 1 says "yarn test runs lib/index.validation.test.js and it passes". Whole `yarn test` exits 1 because the placeholder lib/index.test.js fails under jsdom (its localStorage SecurityError, codoryx/notes.md:6-7, 10). Work item #13 replaces that placeholder. How should this item treat the criterion?**
  - Answer: (b) Keep the criterion as written and wait for #13 (this item runs after #13 is merged, then yarn test is run as its proof).
  - Decided by the AI.
  - Why: Dropping or weakening an acceptance criterion is a person's decision, so (a) is not mine to choose; (b) keeps criterion 1 as written and uses wait_for on #13, which replaces the placeholder that makes whole yarn test exit 1.

## Deviations
- Step 4 uses `fs-extra` in the test file instead of plain `fs`, because `afterEach` uses `fs.removeSync`; `lib/index.test.js` and `lib/manifest/index.test.js` use `fs-extra` too.
- The acceptance test for criterion 1 has no test of its own name in `lib/index.validation.test.js`: it is proved by the `yarn test` run (exit 0, 5 suites, 25 tests, `lib/index.validation.test.js` PASS), recorded in finish's summary. A Jest test cannot carry a shell command as its name, so the plan's command text stands as the run's description, not as a test name.
