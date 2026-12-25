const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const rootDir = path.join(__dirname, '..');
const trackedOutputs = [
    'forummate-tampermonkey.user.js',
    'dist-extension/content.js',
    'dist-extension/popup.js',
    'dist-extension/popup.html',
    'dist-extension/manifest.json'
];
const jsOutputs = [
    'forummate-tampermonkey.user.js',
    'dist-extension/content.js',
    'dist-extension/popup.js'
];

function readOutput(relativePath) {
    return fs.readFileSync(path.join(rootDir, relativePath), 'utf-8');
}

const beforeBuild = new Map(trackedOutputs.map(file => [file, readOutput(file)]));

execFileSync(process.execPath, [path.join(rootDir, 'build.js')], {
    cwd: rootDir,
    stdio: 'inherit'
});

const staleOutputs = trackedOutputs.filter(file => readOutput(file) !== beforeBuild.get(file));
if (staleOutputs.length > 0) {
    console.error('❌ Generated files were stale and have been rebuilt:');
    staleOutputs.forEach(file => console.error(`   - ${file}`));
    process.exit(1);
}

jsOutputs.forEach(file => {
    new vm.Script(readOutput(file), { filename: file });
});

console.log('✅ Build outputs are in sync and all generated JavaScript parses successfully.');
