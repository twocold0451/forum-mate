// Shared configuration and pure site helpers.
// This file must stay free of DOM side effects so build scripts and tests can load it in Node.

const CONFIG = Object.freeze({
    version: '__FORUMMATE_VERSION__',
    btnText: '快速查看',
    modalId: 'forummate-quick-view-modal',
    iframeId: 'forummate-quick-view-iframe',
    settingsModalId: 'forummate-settings-modal',
    settingsButtonId: 'forummate-settings-button',
    feedbackUrl: 'https://github.com/twocold0451/forum-mate/discussions/1',
    appreciationUrl: 'https://github.com/twocold0451/forum-mate#赞赏支持',
    appreciationImageDataUrl: '__FORUMMATE_APPRECIATION_IMAGE_DATA_URL__'
});

const NOTIFICATIONS_MODAL_ID = 'notifications-modal';
const MODAL_Z_INDEX_BASE = 1100;
const TOP_BUTTON_HORIZONTAL_OFFSET = 12;
const FRAME_ESCAPE_HANDLER_PROP = '__forummateEscapeHandler';

const DEFAULT_SITE_KEY = '2libra';
const DEFAULT_MODAL_WIDTH_PERCENT = 80;

const SITE_CONFIGS = Object.freeze({
    '2libra': Object.freeze({
        key: '2libra',
        displayName: '2libra',
        domains: Object.freeze(['2libra.com']),
        settings: Object.freeze({
            titleQuickView: 'clickTitleQuickView',
            backToTop: 'showBackToTopButton',
            modalWidth: 'quickViewModalWidth'
        }),
        features: Object.freeze({
            lazyListItemProcessing: true,
            listQuickButtonEnabled: true,
            previewHidePromotions: true,
            previewUse2LibraLikeScrollMode: true,
            notificationsQuickView: true,
            v2exTopicFilter: false,
            backToTopUseTallestCardFallback: true
        }),
        selectors: Object.freeze({
            backToTopAnchors: Object.freeze(['[data-main-left="true"]', 'main .flex-1', '.flex-1'])
        }),
        styles: Object.freeze({
            transparentBgFallback: ''
        })
    }),
    'middlefun': Object.freeze({
        key: 'middlefun',
        displayName: 'middlefun',
        domains: Object.freeze(['middlefun.com']),
        settings: Object.freeze({
            titleQuickView: 'middlefunClickTitleQuickView',
            backToTop: 'middlefunShowBackToTopButton',
            modalWidth: 'middlefunQuickViewModalWidth'
        }),
        features: Object.freeze({
            lazyListItemProcessing: true,
            listQuickButtonEnabled: false,
            previewHidePromotions: true,
            previewUse2LibraLikeScrollMode: true,
            notificationsQuickView: false,
            v2exTopicFilter: false,
            backToTopUseTallestCardFallback: false
        }),
        selectors: Object.freeze({
            backToTopAnchors: Object.freeze(['div.lg\\:col-span-7.pb-12', '.lg\\:col-span-7.pb-12'])
        }),
        urlRules: Object.freeze({
            previewPathPattern: /^\/posts\/[^/]+\/[^/]+$/i,
            postPathPattern: /^\/posts\/[^/]+\/[^/]+$/i
        }),
        styles: Object.freeze({
            transparentBgFallback: ''
        })
    }),
    'v2ex': Object.freeze({
        key: 'v2ex',
        displayName: 'V2EX',
        domains: Object.freeze(['v2ex.com']),
        settings: Object.freeze({
            titleQuickView: 'v2exClickTitleQuickView',
            backToTop: 'v2exShowBackToTopButton',
            modalWidth: 'v2exQuickViewModalWidth'
        }),
        features: Object.freeze({
            lazyListItemProcessing: false,
            listQuickButtonEnabled: false,
            previewHidePromotions: false,
            previewUse2LibraLikeScrollMode: false,
            notificationsQuickView: false,
            v2exTopicFilter: true,
            backToTopUseTallestCardFallback: false
        }),
        selectors: Object.freeze({
            backToTopAnchors: Object.freeze(['#Main .box', 'div.box', '.box'])
        }),
        urlRules: Object.freeze({
            previewPathPattern: /^\/t\/\d+$/,
            topicPathPattern: /^\/t\/\d+$/
        }),
        styles: Object.freeze({
            transparentBgFallback: '#f5f5f5'
        })
    }),
    'linuxdo': Object.freeze({
        key: 'linuxdo',
        displayName: 'linux.do',
        domains: Object.freeze(['linux.do']),
        settings: Object.freeze({
            titleQuickView: 'linuxdoClickTitleQuickView',
            backToTop: 'linuxdoShowBackToTopButton',
            modalWidth: 'linuxdoQuickViewModalWidth'
        }),
        features: Object.freeze({
            lazyListItemProcessing: false,
            listQuickButtonEnabled: false,
            previewHidePromotions: false,
            previewUse2LibraLikeScrollMode: false,
            notificationsQuickView: false,
            v2exTopicFilter: false,
            backToTopUseTallestCardFallback: false
        }),
        selectors: Object.freeze({
            backToTopAnchors: Object.freeze(['.topic-list', '.topic-body', '#main-outlet'])
        }),
        urlRules: Object.freeze({
            previewPathPattern: /^\/t\/[^/]+\/\d+(?:\/\d+)?$/i,
            topicPathPattern: /^\/t\/[^/]+\/\d+(?:\/\d+)?$/i
        }),
        styles: Object.freeze({
            transparentBgFallback: '#f6f7f9'
        })
    }),
    'devsyou': Object.freeze({
        key: 'devsyou',
        displayName: 'devs.you',
        domains: Object.freeze(['devs.you']),
        settings: Object.freeze({
            titleQuickView: 'devsyouClickTitleQuickView',
            backToTop: 'devsyouShowBackToTopButton',
            modalWidth: 'devsyouQuickViewModalWidth'
        }),
        features: Object.freeze({
            lazyListItemProcessing: false,
            listQuickButtonEnabled: false,
            previewHidePromotions: false,
            previewUse2LibraLikeScrollMode: false,
            notificationsQuickView: false,
            v2exTopicFilter: false,
            backToTopUseTallestCardFallback: false
        }),
        selectors: Object.freeze({
            backToTopAnchors: Object.freeze([
                'main[class*="lg:col-span-8"]',
                '[data-testid="post-detail-canvas"] section.min-w-0',
                '[data-shell-scroll="true"]',
                'main[data-testid="shell-main-sheet"]'
            ])
        }),
        urlRules: Object.freeze({
            previewPathPattern: /^\/posts\/\d+$/i,
            topicPathPattern: /^\/posts\/\d+$/i
        }),
        styles: Object.freeze({
            transparentBgFallback: '#F2F3F6'
        })
    })
});

