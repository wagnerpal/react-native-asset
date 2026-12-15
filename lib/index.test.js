/**
 * @jest-environment node
 */
const fs = require('fs-extra');
const os = require('os');
const path = require('path');

jest.mock('./copy-assets/android', () => jest.fn());
jest.mock('./copy-assets/ios', () => jest.fn());
jest.mock('./clean-assets/android', () => jest.fn());
jest.mock('./clean-assets/ios', () => jest.fn());

const copyAssetsAndroid = require('./copy-assets/android');
const cleanAssetsAndroid = require('./clean-assets/android');
const linkAssets = require('./index');

const MANIFEST_FILE_NAME = 'link-assets-manifest.json';

describe('link and unlink flow', () => {
  let tmpDir;
  let aPath;
  let bPath;
  let manifestFile;

  const runLink = (assets, shouldUnlink) => linkAssets({
    rootPath: tmpDir,
    shouldUnlink,
    platforms: {
      ios: { assets: [] },
      android: { assets },
    },
  });

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'link-flow-test-'));
    fs.mkdirSync(path.join(tmpDir, 'android'));
    fs.mkdirSync(path.join(tmpDir, 'images'));
    aPath = path.join(tmpDir, 'images', 'a.png');
    bPath = path.join(tmpDir, 'images', 'b.png');
    fs.writeFileSync(aPath, 'content of a');
    fs.writeFileSync(bPath, 'content of b');
    manifestFile = path.join(tmpDir, 'android', MANIFEST_FILE_NAME);

    copyAssetsAndroid.mockClear();
    cleanAssetsAndroid.mockClear();
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    console.log.mockRestore();
    fs.removeSync(tmpDir);
  });

  it('first run calls the copy step with the new asset\'s absolute path', () => {
    runLink([aPath, bPath], true);

    const copiedPaths = copyAssetsAndroid.mock.calls.map(call => call[0]);
    expect([].concat(...copiedPaths)).toContain(aPath);
    expect(copyAssetsAndroid).toHaveBeenCalledWith(
      [aPath, bPath],
      expect.anything(),
      expect.anything(),
    );
  });

  it('run with shouldUnlink true after an asset is removed calls the clean step with its old path', () => {
    runLink([aPath, bPath], true);
    copyAssetsAndroid.mockClear();
    cleanAssetsAndroid.mockClear();
    fs.removeSync(bPath);

    runLink([aPath], true);

    expect(cleanAssetsAndroid).toHaveBeenCalledWith(
      [bPath],
      expect.anything(),
      expect.anything(),
    );
  });

  it('after a run link-assets-manifest.json in the android folder lists the asset path', () => {
    runLink([aPath, bPath], true);

    expect(fs.existsSync(manifestFile)).toBe(true);
    const manifest = fs.readJsonSync(manifestFile);
    expect(manifest.data.map(asset => asset.path)).toEqual(
      expect.arrayContaining(['images/a.png']),
    );
  });
});
