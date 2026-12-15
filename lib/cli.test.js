/**
 * @jest-environment node
 */
const fs = require('fs-extra');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const CLI = path.resolve(__dirname, 'cli.js');
const README = path.resolve(__dirname, '..', 'README.md');

const runHelp = cwd => execFileSync(process.execPath, [CLI, '--help'], {
  cwd,
  encoding: 'utf8',
});

describe('cli --help', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cli-help-test-'));
  });

  afterEach(() => {
    fs.removeSync(tmpDir);
  });

  it('--help lists every option and exits with code 0', () => {
    let stdout;
    let exitCode = 0;
    try {
      stdout = runHelp(tmpDir);
    } catch (e) {
      ({ status: exitCode, stdout } = e);
    }

    expect(exitCode).toBe(0);
    [
      '-a, --assets',
      '-ios-a, --ios-assets',
      '-android-a, --android-assets',
      '-p, --path',
      '-n-u, --no-unlink',
      '-h, --help',
    ].forEach((flag) => {
      expect(stdout).toContain(flag);
    });
  });

  it('--help names link-assets-manifest.json and lists every option', () => {
    let stdout;
    let exitCode = 0;
    try {
      stdout = runHelp(tmpDir);
    } catch (e) {
      ({ status: exitCode, stdout } = e);
    }

    expect(exitCode).toBe(0);
    expect(stdout).toContain('link-assets-manifest.json');
    [
      '-a, --assets',
      '-ios-a, --ios-assets',
      '-android-a, --android-assets',
      '-p, --path',
      '-n-u, --no-unlink',
      '-h, --help',
    ].forEach((flag) => {
      expect(stdout).toContain(flag);
    });
  });

  it('README Usage names react-native-asset --help', () => {
    const readme = fs.readFileSync(README, 'utf8');
    const usage = readme.slice(
      readme.indexOf('## Usage'),
      readme.indexOf('## Explanation'),
    );

    expect(usage).toContain('react-native-asset --help');
  });

  it('--help does not read react-native.config.js', () => {
    expect(fs.existsSync(path.join(tmpDir, 'react-native.config.js'))).toBe(false);

    const stdout = runHelp(tmpDir);

    expect(stdout).toContain('--help');
  });
});