const SITE_CONFIG_LIST = Object.freeze(Object.values(SITE_CONFIGS));
const QUICK_VIEW_MODAL_WIDTH_SETTING_KEYS = Object.freeze(
    SITE_CONFIG_LIST
        .map(siteConfig => siteConfig.settings ? siteConfig.settings.modalWidth : '')
        .filter(Boolean)
);

function isQuickViewModalWidthSettingKey(settingKey) {
    return QUICK_VIEW_MODAL_WIDTH_SETTING_KEYS.includes(settingKey);
}

function normalizeModalWidthPercent(value, fallbackValue = DEFAULT_MODAL_WIDTH_PERCENT) {
    const parsedValue = Number(String(value ?? '').replace('%', '').trim());
    if (!Number.isFinite(parsedValue)) {
        return fallbackValue;
    }
    const roundedValue = Math.round(parsedValue);
    return Math.min(90, Math.max(60, roundedValue));
}

function isDomainOrSubdomain(hostname, domain) {
    const normalizedHostname = String(hostname || '').toLowerCase();
    const normalizedDomain = String(domain || '').toLowerCase();
    return normalizedHostname === normalizedDomain || normalizedHostname.endsWith(`.${normalizedDomain}`);
}

function getSiteConfigByKey(siteKey) {
    return SITE_CONFIGS[siteKey] || null;
}

function getRuntimeLocationHref() {
    return typeof window !== 'undefined' && window.location
        ? window.location.href
        : 'https://localhost/';
}

function getRuntimeHostname() {
    return typeof window !== 'undefined' && window.location
        ? window.location.hostname
        : '';
}

function getSiteConfigByHostname(hostname = getRuntimeHostname()) {
    return SITE_CONFIG_LIST.find(siteConfig => {
        return siteConfig.domains.some(domain => isDomainOrSubdomain(hostname, domain));
    }) || null;
}

function getCurrentSiteConfig(hostname = getRuntimeHostname()) {
    return getSiteConfigByHostname(hostname);
}

function getCurrentSiteKey(hostname = getRuntimeHostname()) {
    const currentSiteConfig = getCurrentSiteConfig(hostname);
    return currentSiteConfig ? currentSiteConfig.key : 'unknown';
}

