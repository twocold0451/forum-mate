const test = require('node:test');
const assert = require('node:assert/strict');

const {
    SITE_CONFIGS,
    SITE_CONFIG_LIST,
    DEFAULT_MODAL_WIDTH_PERCENT,
    normalizeModalWidthPercent,
    isDomainOrSubdomain,
    getSiteConfigByHostname,
    getSiteConfigByKey,
    isUrlMatchedBySiteRule,
    resolveQuickPreviewSiteKey
} = require('../src/site-config.js');
const { parseFilterValues, evaluateV2exFilter } = require('../src/filter.js');
const {
    SETTING_DEFINITIONS,
    SETTING_DEFINITIONS_BY_KEY,
    DEFAULT_SETTINGS,
    getSettingDefinitionsForSite
} = require('../src/settings-schema.js');

test('supported sites resolve bare domains and subdomains', () => {
    assert.deepEqual(
        SITE_CONFIG_LIST.map(siteConfig => siteConfig.key),
        ['2libra', 'middlefun', 'v2ex', 'linuxdo', 'devsyou']
    );

    assert.equal(getSiteConfigByHostname('2libra.com').key, '2libra');
    assert.equal(getSiteConfigByHostname('www.2libra.com').key, '2libra');
    assert.equal(getSiteConfigByHostname('middlefun.com').key, 'middlefun');
    assert.equal(getSiteConfigByHostname('sub.middlefun.com').key, 'middlefun');
    assert.equal(getSiteConfigByHostname('v2ex.com').key, 'v2ex');
    assert.equal(getSiteConfigByHostname('www.v2ex.com').key, 'v2ex');
    assert.equal(getSiteConfigByHostname('linux.do').key, 'linuxdo');
    assert.equal(getSiteConfigByHostname('www.linux.do').key, 'linuxdo');
    assert.equal(getSiteConfigByHostname('devs.you').key, 'devsyou');
    assert.equal(getSiteConfigByHostname('www.devs.you').key, 'devsyou');
    assert.equal(getSiteConfigByHostname('example.com'), null);
});

test('domain matching rejects suffix tricks and handles null safely', () => {
    assert.equal(isDomainOrSubdomain('v2ex.com', 'v2ex.com'), true);
    assert.equal(isDomainOrSubdomain('WWW.V2EX.COM', 'v2ex.com'), true);
    assert.equal(isDomainOrSubdomain('notv2ex.com', 'v2ex.com'), false);
    assert.equal(isDomainOrSubdomain('v2ex.com.evil.example', 'v2ex.com'), false);
    assert.equal(isDomainOrSubdomain(null, 'v2ex.com'), false);
    assert.equal(isDomainOrSubdomain(undefined, 'v2ex.com'), false);
});

test('modal width normalization clamps to 60-90 and defaults to 80', () => {
    assert.equal(DEFAULT_MODAL_WIDTH_PERCENT, 80);
    assert.equal(normalizeModalWidthPercent('60'), 60);
    assert.equal(normalizeModalWidthPercent('75.4'), 75);
    assert.equal(normalizeModalWidthPercent('80%'), 80);
    assert.equal(normalizeModalWidthPercent('10'), 60);
    assert.equal(normalizeModalWidthPercent('120'), 90);
    assert.equal(normalizeModalWidthPercent('invalid'), 80);
    assert.equal(normalizeModalWidthPercent('invalid', 70), 70);
    SETTING_DEFINITIONS
        .filter(definition => definition.valueType === 'modalWidth')
        .forEach(definition => assert.equal(definition.default, '80'));
});

test('site URL rules match only supported paths', () => {
    assert.equal(isUrlMatchedBySiteRule('https://v2ex.com/t/123456', 'v2ex', 'topicPathPattern'), true);
    assert.equal(isUrlMatchedBySiteRule('https://v2ex.com/go/foo', 'v2ex', 'topicPathPattern'), false);
    assert.equal(isUrlMatchedBySiteRule('https://linux.do/t/topic-name/12345', 'linuxdo', 'topicPathPattern'), true);
    assert.equal(isUrlMatchedBySiteRule('https://linux.do/t/topic-name/12345/6', 'linuxdo', 'topicPathPattern'), true);
    assert.equal(isUrlMatchedBySiteRule('https://linux.do/t/topic-name', 'linuxdo', 'topicPathPattern'), false);
    assert.equal(isUrlMatchedBySiteRule('https://www.middlefun.com/posts/abc/def', 'middlefun', 'postPathPattern'), true);
    assert.equal(isUrlMatchedBySiteRule('https://www.middlefun.com/posts/abc', 'middlefun', 'postPathPattern'), false);
    assert.equal(isUrlMatchedBySiteRule('https://devs.you/posts/2136276135131652097', 'devsyou', 'topicPathPattern'), true);
    assert.equal(isUrlMatchedBySiteRule('https://devs.you/posts/create', 'devsyou', 'topicPathPattern'), false);
});

