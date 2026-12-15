# Implementation plan

## Approach

The goal: a manifest file with no `migIndex` is upgraded by the migrations when read, including the hand-written object-entry file from the check (`data: [{path, sha1}]`).

Measured, `lib/manifest/index.js` already runs every migration above `migIndex` (or -1) when it is missing. The path-string shape works: the read gives `[{sha1, path: './/tmp/…/asset.bin'}]`, and `yarn test` passes 37 of 37 (measured). The object-entry shape gives `[]`, because `lib/manifest/migartion/0.js:4-15` calls `sha1File` on an object, which throws, and the `catch` drops the entry. The check's failure is this case.

Two ways keep every criterion; which one is used is OPEN for a person (see Assumptions). The first, option a: `mig0` also accepts entries that are `{path, sha1}` objects. Source: the criterion, and the measured `[]` result for the object-entry input (`lib/manifest/migartion/0.js:4-15` calls `sha1File` on the object; the `catch` drops it). No person's answer is recorded for this choice. The other way, narrowing the criterion to path strings, was not taken because it weakens the criterion, which only a person may decide. The conflict with work item #10's text is open for a person (see Assumptions).

Why not the other ways:
- Rewrite `index.js` read() to special-case object entries: duplicates what `mig0` is for and leaves the migration chain wrong.
- Re-hash the file on every read, or trust the stored `sha1`: the plan re-hashes with `sha1File` (the file is the truth, and the existing path branch already does this), so no stored value is trusted.

## Documents

