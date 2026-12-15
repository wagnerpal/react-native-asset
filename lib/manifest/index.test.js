/**
 * @jest-environment node
 */
const fs = require('fs-extra');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const manifestFor = require('./index');

const MANIFEST_FILE_NAME = 'link-assets-manifest.json';

describe('manifest read and write', () => {
  let tmpDir;
  let manifestFile;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'manifest-test-'));
    manifestFile = path.join(tmpDir, MANIFEST_FILE_NAME);
  });

  afterEach(() => {
    fs.removeSync(tmpDir);
  });

  it('write then read returns the same data', () => {
    const data = { a: 1, list: ['x'] };
    const manifest = manifestFor(tmpDir);

    manifest.write(data);

    expect(manifest.read()).toEqual(data);
  });

  it('writes migIndex equal to the last migration index', () => {
    const manifest = manifestFor(tmpDir);

    manifest.write({ a: 1, list: ['x'] });

    expect(fs.readJsonSync(manifestFile).migIndex).toBe(1);
  });

  it('reads a manifest without migIndex through the migrations', () => {
    const assetPath = path.join(tmpDir, 'asset.bin');
    const content = 'hello';
    fs.writeFileSync(assetPath, content);
    fs.writeJsonSync(manifestFile, { data: [assetPath] });

    const expectedSha1 = crypto.createHash('sha1').update(content).digest('hex');

    expect(manifestFor(tmpDir).read()).toEqual([
      { sha1: expectedSha1, path: `./${assetPath}` },
    ]);
  });
});
