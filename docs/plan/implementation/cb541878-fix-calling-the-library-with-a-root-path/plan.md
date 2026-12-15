# Implementation plan

## Approach

The goal is that calling the library with a `rootPath` that is not a directory throws an error naming `rootPath`, including when the path does not exist. The fix is to make the existing check in `lib/index.js` (lines 165-167) treat a missing path like a non-directory. The file case is measured first (Step 1); the target's `lib/index.js:165-166` already names `rootPath` for it, and that part stays as it is if the measurement shows it.

Chosen way: wrap the `fs.lstatSync` call in a try/catch, so that any failure to stat the path throws the same `'rootPath' must be a valid path, got <path>` error. This keeps the exact message the file case already gives and keeps the symlink behaviour of `lstatSync` (a symlink to a folder still counts as not a directory, as it does today).

Other ways weighed:
- `fs.existsSync(p)` before `lstatSync`: also works, but `existsSync` follows symlinks while `lstatSync` does not, so the two checks could disagree on a dangling or linked path. Rejected.
- Changing the error text or adding a new message for ENOENT: the criterion only asks that the error name `rootPath`; the existing message already does. Rejected as unneeded.

## Documents

- `docs/plan/3-automated-tests-for-the-asset-linking-fi/7-invalid-options-are-rejected-and-linking.md`: the item this work item fixes. Its criterion 1 ("calling the library with a root path that is not a directory throws an error naming rootPath") and its expected test "Jest test: root path a file throws" are the targets here.

## Already there

None is called already there yet. The file case has a shipped test, `lib/index.validation.test.js` 'rootPath pointing at a file throws' (lines 31-40, checks `toThrow(filePath)`), which the new message keeps passing. It moves here only when Step 1's measurement of Case A confirms that the file case names `rootPath`.

The missing-folder case is not already there: the description's Case B shows `ENOENT: no such file or directory, lstat '/tmp/chk-jTOSNk/missing-folder'`, which does not name `rootPath`. That criterion is open until the fix below.

## Files and components

- `lib/index.js` (changed): in the exported function, lines 165-167. Replace the bare `if (!fs.lstatSync(rootPathMightNotAbsolute).isDirectory())` with a try/catch: call `fs.lstatSync` inside `try`; in `catch` (and when `isDirectory()` is false) throw `new Error(\`'rootPath' must be a valid path, got ${rootPathMightNotAbsolute}\`)`. Nothing else in the file changes. The other checks (shouldUnlink, assets arrays) and the code after them stay as they are.
- `lib/cli.js` (changed): the `rootPath` check runs before line 72, before the config is read, so no config-lookup branch can hide it (lines 79-85 keep their behaviour for other errors): a missing folder or a file as `rootPath` must stop with an error naming `rootPath` (the same `'rootPath' must be a valid path, got <path>` text as `lib/index.js:165-167`), not the config-not-found exit or a raw error. Implement reads `lib/cli.js` in full before editing.
- `lib/index.test.js` (changed): add a new `describe('invalid options', ...)` block after the existing `describe('link and unlink flow', ...)`, with tests named in Acceptance tests below. It needs no mocks beyond those already at the top of the file (the copy and clean steps are mocked there, so an error before them is checked without side effects).

## Leave as it is

- `lib/manifest/*`, `lib/get-config*`, `lib/copy-assets/*`, `lib/clean-assets/*`: not touched; the fix is in the entry check only.
- The `console.log` of config and the validation order in `lib/index.js` (rootPath check first): unchanged.
- No new runbook entry: the change adds no command or output.

## Steps

1. Measure the running application on the target: call the library as in the description, with `rootPath` set to a file and then to a missing folder, with real copy and clean steps, and record what each call throws. Case A is expected to name `rootPath`; Case B is expected to show the raw ENOENT, as the description reports. Record both outputs; the measurement, not the code reading, decides what is already there.
2. Change `lib/index.js` lines 165-167 as in Files and components: a try/catch around `fs.lstatSync(rootPathMightNotAbsolute).isDirectory()` that throws the named `'rootPath' must be a valid path, got <path>` error both when stat fails and when the path is not a directory.
3. Add the tests in `lib/index.test.js` (see Acceptance tests).
4. Run `yarn test` and confirm the new tests and the existing `link and unlink flow` tests pass.
5. End-to-end check as the criterion asks: run the library both ways users call it, with real copy and clean steps (no mocks): (a) the direct `linkAssets({...})` call as in the description, through the package main (`lib/index.js`); (b) the command line (`lib/cli.js`, the package bin) with `rootPath` set to a missing folder and then to a file. For each, read what it throws or prints. The command line's react-native.config.js lookup (`lib/cli.js:72-86`) must not hide the error: the output must name `rootPath`. Expected: both throw `'rootPath' must be a valid path, got <path>`. Record the output. This is the check that proves the second criterion line.

## Acceptance tests