function isCurrentSiteFeatureEnabled(featureKey) {
    const currentSiteConfig = getCurrentSiteConfig() || getSiteConfigByKey(DEFAULT_SITE_KEY);
    return Boolean(currentSiteConfig && currentSiteConfig.features && currentSiteConfig.features[featureKey]);
}

function getSiteConfigFromUrl(url = getRuntimeLocationHref()) {
    try {
        const parsedUrl = new URL(url, getRuntimeLocationHref());
        return getSiteConfigByHostname(parsedUrl.hostname);
    } catch (error) {
        return getCurrentSiteConfig();
    }
}

function isUrlMatchedBySiteRule(url, siteKey, ruleKey) {
    try {
        const parsedUrl = new URL(url, getRuntimeLocationHref());
        const siteConfig = getSiteConfigByKey(siteKey);
        if (!siteConfig || !siteConfig.domains.some(domain => isDomainOrSubdomain(parsedUrl.hostname, domain))) {
            return false;
        }

        const pattern = siteConfig.urlRules ? siteConfig.urlRules[ruleKey] : null;
        if (!(pattern instanceof RegExp)) {
            return true;
        }

        return pattern.test(parsedUrl.pathname);
    } catch (error) {
        return false;
    }
}

function getTitleQuickViewSettingKeyForUrl(url, fallbackKey = 'clickTitleQuickView') {
    const siteConfig = getSiteConfigFromUrl(url);
    return siteConfig && siteConfig.settings ? siteConfig.settings.titleQuickView : fallbackKey;
}

function getQuickViewModalWidthSettingKeyForUrl(url, fallbackKey = 'quickViewModalWidth') {
    const siteConfig = getSiteConfigFromUrl(url);
    return siteConfig && siteConfig.settings ? siteConfig.settings.modalWidth : fallbackKey;
}

function getQuickViewModalWidthPercentForUrl(url, fallbackValue = DEFAULT_MODAL_WIDTH_PERCENT) {
    const widthSettingKey = getQuickViewModalWidthSettingKeyForUrl(url, 'quickViewModalWidth');
    return normalizeModalWidthPercent(Settings[widthSettingKey], fallbackValue);
}

function isEmbeddedFrame() {
    try {
        return window.self !== window.top;
    } catch (error) {
        return true;
    }
}

function isV2exTopicUrl(url) {
    return isUrlMatchedBySiteRule(url, 'v2ex', 'topicPathPattern');
}

function isLinuxDoTopicUrl(url) {
    return isUrlMatchedBySiteRule(url, 'linuxdo', 'topicPathPattern');
}

function resolveQuickPreviewSiteKey(url = getRuntimeLocationHref()) {
    try {
        const parsedUrl = new URL(url, getRuntimeLocationHref());
        const siteConfig = getSiteConfigByHostname(parsedUrl.hostname);
        if (!siteConfig) return DEFAULT_SITE_KEY;

        const previewPattern = siteConfig.urlRules ? siteConfig.urlRules.previewPathPattern : null;
        if (previewPattern instanceof RegExp && !previewPattern.test(parsedUrl.pathname)) {
            return DEFAULT_SITE_KEY;
        }

        return siteConfig.key;
    } catch (error) {
        return DEFAULT_SITE_KEY;
    }
}

function isTransparentColor(colorValue) {
    return !colorValue || colorValue === 'rgba(0, 0, 0, 0)' || colorValue === 'transparent';
}

if (typeof window === 'undefined' && typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CONFIG,
        NOTIFICATIONS_MODAL_ID,
        MODAL_Z_INDEX_BASE,
        TOP_BUTTON_HORIZONTAL_OFFSET,
        FRAME_ESCAPE_HANDLER_PROP,
        DEFAULT_SITE_KEY,
        DEFAULT_MODAL_WIDTH_PERCENT,
        SITE_CONFIGS,
        SITE_CONFIG_LIST,
        isQuickViewModalWidthSettingKey,
        normalizeModalWidthPercent,
        isDomainOrSubdomain,
        getSiteConfigByKey,
        getSiteConfigByHostname,
        getCurrentSiteConfig,
        getCurrentSiteKey,
        isCurrentSiteFeatureEnabled,
        getSiteConfigFromUrl,
        isUrlMatchedBySiteRule,
        getTitleQuickViewSettingKeyForUrl,
        getQuickViewModalWidthSettingKeyForUrl,
        getQuickViewModalWidthPercentForUrl,
        isEmbeddedFrame,
        isV2exTopicUrl,
        isLinuxDoTopicUrl,
        resolveQuickPreviewSiteKey,
        isTransparentColor
    };
}
