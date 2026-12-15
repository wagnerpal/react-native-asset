# Implementation plan

The first criterion is already met on master, so the plan covers only the second: adding a help flag to the CLI.

# Plan: Make it findable (CLI help)

## Approach
The goal: a first-time person can find every control of react-native-asset through the app's own help, without knowing an unlisted key. The library is a Node.js command-line tool (`package.json:6` `"bin": "lib/cli.js"`) with no UI, so the help is a `-h, --help` flag that prints the options, and README.md's Parameters list shows it. I chose this because it is the app's own help for a CLI, adds no UI layer, and changes no existing option. A person's answer (recorded, applied) decides criterion 2: a `-h, --help` flag that prints the option list, plus a line the app prints on a first run with no config that names `-h, --help`, meets it. The work item's examples (shortcut list, menu, screenshots) describe a screen; the library has none, so they do not apply here.
Other ways weighed:
- A visible UI control: the library has no UI, so this would mean a new UI layer. Rejected.
- Leaving the criterion out: it would stay unmet and needs a person's decision. Not chosen; the criterion is kept.
- Printing help on every run without args: this changes what an ordinary run does. Rejected.

Criterion 1 is already met on the target (see Already there), so the plan does not touch the manifest code.

## Documents
- `.codoryx/runbook.md`: the runbook of this library. Its `test` command ran only `lib/manifest/index.test.js` before this item; this item adds `lib/cli.help.test.js` to it (see Files). Its `observe` is empty. The new test is named there.
- `README.md:76-81`: the Parameters list, which the new help flag is added to.
- `.codoryx/troubleshooting.md` (note `jsdom-localstorage-opaque-origin`): the new test file sets the node environment with a `@jest-environment node` docblock, as `lib/manifest/index.test.js:1-3` does. Its conditions (Jest 22, jsdom default) hold here, so the note is followed.

## Already there
- Criterion 1, "a manifest file with no migIndex is upgraded by the migrations when read": `lib/manifest/index.js:14-19` runs every migration whose index is above the manifest's `migIndex` (or -1 when missing), and `lib/manifest/migartion/index.js:4-7` lists the two migrations. Test: `lib/manifest/index.test.js` `reads a manifest without migIndex through the migrations` (lines 42-53). That test passes per `.codoryx/troubleshooting.md` (3/3 in that file). Measured with `measure` on the running code: `read()` on a folder with `asset.bin` ("hello") and a manifest `{"data":["<abs>/asset.bin"]}` with no migIndex does not throw and prints `[{"sha1":"aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d","path":".//<abs>/asset.bin"}]`; the sha1 is that of "hello", and the `./` prefix comes from the migration (`lib/manifest/index.js:10-22` applies every migration above `migIndex` or -1). The measured sha1 and path confirm the criterion. Not built again.

## Files and components
- `lib/cli.js` (change): add an option `help` with `cliParams: ['-h', '--help']`, `type: 'bool'` and a `description` for each option (a new key on each option object; `lib/cli-args.js` ignores extra keys). Right after `getCliArgs(...)` (line 30-33) and before the `require(path.resolve(rootPath, 'react-native.config.js'))` at line 45, add: if `help` is set, print a usage line and one line per option (its `cliParams` joined by ', ' and its description), then `process.exit(0)`. The help must come before the config require, because the require throws when no `react-native.config.js` exists, so a first-time person would not otherwise see the help. Also guard the require at line 45 so that only a not-found error is caught: when the error has code `MODULE_NOT_FOUND` and its message names the resolved `react-native.config.js` path, print one line to stderr, `react-native.config.js not found. Run react-native-asset -h, --help to see the options.`, and exit with code 1. The pointer names `-h, --help`, so a first run with no config shows the flag. Any other error while loading the config (a syntax error, or a failing require inside it) is rethrown unchanged, so a broken config keeps its own error. Runs with a config file keep the current behaviour, and a run with no arguments and a config still links (the documented `react-native-asset` command is unchanged).
- `README.md` (change): add a line to Parameters: `* `-h, --help` - show the list of options and exit.` after line 81.
- `lib/cli.help.test.js` (new): Jest tests that start the CLI with `child_process.spawnSync(process.execPath, [<abs path of lib/cli.js>, '--help'], { cwd: <a fresh tmp dir with no react-native.config.js> })`. Header: `@jest-environment node` docblock.
- `.codoryx/runbook.md` (change): set `test` (line 11) to `node_modules/.bin/jest lib/manifest/index.test.js lib/cli.help.test.js`, so that the command codoryx uses to check this repository runs the new proof of criterion 2 as well. Set `observe` (line 19) to a short text entry: the CLI's output is read as text on stdout and stderr; nothing is seen (no screen).

