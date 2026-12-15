---
reference: "6"
title: "The project paths are found from the React Native layout"
summary: "Behaviour for the maintainer: the library finds the iOS and Android project folders and the iOS project file from the root path and the optional react-native config. Covers lib/get-config.js. Leaves …"
depends_on: []
---

# 6 The project paths are found from the React Native layout

Behaviour for the maintainer: the library finds the iOS and Android project folders and the iOS project file from the root path and the optional react-native config. Covers lib/get-config.js. Leaves out what the link flow does with those paths.

## Acceptance criteria

- with no react-native config, the iOS path is the ios folder under the root and the Android path is the android folder under the root
- with a react-native config giving project sourceDir values, those folders are used instead of the defaults

## Expected tests

- Jest test with a temporary folder without config: ios and android paths end in ios and android
- Jest test with a config naming other sourceDir values: those paths are returned
