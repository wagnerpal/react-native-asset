const fs = require('fs');
const path = require('path');

const orDefault = (value, fallback) => ((value === undefined || value === null) ? fallback : value);

module.exports = ({ rootPath, rnConfig }) => {
  const project = (rnConfig && rnConfig.project) || {};
  const iosPath = path.resolve(rootPath, orDefault(project.ios && project.ios.sourceDir, 'ios'));
  const androidPath = path.resolve(
    rootPath,
    orDefault(project.android && project.android.sourceDir, 'android'),
  );

  const iosExists = fs.existsSync(iosPath);
  const xcodeprojName = iosExists
    ? fs.readdirSync(iosPath).find(file => path.extname(file) === '.xcodeproj') || null
    : null;
  const pbxprojPath = (xcodeprojName !== null)
    ? path.resolve(iosPath, xcodeprojName, 'project.pbxproj')
    : null;

  return {
    ios: {
      exists: iosExists,
      path: iosPath,
      pbxprojPath,
      sourceDir: iosPath,
    },
    android: {
      exists: fs.existsSync(androidPath),
      path: androidPath,
    },
  };
};
