# Implementation plan

## Approach

The goal is to make `yarn run lint:error` exit 0 on the repository by fixing the five ESLint errors it reports, without changing library behaviour or weakening any test.

I reproduced the fault first. After the runbook setup (yarn 1 with Node 8 on PATH, then `yarn install --frozen-lockfile`), `yarn run lint:error` exits 1 with the same five errors (measured, see Acceptance tests). Each error is a formatting or style rule, so the fix is a local edit at each site. I chose to edit the code as ESLint asks rather than add rule overrides to `.eslintrc`, because relaxing a rule would hide the problem instead of fixing it.

Other ways weighed:
- Disable `comma-dangle`, `quotes`, `function-paren-newline` or `global-require` in `.eslintrc` or with inline `eslint-disable` comments. Rejected: it makes the criterion pass by changing the lint config, not the code, and the criterion is about the repository's code.
- Run `eslint --fix` on all files. Rejected as the way: it would also rewrite anything outside the five reported sites. The five edits are small enough to make by hand.

## Documents

- `.eslintrc`: the lint rules the repository uses (`extends: airbnb-base`, a jest env override for `*.test.js`). The plan does not change it.
- `package.json:9`: `"lint:error": "npm run lint -- --quiet"`, and `package.json:8`: `"lint": "eslint --ext .js,.jsx ."`. This is the command the criterion names.
- `.codoryx/troubleshooting.md` (shown as `codoryx/notes.md`): the note `jsdom-localstorage-opaque-origin` (the test file needs `@jest-environment node`) and the note `dependencies-not-installed` (run the yarn 1 setup before any run).

## Already there

None. The criterion is not met: the measured run exits 1 (see Acceptance tests).

## Files and components

- `lib/index.js` (change):
  - line 163: `reactNativeConfig: rnConfig` gets a trailing comma, so the destructured parameter list ends `reactNativeConfig: rnConfig,` (`comma-dangle`, measured 163:30).
  - line 197: `` console.log(`react-native-asset config:`); `` becomes `console.log('react-native-asset config:');` (`quotes`, measured 197:15). The template literal has no interpolation, so the string is unchanged.
- `lib/index.test.js` (change): lines 86–88 `expect(manifest.data.map(asset => asset.path)).toEqual(` / `expect.arrayContaining(['images/a.png']),` / `);` are joined so the call's arguments do not start or end on a new line (`function-paren-newline`, measured 86:59 and 88:5). The assertion itself stays the same: `toEqual(expect.arrayContaining(['images/a.png']))`.
- `lib/manifest/index.test.js` (change): line 95 `const { execFileSync } = require('child_process');` is moved from inside the `describe` block to the top of the file, next to the other `require` lines, so it is no longer a `require()` call inside a function (`global-require`, measured 95:28). The test body is unchanged.
- `lib/lint.test.js` (new): the end-to-end acceptance test (see Acceptance tests). It has the docblock `/** @jest-environment node */` (note `jsdom-localstorage-opaque-origin`). It runs `yarn run lint:error` in the repository root with `execFileSync` and checks the exit code is 0. Which yarn it runs: the one the runbook setup installs, `$HOME/.yarn-tool/node_modules/.bin/yarn` (runbook.md:8). The test computes that path from `os.homedir()`; if the file exists it runs that path, otherwise it runs `yarn` from PATH, and if neither exists the test fails with a message naming both paths. The command stays `yarn run lint:error`.
- `.codoryx/runbook.md`: not changed. The change adds no command and no generated output; the test uses the existing `lint:error` script.

## Leave as it is

- `.eslintrc`, `.eslintignore`, `package.json`, `yarn.lock`: the lint config and the scripts stay as they are.
- `lib/manifest/migartion/*`, `lib/get-config.js`, `lib/cli.js`, the other `lib/**` files: no lint error was measured there, so they do not change.
- `node_modules`, `report.html`: generated, not committed.
- `lib/index.test.js` is a placeholder that work item #13 replaces. This plan only reformats its lines 86–88; it does not replace the file (see Assumptions).

## Steps

