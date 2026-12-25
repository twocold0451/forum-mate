const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const rootDir = path.join(__dirname, '..');
const packageJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'));
const { SITE_CONFIG_LIST } = require('../src/site-config.js');

const jsOutputs = [
    'forummate-tampermonkey.user.js',
    'dist-extension/content.js',
    'dist-extension/popup.js'
];

test('generated JavaScript outputs parse successfully', () => {
    jsOutputs.forEach(relativePath => {
        const source = fs.readFileSync(path.join(rootDir, relativePath), 'utf-8');
        assert.doesNotThrow(() => new vm.Script(source, { filename: relativePath }));
    });
});

test('manifest version and site matches stay in sync with config', () => {
    const manifest = JSON.parse(
        fs.readFileSync(path.join(rootDir, 'dist-extension', 'manifest.json'), 'utf-8')
    );
    assert.equal(manifest.version, packageJson.version);

    assert.equal(manifest.content_scripts[0].all_frames, true);
    const matches = manifest.content_scripts[0].matches;
    SITE_CONFIG_LIST.forEach(siteConfig => {
        siteConfig.domains.forEach(domain => {
            assert.ok(matches.includes(`*://${domain}/*`), `missing bare match for ${domain}`);
            assert.ok(matches.includes(`*://*.${domain}/*`), `missing wildcard match for ${domain}`);
        });
    });
});

test('userscript header version and matches stay in sync with config', () => {
    const source = fs.readFileSync(path.join(rootDir, 'forummate-tampermonkey.user.js'), 'utf-8');
    const header = source.split('// ==/UserScript==')[0];
    assert.match(header, new RegExp(`^// @version\\s+${packageJson.version.replace(/\./g, '\\.')}$`, 'm'));

    SITE_CONFIG_LIST.forEach(siteConfig => {
        siteConfig.domains.forEach(domain => {
            assert.ok(header.includes(`// @match        https://${domain}/*`));
            assert.ok(header.includes(`// @match        https://*.${domain}/*`));
        });
    });
});

test('popup bundle only loads the shared settings UI, not the content script', () => {
    const popupHtml = fs.readFileSync(path.join(rootDir, 'dist-extension', 'popup.html'), 'utf-8');
    assert.ok(popupHtml.includes('<script src="popup.js"></script>'));
    assert.ok(!popupHtml.includes('content.js'));

    const popupJs = fs.readFileSync(path.join(rootDir, 'dist-extension', 'popup.js'), 'utf-8');
    assert.ok(!popupJs.includes('function initializeTopicProcessing'));
    assert.ok(!popupJs.includes('function initializeNotificationQuickView'));
    assert.ok(!popupJs.includes('function initializeBackToTopButton'));
    assert.ok(!popupJs.includes('function createModal'));
    assert.ok(popupJs.includes('function openSettingsModal'));
});
