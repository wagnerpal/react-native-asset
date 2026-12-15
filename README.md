# react-native-asset
<!-- [![npm version](https://badge.fury.io/js/react-native-asset.svg)](https://badge.fury.io/js/react-native-asset)[![Build Status](https://travis-ci.org/unimonkiez/react-native-asset.svg?branch=master)](https://travis-ci.org/unimonkiez/react-native-asset) -->

## This is an extended version of the [`react-native-asset`](https://github.com/unimonkiez/react-native-asset) project with support of `react-native.config.js` sourceDirs

### Installation

```js
yarn add --dev wagnerpal/react-native-asset#1.0.0
```
or
```js
npm install --save-dev wagnerpal/react-native-asset#1.0.0
```

## Link and unlink assets to your react-native project with ease!

## Advantages
* `react-native link` only supports font files, this tool supports all assets.
* Unlinking is automatic when you delete an asset, with `react-native link`, you need to unlink the files manually.
* Proper link (and unlink) for `mp3` (to use with [`react-native-sound`](https://github.com/zmxv/react-native-sound#basic-usage)) and `ttf` files.

### [Check out this starter-kit to use your assets with even more simplicity.](https://github.com/unimonkiez/react-platformula-boilerplate)

## Usage
* Install
  ```bash
  npm install -g react-native-asset
  # or yarn
  yarn global add react-native-asset
  ```
* Add assets to your `react-native.config.js` as you would with `react-native link`
  ```js
  ...
   assets: [
      "./src/font",
      "./src/mp3",
    ];
  ```
* Add platform-specific assets to your `react-native.config.js` like so:
  ```js
  ...
  assets: [
    "./src/mp3",
  ],
  iosAssets: [
    "./src/font/ios",
  ],
  androidAssets: [
    "./src/font/android",
  ],
  ```

* This version is considering the  `react-native.config.js` sourceDirs to find the project folders
  ```js
  ...
  project: {
      android: {
        sourceDir: './apps/android'
      },
      ios: {
        sourceDir: './apps/ios'
      }
    },
  ```


* Run the command and linking + unlinking is automatic!
  ```bash
  react-native-asset
  ```
* To see the list of options, run `react-native-asset --help`
## Explanation
With `react-native link` you have to unlink the files manually, which is hard work.  
Instead this library writes `link-assets-manifest.json` to the root of `android` and `ios` folders to keep track of the files which it added, for later removing it for you if missing from your `assets`! `react-native-asset --help` lists this file.

## Parameters
* `-p, --path` - path to project, defaults to cwd.
* `-a, --assets` - assets paths, for example `react-native-asset -a ./src/font ./src/mp3`.
* `-ios-a, --ios-assets` - ios assets paths, will disable android linking
* `-android-a, --android-assets` - android assets paths, will disable ios linking.
* `-n-u, --no-unlink` - Not to unlink assets which not longer exists, not recommanded.
* `-h, --help` - show the list of options and exit.

## Backward compatability
* to use react-native 0.59 and below, use version 1.1.4
