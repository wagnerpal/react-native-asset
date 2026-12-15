# Implementation plan

## Approach
The goal: `yarn test` runs `lib/manifest/migartion/migrations.test.js` and it passes. The target appears to do this: the planner's run at fcd9e5a8 exited 0 with "Tests: 9 passed, 9 total", but that run is not recorded with its setup and is not proof. The work item's reported failure (S-0008) is not yet explained. Implement must confirm the criterion from a clean install. The work is to confirm it and finish with `already_there` and `already_done`. No code is changed.

Other ways weighed:
- Rewrite or replace the test file: not needed, since it passes and already covers the migrations.
- Rewrite the failing path for the reported run: no failing run was reproduced, so there is nothing to fix.

## Documents
None.

## Already there
- Criterion: "yarn test runs lib/manifest/migartion/migrations.test.js and it passes". Where: `lib/manifest/migartion/migrations.test.js` (9 tests: migration 1 at lines 12-42, migrations index at lines 44-54, migration 0 at lines 56-91), run by `package.json:12` (`"test": "jest"`). Proof: to be recorded by Implement. Run the runbook setup from a clean install (the setup commands in `.codoryx/runbook.md:8-11`), then `node_modules/.bin/jest lib/manifest/migartion/migrations.test.js` or `yarn test lib/manifest/migartion/migrations.test.js`, and record the exit code and Jest's summary line. Only an exit 0 with "Tests: 9 passed, 9 total" and no failures marks this criterion already there. If that run does not exit 0 with 9 passed, stop and report its output instead of marking it already there. The test file's own nine tests are what the criterion relies on.

## Files and components
None to change.

## Leave as it is
- `lib/manifest/migartion/migrations.test.js`, `lib/manifest/migartion/0.js`, `1.js`, `index.js`, `package.json`: they work and must not change.
- Tool output (node_modules, yarn install artefacts): not part of the change.

## Steps
1. Read the S-0008 evidence: the failing output of `yarn test lib/manifest/migartion/migrations.test.js` named in the work item's "What it saw" line, and its screenshots. Record the failing command, its exit code and Jest's summary line. If the evidence cannot be reached, say so in the run record, and the S-0008 fault stays marked open rather than assumed to be environmental.
2. From a clean install, run the runbook setup commands (`.codoryx/runbook.md:8-11`), then run `node_modules/.bin/jest lib/manifest/migartion/migrations.test.js` or `yarn test lib/manifest/migartion/migrations.test.js`. Record the exit code and Jest's summary line. Expect exit 0 and "Tests: 9 passed, 9 total"; otherwise stop and report the output.
3. Run `git status --short` and expect no changes.
4. Finish with `already_there` and `already_done`, only if Step 2 gives exit 0 with 9 passed; otherwise report the output and leave the S-0008 fault open.

## Acceptance tests
1. [logic] `yarn test runs lib/manifest/migartion/migrations.test.js and it passes`: test file `lib/manifest/migartion/migrations.test.js`, the nine tests of its three describe blocks (`migration 1`, `migrations index`, `migration 0`). Checks the command exits 0 and Jest reports all 9 passed with no failures.

## Leaves out
- Criterion "Checked end to end through the app's visible controls, the way a person uses it (real clicks, keys and typing), not through test hooks": this is a CLI and library with no visible controls, so no such check can be made. Asked; the person chose to leave it out, with the yarn test run as the check.

## Tests
None to add.

## Assumptions
- The cause of the S-0008 failure is open. It is not measured here, and the planner's earlier run is not the S-0008 setup. Implement reads the failing output in the S-0008 evidence (the work item's "What it saw" and its screenshots) and runs the clean-install check in Step 1; if that run does not exit 0 with 9 passed, Implement reports the output rather than changing code.
- Note `jsdom-localstorage-opaque-origin` (codoryx/notes.md): it concerns `lib/index.test.js` and does not affect this file, which sets `@jest-environment node` (`migrations.test.js:2`). Not met by this run, so it is not followed or contradicted here.

## Questions and answers

- **The second acceptance criterion asks for an end-to-end check through the app's visible controls (real clicks, keys, typing). react-native-asset is a CLI and library with no visible UI, so this cannot be done as written. The first criterion already holds: I ran `yarn test lib/manifest/migartion/migrations.test.js` at fcd9e5a8 and it exited 0 with "Tests: 9 passed, 9 total". How should the UI criterion be handled?**
  - Answer: Leave the UI criterion out: the repository has no visible controls, so the yarn test run is the check
