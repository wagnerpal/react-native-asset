/**
 * @jest-environment node
 */
const fs = require('fs-extra');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const mig0 = require('./0');
const mig1 = require('./1');
const migrations = require('./index');

describe('migration 1', () => {
  it('prefixes path with ./ and keeps sha1 for ios/a.ttf', () => {
    expect(mig1([{ path: 'ios/a.ttf', sha1: 'abc123' }])).toEqual([
      { path: './ios/a.ttf', sha1: 'abc123' },
    ]);
  });

  it('migration 1 on a one-asset list returns the prefixed path and same sha1', () => {
    const result = mig1([{ path: 'ios/a.ttf', sha1: 'abc123' }]);

    expect(result).toHaveLength(1);
    expect(result[0].path).toBe('./ios/a.ttf');
    expect(result[0].sha1).toBe('abc123');
  });

  it('migration 1 maps every asset and keeps the order', () => {
    const result = mig1([
      { path: 'ios/a.ttf', sha1: 'aaa' },
      { path: 'android/b.mp3', sha1: 'bbb' },
    ]);

    expect(result).toEqual([
      { path: './ios/a.ttf', sha1: 'aaa' },
      { path: './android/b.mp3', sha1: 'bbb' },
    ]);
  });

  it('migration 1 returns an empty list for an empty list', () => {
    expect(mig1([])).toEqual([]);
  });
});

describe('migrations index', () => {
  it('migrations index exports exactly [mig0, mig1] in order', () => {
    expect(migrations).toHaveLength(2);
    expect(migrations[0]).toBe(mig0);
    expect(migrations[1]).toBe(mig1);
  });

  it('migrations index length is 2', () => {
    expect(migrations.length).toBe(2);
  });
});

describe('migration 0', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'migrations-test-'));
  });

  afterEach(() => {
    fs.removeSync(tmpDir);
  });

  it('migration 0 output matches the shape its source produces', () => {
    const tmpFile = path.join(tmpDir, 'asset.bin');
    const content = 'hello';
    fs.writeFileSync(tmpFile, content);
    const expectedSha1 = crypto.createHash('sha1').update(content).digest('hex');

    expect(mig0([tmpFile])).toEqual([{ path: tmpFile, sha1: expectedSha1 }]);
  });

  it('migration 0 skips a path that cannot be read', () => {
    const tmpFile = path.join(tmpDir, 'asset.bin');
    const content = 'hello';
    fs.writeFileSync(tmpFile, content);
    const expectedSha1 = crypto.createHash('sha1').update(content).digest('hex');
    const missingPath = path.join(tmpDir, 'missing.bin');

    expect(mig0([tmpFile, missingPath])).toEqual([
      { path: tmpFile, sha1: expectedSha1 },
    ]);
  });

  it('migration 0 returns an empty list for an empty list', () => {
    expect(mig0([])).toEqual([]);
  });
});
