/**
 * @jest-environment node
 */
const fs = require('fs-extra');
const os = require('os');
const path = require('path');

jest.mock('./copy-assets/ios', () => jest.fn());
jest.mock('./copy-assets/android', () => jest.fn());
jest.mock('./clean-assets/ios', () => jest.fn());
jest.mock('./clean-assets/android', () => jest.fn());

const linkAssets = require('./index');

describe('argument validation', () => {
  let tmpDir;

  const validPlatforms = () => ({
    ios: { assets: [] },
    android: { assets: [] },
  });

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'validation-test-'));
  });

  afterEach(() => {
    fs.removeSync(tmpDir);
  });

  it('rootPath pointing at a file throws', () => {
    const filePath = path.join(tmpDir, 'not-a-folder.txt');
    fs.writeFileSync(filePath, 'content');

    expect(() => linkAssets({
      rootPath: filePath,
      shouldUnlink: true,
      platforms: validPlatforms(),
    })).toThrow(filePath);
  });

  it('shouldUnlink non-boolean throws', () => {
    expect(() => linkAssets({
      rootPath: tmpDir,
      shouldUnlink: 'yes',
      platforms: validPlatforms(),
    })).toThrow("'shouldUnlink' must be a boolean");
  });

  it('platform assets not an array throws', () => {
    expect(() => linkAssets({
      rootPath: tmpDir,
      shouldUnlink: true,
      platforms: { ios: { assets: 'x' }, android: { assets: [] } },
    })).toThrow('must be an array');
  });
});
