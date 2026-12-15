---
reference: "11"
title: "Test the config lookup in lib/get-config.js"
summary: "Create lib/get-config.test.js in JavaScript on Node.js (CommonJS), tested with Jest 22, using fs-extra to build temporary project folders. Cover: default ios and android paths; a rnConfig.project.ios…"
depends_on: ["8"]
---

# 11 Test the config lookup in lib/get-config.js

Create lib/get-config.test.js in JavaScript on Node.js (CommonJS), tested with Jest 22, using fs-extra to build temporary project folders. Cover: default ios and android paths; a rnConfig.project.ios.sourceDir and android.sourceDir override; an ios folder with an .xcodeproj gives a pbxprojPath ending in project.pbxproj; no .xcodeproj gives pbxprojPath null; missing android folder gives exists false. Do not change lib/get-config.js. Note: the file uses optional chaining, which Node 8 (Travis CI) does not parse; report this in the item result rather than change it here.

## Acceptance criteria

- yarn test runs lib/get-config.test.js and it passes
- with no config the returned ios.path ends with the ios folder name and android.path ends with android
- with an .xcodeproj folder present the returned ios.pbxprojPath ends with project.pbxproj

## Expected tests

- default paths test
- sourceDir override test
- pbxprojPath set when xcodeproj exists, null when not
- android exists false when folder missing

## Depends on

- 8 Make ESLint 4 (airbnb-base) accept Jest test files