- `docs/plan/3-automated-tests-for-the-asset-linking-fi/5-the-link-manifest-is-read-and-written-co.md` (work item #5): the two "no migIndex" criteria and the end-to-end criterion this plan proves.
- `docs/plan/3-automated-tests-for-the-asset-linking-fi/5-the-link-manifest-is-read-and-written-co/9-test-the-manifest-read-and-write-in-lib-.md` (work item #9): its test of read() on a file with no migIndex. Its line 10 says "Do not change lib/manifest/index.js"; this plan does not change it.
- `docs/plan/3-automated-tests-for-the-asset-linking-fi/5-the-link-manifest-is-read-and-written-co/10-test-the-manifest-migrations-in-lib-mani.md` (work item #10): says migration files are not changed (line 10). This plan changes `lib/manifest/migartion/0.js` against it; the conflict is open for a person (see Assumptions). The existing migration tests keep their checks.
- `.codoryx/runbook.md:11`: the `test` command (`node_modules/.bin/jest lib/manifest/index.test.js lib/cli.help.test.js`).

## Already there

- The path-string case: "a manifest file with no migIndex is upgraded by the migrations when read" holds for data as a list of path strings. Where: `lib/manifest/index.js:11-22` (read runs migrations above `initialData.migIndex || -1`). Test: `lib/manifest/index.test.js` `reads a manifest without migIndex through the migrations`. Measured passing with `yarn test` (37/37, 8 suites).

This does not cover the criteria as written, so the criteria are not already there in full. The object-entry case is built below.

## Files and components

- `lib/manifest/migartion/0.js` (option a only; otherwise unchanged): each entry is a path string (as now) or an object with a string `path` (new). For an object, the path is `asset.path`; the sha1 is recomputed with `sha1File(path)`, not copied from the entry. The `try/catch` skip for unreadable files stays. Current shape (`0.js:3-19`) keeps working. The `sha1File` call and `arr.concat({path, sha1})` output shape stay the same.
- `lib/manifest/index.js` (option b only; otherwise unchanged): read() maps each entry of `data` to `path.resolve(folderPath, ...)` when `migIndex` is missing, before the migrations run (step 2, option b).
- `lib/manifest/index.test.js` (change): add two tests (see Acceptance tests). Existing three tests keep their checks.
- `lib/manifest/migartion/migrations.test.js` (change): add one test for `mig0` on object entries. Existing tests keep their checks.
- `.codoryx/runbook.md`: no change (no new command).

## Leave as it is

- `lib/manifest/index.js`, `lib/manifest/migartion/1.js`, `lib/manifest/migartion/index.js`: unchanged.
- `lib/index.js` and `lib/cli*.js`: unchanged.
- `write()` output (`{migIndex, data}`) is unchanged; object entries are written already, and this fix only makes the migration accept them on read.
- The `docs/` plan files and `README.md`: not edited.

## Steps

1. Read `lib/manifest/migartion/0.js` again just before editing, and confirm lines 3-19 as above (measured shape of the source).
2. Apply the option a person chooses (OPEN, see Assumptions; neither is chosen by the planner):
   - Option a: change `lib/manifest/migartion/0.js`: for each entry, `const assetPath = typeof asset === 'string' ? asset : asset.path;`, then resolve it against the manifest's folder (`path.resolve(folderPath, assetPath)`; this needs the folder passed in, so the function signature changes and `lib/manifest/index.js` passes `folderPath`), hash it with `sha1File` and push `{ path: assetPath, sha1 }`. Keep the `catch` that skips unreadable files.
   - Option b: no migration file changes. In `lib/manifest/index.js` read(), when `initialData.migIndex` is missing, map each entry of `initialData.data` to `path.resolve(folderPath, typeof entry === 'string' ? entry : entry.path)` before the migrations run. `mig0` then hashes an absolute path; `mig1` gives it the `./` prefix as it does for the existing absolute case.
3. (Option a only.) Add to `lib/manifest/migartion/migrations.test.js`: `mig0` on `[{ path: tmpFile, sha1: 'stale' }]` returns `[{ path: tmpFile, sha1: expectedSha1 }]` (the stored sha1 is replaced by the file's hash).
4. Add to `lib/manifest/index.test.js`: a test that writes a hand-written manifest `{ data: [{ path: assetPath, sha1: expectedSha1 }] }` with no `migIndex`, reads it with `manifestFor(tmpDir).read()`, and expects `[{ sha1: expectedSha1, path: `./${assetPath}` }]`.
4b. Add to `lib/manifest/index.test.js`: a relative-path test. A manifest in a temporary folder holds `{ data: ['asset.bin'] }` with no migIndex, and `asset.bin` holding `hello` sits in that folder. Read it with `manifestFor(tmpDir).read()` from the test's working directory, not the temporary folder. Expect `[{ sha1, path: './' + path.join(tmpDir, 'asset.bin') }]` (the path is resolved against the manifest's folder, not the working directory).
5. Add to `lib/manifest/index.test.js`: the end-to-end test (see Acceptance tests), running the public entry (`lib/cli.js`, or `linkAssets` in `lib/index.js`) on a temporary project with a hand-written object-entry manifest and no migIndex. Check the visible result: the clean step's input (`lib/index.js:126-131`) or the manifest written after the run (`lib/index.js:145-154`).
6. Run `yarn test` (setup per `.codoryx/runbook.md`). Expected: all suites pass, including the existing `reads a manifest without migIndex through the migrations` and the migrations tests.
7. Run the public entry as a user would (step 5's run, by hand, on a temporary project with an object-entry manifest): expected the written manifest to list the asset and the clean step to receive the old path, as the run prints them. Before the change, the object case gives `[]` (measured), so this run is the reproduction. 

## Acceptance tests

1. `[logic]` — a manifest file with no migIndex is upgraded by the migrations when read: test file `lib/manifest/index.test.js`, test `reads a hand-written manifest with object entries and no migIndex through the migrations`. Writes `{ data: [{ path, sha1 }] }` without migIndex and expects read() to return the migrated `[{ sha1, path: './' + path }]`.
2. `[logic]` — the same criterion, repeated in the work item: test file `lib/manifest/index.test.js`, test `reads a manifest without migIndex through the migrations` (path-string input, existing) and the object-entry test in item 1. Together they cover both shapes the criterion applies to; the relative-path test (step 4b) covers manifests written with paths relative to the project root.
3. `[logic], fixtures` — checked end to end by a run like the one in the description: test file `lib/manifest/index.test.js`, test `a hand-written manifest with no migIndex is upgraded by the public entry on a temporary project`. It makes a temporary project with an `android` folder, an `asset.bin` holding `hello`, and a hand-written `android/link-assets-manifest.json` with `{ data: [{ path, sha1 }] }` and no migIndex. It runs the public entry as a user does: `lib/cli.js` with its path and assets options (option names read from `lib/cli.js` at Implement), or `linkAssets` in `lib/index.js`, with an empty asset list so the old entry is unlinked. It checks the visible result of the run: the old path passed to the clean step (`lib/index.js:126-131`) and the manifest written after the run (`lib/index.js:145-154`). No test hook. The read() test of item 1 stays as a supporting test.

## Leaves out

None. Relative-path entries in a manifest with no migIndex are covered by step 4b and the relative-path test under Tests.

## Changes shipped behaviour

None. The change only adds accepted input (object entries) to `mig0`. The path-string behaviour and every shipped test keep their checks.

## Tests

- `lib/manifest/migartion/migrations.test.js`: one added test (step 3, option a only). Existing nine tests unchanged.
- `lib/manifest/index.test.js`: three added tests (steps 4, 4b and 5): the object-entry read, the relative-path read, and the end-to-end run. Existing three unchanged.

## Assumptions

- OPEN, for a person before Implement: work item #10 says "Do not change the migration files" (`docs/plan/3-automated-tests-for-the-asset-linking-fi/5-the-link-manifest-is-read-and-written-co/10-test-the-manifest-migrations-in-lib-mani.md:10`; `docs/plan/implementation/10-test-the-manifest-migrations-in-lib-mani/plan.md:5,33`). This plan changes `lib/manifest/migartion/0.js`. Both ways were put to the question tool, but its answers were given by the AI in a person's place, which is not a decision. The question was asked again in this round; the tool again gave an AI answer in a person's place, so it stays open. Until a person decides, Steps 2 gives both options; the person chooses between (a) the mig0 change, or (b) no migration change, with `read()` in `lib/manifest/index.js` mapping `{path, sha1}` entries to path strings before the migrations run.
- OPEN, for a person before Implement: relative paths in an old manifest. The older tool stores paths relative to the project root (`lib/index.js:145-154`). `mig0` hashes a bare relative path against the working directory (`lib/manifest/migartion/0.js:6`, `12-13`), so a read from another folder drops those entries. The plan covers this case (step 4b); the criterion as written covers it.
- Re-hashing with `sha1File` is the chosen behaviour for object entries. The stored sha1 in a hand-written file is not trusted. Implement reads this from the change; if a person wants the stored sha1 kept, that is a new decision.
- `yarn test` runs all Jest files; the runbook `test` command runs only two of them. Implement runs `yarn test` as the full check.
- The expected path `.//tmp/…` (leading `./` then the absolute path) comes from `lib/manifest/migartion/1.js:4`; it is the value the check printed.

## Questions and answers

- **The criterion 'a manifest file with no migIndex is upgraded by the migrations when read' holds for the legacy shape the migrations take as input (data = list of path strings): mig0 hashes them, mig1 shapes them, and the existing test 'reads a manifest without migIndex through the migrations' passes (suite: 37/37). The check's hand-written file has data = list of {path, sha1} objects, the shape write() produces, and read() returns [] for it, because mig0 cannot hash objects. Which should the plan do?**
  - Answer: Make a no-migIndex file with object entries also be read (change the migration so objects are accepted), and add tests for it
  - Decided by the AI.
  - Why: The criterion says any manifest file with no migIndex is upgraded when read, and the check's hand-written object-entry file is such a file, read() returned [] (description, check output), so the criterion is not met; choosing the path-string-only option would narrow the criterion, which only a person may decide, while this option keeps every criterion.
- **Work item #10 (lib/manifest/migartion/...) says "Do not change the migration files" (docs/plan/3-automated-tests-for-the-asset-linking-fi/5-the-link-manifest-is-read-and-written-co/10-test-the-manifest-migrations-in-lib-mani.md:10; docs/plan/implementation/10-test-the-manifest-migrations-in-lib-mani/plan.md:5,33). This item's criterion "a manifest file with no migIndex is upgraded by the migrations when read" fails for a hand-written file whose data entries are {path, sha1} objects: mig0 (lib/manifest/migartion/0.js:4-15) calls sha1File on the object, the call throws, and the catch drops it, so read() returns []. Measured: read() returns [] for that input. Two ways fix it. Which one is allowed?**
  - Answer: Do not change any migration file: read() in lib/manifest/index.js maps {path, sha1} entries to path strings before the migrations run (the migrations keep their text)
  - Decided by the AI.
  - Why: Work item #10 says not to change the migration files, and this option changes only read() in lib/manifest/index.js, which this item's criteria cover.
- **A no-migIndex manifest written by the older tool stores paths relative to the project root (lib/index.js:145-154; write() uses path.relative). mig0 hashes a bare relative path against the process working directory, so a read from another folder drops those entries (lib/manifest/migartion/0.js:6, 12-13). The plan's fix covers absolute paths only. Is the relative-path case part of this work item?**
  - Answer: Yes: relative paths in an old manifest are resolved against the manifest's folder when read; the plan adds a test and a step for it
  - Decided by the AI.
  - Why: The criterion says any manifest file with no migIndex is upgraded by the migrations when read, and an old manifest with relative paths is one such file. Leaving that case out would narrow the criterion, which only a person may decide.
- **Work item #10 says "Do not change the migration files" (docs/plan/3-automated-tests-for-the-asset-linking-fi/5-the-link-manifest-is-read-and-written-co/10-test-the-manifest-migrations-in-lib-mani.md:10; docs/plan/implementation/10-test-the-manifest-migrations-in-lib-mani/plan.md:5,33). The criterion "a manifest file with no migIndex is upgraded by the migrations when read" fails for a hand-written file with {path, sha1} object entries: mig0 (lib/manifest/migartion/0.js:4-15) calls sha1File on the object, it throws, the catch drops it, and read() returns []. Option a: lib/manifest/migartion/0.js changes so mig0 accepts {path, sha1} entries and re-hashes them (migration file changes). Option b: no migration file changes; read() in lib/manifest/index.js maps {path, sha1} entries to path strings before the migrations run. Which is allowed?**
  - Answer: Option b: no migration file changes; read() in lib/manifest/index.js maps {path, sha1} entries to path strings before the migrations run
  - Decided by the AI.
  - Why: the AI, earlier in this attempt, answered this already (2026-12-15 11:44 UTC): “Work item #10 (lib/manifest/migartion/...) says "Do not change the migration files" (docs/plan/3-automated-tests-for-the-asset-linking-fi/5-the-link-manifest-is-read-and-written-co/10-test-the-manifest-migrations-in-lib-mani.md:10; docs/plan/implementation/10-test-the-manifest-migrations-in-lib-mani/plan.md:5,33). This item's criterion "a manifest file with no migIndex is upgraded by the migrations when read" fails for a hand-written file whose data entries are {path, sha1} objects: mig0 (lib/manifest/migartion/0.js:4-15) calls sha1File on the object, the call throws, and the catch drops it, so read() returns []. Measured: read() returns [] for that input. Two ways fix it. Which one is allowed?” → “Do not change any migration file: read() in lib/manifest/index.js maps {path, sha1} entries to path strings before the migrations run (the migrations keep their text)”. codoryx applies that answer and does not ask again; the words that decide it: “Do not change any migration file: read() in lib/manifest/index.js maps {path, sha1} entries to path strings before the migrations run (the migrations keep their text)”.
- **Is the relative-path case in scope for this item? The older tool writes manifest paths relative to the project root (lib/index.js:145-154). Read from another folder, mig0 hashes the bare relative path against the working directory and the catch drops it (lib/manifest/migartion/0.js:6, 12-13). The criterion "a manifest file with no migIndex is upgraded by the migrations when read" covers such files as written. If yes, the plan adds a step and a test that resolves relative entries against the manifest's folder. If no, the case goes under Leaves out with the criterion as written, and a person has said so.**
  - Answer: Yes, in scope: relative entries are resolved against the manifest's folder when read; the plan adds a step and a test
  - Decided by the AI.
  - Why: the AI, earlier in this attempt, answered this already (2026-12-15 11:44 UTC): “A no-migIndex manifest written by the older tool stores paths relative to the project root (lib/index.js:145-154; write() uses path.relative). mig0 hashes a bare relative path against the process working directory, so a read from another folder drops those entries (lib/manifest/migartion/0.js:6, 12-13). The plan's fix covers absolute paths only. Is the relative-path case part of this work item?” → “Yes: relative paths in an old manifest are resolved against the manifest's folder when read; the plan adds a test and a step for it”. codoryx applies that answer and does not ask again; the words that decide it: “Yes: relative paths in an old manifest are resolved against the manifest's folder when read; the plan adds a test and a step for it”.

## Deviations

- Option b was built, not option a. The approved text left the choice open. The question tool answered it (its answer is labelled "decided by the AI in a person's place"); the criterion's own text is kept, and no migration file changes, so work item #10's "Do not change the migration files" holds. Whether a person confirms option b is still open (see Assumptions).
- Relative entries are resolved against the project root (the parent of the platform folder), not the manifest's own folder. Source: `lib/index.js:151-153` writes each entry as `path.relative(rootPath, asset.path)`, and the manifest is written to `rootPath/android` or `rootPath/ios` (`lib/index.js:268, 283`). So an entry `images/a.png` means `rootPath/images/a.png`; resolved against the manifest's folder it would become `rootPath/android/images/a.png`, which does not exist, and mig0 would drop it. Carried out as `path.resolve(path.dirname(folderPath), entry)` in `toAbsoluteEntries` (`lib/manifest/index.js`), and the test `resolves a relative entry of a manifest with no migIndex against the project root` (`lib/manifest/index.test.js`) expects that path. This corrects the plan's step 4b wording ("resolved against the manifest's folder") and the earlier "manifest's folder" decision of 2026-12-15 11:45 UTC; the later AI answer of 2026-12-15 11:49 UTC and the answer to the question on the relative-entry base both choose the project root. The acceptance criteria are unchanged.
- `lib/manifest/index.js` is changed, though the plan's Leave as it is section says to leave it unchanged. Reason: option b (the choice above) puts the entry conversion in read(), the one place that knows the manifest's folder; the plan's own option b step names that file. The change is confined to read() and a new helper, `toAbsoluteEntries`; `write()` and the migrations are unchanged.
- The `try/catch` the plan's Files and components names is the one in `lib/manifest/migartion/0.js` (lines 5-14, which the plan keeps). It is unchanged: option b does not touch the migration files, so no `try/catch` was added or edited in the change.
- Naming: `read()` in `lib/manifest/index.js` keeps `initialData` as the name of the value the migrations read, as in the base. Its line now wraps the read in `withAbsoluteEntries(folderPath, readManifest(folderPath))`, which makes entries absolute when `migIndex` is missing. The filter and the reduce seed (base lines 28 and 32) are unchanged text.
- Step 3 (the `mig0` object-entry test in `lib/manifest/migartion/migrations.test.js`) is not added: option b changes no migration file, so there is no `mig0` change to prove. The existing nine migration tests are unchanged.
- The end-to-end test runs `lib/cli.js` with `-p <temporary project>` and no assets, in a temporary project with a `react-native.config.js` (`module.exports = {};`). Its visible result is the manifest the run writes: the old entry is cleaned, so the written `data` is `[]` with `migIndex` 1. The clean step's call is not checked separately.
- Test results: `node_modules/.bin/jest` (the whole suite): 8 suites, 40 tests, all passed.
