/**
 * @jest-environment node
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const repoRoot = path.join(__dirname, '..');
// The yarn 1 that the runbook setup installs (.codoryx/runbook.md, setup).
const setupYarn = path.join(os.homedir(), '.yarn-tool', 'node_modules', '.bin', 'yarn');

const yarnToRun = () => (fs.existsSync(setupYarn) ? setupYarn : 'yarn');

describe('lint', () => {
  it('yarn run lint:error (exits with code 0 on the repository)', () => {
    const yarn = yarnToRun();
    try {
      execFileSync(yarn, ['run', 'lint:error'], { cwd: repoRoot, stdio: 'pipe' });
    } catch (e) {
      if (e.code === 'ENOENT') {
        throw new Error(`no yarn found at ${setupYarn} or on PATH (tried ${yarn})`);
      }
      throw new Error(`yarn run lint:error exited with ${e.status}:\n${e.stdout}${e.stderr}`);
    }
  });
});
