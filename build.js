const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const packageJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'));
const version = packageJson.version;
const { SITE_CONFIG_LIST } = require(path.join(rootDir, 'src', 'site-config.js'));

const tmAdapterPath = path.join(rootDir, 'src', 'adapter-tampermonkey.js');
const extAdapterPath = path.join(rootDir, 'src', 'adapter-extension.js');
const appreciationImagePath = path.join(rootDir, 'wx_appreciation_code.jpg');
const extensionIconSizes = [16, 32, 48, 128];
const brandingDir = path.join(rootDir, 'assets', 'branding', 'png');

const CORE_MODULES = [
    'src/site-config.js',
    'src/settings-schema.js',
    'src/filter.js',
    'src/dom-utils.js',
    'src/loading.js',
    'src/styles.js',
    'src/settings-store.js',
    'src/settings-ui.js',
    'src/preview.js',
    'src/notifications.js',
    'src/back-to-top.js',
    'src/topics.js',
    'src/main.js'
];

const POPUP_MODULES = [
    'src/site-config.js',
    'src/settings-schema.js',
    'src/styles.js',
    'src/settings-store.js',
    'src/settings-ui.js',
    'src/popup.js'
];

function readProjectFile(relativePath) {
    return fs.readFileSync(path.join(rootDir, relativePath), 'utf-8');
}

function buildMatchPatterns(scheme) {
    const patterns = [];
    SITE_CONFIG_LIST.forEach(siteConfig => {
        siteConfig.domains.forEach(domain => {
            patterns.push(`${scheme}://${domain}/*`);
            patterns.push(`${scheme}://*.${domain}/*`);
        });
    });
    return Array.from(new Set(patterns));
}

function compilePlaceholders(source) {
    const appreciationImageDataUrl = `data:image/jpeg;base64,${fs.readFileSync(appreciationImagePath).toString('base64')}`;
    return source
        .replace(/__FORUMMATE_VERSION__/g, version)
        .replace(/__FORUMMATE_APPRECIATION_IMAGE_DATA_URL__/g, appreciationImageDataUrl);
}

function assertNoPlaceholders(source, label) {
    const unresolved = source.match(/__FORUMMATE_[A-Z_]+__/);
    if (unresolved) {
        throw new Error(`Unresolved placeholder in ${label}: ${unresolved[0]}`);
    }
}

function wrapCore(source) {
    return `(function() {\n'use strict';\n${source}\n})();\n`;
}

function buildModuleBundle(modulePaths, label) {
    const source = modulePaths
        .map(modulePath => readProjectFile(modulePath))
        .join('\n\n');
    const compiled = compilePlaceholders(source);
    assertNoPlaceholders(compiled, label);
    return wrapCore(compiled);
}

// Ensure directories exist
['dist-extension', 'dist-extension/icons'].forEach(dir => {
    const absoluteDir = path.join(rootDir, dir);
    if (!fs.existsSync(absoluteDir)) fs.mkdirSync(absoluteDir, { recursive: true });
});

const coreBundle = buildModuleBundle(CORE_MODULES, 'core bundle');
const popupBundle = buildModuleBundle(POPUP_MODULES, 'popup bundle');

// 1. Build Tampermonkey Userscript
let tmAdapterSrc = readProjectFile('src/adapter-tampermonkey.js');
if (!tmAdapterSrc.includes('__FORUMMATE_VERSION__') || !tmAdapterSrc.includes('// __FORUMMATE_MATCH_LINES__')) {
    throw new Error('Missing userscript header placeholders in src/adapter-tampermonkey.js');
}
const tmMatchLines = buildMatchPatterns('https')
    .map(pattern => `// @match        ${pattern}`)
    .join('\n');
tmAdapterSrc = tmAdapterSrc
    .replace(/__FORUMMATE_VERSION__/g, version)
    .replace('// __FORUMMATE_MATCH_LINES__', tmMatchLines);
const tmOutput = `${tmAdapterSrc}\n\n${coreBundle}`;
assertNoPlaceholders(tmOutput, 'forummate-tampermonkey.user.js');
fs.writeFileSync(path.join(rootDir, 'forummate-tampermonkey.user.js'), tmOutput, 'utf-8');
console.log('✅ Built forummate-tampermonkey.user.js');

// 2. Build Extension Content Script
const extAdapterSrc = readProjectFile('src/adapter-extension.js');
const extOutput = `${extAdapterSrc}\n\n${coreBundle}`;
fs.writeFileSync(path.join(rootDir, 'dist-extension', 'content.js'), extOutput, 'utf-8');
console.log('✅ Built dist-extension/content.js');

// 3. Copy extension icons
for (const size of extensionIconSizes) {
    const iconFileName = `forummate-icon-${size}.png`;
    const sourcePath = path.join(brandingDir, iconFileName);
    const targetPath = path.join(rootDir, 'dist-extension', 'icons', iconFileName);

    if (!fs.existsSync(sourcePath)) {
        throw new Error(`Missing extension icon asset: ${sourcePath}`);
    }

    fs.copyFileSync(sourcePath, targetPath);
}
console.log('✅ Copied dist-extension/icons assets');

// 4. Build Extension manifest.json
const manifest = {
    "manifest_version": 3,
    "name": "ForumMate 论坛增强助手",
    "version": version,
    "description": "面向论坛场景的浏览器辅助工具，支持 2libra.com、middlefun.com、v2ex.com、linux.do 与 devs.you。",
    "icons": {
        "16": "icons/forummate-icon-16.png",
        "32": "icons/forummate-icon-32.png",
        "48": "icons/forummate-icon-48.png",
        "128": "icons/forummate-icon-128.png"
    },
    "permissions": ["storage", "activeTab"],
    "content_scripts": [
        {
            "matches": buildMatchPatterns('*'),
            "js": ["content.js"],
            "run_at": "document_idle",
            "all_frames": true
        }
    ],
    "action": {
        "default_title": "ForumMate 设置",
        "default_popup": "popup.html",
        "default_icon": {
            "16": "icons/forummate-icon-16.png",
            "32": "icons/forummate-icon-32.png",
            "48": "icons/forummate-icon-48.png"
        }
    }
};

fs.writeFileSync(
    path.join(rootDir, 'dist-extension', 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf-8'
);
console.log('✅ Built dist-extension/manifest.json');

// 5. Copy popup.html
fs.copyFileSync(path.join(rootDir, 'src', 'popup.html'), path.join(rootDir, 'dist-extension', 'popup.html'));
console.log('✅ Built dist-extension/popup.html');

// 6. Build popup.js (shared settings UI only)
const popupOutput = `${extAdapterSrc}\n\n${popupBundle}`;
fs.writeFileSync(path.join(rootDir, 'dist-extension', 'popup.js'), popupOutput, 'utf-8');
console.log('✅ Built dist-extension/popup.js');