1. Set up the environment as the runbook says: `npm install --prefix "$HOME/.yarn-tool" yarn@1`, then `yarn install --frozen-lockfile` with Node 8 on PATH. Source: `.codoryx/troubleshooting.md`, note `dependencies-not-installed`; measured setup_exit=0.
2. Reproduce: `yarn run lint:error; echo $?` gives exit 1 and the five errors listed above. Measured: exit=1.
3. Edit `lib/index.js:163` and `lib/index.js:197` as described under Files.
4. Edit `lib/index.test.js:86–88` so the `expect(...).toEqual(...)` call is on lines that the rule accepts (for example, one line, or each argument on its own line with the parentheses on the same line as the code).
5. Move `const { execFileSync } = require('child_process');` in `lib/manifest/index.test.js:95` to the top-level requires and remove it from the `describe` block.
6. Run `yarn run lint:error; echo $?` and check it exits 0 with no output lines. This is the criterion.
7. Add `lib/lint.test.js` (new) as described under Files, then run `node_modules/.bin/jest lib/lint.test.js` and check it passes.
8. Run `yarn test` (jest for the whole suite) and check the suite passes apart from whatever other work items own; the shipped tests in `lib/manifest/index.test.js` and `lib/index.test.js` must still pass.

## Acceptance tests

- [logic] `yarn run lint:error` exits with code 0 on the repository after the change. Test: `lib/lint.test.js` and `yarn run lint:error (exits with code 0 on the repository)`. It runs `yarn run lint:error` with `execFileSync(<yarn path>, ['run', 'lint:error'], { cwd: <repository root>, stdio: 'pipe' })`, where `<yarn path>` is `$HOME/.yarn-tool/node_modules/.bin/yarn` as the runbook setup installs it (or `yarn` on PATH only when that file is absent, as described under Files), as a user runs it, and expects no throw (exit 0). The command is the one the criterion names, so no helper or hook is used. Measured before the change: `yarn run lint:error` exit=1 with the five errors (Measured above, command `yarn run lint:error; echo "exit=$?"` after the runbook setup). The test must fail before the fix and pass after it.

## Leaves out

None.

## Changes shipped behaviour

None. The edits are formatting only: the same assertions, the same requires, and the same console output text.

## Tests

- `lib/manifest/index.test.js`: the five shipped tests in `manifest read and write` (names as at lines 25, 34, 42, 55, 70) and the e2e test in `a hand-written manifest with no migIndex, run through the public entry` keep their names and assertions; only the position of the `require('child_process')` line changes.
- `lib/index.test.js`: the two `describe` blocks (`link and unlink flow`, `invalid options`) keep their names and assertions; only the formatting of one `expect` changes.

## Assumptions

- Yarn and Node 8 are reached by the runbook's setup. Measured: yarn resolves to `/toolchains/bin/yarn` (1.22.22) with `/toolcache/node@8/node/bin` on PATH; without Node 8 yarn fails with "Yarn requires Node.js 4.0 or higher". The step-7 test does not rely on PATH to find yarn: it uses the setup's `$HOME/.yarn-tool/node_modules/.bin/yarn` when that file exists (runbook.md:8), and otherwise `yarn` on PATH. Node 8 must be on PATH for either, as the runbook's setup puts it there; the test inherits the jest process's PATH.
- Work item #13 replaces the placeholder `lib/index.test.js`. If #13 lands first and rewrites lines 86–88, Implement re-checks the lint after the merge, since the reformat here may then be already done or out of date. This plan does not depend on the content of #13.
- The lint run covers the whole repository including `lib/lint.test.js`; the new file uses single quotes, two-space indent and the same `require` style, so it passes lint. Implement checks this at step 6.

## Deviations

- `lib/index.test.js` is changed (lines 86–88 joined into one `expect` line), although the "Leave as it is" section reads as if the placeholder stays untouched. The change is the one the Files section and the criterion require: `function-paren-newline` at 86:59 and 88:5 can only be fixed in that file, and `yarn run lint:error` must exit 0. The assertion and the test name are unchanged, and the file is not replaced.
