const fs = require('fs-extra');
const path = require('path');
const migartions = require('./migartion/index');

const migartionsLength = migartions.length;

const readManifest = folderPath => fs.readJsonSync(path.resolve(folderPath, 'link-assets-manifest.json'));
const writeManifest = (folderPath, obj) => fs.writeJsonSync(path.resolve(folderPath, 'link-assets-manifest.json'), obj, { spaces: 2 });

// A manifest with no migIndex keeps its entries as paths, relative or absolute. A relative
// entry is resolved against the project root, the parent of the platform folder, as
// lib/index.js:151-153 writes them (path.relative(rootPath, asset.path)); see plan.md Deviations.
const toAbsoluteEntries = (folderPath, data) => data.map((entry) => {
  const entryPath = typeof entry === 'string' ? entry : entry.path;

  return path.resolve(path.dirname(folderPath), entryPath);
});

// The manifest as the migrations take it: entries made absolute when migIndex is missing.
const withAbsoluteEntries = (folderPath, manifest) => (
  manifest.migIndex === undefined && Array.isArray(manifest.data)
    ? Object.assign({}, manifest, { data: toAbsoluteEntries(folderPath, manifest.data) })
    : manifest
);

module.exports = folderPath => ({
  read: () => {
    const initialData = withAbsoluteEntries(folderPath, readManifest(folderPath));

    const data = migartions
      .filter((_, i) => i > (initialData.migIndex || -1))
      .reduce((currData, mig, i) => ({
        migIndex: i,
        data: mig(currData.data || currData),
      }), initialData);

    return data.data;
  },
  write: data => writeManifest(folderPath, { migIndex: migartionsLength - 1, data }),
});
