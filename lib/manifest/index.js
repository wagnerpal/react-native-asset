const fs = require('fs-extra');
const path = require('path');
const migartions = require('./migartion/index');

const migartionsLength = migartions.length;

const readManifest = folderPath => fs.readJsonSync(path.resolve(folderPath, 'link-assets-manifest.json'));
const writeManifest = (folderPath, obj) => fs.writeJsonSync(path.resolve(folderPath, 'link-assets-manifest.json'), obj, { spaces: 2 });

// A manifest with no migIndex (written before migIndex existed) keeps its entries as
// paths relative to the project root (lib/index.js writes them that way), or absolute
// paths. The project root is the parent of the platform folder the manifest sits in.
const toAbsoluteEntries = (folderPath, data) => data.map((entry) => {
  const entryPath = typeof entry === 'string' ? entry : entry.path;
  const absolute = path.resolve(folderPath, '..', entryPath);

  return absolute;
});

module.exports = folderPath => ({
  read: () => {
    const rawData = readManifest(folderPath);
    const initialData = rawData.migIndex === undefined && Array.isArray(rawData.data)
      ? Object.assign({}, rawData, { data: toAbsoluteEntries(folderPath, rawData.data) })
      : rawData;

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
