---
reference: "7"
title: "Invalid options are rejected and linking copies and cleans assets"
summary: "Behaviour for the maintainer: calling the library with an invalid root path, a non-boolean shouldUnlink or non-array platform assets throws a clear error; with valid options, new assets are copied an…"
depends_on: []
---

# 7 Invalid options are rejected and linking copies and cleans assets

Behaviour for the maintainer: calling the library with an invalid root path, a non-boolean shouldUnlink or non-array platform assets throws a clear error; with valid options, new assets are copied and previously linked assets are cleaned, and the manifest is updated. Covers lib/index.js. Leaves out the internals of the manifest and config modules, covered by the earlier stories.

## Acceptance criteria

- calling the library with a root path that is not a directory throws an error naming rootPath
- calling the library with shouldUnlink set to a non-boolean throws an error naming shouldUnlink
- with valid options and mocked copy and clean steps, the newly listed assets are passed to copy and previously linked ones are passed to clean

## Expected tests

- Jest test: root path a file throws
- Jest test: shouldUnlink string throws
- Jest test: assets not array throws
- Jest test: valid run calls mocked copy with new assets and mocked clean with old ones
