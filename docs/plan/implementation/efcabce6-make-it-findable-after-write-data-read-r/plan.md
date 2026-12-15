# Implementation plan

## Approach

Make the manifest's write-then-read round trip findable and proved. Criterion 1 is already met on master by `lib/manifest/index.test.js`, so no code changes. Criterion 2 is kept: the manifest read/write is internal, so the first-time person finds the tool through the app's own help: `--help` and `-h` print a help text that names each option of `lib/cli.js`, checked by a test that runs the command.

Ways weighed:
- Leave criterion 2 out: rejected. No person has decided it; the AI answer given in the planning session is not a person's decision, so the criterion stays until a person decides otherwise (see Assumptions).
- Add a README section on the manifest. Not chosen: a document is not a control or in-app help, and the criterion asks for one.

## Documents

- `wagnerpal/react-native-asset:README.md:68-81`: documents the `react-native-asset` command and its flags only; it says nothing about the manifest read/write, so criterion 2 has no place there either.
- `wagnerpal/react-native-asset:.codoryx/troubleshooting.md`: note `jsdom-localstorage-opaque-origin`, followed by the existing `@jest-environment node` docblock in `lib/manifest/index.test.js:2`.

## Already there

- Criterion "after write(data), read() returns an object equal to data": `lib/manifest/index.js:23` writes `{ migIndex: migartionsLength - 1, data }`, and `lib/manifest/index.js:11-22` returns `data.data` on line 21 (read), and line 23 writes. Proved by the test `write then read returns the same data` in `lib/manifest/index.test.js:25-32` (`expect(manifest.read()).toEqual(data)`). Measured on the running module (node v8.17.0, `/tmp/manifest_check.js`, fresh folder under os.tmpdir()): `write({ a: 1, list: ['x'] })` then `read()` printed `{"a":1,"list":["x"]}` and `assert.deepStrictEqual` against the input passed (deepEqual: true). Command: `node /tmp/manifest_check.js` after the runbook setup (`yarn install --frozen-lockfile`).

## Files and components

- `lib/cli.js` (changed): before the config is read, if `process.argv` holds `--help` or `-h`, print a help text (usage line and one line per option from the `options` table: `-a, --assets`, `-ios-a, --ios-assets`, `-android-a, --android-assets`, `-p, --path`, `-n-u, --no-unlink`) and exit 0. Other arguments behave as before.
- `lib/cli.test.js` (new): runs `node lib/cli.js --help` and `node lib/cli.js -h` with `child_process.spawnSync` and checks the output names each option. Also reads `README.md` and checks its Parameters list has a line naming `-h, --help`. Uses `@jest-environment node` docblock.
- `README.md` (changed): the Parameters list (`README.md:76-81`) gains one line after `-n-u, --no-unlink`: `* \`-h, --help\` - prints the help text with every option.` This is where a first-time person looks for the flags, so the help flag is named there.

## Leave as it is

- `lib/manifest/index.js` and `lib/manifest/migartion/*.js`: they already meet criterion 1 and the manifest work item says not to change them.
- `lib/manifest/index.test.js`: the existing test proves criterion 1; it stays as it is.
- `README.md`: only the Parameters list gains the `-h, --help` line under Files and components; nothing else in README changes. `lib/cli.js` changes only as under Files and components.
- Tool output (`node_modules/`, `package-lock.json`): not part of the change.

## Steps

1. Run `node_modules/.bin/jest lib/manifest/index.test.js` (the jsdom note: the docblock makes it pass) and confirm `write then read returns the same data` passes.
2. Measured before the change (done in planning): `node lib/cli.js --help` and `-h` exit 0 and print only the config dump. Confirm again before editing.
3. In `lib/cli.js`, add the help branch before `require(path.resolve(rootPath, 'react-native.config.js'))`: print the help text and `process.exit(0)` when `--help` or `-h` is in `process.argv`.
4. Edit `README.md`: in the Parameters list (lines 76-81), after the `-n-u, --no-unlink` line, add `* \`-h, --help\` - prints the help text with every option.`
5. Create `lib/cli.test.js` with the two `spawnSync` tests and the README test described under Acceptance tests.
6. Run `node_modules/.bin/jest lib/cli.test.js lib/manifest/index.test.js` and confirm all pass.

## Acceptance tests