test('quick preview site resolution falls back to 2libra for non-topic pages', () => {
    assert.equal(resolveQuickPreviewSiteKey('https://v2ex.com/t/123'), 'v2ex');
    assert.equal(resolveQuickPreviewSiteKey('https://v2ex.com/'), '2libra');
    assert.equal(resolveQuickPreviewSiteKey('https://www.middlefun.com/posts/a/b'), 'middlefun');
    assert.equal(resolveQuickPreviewSiteKey('https://linux.do/t/name/123/4'), 'linuxdo');
    assert.equal(resolveQuickPreviewSiteKey('https://devs.you/posts/2136276135131652097'), 'devsyou');
    assert.equal(resolveQuickPreviewSiteKey('https://devs.you/home'), '2libra');
    assert.equal(resolveQuickPreviewSiteKey('https://example.com/t/1'), '2libra');
});

test('filter values support comma, Chinese comma and newline separators', () => {
    assert.deepEqual(
        parseFilterValues('推广, promotions\n 送码， 中转站 \n\n'),
        ['推广', 'promotions', '送码', '中转站']
    );
    assert.deepEqual(parseFilterValues(null), []);
    assert.deepEqual(parseFilterValues(''), []);
});

test('V2EX filter evaluates channel and title rules independently and combined', () => {
    const base = {
        channelTokens: ['推广', 'promotions'],
        titleText: '这是一个中转站广告',
        blockedChannels: ['promotions'],
        titleKeywords: ['中转站']
    };

    assert.equal(evaluateV2exFilter({}), false);
    assert.equal(evaluateV2exFilter({ ...base, titleKeywords: [] }), true);
    assert.equal(evaluateV2exFilter({ ...base, blockedChannels: [] }), true);
    assert.equal(evaluateV2exFilter({ ...base, relation: 'and' }), true);
    assert.equal(evaluateV2exFilter({ ...base, relation: 'or' }), true);
    assert.equal(evaluateV2exFilter({
        ...base,
        titleText: '普通帖子',
        relation: 'and'
    }), false);
    assert.equal(evaluateV2exFilter({
        ...base,
        titleText: '普通帖子',
        relation: 'or'
    }), true);
    assert.equal(evaluateV2exFilter({
        ...base,
        blockedChannels: ['推广'],
        titleText: '普通帖子',
        relation: 'or'
    }), true);
    assert.equal(evaluateV2exFilter({
        ...base,
        channelTokens: [],
        blockedChannels: ['推广'],
        titleKeywords: [],
        relation: 'and'
    }), false);
});

test('settings schema covers every configured site setting', () => {
    const definitionKeys = Object.keys(SETTING_DEFINITIONS_BY_KEY);
    assert.equal(definitionKeys.length, SETTING_DEFINITIONS.length);
    assert.deepEqual(Object.keys(DEFAULT_SETTINGS).sort(), definitionKeys.slice().sort());

    SITE_CONFIG_LIST.forEach(siteConfig => {
        assert.ok(getSettingDefinitionsForSite(siteConfig.key).length > 0);
        Object.values(siteConfig.settings).forEach(settingKey => {
            assert.ok(SETTING_DEFINITIONS_BY_KEY[settingKey], `missing definition for ${settingKey}`);
            assert.equal(SETTING_DEFINITIONS_BY_KEY[settingKey].site, siteConfig.key);
        });
    });

    SETTING_DEFINITIONS.forEach(definition => {
        assert.ok(SITE_CONFIGS[definition.site], `unknown site ${definition.site}`);
        assert.ok(Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, definition.key));
        assert.ok(typeof definition.onChange === 'string' && definition.onChange.length > 0);
    });
});
