#!/usr/bin/env node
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
};

// -h, --help is not an entry of options: it is printed as its own line
const helpFlags = ['-h', '--help'];
const helpLines = [
  ...Object.keys(options).map(name => ({
    flags: options[name].cliParams.join(', '),
    description: options[name].description,
  })),
  { flags: helpFlags.join(', '), description: 'shows this list' },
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

// Using dynamic require for config file, is written in js
// eslint-disable-next-line import/no-dynamic-require
const reactNativeConfig = require(path.resolve(rootPath, 'react-native.config.js'));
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
