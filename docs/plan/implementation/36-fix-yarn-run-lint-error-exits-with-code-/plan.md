# Implementation plan

## Approach

The goal: `yarn run lint:error` exits 0 for the five test files added by the epic, checked by running the command itself.

On the checkout at b607c18d the command exits 1 with five errors (measured, see Steps). Two are in the epic's test files and three are in `lib/index.js`. The person answered that work item #37 (session S-0025) merged to main, fixing all five errors at their place and adding a test that runs `yarn run lint:error`. The checkout cannot reach main: `git fetch origin` failed and neither `main` nor `origin/main` resolves. So I could not verify the answer, and the plan does not assume it. Implement first checks main; if the command exits 0 there, nothing changes. If not, Implement applies the five fixes below.

Ways weighed:
- Fix the test files only and narrow the lint command or criterion: rejected, it weakens the criterion as written (asked, not chosen).
- Fix all five errors at their place, without a behaviour change: chosen, the answer's way.

## Documents

- `.travis.yml:6`: runs `yarn run lint:error` in CI, so the criterion is the CI lint step.
- `package.json:9`: `"lint:error": "npm run lint -- --quiet"`, where `lint` is `eslint --ext .js,.jsx .` (`package.json:8`).
- `.eslintrc:1-29`: airbnb-base, with the jest env for `*.test.js`.

## Already there

Not verified. The person's answer says #37 already meets this criterion on main. The checkout cannot show main (`git fetch origin` failed; `main` and `origin/main` do not resolve). If Implement confirms main exits 0, this criterion is met and the item is finished with nothing to change.

## Files and components

Only if main still fails the command:
- `lib/index.test.js` (changed): lines 86-88 `expect(manifest.data.map(asset => asset.path)).toEqual(expect.arrayContaining(['images/a.png']))` (the call is split across lines 86-88, `function-paren-newline`). Put the arguments on one line or keep the split consistent with the rule. Behaviour unchanged.
- `lib/manifest/index.test.js` (changed): line 95 `const { execFileSync } = require('child_process');` inside a `describe` (`global-require`). Move the `require` to the top of the file with the other requires (lines 4-8). Behaviour unchanged.
- `lib/index.js` (changed): line 163 add a trailing comma after `reactNativeConfig: rnConfig` (`comma-dangle`), and line 197 change the template literal `` `react-native-asset config:` `` to `'react-native-asset config:'` (`quotes`). No behaviour change.

## Leave as it is

- `lib/manifest/index.js`, the migrations, and the other lib files: no lint error reported.
- `.eslintrc`, `package.json` scripts, `.travis.yml`: the lint command and its config stay as they are; the criterion is met by fixing the code, not by narrowing the command.
- `node_modules/` and the lock file: generated, not changed.

## Steps

1. Measured already (b607c18d, Node 8 via `/toolcache/node@8/node/bin`, yarn 1.22.22): `yarn run lint:error` exits 1 with 5 errors: `lib/index.js:163:30` comma-dangle, `lib/index.js:197:15` quotes, `lib/index.test.js:86:59` and `88:5` function-paren-newline, `lib/manifest/index.test.js:95:28` global-require. `node_modules/.bin/jest lib/index.test.js lib/manifest/index.test.js` exits 0 (11 tests).
2. Implement checks main: `git fetch origin`, then `git checkout main` (or the branch that holds #37). If the checkout is unreachable, record that and go on with step 3 as the fix path.
3. Only if main fails: apply the five fixes under Files and components.
4. Run `yarn run lint:error` (with `PATH` including `/toolcache/node@8/node/bin`); it must exit 0.
5. Run `yarn test` (or `node_modules/.bin/jest`) to confirm the test files still pass.

## Acceptance tests

- `[logic]` `yarn run lint:error exits with code 0 for all test files added by this epic`: test `lib/lint.test.js` `yarn run lint:error exits with code 0 on the repository`. It spawns `yarn run lint:error` with `cwd` at the repository root, as CI does (`.travis.yml:6`), and asserts exit status 0. It covers all test files because the command lints the whole repository. The test file itself is lint-clean. If #37 already added this test under another name or file, Implement uses that one and does not add a second.

## Leaves out

None, if main or the fixes make `yarn run lint:error` exit 0. The criterion stays as written.

## Tests

- `lib/lint.test.js` (new): as in Acceptance tests. It needs `yarn` on `PATH` (CI has it); it uses `child_process.spawnSync` with a timeout generous enough for eslint on the repository.

## Assumptions

- The person's answer that #37 merged to main is not verified here: main is unreachable from this checkout. Implement verifies it in step 2. Read: `git fetch origin`, then run the command on main.
- Node 8 (`/toolcache/node@8/node/bin`) is needed to run the lint and jest commands in this environment; that is how the measure ran them.

## Questions and answers

- **`yarn run lint:error` exits 1 on react-native-asset at b607c18d for two reasons, and the criterion needs the command itself to exit 0. Three errors are in the epic's test files (lib/index.test.js:86,88 function-paren-newline; lib/manifest/index.test.js:95 global-require). Two are in the library code, not in a test file: lib/index.js:163 comma-dangle and lib/index.js:197 quotes. Both lib/index.js ones are whitespace or quote style only, with no behaviour change. The parent item puts changing the library code out of scope. How should the criterion be met?**
  - Answer: Work item #37 (session S-0025) was merged to main after this question was asked. It fixes all five errors at their place, the two in lib/index.js included, and adds a test that runs `yarn run lint:error`. So take the current main first and run `yarn run lint:error` there. When it exits 0, this criterion is already met by #37: finish with nothing to change and say so. Change nothing in lib/index.js here, and do not narrow the command or the criterion.
  - In own words, not one of the choices.

## Deviations

- Main could not be reached from this checkout (`git fetch origin` failed; `main` and `origin/main` do not resolve). The check ran on the checked-out branch, which already holds the #37 fix (master 5cb01ea40 is merged in). `yarn run lint:error` exits 0 there, so no code change was needed.
- The test in `lib/lint.test.js` keeps its base name `yarn run lint:error (exits with code 0 on the repository)`, which differs from the plan's wording only in the parentheses. Its assertion is the one the plan asks for (exit 0 from `yarn run lint:error` at the repository root). Renaming it would be a change the decision does not ask for, so the name is left as the base has it.
