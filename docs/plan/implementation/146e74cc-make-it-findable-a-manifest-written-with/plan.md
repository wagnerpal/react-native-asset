# Implementation plan

## Approach

The goal: a manifest round-trips through the manifest module with `migIndex` equal to the migration count minus one, and a first-time person can find the tool's controls through the app's own help.

I checked the first criterion against the code and it already holds. The second has no visible control or help in the CLI, so the plan adds one.

- Chosen way: add `-h, --help` to `lib/cli.js`. It prints every option's flag and a one-line description, then exits 0. Mention it in `README.md` Usage. This is the way the decision in the first message gives.
- Why not a GUI menu or shortcut list: the package is a Node CLI (`bin: lib/cli.js`, `package.json:6`) with no window or keys, so the CLI's help is the app's own help.
- Why check for help before parsing: `lib/cli.js:45` requires `react-native.config.js` at load, which throws when it is absent. The help check must run first. `lib/cli-args.js` would also take `--help` as an asset value after `-a`, so it cannot be parsed there.

## Documents

- `README.md` (Usage and Parameters, lines 25-81): the options the help lists. Its Parameters section gives the descriptions that the help text reuses.
- `docs/plan/3-automated-tests-for-the-asset-linking-fi/5-the-link-manifest-is-read-and-written-co.md` (item 5): the manifest criterion that the existing tests prove.
- `.codoryx/runbook.md`: the test command and the empty `observe`.
- `.codoryx/troubleshooting.md`, note `jsdom-localstorage-opaque-origin`: new test files need the `@jest-environment node` docblock. Followed below.

## Already there

- Criterion 1, "a manifest written with the manifest module is read back with the same data and a migIndex equal to the number of migrations minus one":
  - `lib/manifest/index.js:23` writes `migIndex: migartionsLength - 1`. `lib/manifest/index.js:21` returns `data.data`, so the read gives back the data written.
  - Test: `lib/manifest/index.test.js` `write then read returns the same data` and `writes migIndex equal to the last migration index`. Measured: 3 passed, 3 total with Node 8 (`node_modules/.bin/jest lib/manifest/index.test.js`). The migration count is 2 (`node -e` on `lib/manifest/migartion/index.js` printed `2`), so the expected migIndex is 1, which the test asserts at `index.test.js:39`.

## Files and components

- `lib/cli.js` (change): after the `require` lines and before `getCliArgs` (line 30), add a check: if `process.argv` contains `-h` or `--help`, print a usage text and call `process.exit(0)`. The text lists each entry of `options` as its `cliParams` joined by `, ` plus a description, and a fixed line for `-h, --help` ("shows this list"), since `-h, --help` is not an entry of `options` (`lib/cli.js:6-28`) and the help check runs before parsing. Add a `description` string to each entry of `options` (lines 6-28): assets (`-a, --assets`: asset paths, array), ios-assets (`-ios-a, --ios-assets`: iOS asset paths, disables Android), android-assets (`-android-a, --android-assets`: Android asset paths, disables iOS), path (`-p, --path`: path to the project, defaults to the current folder), no-unlink (`-n-u, --no-unlink`: do not unlink assets that no longer exist). Keep the rest of the file as it is.
- `lib/cli.test.js` (new): runs `lib/cli.js --help` with `child_process.execFileSync` (`process.execPath`, the file path, `--help`) and checks the output; it also reads `README.md` and checks that its Usage text contains `react-native-asset --help`. Uses the `@jest-environment node` docblock.
- `README.md` (change): in Usage, after the `react-native-asset` run block (line 71), add a line that `react-native-asset --help` lists the options. In Parameters, add `-h, --help` with "shows this list".
- `.codoryx/runbook.md` (change): set `observe` (line 19) to "CLI output is read as text (stdout of `node lib/cli.js --help`); nothing is seen on a screen". The `test` command stays as it is.

## Leave as it is

