# Implementation plan

## Approach
Make `yarn test lib/manifest/index.test.js` run and pass on the target, without changing the library code. The target already holds the fix: the `@jest-environment node` docblock at `lib/manifest/index.test.js:2`, which the notes say stops the jsdom localStorage error. I ran the command on the target and it exits 0 with 3 of 3 tests passing, so the work left is to prove it and record it. I weighed three other ways. Adding more tests to the file would repeat parent item 9, which the target already covers. Changing `lib/index.test.js` would take it out of work item #13, which owns that placeholder. Changing the jest config would alter the run for the whole suite and is not needed for this file. Criterion 2 is left out by your decision: react-native-asset is a CLI library with no visible controls.

## Documents
- `codoryx/notes.md` (note `jsdom-localstorage-opaque-origin`): the jsdom failure on Jest 22 and the docblock fix. Its conditions (Node 8, Jest 22, jsdom default) hold here, so it is followed. Its how-to-run says `yarn test` as a whole exits 1 because of `lib/index.test.js` until #13 replaces it. That still holds and is out of this item.

## Already there
- Criterion 1, `yarn test runs lib/manifest/index.test.js and it passes`: the code already meets it.
  - Where: `lib/manifest/index.test.js:1-3` (the node-environment docblock), with its three tests at lines 25, 34 and 42, against `lib/manifest/index.js:1-24` and `lib/manifest/migartion/0.js`, `1.js`, `index.js`.
  - Proof: measured on the target under Node 8.17.0 with yarn 1.22.22: `yarn test lib/manifest/index.test.js` exits 0, `Tests: 3 passed, 3 total`, `Test Suites: 1 passed, 1 total`.
  - Test: the three tests in `lib/manifest/index.test.js`: "write then read returns the same data", "writes migIndex equal to the last migration index", "reads a manifest without migIndex through the migrations". No new test is needed.
  - Note: the S-0008 failure was on fcd9e5a8. The target's docblock is what changed the result, so the check on the target is the proof of this criterion.

## Files and components
None. No file changes.

## Leave as it is
- `lib/index.test.js`: the placeholder stays unchanged; work item #13 replaces it.
- `lib/manifest/index.js`, `lib/manifest/migartion/*`: library code, out of scope.
- `package.json`: the jest config and scripts stay unchanged.
- The S-0008 screenshots and evidence stay out of the change.

## Steps
1. On the target checkout, put Node 8 first on PATH (the runbook's `/toolcache/node@8/node/bin`; the container's default PATH has no node). Yarn is not in the container: install it with the runbook's setup, `npm install --prefix "$HOME/.yarn-tool" yarn@1 --no-audit --no-fund`, then install dependencies with that yarn: `$HOME/.yarn-tool/node_modules/.bin/yarn install --frozen-lockfile`, if `node_modules` is missing. Measured at planning time: yarn 1.22.22 from `$HOME/.yarn-tool` installed the dependencies (`codoryx` measure, `.codoryx/runbook.md:8, :28-29`).
2. Run `$HOME/.yarn-tool/node_modules/.bin/yarn test lib/manifest/index.test.js` with Node 8 first on PATH (the yarn from Step 1 is the one invoked, since yarn is not otherwise on PATH; it runs the package script `jest`) and confirm exit 0 and `Tests: 3 passed, 3 total`, as measured at planning time. If it fails, stop and report the first error message; do not edit the test to pass.
3. Record the exit code and the Jest summary lines in the work item's evidence.

## Acceptance tests
1. `[logic]`, criterion 1: `yarn test runs lib/manifest/index.test.js and it passes`. Test: `lib/manifest/index.test.js`, the three tests in `describe('manifest read and write')`: "write then read returns the same data", "writes migIndex equal to the last migration index", "reads a manifest without migIndex through the migrations". They check the manifest write and read and the migrations, and the run must exit 0 with all tests passing (Step 2).

## Leaves out
- Criterion 2, `Checked end to end through the app's visible controls, the way a person uses it (real clicks, keys and typing), not through test hooks`: react-native-asset is a CLI library with no UI, so there is no visible control to click or type into. Your decision, given through the question on this item, leaves it out. The work item that would own a CLI-level check is not named; none was asked for.

## Changes shipped behaviour
None.

## Tests
None to add. The existing three tests in `lib/manifest/index.test.js` are the proof.

## Assumptions
- The result under Node 8 and Jest 22 (the notes' conditions) is what the target runs. Implement confirms it in Step 2 and reports any difference.
- `yarn test` as a whole still exits 1 because of `lib/index.test.js`. That is for #13, not this item; the criterion is about the path argument only.

## Manual work
None.

## Questions and answers

- **Criterion 2 of this item ("Checked end to end through the app's visible controls, the way a person uses it (real clicks, keys and typing), not through test hooks") cannot be met as written: react-native-asset is a CLI library with no UI (package.json has "bin": "lib/cli.js" and no GUI), and the item's fix is in the Jest run. How should the plan treat it?**
  - Answer: Leave criterion 2 out: no visible control exists; criterion 1 is proved by running yarn test lib/manifest/index.test.js
