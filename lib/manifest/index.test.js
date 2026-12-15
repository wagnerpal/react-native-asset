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

  it('reads a hand-written manifest with object entries and no migIndex through the migrations', () => {
    const assetPath = path.join(tmpDir, 'asset.bin');
    const content = 'hello';
    fs.writeFileSync(assetPath, content);
    fs.writeJsonSync(manifestFile, {
      data: [{ path: assetPath, sha1: 'stale-sha1-from-a-hand-written-file' }],
    });

    const expectedSha1 = crypto.createHash('sha1').update(content).digest('hex');

    expect(manifestFor(tmpDir).read()).toEqual([
      { sha1: expectedSha1, path: `./${assetPath}` },
    ]);
  });

  it('resolves a relative entry of a manifest with no migIndex against the project root', () => {
    // lib/index.js writes entries relative to the project root (the parent of the platform
    // folder), so the manifest in tmpDir/android names tmpDir/asset.bin
    const platformDir = path.join(tmpDir, 'android');
    fs.mkdirpSync(platformDir);
    const content = 'hello';
    fs.writeFileSync(path.join(tmpDir, 'asset.bin'), content);
    fs.writeJsonSync(path.join(platformDir, MANIFEST_FILE_NAME), {
      data: [{ path: 'asset.bin', sha1: 'stale' }],
    });

    const expectedSha1 = crypto.createHash('sha1').update(content).digest('hex');
    const cwd = process.cwd();
    process.chdir(os.tmpdir());
    try {
      expect(manifestFor(platformDir).read()).toEqual([
        { sha1: expectedSha1, path: `./${path.join(tmpDir, 'asset.bin')}` },
      ]);
    } finally {
      process.chdir(cwd);
    }
  });
});

describe('a hand-written manifest with no migIndex, run through the public entry', () => {
  const { execFileSync } = require('child_process');
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-manifest-'));
  });

  afterEach(() => {
    fs.removeSync(tmpDir);
  });

  it('a hand-written manifest with no migIndex is upgraded by the public entry on a temporary project', () => {
    // A user's run: the CLI with its path option, on a project with an android folder.
    // The manifest entry is relative to the project root (lib/index.js:151-153), so
    // 'android/app/src/main/assets/custom/asset.bin' names the linked copy that the
    // Android clean step removes (lib/clean-assets/android.js, lib/index.js:126-131).
    const androidDir = path.join(tmpDir, 'android');
    const customDir = path.join(androidDir, 'app', 'src', 'main', 'assets', 'custom');
    fs.mkdirpSync(customDir);
    fs.writeFileSync(path.join(tmpDir, 'react-native.config.js'), 'module.exports = {};');
    const linkedCopy = path.join(customDir, 'asset.bin');
    fs.writeFileSync(linkedCopy, 'hello');
    fs.writeJsonSync(path.join(androidDir, MANIFEST_FILE_NAME), {
      data: [{
        path: 'android/app/src/main/assets/custom/asset.bin',
        sha1: 'aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d',
      }],
    });

    const cli = path.join(__dirname, '..', 'cli.js');
    // No assets given: the old entry is no longer in the project, so the run cleans it.
    execFileSync(process.execPath, [cli, '-p', tmpDir], {
      cwd: os.tmpdir(),
      stdio: 'pipe',
    });

    // The visible result: the old linked copy is removed by the clean step, and the
    // manifest the run wrote has the current migIndex and no entry for it.
    expect(fs.existsSync(linkedCopy)).toBe(false);
    const written = fs.readJsonSync(path.join(androidDir, MANIFEST_FILE_NAME));
    expect(written.migIndex).toBe(1);
    expect(written.data).toEqual([]);
  });
});