- `lib/manifest/index.js`, `lib/manifest/migartion/*`, and their tests: criterion 1 already holds; no change.
- `lib/index.js`, `lib/cli-args.js`: no change. The parsing of options stays as it is.
- `lib/index.test.js` (placeholder owned by item #13): not touched by this work.
- Generated output: `node_modules`, `yarn.lock`: not changed.

## Steps

1. Read `lib/cli.js` lines 1-45 again just before editing, and confirm no help output exists (a search for `help` in `lib/`).
2. Edit `lib/cli.js`: add the `description` fields to `options`, add the help text builder and the early exit before `getCliArgs`.
3. Run `node lib/cli.js --help` from the repository root (Node 8, `/toolcache/node@8/node/bin`) and check the exit code is 0 and every flag is printed (`-a, --assets`, `-ios-a, --ios-assets`, `-android-a, --android-assets`, `-p, --path`, `-n-u, --no-unlink`, `-h, --help`).
4. Create `lib/cli.test.js` with the test below, and run `node_modules/.bin/jest lib/cli.test.js`.
5. Edit `README.md` (Usage and Parameters) as above.
6. Edit `.codoryx/runbook.md` `observe` as above.
7. Run `node_modules/.bin/jest lib/manifest/index.test.js lib/cli.test.js` and `node_modules/.bin/eslint lib/cli.js lib/cli.test.js` (lint with the repository's ESLint 4 config).

## Acceptance tests

1. `[logic]`, the manifest criterion: `lib/manifest/index.test.js` `write then read returns the same data` and `writes migIndex equal to the last migration index`. The first writes `{ a: 1, list: ['x'] }`, reads it back and expects equal data; the second reads the file's `migIndex` and expects 1 (migrations length 2 minus one). Already passing; no change.
2. `[interaction]`, the finding criterion: `lib/cli.test.js` `--help lists every option and exits with code 0`. It runs `lib/cli.js --help` as a person does in a shell and reads stdout as text. It checks that the exit code is 0 and that the output contains each flag of the options (`-a, --assets`, `-ios-a, --ios-assets`, `-android-a, --android-assets`, `-p, --path`, `-n-u, --no-unlink`, `-h, --help`). It also reads `README.md` Usage as text and checks it names `react-native-asset --help`, so a first-time person who reads the README finds the help from the tool's own invocation. Reach: the README names `react-native-asset --help`, and that flag prints the list. Text only, so no `, seen`.
3. `[logic]`: `lib/cli.test.js` `--help does not read react-native.config.js`. It runs `lib/cli.js --help` in a temporary folder that has no `react-native.config.js`, and checks the exit code is 0 with the help text on stdout. This proves the help works for a first-time person before any project config exists.

## Tests

- `lib/cli.test.js` as above (new).
- No change to `lib/manifest/index.test.js`: its values (`migIndex` 1) equal the measured migration count minus one (2 measured by `node -e`), so nothing is set to another value.

## Assumptions

- The exact description wording is the implementer's choice; it must match the README Parameters texts.
- `process.exit(0)` in `lib/cli.js` is not flagged by the repo's ESLint config. Implement checks this in step 7; if it is flagged, use the `// eslint-disable-next-line` comment that `lib/cli.js:44` already uses for a rule.
- The control the item means is the CLI's `--help` output: a person confirmed this (answer "yes" to the question whether the CLI's `--help` output is the control). The reach is the README's `react-native-asset --help` line plus the flag itself.
- `yarn test` as a whole still fails on the placeholder `lib/index.test.js` (the note `jsdom-localstorage-opaque-origin`), owned by item #13. This item does not fix it, and its tests are run by path.

## Questions and answers

- **Work item 'Make it findable' asks that a first-time person finds the control through a visible control or the app's own help (shortcut list, menu). react-native-asset is a Node CLI library (lib/cli.js) with no window, menu or shortcut keys, and the repo has no 'key or gesture' to find. Which should the plan do for the second criterion?**
  - Answer: Add a --help / -h option to lib/cli.js that prints the list of the CLI's options (assets, ios-assets, android-assets, path, no-unlink) and mention it in README.md
  - Decided by the AI.
  - Why: The second criterion accepts "the app's own help", and for a CLI that is its help output; the suggested option keeps both criteria and does not remove or weaken anything shipped, so the plan can take it. Before the plan writes it, Implement should confirm in lib/cli.js that no help output exists yet.
- **The work item describes a control a first-time person reaches only by a key or a gesture, with screenshots in evidence S-0008. This repository is a Node CLI with no window or keys (package.json:6 `bin: lib/cli.js`; lib/cli.js has no UI). Is the CLI's `--help` output the control this item means, as the plan assumes?**
  - Answer: yes

## Deviations

- The README check is a separate test, `README Usage names react-native-asset --help` in `lib/cli.test.js`, not part of `--help lists every option and exits with code 0`. Reason: the plan's test 2 said to check both in one test; splitting them gives each its own result.
- The help text is printed by `console.log` with the flags padded by two spaces, not the layout the plan did not fix; the flags and descriptions are the ones the plan names.
- `lib/cli.js` has `no-console` warnings from ESLint (the file already logs with `console.log` at lines 47, 49 of the new file); they are warnings, not errors, and the original file had the same kind of statement.
- The runbook's `setup` runs its `npm install` of yarn under Node 22 (`/toolcache/node@22`), because npm 12 on the default Node 8 fails with `Cannot find module 'node:path'`; the `yarn install` still runs under Node 8. Changed in `.codoryx/runbook.md`; the setup was run and exits 0.
- `lib/cli.js` exists in the working tree (2633 bytes, the `options` object at lines 6-28); the finding that it does not exist was not reproduced.
- The runbook's `test` command stays `node_modules/.bin/jest lib/manifest/index.test.js`; `lib/cli.test.js` was run by path, and the runbook's `test_check` (`jest --listTests`) found no `node_modules/.bin/jest` in the first run because dependencies were not installed yet.