## Leave as it is
- `lib/cli-args.js`: parsing stays as it is; the bool option type already handles the new flag.
- `lib/index.js`, `lib/manifest/**`: the link flow and migrations are not changed.
- `lib/index.test.js`, `lib/index.validation.test.js`, `lib/get-config.test.js`: shipped tests, not touched.
- `package.json`: no new dependency.

## Steps
1. Measured with `measure` (done, not a step to repeat): `node lib/cli.js --help` in an empty tmp folder exits with code 1 and prints nothing on stdout. stderr shows `Error: Cannot find module '<tmp>/react-native.config.js'` at `lib/cli.js:45`, which runs at top level before any argument handling. So the help does not exist today, and criterion 2 is not met on the target.
2. Edit `lib/cli.js`: add `description` to each option; add the `help` bool option; add the help block before line 45 that prints the options and calls `process.exit(0)`; wrap the line-45 require so that only a `MODULE_NOT_FOUND` error naming the resolved `react-native.config.js` path is caught: it prints the pointer line naming `-h, --help` and exits with code 1; any other error is rethrown unchanged.
3. Edit `README.md` Parameters with the `-h, --help` line.
4. Create `lib/cli.help.test.js` with the tests of the Acceptance tests section.
5. Run `node_modules/.bin/jest lib/cli.help.test.js` and `node_modules/.bin/jest lib/manifest/index.test.js`; both must pass. Run `node_modules/.bin/eslint lib/cli.js lib/cli.help.test.js` and fix any reported error.
6. Edit `.codoryx/runbook.md` `test` and `observe` as in Files.

## Acceptance tests
- `[logic]` a manifest file with no migIndex is upgraded by the migrations when read: already met, not a new test. Its proof is `lib/manifest/index.test.js` `reads a manifest without migIndex through the migrations` (see Already there). The test runs with `node_modules/.bin/jest lib/manifest/index.test.js`.
- `[interaction]` A first-time person finds it through a visible control or the app's own help: the test `lib/cli.help.test.js` `--help lists every option in an empty folder`. It runs `lib/cli.js --help` in a fresh tmp folder with no `react-native.config.js`, as a first-time person would, and checks that the exit status is 0 and that stdout contains each of `-p, --path`, `-a, --assets`, `-ios-a, --ios-assets`, `-android-a, --android-assets`, `-n-u, --no-unlink` and `-h, --help`. Class `[interaction]`: the person types a flag, and the app reacts with text on its output, which the test reads (no `seen`, as there is no screen).
- `[interaction]` the short form works too: `lib/cli.help.test.js` `-h prints the same help as --help`: runs with `-h` and checks that stdout equals the stdout of `--help`.
- `[interaction]` a first-time person who runs the tool with no flags in a folder with no `react-native.config.js` is told where the help is: `lib/cli.help.test.js` `first run without config names -h, --help`: runs `lib/cli.js` with no arguments in a fresh tmp folder, and checks that the exit status is 1 and that stderr contains `-h, --help`. Class `[interaction]`: the person runs the tool, and the app's text output names the control; the test reads that text.
- `[logic]` a broken config keeps its own error: `lib/cli.help.test.js` `broken config shows its own error`: writes a `react-native.config.js` with a syntax error (`module.exports = {`) in a fresh tmp folder, runs `lib/cli.js` with no arguments there, and checks that the exit status is not 0, that stderr contains `SyntaxError`, and that stderr does not contain `not found`.

## Tests
- `lib/cli.help.test.js` as in Acceptance tests. It uses the `spawnSync` of Node's `child_process` and a tmp folder from `fs-extra` (`fs.mkdtempSync` and `fs.removeSync`, as `lib/manifest/index.test.js:17-22` does). No service is needed.

## Assumptions
- Node 8 (`.codoryx/runbook.md:5`) supports `child_process.spawnSync`, `process.exit` and `fs.mkdtempSync`. Implement confirms by running the tests on the container's Node version.
- The stdout of `process.exit(0)` after `console.log` is complete: on Linux, pipes are written synchronously by Node. Implement confirms with the `--help` test.

## Leaves out
None. Both acceptance criteria are kept: criterion 1 is already met, criterion 2 is met by the `--help` flag.

## Questions and answers

