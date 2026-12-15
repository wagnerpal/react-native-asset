# Implementation plan

## Approach

Add `lib/manifest/index.test.js` with three `[logic]` Jest tests for the manifest module, which already does what the work item asks. Each test runs against a fresh temporary folder made and removed with fs-extra. `lib/manifest/index.js` stays unchanged.

Ways weighed:
- Testing through the migrations' own functions: rejected. The work item asks for the module's read and write behaviour, and the file format is the contract that matters.
- Mocking `fs-extra`: rejected. A real temporary folder checks the file that is actually written and read, and the work item asks for one.

## Documents

- `codoryx/guides/proofs.md`: the `[logic]` class (a file's content and a returned value need no screen check).
- `docs/plan/3-automated-tests-for-the-asset-linking-fi/5-the-link-manifest-is-read-and-written-co/9-test-the-manifest-read-and-write-in-lib-.md`: the work item itself.

## Already there

- Criterion "after write(data), read() returns an object equal to data": `lib/manifest/index.js:23` writes `{ migIndex: migartionsLength - 1, data }`, and `lib/manifest/index.js:14-21` filters out migrations with index at or below `migIndex`. With `migIndex` 1 (two migrations, `lib/manifest/migartion/index.js:4-7`) nothing runs and `data.data` is returned. Measured with `measure` on the running module (node, fresh temp folder): `write({a:1, list:['x']})` then `read()` gave `{"a":1,"list":["x"]}`, deep-equal to the input; the file held `{"migIndex":1,"data":{"a":1,"list":["x"]}}`. No test yet.
- Criterion "the written file contains migIndex 1": `lib/manifest/index.js:23` gives `migartionsLength - 1` = 2 - 1 = 1. Measured in the same run: the written file holds `"migIndex":1`. No test yet.
- Criterion "read of a manifest without migIndex returns the migrated data": `lib/manifest/index.js:15` treats a missing `migIndex` as -1, so both migrations run (`0.js` hashes the listed paths with sha1, `1.js` maps them to `{ sha1, path }`). Measured with `measure`: a folder with `asset.bin` ("hello") and a manifest `{"data":[<full path>]}` with no migIndex, read through the module, gave `[{"sha1":"aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d","path":".//tmp/manifest-7rFejO/asset.bin"}]`; the sha1 equals that of "hello" computed with crypto, and the path shows the `./` prefix that `1.js:4` adds to the absolute path. No test yet.

The code meets all three, as the measurements above show; what is missing is the test file. The measurements installed the dependencies (`npm install`) in the checkout; Implement needs them before `yarn test`. The plan builds only that.

## Files and components

- `lib/manifest/index.test.js` (new): the three tests described under Acceptance tests. It uses:
  - `fs` from `fs-extra`, `os.tmpdir()` and `path`.
  - `beforeEach`: `tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'manifest-test-'))`.
  - `afterEach`: `fs.removeSync(tmpDir)`.
  - `const manifestFor = require('./index');` and `manifestFor(tmpDir)` for each test.
  - Helper `manifestFile = path.join(tmpDir, 'link-assets-manifest.json')`, read with `fs.readJsonSync`.
- `package.json`: no change. `"test": "jest"` and Jest `^22.1.4` already cover the file (Jest's default match is `*.test.js`, and no Jest config exists in `package.json`).

## Leave as it is

- `lib/manifest/index.js` and `lib/manifest/migartion/*.js`: the work item says not to change them.
- `lib/index.test.js` (placeholder): another work item (#13) replaces it.
- `.eslintrc`, `.eslintignore`: work item #8 owns the Jest environment for lint; no change here.

## Steps

1. Read `lib/manifest/index.js` and `lib/manifest/migartion/*.js` again before writing (done in planning; the code is as cited above).
2. Create `lib/manifest/index.test.js` with `beforeEach`/`afterEach` for the temp folder, as under Files and components.
3. Test 1, round trip: `write(data)` with a small object (e.g. `{ a: 1, list: ['x'] }`), then `read()`; expect `toEqual(data)`.
4. Test 2, migIndex: `write(data)`, then read `link-assets-manifest.json` with `fs.readJsonSync`; expect `migIndex` `toBe(1)`.
5. Test 3, migration on read: write a file by hand with `fs.writeJsonSync(manifestFile, { data: [assetPath] })`, where `assetPath` is a real file created in `tmpDir` with known content. Call `read()`; expect `toEqual([{ sha1: <sha1 of the content, computed with crypto.createHash('sha1')>, path: `./${assetPath}` }])`. The `./` prefix is what `migartion/1.js:4` adds.
6. Run `yarn test` and confirm the file runs and passes.

## Acceptance tests

- `[logic]`, "yarn test runs lib/manifest/index.test.js and it passes": `yarn test` (the `jest` script in `package.json`); the output lists `lib/manifest/index.test.js` as a passing suite and exits 0.
- `[logic]`, "after write(data), read() returns an object equal to data": `lib/manifest/index.test.js` / `write then read returns the same data`. Writes a sample object, reads it back, and expects `toEqual` the input.
- `[logic]`, "the written link-assets-manifest.json contains migIndex 1 for the current two migrations": `lib/manifest/index.test.js` / `writes migIndex equal to the last migration index`. After `write(data)`, reads the JSON file in the temp folder and expects `migIndex` to be `1`.
- `[logic]`, "read of a manifest without migIndex returns the migrated data": `lib/manifest/index.test.js` / `reads a manifest without migIndex through the migrations`. Writes a manifest with only `data` (one real asset file), calls `read()`, and expects the sha1/path shape from step 5.

## Leaves out

None.

## Changes shipped behaviour

None.

## Tests

No other tests change. `lib/index.test.js` stays as it is.

## Assumptions

- Node's `crypto` module is available for the sha1 value (standard library). Implement reads the expected sha1 in test 3 from the asset file itself, not from a stored value.
- `fs-extra` 7 exposes `mkdtempSync` and `removeSync` (it re-exports `fs`). Implement confirms with `node -e` before relying on it.
- If `.eslintrc` lacks the Jest environment when the file is linted, `describe`/`it` may warn; lint of this file is not an acceptance criterion here and follows work item #8.

## Deviations

- `lib/manifest/index.test.js` starts with a `@jest-environment node` docblock. Jest 22 defaults to jsdom, and in this container jsdom fails with `SecurityError: localStorage is not available for opaque origins` before any test runs. The module uses no browser API, so the Node environment is the right one; `package.json` is unchanged.
- `yarn` is not on the container's PATH and a global install fails without root. `yarn@1` was installed under `$HOME/.yarn-tool` (outside the repository) and `yarn test` was run through it; the test runs use the same `jest` script.
- `npm install` created `node_modules/` (ignored by `.gitignore`) and `package-lock.json`, which the repository does not track; the lockfile was removed and `yarn.lock` is unchanged.
- `.codoryx/runbook.md` did not exist and finish required it. It was added with one component (`library`, node@8): `setup` installs `yarn@1` under `$HOME/.yarn-tool` and runs `yarn install --frozen-lockfile`; `test` runs `jest lib/manifest/index.test.js`; `lint` is empty because the runbook names no lint command here (`.travis.yml` runs `yarn run lint:error`, not set as a runbook command). `.codoryx/` is not an ESLint target (it holds no `.js`); the change to ignore it in a tool is not needed.
- `yarn test` still exits 1 because of `lib/index.test.js`, the placeholder that fails with the same jsdom error on the target branch. It is out of scope here and replaced by work item #13. `lib/manifest/index.test.js` passes on its own: 3 of 3.