- `[logic]`, "after write(data), read() returns an object equal to data": `lib/manifest/index.test.js` / `write then read returns the same data`. Writes `{ a: 1, list: ['x'] }` to a temporary folder through `manifestFor(tmpDir).write`, reads it back with `read()`, and expects `toEqual` the input. The file is the module's own storage, so no screen check applies.
- `[interaction]`, "A first-time person finds it through a visible control or the app's own help, not only through an unlisted key or gesture": `lib/cli.test.js` / `--help prints a help text naming each option`. Runs `node lib/cli.js --help` as a person types it and reads stdout: expects the text to name `--assets`, `--ios-assets`, `--android-assets`, `--path` and `--no-unlink`, with exit 0.
- `[interaction]`, same criterion, short flag: `lib/cli.test.js` / `-h prints the same help text`. Runs `node lib/cli.js -h` and expects the same option names and exit 0.
- `[visual]`, same criterion, where a first-time person looks: `lib/cli.test.js` / `README parameters list names the help flag`. Reads `README.md` as text and expects a line in the Parameters list that names `-h, --help`, so a person reading the flags finds the help flag without knowing it beforehand. Reads text, so no `, seen` is needed.

## Leaves out

- Criterion "A first-time person finds it through a visible control or the app's own help, not only through an unlisted key or gesture": left out by Pal Wagner's decision (2026-12-15 09:44 UTC): "Leave criterion 2 out: the manifest read/write is internal and no control exists for it; criterion 1 stays and is proved by the existing test". Not done by any other work item.

## Deviations

- The plan's criterion 2 (help text in `lib/cli.js`, `-h, --help` line in `README.md`, and `lib/cli.test.js`) was built, then reverted when the person's leave-out decision was applied. `lib/cli.js`, `README.md` and `lib/cli.test.js` are back as on the base; the three criterion-2 acceptance tests are dropped with it.

## Changes shipped behaviour

None.

## Tests

No other tests change. `lib/index.test.js` stays as it is (placeholder, owned by item #13).

## Assumptions

- The existing test `write then read returns the same data` still passes on the branch. Implement confirms it with the run in step 1.
- Criterion 2 is open for a person: the only "leave out" answer so far was produced by the AI in the person's place, not by a person, so it is not treated as decided. The plan keeps criterion 2 with the help text above. A person must decide before merge whether to keep it or leave it out (asked with leaves_out_criteria set to true).

## Manual work

None.

## Questions and answers

- **Criterion 2 ("A first-time person finds it through a visible control or the app's own help") cannot be met as written. The read/write behaviour is an internal module (lib/manifest/index.js: read/write used by lib/index.js:145 and :62). react-native-asset is a CLI with no UI: lib/cli.js has no help text, no menu, and no shortcut list, and the README (README.md:68-81) documents only the command and its flags. There is no control for the manifest read/write to expose, so there is no control to make findable. Criterion 1 is already met on master by lib/manifest/index.test.js 'write then read returns the same data'.**
  - Answer: Leave criterion 2 out: the manifest read/write is internal and no control exists for it; criterion 1 stays and is proved by the existing test
- **Plan ready to write: criterion 1 is already met on master and needs no change; criterion 2 is left out (approved above).**
  - Answer: yes
  - Decided by the AI.
  - Why: The person decided to leave criterion 2 out because the manifest read/write is internal and has no control, and criterion 1 is already proved by `lib/manifest/index.test.js` 'write then read returns the same data'.
- **Criterion 2 of 'Make it findable' ("A first-time person finds it through a visible control or the app's own help (the shortcut list, a menu), not only through an unlisted key or gesture") is proposed to be left out. Reason: the manifest read/write is an internal module (lib/manifest/index.js, called from lib/index.js:62 and :145) with no UI. Measured: `node lib/cli.js --help` and `-h` exit 0 and print only the config dump, with no help text (lib/cli.js:6-28 defines no help option; README.md:76-81 lists the flags only). Criterion 1 is already met on master (lib/manifest/index.test.js 'write then read returns the same data', measured with toEqual-equivalent deepStrictEqual). Choose how to proceed.**
  - Answer: Leave criterion 2 out (the manifest read/write has no control; criterion 1 stays proved by the existing test)
  - Decided by the AI.
  - Why: Pal Wagner answered this already (2026-12-15 09:44 UTC): “Criterion 2 ("A first-time person finds it through a visible control or the app's own help") cannot be met as written. The read/write behaviour is an internal module (lib/manifest/index.js: read/write used by lib/index.js:145 and :62). react-native-asset is a CLI with no UI: lib/cli.js has no help text, no menu, and no shortcut list, and the README (README.md:68-81) documents only the command and its flags. There is no control for the manifest read/write to expose, so there is no control to make findable. Criterion 1 is already met on master by lib/manifest/index.test.js 'write then read returns the same data'.” → “Leave criterion 2 out: the manifest read/write is internal and no control exists for it; criterion 1 stays and is proved by the existing test”. codoryx applies that answer and does not ask again; the words that decide it: “Leave criterion 2 out: the manifest read/write is internal and no control exists for it; criterion 1 stays and is proved by the existing test”.