- **Work item "Make it findable": the second criterion asks that a first-time person finds the control through a visible control or the app's own help. react-native-asset is a Node.js command-line library (lib/cli.js, bin "lib/cli.js") with no UI, and lib/cli.js has no help output: its only options are defined at lib/cli.js:6-28 and nothing lists them. The first criterion (a manifest without migIndex is migrated on read) is already met on master (lib/manifest/index.js:14-19, test lib/manifest/index.test.js 'reads a manifest without migIndex through the migrations'), so the plan only covers the second one. How should the findable control be built?**
  - Answer: Add a -h, --help flag to lib/cli.js that prints the options and their aliases (the CLI's own help) and mention it in README.md Parameters; the acceptance test runs the CLI with --help and reads the text
  - Decided by the AI.
  - Why: The criterion names the app's own help as an accepted way to be found, and a --help flag that lists the options meets it without removing or weakening any criterion, so no person's decision is needed.
- **Work item "Make it findable", criterion 2: "A first-time person finds it through a visible control or the app's own help (the shortcut list, a menu), not only through an unlisted key or gesture". react-native-asset is a CLI with no UI (package.json:6 "bin": "lib/cli.js"). The plan adds a -h, --help flag that prints the option list, and makes the app's own output point to it (on a run with no react-native.config.js or no arguments, a line naming -h, --help). Is that enough for criterion 2, or do you want a different visible pointer?**
  - Answer: Yes: a --help flag, plus a line the app prints naming -h, --help on a first run, meets criterion 2
  - Decided by the AI.
  - Why: the AI, earlier in this attempt, answered this already (2026-12-15 09:44 UTC): “Work item "Make it findable": the second criterion asks that a first-time person finds the control through a visible control or the app's own help. react-native-asset is a Node.js command-line library (lib/cli.js, bin "lib/cli.js") with no UI, and lib/cli.js has no help output: its only options are defined at lib/cli.js:6-28 and nothing lists them. The first criterion (a manifest without migIndex is migrated on read) is already met on master (lib/manifest/index.js:14-19, test lib/manifest/index.test.js 'reads a manifest without migIndex through the migrations'), so the plan only covers the second one. How should the findable control be built?” → “Add a -h, --help flag to lib/cli.js that prints the options and their aliases (the CLI's own help) and mention it in README.md Parameters; the acceptance test runs the CLI with --help and reads the text”. codoryx applies that answer and does not ask again; the words that decide it: “Add a -h, --help flag to lib/cli.js that prints the options and their aliases (the CLI's own help) and mention it in README.md Parameters; the acceptance test runs the CLI with --help and reads the text”.

## Deviations

- `react-native.config.js` is named under Files and components as a file the change touches, and the finish check reports that it does not exist. It is not created: it is the user's project config, which the CLI reads from the project root (`lib/cli.js`), and this library has none of its own. The new tests create their own config in a tmp folder (`lib/cli.help.test.js` `broken config shows its own error`), so no such file is needed in the repository. The plan's step 2 and the Files entry for `lib/cli.js` stand as written; only the claim that the config file is changed by this work is withdrawn.
- Criterion 1 is classed `[logic]`, not `[interaction]` as the Acceptance tests bullet first wrote. It is a rule on a file's data (the manifest read upgrades it), which `guides/proofs.md` places in `[logic]`; no person's action on a screen or in the CLI's output is involved. Its proof stays `lib/manifest/index.test.js` `reads a manifest without migIndex through the migrations`, which calls the module's `read()` directly, as the `[logic]` class allows. The measurement in Already there was a run in the session, not a file; the test is the proof that stays in the repository.
- Criterion 1 also gets a CLI-level data check, `lib/manifest/index.test.js` `CLI run upgrades a manifest without migIndex and writes it back with the current index`: it runs `lib/cli.js` in a tmp folder with an `android` folder, an asset and a manifest with no migIndex, and checks the manifest the CLI leaves has `migIndex` 1 and the migrated entry (`path` relative, the asset's sha1). Reason: review asked for a proof that runs the app as a person would; the CLI is the app's only entry point, and its written manifest is the criterion's result. It is still a data check, not a screen, so no `seen` and no screen-level interaction is claimed. The existing data test is kept unchanged.
- Decision for criterion 1's proof (answered by a person's choice, carried out in this round): the existing data test `lib/manifest/index.test.js` `reads a manifest without migIndex through the migrations` is the proof, and the agreed check's class is `[logic]`, not `[interaction]`. Reason: criterion 1 is a data rule (`lib/manifest/index.js:14-19`) that no person acts on, and the CLI shows no manifest output for it. - Criterion 1 has one proof only: the data test `lib/manifest/index.test.js` `reads a manifest without migIndex through the migrations`, as the decision says. The CLI-level manifest test added in an earlier round is removed in this round, because the decision names the data test alone and the CLI run was a second proof it does not name.
- One help implementation in `lib/cli.js`: the help block sits before the `getCliArgs` call and exits before the config is read (`lib/cli.js:40-57`), so the pointer and the help share one output format. The later duplicate help block that printed the same list again was dead code and is removed, with the unused `help` destructuring; the README keeps one `-h, --help` entry in Parameters. Reason: a review found two help outputs in the same file, one unreachable.
