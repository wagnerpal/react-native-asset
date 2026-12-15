/**
 * @jest-environment node
 */
const fs = require('fs-extra');
const os = require('os');
const path = require('path');
const getConfig = require('./get-config');

describe('config lookup', () => {
  let root;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'get-config-test-'));
  });

  afterEach(() => {
    fs.removeSync(root);
  });

  it('default paths: ios and android under rootPath when no config', () => {
    fs.ensureDirSync(path.join(root, 'ios'));
    fs.ensureDirSync(path.join(root, 'android'));

    const { ios, android } = getConfig({ rootPath: root, rnConfig: undefined });

    expect(path.basename(ios.path)).toBe('ios');
    expect(path.basename(android.path)).toBe('android');
    expect(ios.path).toBe(path.join(root, 'ios'));
    expect(android.path).toBe(path.join(root, 'android'));
  });

  it('default paths also apply when rnConfig is null or empty', () => {
    fs.ensureDirSync(path.join(root, 'ios'));
    fs.ensureDirSync(path.join(root, 'android'));

    [null, {}].forEach((rnConfig) => {
      const { ios, android } = getConfig({ rootPath: root, rnConfig });

      expect(ios.path).toBe(path.join(root, 'ios'));
      expect(android.path).toBe(path.join(root, 'android'));
    });
  });

  it('sourceDir overrides for ios and android', () => {
    fs.ensureDirSync(path.join(root, 'native', 'ios'));
    fs.ensureDirSync(path.join(root, 'native', 'android'));

    const { ios, android } = getConfig({
      rootPath: root,
      rnConfig: {
        project: {
          ios: { sourceDir: 'native/ios' },
          android: { sourceDir: 'native/android' },
        },
      },
    });

    // The returned sourceDir is the resolved absolute path, not the raw override.
    expect(ios.path).toBe(path.join(root, 'native/ios'));
    expect(ios.sourceDir).toBe(path.join(root, 'native/ios'));
    expect(android.path).toBe(path.join(root, 'native/android'));
    expect(ios.exists).toBe(true);
    expect(android.exists).toBe(true);
  });

  it('pbxprojPath ends with project.pbxproj when an .xcodeproj exists', () => {
    fs.outputFileSync(path.join(root, 'ios', 'App.xcodeproj', 'project.pbxproj'), '');

    const { ios } = getConfig({ rootPath: root, rnConfig: undefined });

    expect(ios.pbxprojPath).toMatch(/project\.pbxproj$/);
    expect(ios.pbxprojPath).toBe(path.join(root, 'ios', 'App.xcodeproj', 'project.pbxproj'));
  });

  it('pbxprojPath is null when ios has no .xcodeproj', () => {
    fs.outputFileSync(path.join(root, 'ios', 'Info.plist'), '');

    const { ios } = getConfig({ rootPath: root, rnConfig: undefined });

    expect(ios.exists).toBe(true);
    expect(ios.pbxprojPath).toBeNull();
  });

  it('pbxprojPath is null when the ios folder is missing', () => {
    const { ios } = getConfig({ rootPath: root, rnConfig: undefined });

    expect(ios.exists).toBe(false);
    expect(ios.pbxprojPath).toBeNull();
  });

  it('android exists is false when the android folder is missing', () => {
    fs.ensureDirSync(path.join(root, 'ios'));

    const { android } = getConfig({ rootPath: root, rnConfig: undefined });

    expect(android.exists).toBe(false);
    expect(path.basename(android.path)).toBe('android');
  });
});
