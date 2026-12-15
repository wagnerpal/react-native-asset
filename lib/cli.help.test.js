/**
 * @jest-environment node
 */
const fs = require('fs-extra');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const CLI_PATH = path.resolve(__dirname, 'cli.js');
const CONFIG_FILE_NAME = 'react-native.config.js';
const OPTION_FLAGS = [
  '-p, --path',
  '-a, --assets',
  '-ios-a, --ios-assets',
  '-android-a, --android-assets',
  '-n-u, --no-unlink',
  '-h, --help',
];

const runCli = (args, cwd) => spawnSync(process.execPath, [CLI_PATH, ...args], {
  cwd,
  encoding: 'utf8',
});

describe('cli help and first run', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cli-help-test-'));
  });

  afterEach(() => {
    fs.removeSync(tmpDir);
  });

  it('--help lists every option in an empty folder', () => {
    const result = runCli(['--help'], tmpDir);

    expect(result.status).toBe(0);
    OPTION_FLAGS.forEach((flag) => {
      expect(result.stdout).toContain(flag);
    });
  });

  it('-h prints the same help as --help', () => {
    const longForm = runCli(['--help'], tmpDir);
    const shortForm = runCli(['-h'], tmpDir);

    expect(shortForm.status).toBe(0);
    expect(shortForm.stdout).toBe(longForm.stdout);
  });

  it('first run without config names -h, --help', () => {
    const result = runCli([], tmpDir);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('-h, --help');
  });

  it('broken config shows its own error', () => {
    fs.writeFileSync(path.join(tmpDir, CONFIG_FILE_NAME), 'module.exports = {');

    const result = runCli([], tmpDir);

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('SyntaxError');
    expect(result.stderr).not.toContain('not found');
  });
});
