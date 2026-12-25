const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const rootDir = path.join(__dirname, '..');

class MockClassList {
    constructor() {
        this.values = new Set();
    }
    add(...names) {
        names.forEach(name => this.values.add(name));
    }
    remove(...names) {
        names.forEach(name => this.values.delete(name));
    }
    contains(name) {
        return this.values.has(name);
    }
    toggle(name, force) {
        const next = force === undefined ? !this.values.has(name) : Boolean(force);
        if (next) this.values.add(name);
        else this.values.delete(name);
        return next;
    }
}

class MockElement {
    constructor(tagName) {
        this.tagName = String(tagName || 'div').toUpperCase();
        this.id = '';
        this.dataset = {};
        this.style = {
            setProperty() {},
            removeProperty() {},
            display: '',
            opacity: '',
            overflow: '',
            background: '',
            backgroundColor: '',
            left: '',
            right: '',
            top: '',
            bottom: ''
        };
        this.classList = new MockClassList();
        this.children = [];
        this.listeners = {};
        this.attributes = {};
        this.innerHTML = '';
        this.textContent = '';
        this.title = '';
        this.type = '';
        this.value = '';
        this.checked = false;
    }
    appendChild(child) {
        this.children.push(child);
        if (this._onAppend) this._onAppend(child);
        return child;
    }
    addEventListener(type, handler) {
        this.listeners[type] = handler;
    }
    removeEventListener() {}
    querySelector() {
        return new MockElement('div');
    }
    querySelectorAll() {
        return [];
    }
    closest() {
        return null;
    }
    setAttribute(name, value) {
        this.attributes[name] = String(value);
    }
    getAttribute(name) {
        return Object.prototype.hasOwnProperty.call(this.attributes, name)
            ? this.attributes[name]
            : null;
    }
    remove() {}
    focus() {}
    getBoundingClientRect() {
        return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 };
    }
}

function createMockEnvironment({ url = 'https://www.2libra.com/', activeTabUrl = 'https://www.v2ex.com/' } = {}) {
    const elementsById = new Map();
    const register = child => {
        if (child && child.id) elementsById.set(child.id, child);
    };

    const documentElement = new MockElement('html');
    const head = new MockElement('head');
    head.appendChild = child => {
        register(child);
        return MockElement.prototype.appendChild.call(head, child);
    };
    const body = new MockElement('body');
    body.appendChild = child => {
        register(child);
        return MockElement.prototype.appendChild.call(body, child);
    };

    const document = {
        documentElement,
        head,
        body,
        scrollingElement: documentElement,
        createElement: tagName => new MockElement(tagName),
        getElementById: id => elementsById.get(id) || null,
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener() {},
        removeEventListener() {}
    };

    const location = new URL(url);
    const window = {
        location,
        innerWidth: 1280,
        innerHeight: 800,
        scrollY: 0,
        addEventListener() {},
        removeEventListener() {},
        getComputedStyle: () => ({ backgroundColor: 'rgb(255, 255, 255)', overflowY: 'visible' }),
        open() {},
        requestAnimationFrame: callback => {
            callback();
            return 1;
        },
        setTimeout: () => 1,
        setInterval: () => 1,
        clearInterval() {},
        history: { pushState() {}, replaceState() {} }
    };
    window.self = window;
    window.top = window;

    const storageData = {};
    const chrome = {
        storage: {
            local: {
                get: (keys, callback) => callback({ ...storageData }),
                set: (values, callback) => {
                    Object.assign(storageData, values);
                    if (typeof callback === 'function') callback();
                }
            },
            onChanged: { addListener() {} }
        },
        runtime: { onMessage: { addListener() {} } },
        tabs: {
            query: (queryInfo, callback) => callback([{ url: activeTabUrl }])
        }
    };

    class MutationObserver {
        constructor(callback) {
            this.callback = callback;
        }
        observe() {}
        disconnect() {}
    }

    const context = {
        window,
        document,
        location,
        URL,
        MutationObserver,
        chrome,
        console: { log() {}, error() {}, warn() {} },
        setTimeout: () => 1,
        clearTimeout() {},
        setInterval: () => 1,
        clearInterval() {},
        requestAnimationFrame: window.requestAnimationFrame,
        getComputedStyle: window.getComputedStyle
    };
    context.globalThis = context;
    vm.createContext(context);
    return { context, document };
}

test('extension content bundle initializes on a supported site and renders schema-driven settings', () => {
    const source = fs.readFileSync(path.join(rootDir, 'dist-extension', 'content.js'), 'utf-8');
    const { context, document } = createMockEnvironment({ url: 'https://www.2libra.com/' });

    assert.doesNotThrow(() => vm.runInContext(source, context, { filename: 'content.js' }));

    const settingsModal = document.getElementById('forummate-settings-modal');
    assert.ok(settingsModal);
    assert.ok(document.getElementById('forummate-base-styles'));
    assert.ok(document.getElementById('custom-back-to-top'));
    ['2libra', 'middlefun', 'v2ex', 'linuxdo'].forEach(siteKey => {
        assert.ok(settingsModal.innerHTML.includes(`data-site-group="${siteKey}"`));
    });
    assert.ok(settingsModal.innerHTML.includes('data-setting="v2exChannelFilterEnabled"'));
    assert.ok(settingsModal.innerHTML.includes('data-setting="v2exFilterRelation"'));
    const packageVersion = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8')).version;
    assert.ok(settingsModal.innerHTML.includes(`v${packageVersion}`));
});

test('popup bundle initializes the shared settings UI for the active tab site', () => {
    const source = fs.readFileSync(path.join(rootDir, 'dist-extension', 'popup.js'), 'utf-8');
    const { context, document } = createMockEnvironment({
        url: 'chrome-extension://test/popup.html',
        activeTabUrl: 'https://www.v2ex.com/'
    });

    assert.doesNotThrow(() => vm.runInContext(source, context, { filename: 'popup.js' }));

    const settingsModal = document.getElementById('forummate-settings-modal');
    assert.ok(settingsModal);
    assert.ok(settingsModal.classList.contains('active'));
    assert.equal(settingsModal.dataset.forummateSite, 'v2ex');
    assert.ok(document.getElementById('forummate-base-styles'));
});

test('tampermonkey userscript initializes with GM storage stubs', () => {
    const source = fs.readFileSync(path.join(rootDir, 'forummate-tampermonkey.user.js'), 'utf-8');
    const { context, document } = createMockEnvironment({ url: 'https://www.v2ex.com/' });
    const gmStorage = {};
    context.GM_getValue = (key, defaultValue) => {
        return Object.prototype.hasOwnProperty.call(gmStorage, key) ? gmStorage[key] : defaultValue;
    };
    context.GM_setValue = (key, value) => {
        gmStorage[key] = value;
    };
    context.GM_registerMenuCommand = () => {};

    assert.doesNotThrow(() => vm.runInContext(source, context, { filename: 'forummate-tampermonkey.user.js' }));
    assert.ok(document.getElementById('forummate-settings-modal'));
    assert.ok(document.getElementById('custom-back-to-top'));
});
