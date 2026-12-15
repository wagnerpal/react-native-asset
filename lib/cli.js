#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const linkAssets = require('./index');
const getCliArgs = require('./cli-args');

const options = {
  assets: {
    cliParams: ['-a', '--assets'],
    type: 'array',
    description: 'assets paths, for example -a ./src/font ./src/mp3',
  },
  iosAssets: {
    cliParams: ['-ios-a', '--ios-assets'],
    type: 'array',
    description: 'ios assets paths, will disable android linking',
  },
  androidAssets: {
    cliParams: ['-android-a', '--android-assets'],
    type: 'array',
    description: 'android assets paths, will disable ios linking',
  },
  rootPath: {
    cliParams: ['-p', '--path'],
    type: 'value',
    default: process.cwd(),
    description: 'path to project, defaults to cwd',
  },
  noUnlink: {
    cliParams: ['-n-u', '--no-unlink'],
    type: 'bool',
    description: 'not to unlink assets which no longer exist, not recommended',
  },
  help: {
    cliParams: ['-h', '--help'],
    type: 'bool',
    description: 'show the list of options and exit',
  },
};

// -h, --help is an entry of options; helpFlags is only used to detect it in argv
const helpFlags = ['-h', '--help'];
const helpLines = [
  ...Object.keys(options).map(name => ({
    flags: options[name].cliParams.join(', '),
    description: options[name].description,
  })),
  {
    flags: 'link-assets-manifest.json',
    description: 'written to the android and ios folders; the linked files it lists are removed when no longer in assets',
  },
];

if (process.argv.some(arg => helpFlags.indexOf(arg) !== -1)) {
  // Printed before the config is read: the help works without react-native.config.js
  console.log('Usage: react-native-asset [options]\n');
  helpLines.forEach(({ flags, description }) => {
    console.log(`  ${flags}  ${description}`);
  });
  process.exit(0);
}

const cliArgs = getCliArgs(
  process.argv, // .slice(2),
  options,
);

const {
  rootPath,
  noUnlink,
  assets,
  iosAssets,
  androidAssets,
} = cliArgs;

// Checked before the config is read, so a missing folder or a file names rootPath
let rootIsDirectory = false;
try {
  rootIsDirectory = fs.lstatSync(rootPath).isDirectory();
} catch (e) {
  // a missing path is not a directory: it gets the same error as a file
}
if (!rootIsDirectory) {
  throw new Error(`'rootPath' must be a valid path, got ${rootPath}`);
}

const configPath = path.resolve(rootPath, 'react-native.config.js');

// Using dynamic require for config file, is written in js
let reactNativeConfig;
try {
  // eslint-disable-next-line global-require, import/no-dynamic-require
  reactNativeConfig = require(configPath);
} catch (e) {
  // Only a missing config file gets the pointer; any other error keeps its own message
  if (e.code !== 'MODULE_NOT_FOUND' || e.message.indexOf(`Cannot find module '${configPath}'`) !== 0) {
    throw e;
  }
  console.error('react-native.config.js not found. Run react-native-asset -h, --help to see the options.');
  process.exit(1);
}
const mutualAssets = (reactNativeConfig.assets || []).concat(assets || []);
const mergediOSAssets = mutualAssets.concat(
  reactNativeConfig.iosAssets || [],
  iosAssets || [],
);
const mergedAndroidAssets = mutualAssets.concat(
  reactNativeConfig.androidAssets || [],
  androidAssets || [],
);

linkAssets({
  rootPath,
  shouldUnlink: !noUnlink,
  platforms: {
    ios: {
      enabled: !(androidAssets && !iosAssets), // when given android but not ios, ok if both not
      assets: mergediOSAssets,
    },
    android: {
      enabled: !(iosAssets && !androidAssets), // when given ios but not android, ok if both not
      assets: mergedAndroidAssets,
    },
  },
  reactNativeConfig,
});