- `[logic]`, the criterion "calling the library with a root path that is not a directory throws an error naming rootPath", case of an existing file: `lib/index.test.js`, `root path that is a file throws an error naming rootPath`. Calls `linkAssets` with `rootPath` set to a file created in `tmpDir` and checks it throws an error whose message matches `/'rootPath' must be a valid path/` and contains that file's path.
- `[logic]`, same criterion, case of a folder that does not exist: `lib/index.test.js`, `root path that does not exist throws an error naming rootPath`. Calls `linkAssets` with `rootPath` set to `path.join(tmpDir, 'missing-folder')` and checks it throws an error whose message matches `/'rootPath' must be a valid path/` and does not match `/ENOENT/`. Expected to fail on the current code, from the description's Case B (raw ENOENT, no `rootPath` named); Step 1 confirms it by measurement, and it is not yet measured.
- `[logic]`, criterion 2 "Checked end to end by a run like the one in the description": `lib/index.test.js` is not the end-to-end run. The end-to-end proof is Step 5, recorded in the Implement output and not a test hook: (a) the direct `linkAssets({...})` call as in the description, and (b) the command line (`lib/cli.js`) with a missing folder and with a file as `rootPath`. Both must name `rootPath`. Class: `[logic]`.

## Leaves out

None. Both criteria of this work item are met by the steps above. The end-to-end run in Step 5 proves criterion 2 through the library as users call it.

## Tests

- `lib/index.test.js`: the two tests under Acceptance tests, in a new `describe('invalid options', ...)` block. The file-case test in `lib/index.test.js` is kept in addition to the shipped `lib/index.validation.test.js` 'rootPath pointing at a file throws' (which checks only `toThrow(filePath)`): it also checks the message names `rootPath`, which the shipped test does not. Both must pass.
- `lib/cli.js` gets a test in a new file `lib/cli.test.js`: it runs the command as a child process (`node lib/cli.js -p <path>`, with real copy and clean steps as Step 5 does, no mocks; the real react-native.config.js lookup stays in place), once with a missing folder and once with a file as `rootPath`, and asserts that the output or the error names `rootPath`. The test does not require `lib/cli.js` in-process, because it runs its logic at require time and calls process.exit. They use `fs-extra` and `os`, already imported at the top of the file.
- The existing tests in `lib/index.test.js` (`first run calls the copy step...`, `run with shouldUnlink true after...`, `after a run link-assets-manifest.json...`) must keep passing unchanged.

## Assumptions

- Description's Case A and Case B outputs were taken on the target at 49204734 and match the target's `lib/index.js:165-166` (read above). Implement re-reads the lines before editing.
- `yarn test` runs Jest over `lib/index.test.js` (the test file's header uses `@jest-environment node`; the repo's `package.json` script is read by Implement to confirm the command).
- The end-to-end command in Step 5 is run from the repository root with the library as built by `lib/index.js` (no build step is named in the repository's files; Implement reads `package.json` for the entry point before running it).

## Deviations

- The CLI test is in `lib/cli.rootpath.test.js`, not `lib/cli.test.js`: `lib/cli.test.js` already exists with the shipped `--help` tests, and the plan's name would have replaced them. The new file runs `lib/cli.js` as a child process, as the plan says.
- `lib/index.js` lines 165-167 are changed, as Files and components says (the plan's "changed" entry). The "Leave as it is" section's `lib/index.js` line refers only to the validation order and the console.log, which are unchanged: the rootPath check is the one line the plan changes.
- Criterion 2 (end to end) is no Jest test: the plan's Acceptance tests entry for it is the Step 5 run (the direct `linkAssets({...})` call and the command line), recorded in the finish summary. The Jest test named for the direct call is `root path that does not exist throws an error naming rootPath` in `lib/index.test.js`; no test is named `linkAssets({...})`, since that is the plan's description of the call, not a test name.

## Questions and answers

- **For criterion 2 ("checked end to end by a run like the one in the description"): does "calling the library" mean the direct linkAssets call, as in the description, or the react-native-asset command-line entry (lib/cli.js)? The command line reads react-native.config.js from rootPath before it calls linkAssets (lib/cli.js:72-86), so a missing folder or a file stops there and never names rootPath. Should the fix also make the command line name rootPath in that case?**
  - Answer: Direct linkAssets call and the command line: the command line must also name rootPath for a missing folder or a file
  - Decided by the AI.
  - Why: The criterion is checked end to end "as its users use it", and users reach the library through the command line, where a missing folder or a file stops at react-native.config.js before linkAssets and never names rootPath, so the command line must name rootPath too.
- **Should the command line (lib/cli.js, the package bin) also name rootPath when rootPath is a missing folder or a file? The description calls linkAssets directly, but package.json exposes lib/cli.js as the bin, and lib/cli.js:72-86 reads react-native.config.js from rootPath before linkAssets is called, so today a missing folder or a file stops at that lookup and never names rootPath. No source settles this choice.**
  - Answer: Yes: the command line also names rootPath for a missing folder or a file (the plan's current lib/cli.js change)
  - Decided by the AI.
  - Why: the AI, earlier in this attempt, answered this already (2026-12-15 10:56 UTC): “For criterion 2 ("checked end to end by a run like the one in the description"): does "calling the library" mean the direct linkAssets call, as in the description, or the react-native-asset command-line entry (lib/cli.js)? The command line reads react-native.config.js from rootPath before it calls linkAssets (lib/cli.js:72-86), so a missing folder or a file stops there and never names rootPath. Should the fix also make the command line name rootPath in that case?” → “Direct linkAssets call and the command line: the command line must also name rootPath for a missing folder or a file”. codoryx applies that answer and does not ask again; the words that decide it: “Direct linkAssets call and the command line: the command line must also name rootPath for a missing folder or a file”.
