---
reference: "5"
title: "The link manifest is read and written correctly"
summary: "Behaviour for the maintainer: the link-assets-manifest.json file that records linked assets is written with the current migration index and read back with migrations applied. Covers lib/manifest/inde…"
depends_on: []
---

# 5 The link manifest is read and written correctly

Behaviour for the maintainer: the link-assets-manifest.json file that records linked assets is written with the current migration index and read back with migrations applied. Covers lib/manifest/index.js and lib/manifest/migartion/ (0.js, 1.js, index.js). Leaves out the link flow that uses the manifest, covered by a later story.

## Acceptance criteria

- a manifest written with the manifest module is read back with the same data and a migIndex equal to the number of migrations minus one
- a manifest file with no migIndex is upgraded by the migrations when read

## Expected tests

- Jest test: write data to a temporary folder and read it back, expecting equal data
- Jest test: read an old manifest without migIndex and expect the migrated shape
