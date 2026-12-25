// Extension popup bootstrap: render only the shared settings UI.

ForumMateAdapter.init(function() {
    injectBaseStyles();

    document.addEventListener('keydown', event => {
        handleSettingsModalEscapeKey(event);
    }, true);

    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
        let hostname = null;
        const activeTab = tabs[0];
        if (activeTab && activeTab.url) {
            try {
                hostname = new URL(activeTab.url).hostname;
            } catch (error) {
                hostname = null;
            }
        }

        openSettingsModal(hostname);
    });
});
