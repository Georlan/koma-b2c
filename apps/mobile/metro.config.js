const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// The domain workspace imports the shared commercial contract from the repository root.
config.watchFolders.push(path.resolve(__dirname, '../../contracts'));

module.exports = config;
