/**
 * @jest-environment node
 */
const fs = require('fs-extra');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const CLI_PATH = path.resolve(__dirname, 'cli.js');

// The command line runs its logic at require time, so it is run as a child process
const runCli = args => spawnSync(process.execPath, [CLI_PATH, ...args], {
  encoding: 'utf8',
});

describe('cli rootPath check', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cli-rootpath-test-'));
  });

  afterEach(() => {
    fs.removeSync(tmpDir);
  });

  it('a root path that is a file names rootPath', () => {
    const filePath = path.join(tmpDir, 'not-a-folder.txt');
    fs.writeFileSync(filePath, 'content');

    const result = runCli(['-p', filePath]);

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("'rootPath' must be a valid path");
    expect(result.stderr).toContain(filePath);
  });

  it('a root path that does not exist names rootPath', () => {
    const missingPath = path.join(tmpDir, 'missing-folder');

    const result = runCli(['-p', missingPath]);

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("'rootPath' must be a valid path");
    expect(result.stderr).not.toContain('not found');
    expect(result.stderr).not.toContain('ENOENT');
  });
});
