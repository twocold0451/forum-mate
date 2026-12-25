// Content-script initialization entry point.

function registerNativeSettingsMenu() {
    if (typeof ForumMateAdapter.registerMenuCommand !== 'function') return;

    ForumMateAdapter.registerMenuCommand('ForumMate 设置', () => {
        openSettingsModal();
    });
}

function handleGlobalEscapeKey(event) {
    if (handleSettingsModalEscapeKey(event)) return;
    if (event.key !== 'Escape') return;

    const notificationsModal = document.getElementById(NOTIFICATIONS_MODAL_ID);
    if (notificationsModal && notificationsModal.classList.contains('active')) {
        event.preventDefault();
        event.stopPropagation();
        closeNotificationsModal();
        return;
    }

    const quickViewModal = document.getElementById(CONFIG.modalId);
    if (quickViewModal && quickViewModal.classList.contains('active')) {
        event.preventDefault();
        event.stopPropagation();
        closeModal();
    }
}

function initializeForumMate() {
    console.log('ForumMate Script: Loaded and running... v' + CONFIG.version);

    const siteClass = 'forummate-site-' + getCurrentSiteKey();
    document.documentElement.classList.add(siteClass);

    // Preview iframes must not initialize the full content UI. V2EX needs
    // chrome cleanup inside the frame so it also works when the iframe is cross-origin.
    if (isEmbeddedFrame()) {
        if (getCurrentSiteKey() === 'v2ex') {
            initializeV2exEmbeddedPreview();
        }
        console.log('ForumMate Script: Skip initialization inside embedded preview iframe.');
        return;
    }

    injectBaseStyles();

    window.onForumMateSettingChanged = function(key, newValue) {
        const handler = getSettingChangeHandler(key);
        if (typeof handler === 'function') {
            handler(newValue, { silent: true, forceHandlers: true });
        }
    };

    document.addEventListener('keydown', handleGlobalEscapeKey, true);
    registerNativeSettingsMenu();
    initializeBackToTopButton();
    createSettingsModal();
    initializeNotificationQuickView();
    initializeTopicProcessing();
}

ForumMateAdapter.init(initializeForumMate);
