// Quick preview modal and per-site preview frame behavior.

function refreshActiveQuickViewModalWidth() {
    const modal = document.getElementById(CONFIG.modalId);
    if (!modal || !modal.classList.contains('active')) return;

    const activeSiteKey = modal.dataset.forummateSite || getCurrentSiteKey();
    const activeSiteConfig = getSiteConfigByKey(activeSiteKey);
    const widthSettingKey = activeSiteConfig && activeSiteConfig.settings
        ? activeSiteConfig.settings.modalWidth
        : 'quickViewModalWidth';
    const widthPercent = normalizeModalWidthPercent(Settings[widthSettingKey], DEFAULT_MODAL_WIDTH_PERCENT);
    modal.style.setProperty('--forummate-modal-width', widthPercent + '%');
}

    function createModal() {
        if (document.getElementById(CONFIG.modalId)) return;

        // Pick a random loading animation and text
        const { animation, text } = getRandomLoadingContent();

        const modal = document.createElement('div');
        modal.id = CONFIG.modalId;
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <span class="modal-title">快速查看</span>
                    <div class="modal-actions">
                        <button class="btn-go-thread">进入帖子 ↗</button>
                        <button class="btn-close-large">关闭</button>
                    </div>
                </div>

                <!-- Loading placeholder -->
                <div class="forummate-modal-loading" id="modal-loading">
                    <div class="loading-content">
                        ${animation.html}
                        <p class="loading-text">${text}</p>
                    </div>
                </div>

                <iframe id="${CONFIG.iframeId}" src=""></iframe>
            </div>
        `;

        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        // Bind close button
        modal.querySelector('.btn-close-large').addEventListener('click', closeModal);

        document.body.appendChild(modal);
    }

    function apply2LibraLikePreviewScrollMode(doc) {
        if (!doc) return;

        const mainContent = doc.querySelector('[data-main-left="true"]');
        if (mainContent) {
            doc.documentElement.style.setProperty('overflow', 'hidden', 'important');
            doc.body.style.setProperty('overflow', 'hidden', 'important');
            mainContent.style.setProperty('overflow-y', 'auto', 'important');
            mainContent.style.setProperty('overflow-x', 'hidden', 'important');
            return;
        }

        // Fallback for compatible sites without [data-main-left="true"] (e.g. middlefun)
        const fallbackContent = doc.querySelector('main, [role="main"], .container');
        if (fallbackContent) {
            doc.documentElement.style.setProperty('overflow', 'hidden', 'important');
            doc.body.style.setProperty('overflow', 'hidden', 'important');
            fallbackContent.style.setProperty('overflow-y', 'auto', 'important');
            fallbackContent.style.setProperty('overflow-x', 'hidden', 'important');
        } else {
            doc.documentElement.style.setProperty('overflow-y', 'auto', 'important');
            doc.documentElement.style.setProperty('overflow-x', 'hidden', 'important');
            doc.body.style.setProperty('overflow-y', 'auto', 'important');
            doc.body.style.setProperty('overflow-x', 'hidden', 'important');
        }
    }
    function bindEscapeKeyForIframe(iframe, closeHandler) {
        if (!iframe || typeof closeHandler !== 'function') return;

        try {
            const iframeWindow = iframe.contentWindow;
            if (!iframeWindow || typeof iframeWindow.addEventListener !== 'function') return;

            unbindEscapeKeyForIframe(iframe);
            const handleEscape = event => {
                if (event.key !== 'Escape') return;
                event.preventDefault();
                event.stopPropagation();
                closeHandler();
            };

            iframeWindow.addEventListener('keydown', handleEscape, true);
            iframe[FRAME_ESCAPE_HANDLER_PROP] = handleEscape;
        } catch (error) {
            // Ignore cross-origin iframe access errors.
        }
    }
    function unbindEscapeKeyForIframe(iframe) {
        if (!iframe) return;
        const existingHandler = iframe[FRAME_ESCAPE_HANDLER_PROP];
        if (!existingHandler) return;

        try {
            const iframeWindow = iframe.contentWindow;
            if (iframeWindow && typeof iframeWindow.removeEventListener === 'function') {
                iframeWindow.removeEventListener('keydown', existingHandler, true);
            }
        } catch (error) {
            // Ignore cleanup errors on iframe teardown.
        }

        delete iframe[FRAME_ESCAPE_HANDLER_PROP];
    }

    function isQuickPreviewFrameReady(doc, previewSiteKey, previewSiteConfig) {
        if (!doc || !doc.head || !doc.body) return false;

        if (previewSiteKey === '2libra') {
            return Boolean(doc.querySelector('[data-main-left="true"]'));
        }

        if (previewSiteKey === 'middlefun' && previewSiteConfig && previewSiteConfig.features && previewSiteConfig.features.previewUse2LibraLikeScrollMode) {
            return Boolean(doc.querySelector('main, [role="main"], .container'));
        }

        if (previewSiteKey === 'devsyou') {
            return Boolean(doc.querySelector('#post-detail-title, [data-post-content="true"]'));
        }

        return true;
    }

    function initializeQuickPreviewFrame(iframe, url, bg, previewSiteKey, previewSiteConfig, loadingEl) {
        if (!iframe || iframe.dataset.forummatePreviewInitialized === 'true') return true;

        try {
            const doc = iframe.contentDocument;
            const win = iframe.contentWindow;
            if (!isQuickPreviewFrameReady(doc, previewSiteKey, previewSiteConfig) || !win) return false;

            const styleId = 'forummate-quick-preview-style';
            let style = doc.getElementById(styleId);
            if (!style) {
                const css = getQuickPreviewFrameCss(url, bg);
                style = doc.createElement('style');
                style.id = styleId;
                style.textContent = css;
                doc.head.appendChild(style);
            }

            if (previewSiteKey === 'v2ex') {
                hideV2exPreviewChrome(doc);
            }

            if (previewSiteConfig && previewSiteConfig.features && previewSiteConfig.features.previewHidePromotions) {
                const hidePreviewPromoCards = () => {
                    doc.querySelectorAll('img[src*="/promotion/"]').forEach(image => {
                        const promoCard = image.closest('.card.card-border.cursor-pointer') || image.closest('[role="link"][tabindex="0"]')?.closest('.card.card-border');
                        if (promoCard) {
                            promoCard.style.display = 'none';
                        }
                    });
                };

                hidePreviewPromoCards();
                if (!iframe.__forummatePreviewPromoObserver) {
                    const schedulePromoHide = createFrameScheduler(hidePreviewPromoCards);
                    const previewPromoObserver = new MutationObserver(mutations => {
                        if (hasAddedElementNodes(mutations)) {
                            schedulePromoHide();
                        }
                    });
                    previewPromoObserver.observe(doc.body, { childList: true, subtree: true });
                    iframe.__forummatePreviewPromoObserver = previewPromoObserver;
                }
            }

            if (previewSiteConfig && previewSiteConfig.features && previewSiteConfig.features.previewUse2LibraLikeScrollMode) {
                apply2LibraLikePreviewScrollMode(doc);
            }

            if (previewSiteKey === 'linuxdo') {
                const removeLinuxDoSidebarWrapper = () => {
                    doc.querySelectorAll('.sidebar-wrapper').forEach(sidebarWrapper => {
                        if (sidebarWrapper.querySelector('.topic-map')) {
                            return;
                        }

                        const parentElement = sidebarWrapper.parentElement;
                        const parentClassName = parentElement && typeof parentElement.className === 'string'
                            ? parentElement.className
                            : '';
                        const shouldRemoveParent = parentElement
                            && /sidebar-(container|column)|\bsidebar\b/i.test(parentClassName)
                            && !parentElement.querySelector('.topic-map');

                        if (shouldRemoveParent) {
                            parentElement.remove();
                        } else {
                            sidebarWrapper.remove();
                        }
                    });

                    const mainOutletWrapper = doc.querySelector('#main-outlet-wrapper');
                    if (mainOutletWrapper) {
                        mainOutletWrapper.style.setProperty('grid-template-areas', '"content timeline" "below-content timeline"', 'important');
                        mainOutletWrapper.style.setProperty('grid-template-columns', 'minmax(0, 1fr) 220px', 'important');
                        mainOutletWrapper.style.setProperty('gap', '16px', 'important');
                        mainOutletWrapper.style.setProperty('padding-left', '0', 'important');
                        mainOutletWrapper.style.setProperty('align-items', 'start', 'important');
                    }
                };

                removeLinuxDoSidebarWrapper();
                if (!iframe.__forummateLinuxDoSidebarObserver) {
                    const scheduleSidebarCleanup = createFrameScheduler(removeLinuxDoSidebarWrapper);
                    const linuxDoSidebarObserver = new MutationObserver(mutations => {
                        if (hasAddedElementNodes(mutations)) {
                            scheduleSidebarCleanup();
                        }
                    });
                    linuxDoSidebarObserver.observe(doc.body, { childList: true, subtree: true });
                    iframe.__forummateLinuxDoSidebarObserver = linuxDoSidebarObserver;
                }
            }

            function scrollToTop() {
                console.log('ForumMate Script: Loaded and running...');
                const mainContent = doc.querySelector('[data-main-left="true"], [data-shell-scroll="true"]');
                if (mainContent) {
                    mainContent.scrollTop = 0;
                } else {
                    doc.documentElement.scrollTop = 0;
                }
            }

            if (!win.__forummateHistoryPatched) {
                const originalPushState = win.history.pushState;
                win.history.pushState = function(state, title, nextUrl) {
                    console.log('ForumMate Script: Loaded and running...');
                    originalPushState.apply(this, arguments);
                    scrollToTop();
                };

                const originalReplaceState = win.history.replaceState;
                win.history.replaceState = function(state, title, nextUrl) {
                    originalReplaceState.apply(this, arguments);
                    scrollToTop();
                };

                win.addEventListener('popstate', scrollToTop, true);
                win.__forummateHistoryPatched = true;
            }

            bindEscapeKeyForIframe(iframe, closeModal);
            iframe.dataset.forummatePreviewInitialized = 'true';
            if (loadingEl) loadingEl.style.display = 'none';
            iframe.style.opacity = '1';
            return true;
        } catch (error) {
            return false;
        }
    }

    function normalizePreviewUrlForSameOrigin(url) {
        try {
            const parsedUrl = new URL(url, window.location.href);
            const targetSite = getSiteConfigByHostname(parsedUrl.hostname);
            const currentSite = getCurrentSiteConfig();
            if (targetSite && currentSite && targetSite.key === currentSite.key && parsedUrl.origin !== window.location.origin) {
                return `${window.location.origin}${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
            }
            return parsedUrl.href;
        } catch (error) {
            return url;
        }
    }

    function openModal(url, title) {
        createModal();
        const modal = document.getElementById(CONFIG.modalId);
        const originalUrl = url;
        const previewUrl = normalizePreviewUrlForSameOrigin(url);

        // Resolve page background dynamically to avoid transparent modal issues
        const previewSiteKey = resolveQuickPreviewSiteKey(previewUrl);
        const previewSiteConfig = getSiteConfigByKey(previewSiteKey) || getSiteConfigByKey('2libra');
        let bg = window.getComputedStyle(document.body).backgroundColor;
        if (isTransparentColor(bg)) {
            bg = window.getComputedStyle(document.documentElement).backgroundColor;
        }

        const transparentBgFallback = previewSiteConfig && previewSiteConfig.styles
            ? previewSiteConfig.styles.transparentBgFallback
            : '';
        if (transparentBgFallback && isTransparentColor(bg)) {
            bg = transparentBgFallback;
        }

        modal.style.setProperty('--forummate-dynamic-bg', bg);
        modal.dataset.forummateSite = previewSiteKey;
        const modalWidthPercent = getQuickViewModalWidthPercentForUrl(previewUrl, DEFAULT_MODAL_WIDTH_PERCENT);
        modal.style.setProperty('--forummate-modal-width', String(modalWidthPercent) + '%');

        const iframe = document.getElementById(CONFIG.iframeId);
        const titleEl = modal.querySelector('.modal-title');
        const goBtn = modal.querySelector('.btn-go-thread');
        const loadingEl = document.getElementById('modal-loading');

        // Refresh loading animation and text
        if (loadingEl) {
            const { animation, text } = getRandomLoadingContent();
            const loadingContent = loadingEl.querySelector('.loading-content');
            if (loadingContent) {
                loadingContent.innerHTML = `${animation.html}<p class="loading-text">${text}</p>`;
            }
        }

        // Show the loading placeholder before the iframe content is ready
        if (loadingEl) loadingEl.style.display = 'flex';
        iframe.style.backgroundColor = bg;
        iframe.style.opacity = '0';
        iframe.dataset.forummatePreviewInitialized = 'false';
        unbindEscapeKeyForIframe(iframe);

        if (iframe.__forummatePreviewPromoObserver) {
            iframe.__forummatePreviewPromoObserver.disconnect();
            delete iframe.__forummatePreviewPromoObserver;
        }
        if (iframe.__forummateLinuxDoSidebarObserver) {
            iframe.__forummateLinuxDoSidebarObserver.disconnect();
            delete iframe.__forummateLinuxDoSidebarObserver;
        }
        if (iframe.__forummateInitTimer) {
            clearInterval(iframe.__forummateInitTimer);
            delete iframe.__forummateInitTimer;
        }
        if (iframe.__forummateDomReadyHandler) {
            iframe.removeEventListener('load', iframe.__forummateDomReadyHandler, true);
            delete iframe.__forummateDomReadyHandler;
        }

        const tryInitialize = () => initializeQuickPreviewFrame(iframe, previewUrl, bg, previewSiteKey, previewSiteConfig, loadingEl);
        iframe.__forummateDomReadyHandler = () => {
            if (tryInitialize() && iframe.__forummateInitTimer) {
                clearInterval(iframe.__forummateInitTimer);
                delete iframe.__forummateInitTimer;
                return;
            }

            // V2EX cleans its preview chrome from inside the iframe, so a
            // cross-origin preview can be revealed without waiting for timeout.
            if (previewSiteKey === 'v2ex' && !iframe.contentDocument) {
                window.setTimeout(() => {
                    if (!iframe.__forummateInitTimer) return;
                    if (loadingEl) loadingEl.style.display = 'none';
                    iframe.style.opacity = '1';
                    clearInterval(iframe.__forummateInitTimer);
                    delete iframe.__forummateInitTimer;
                }, 500);
            }
        };

        iframe.addEventListener('load', iframe.__forummateDomReadyHandler, true);
        iframe.__forummateInitTimer = window.setInterval(() => {
            if (tryInitialize()) {
                clearInterval(iframe.__forummateInitTimer);
                delete iframe.__forummateInitTimer;
            }
        }, 80);
        window.setTimeout(() => {
            if (!iframe.__forummateInitTimer) return;

            if (tryInitialize()) {
                clearInterval(iframe.__forummateInitTimer);
                delete iframe.__forummateInitTimer;
                return;
            }

            // 超时兜底：避免一直转圈，但仍优先走已注入样式后的展示。
            if (loadingEl) loadingEl.style.display = 'none';
            iframe.style.opacity = '1';
            clearInterval(iframe.__forummateInitTimer);
            delete iframe.__forummateInitTimer;
        }, 15000);

        iframe.src = previewUrl;
        titleEl.textContent = title || '快速查看';

        // Bind the open-thread action
        goBtn.onclick = () => {
            window.location.href = originalUrl;
        };

        modal.classList.add('active');
        syncBodyScrollLock();
    }

    function closeModal() {
        const modal = document.getElementById(CONFIG.modalId);
        const iframe = document.getElementById(CONFIG.iframeId);
        if (modal) {
            modal.classList.remove('active');
            unbindEscapeKeyForIframe(iframe);
            if (iframe.__forummatePreviewPromoObserver) {
                iframe.__forummatePreviewPromoObserver.disconnect();
                delete iframe.__forummatePreviewPromoObserver;
            }
            if (iframe.__forummateLinuxDoSidebarObserver) {
                iframe.__forummateLinuxDoSidebarObserver.disconnect();
                delete iframe.__forummateLinuxDoSidebarObserver;
            }
            if (iframe.__forummateInitTimer) {
                clearInterval(iframe.__forummateInitTimer);
                delete iframe.__forummateInitTimer;
            }
            if (iframe.__forummateDomReadyHandler) {
                iframe.removeEventListener('load', iframe.__forummateDomReadyHandler, true);
                delete iframe.__forummateDomReadyHandler;
            }
            iframe.dataset.forummatePreviewInitialized = 'false';
            iframe.src = '';
            syncBodyScrollLock();
        }
    }

    function get2LibraQuickPreviewFrameCss(bg) {
        return `
            header, .navbar, aside:not(.EmojiPickerReact), .menu:not(.dropdown-left), [role="banner"], [role="contentinfo"], footer.footer-center { display: none !important; }
            div.breadcrumbs.text-sm.overflow-visible { display: none !important; }
            [data-main-left="true"] {
                position: fixed !important;
                top: 0 !important;
                left: 0 !important;
                width: 100vw !important;
                height: 100vh !important;
                z-index: 900 !important;
                background: var(--base-100, ${bg}) !important;
                overflow-y: auto !important;
                overflow-x: hidden !important;
                padding: 0 20px 20px 20px !important;
                margin: 0 !important;
                border: none !important;
                box-sizing: border-box !important;
            }
            .EmojiPickerReact { z-index: 900 !important; }
            .medium-zoom-overlay { z-index: 900 !important; }
            body, html { overflow: hidden !important; }
        `;
    }

    function getMiddlefunQuickPreviewFrameCss(bg) {
        return `
            ${get2LibraQuickPreviewFrameCss(bg)}
            div.lg\\:col-span-3.mt-6.pb-12,
            .lg\\:col-span-3.mt-6.pb-12,
            [class*="lg:col-span-3"][class*="mt-6"][class*="pb-12"] {
                display: none !important;
            }
            footer,
            footer.footer-center,
            .footer-horizontal,
            [role="contentinfo"] {
                display: none !important;
            }
            body, html { overflow-y: auto !important; overflow-x: hidden !important; }
        `;
    }

    function getV2exQuickPreviewFrameCss(bg) {
        return `
            #Top,
            #Bottom,
            #Rightbar,
            .dock_area,
            .site-nav,
            body > header,
            body > footer,
            #Wrapper > #Top,
            #Wrapper > #Bottom,
            #Wrapper > #Rightbar {
                display: none !important;
            }
            html, body {
                background: ${bg} !important;
                overflow-y: auto !important;
            }
            #Wrapper {
                background: ${bg} !important;
                min-width: 0 !important;
                padding: 16px 0 24px !important;
            }
            #Wrapper > .content,
            .content {
                width: min(1080px, calc(100vw - 32px)) !important;
                max-width: none !important;
                margin: 0 auto !important;
                box-sizing: border-box !important;
            }
            #Main,
            #Leftbar {
                float: none !important;
            }
            #Main {
                width: 100% !important;
                max-width: none !important;
                margin: 0 auto !important;
            }
            #Leftbar {
                max-width: none !important;
                margin: 0 !important;
                padding: 0 !important;
            }
            .box,
            .cell,
            .inner {
                max-width: 100% !important;
                box-sizing: border-box !important;
            }
            .box { border-radius: 12px !important; }
        `;
    }

    function hideV2exPreviewChrome(doc) {
        if (!doc) return;
        doc.querySelectorAll('#Top, #Bottom, #Rightbar, .dock_area, .site-nav, body > header, body > footer, #Wrapper > #Top, #Wrapper > #Bottom, #Wrapper > #Rightbar').forEach(element => {
            element.style.setProperty('display', 'none', 'important');
        });
    }

    function initializeV2exEmbeddedPreview() {
        const siteConfig = getSiteConfigByKey('v2ex');
        let bg = window.getComputedStyle(document.body).backgroundColor;
        if (isTransparentColor(bg)) {
            bg = window.getComputedStyle(document.documentElement).backgroundColor;
        }
        const fallbackBg = siteConfig && siteConfig.styles ? siteConfig.styles.transparentBgFallback : '';
        if (fallbackBg && isTransparentColor(bg)) {
            bg = fallbackBg;
        }
        if (!bg || isTransparentColor(bg)) {
            bg = '#f5f5f5';
        }

        let style = document.getElementById('forummate-quick-preview-style');
        if (!style) {
            style = document.createElement('style');
            style.id = 'forummate-quick-preview-style';
            style.textContent = getV2exQuickPreviewFrameCss(bg);
            document.head.appendChild(style);
        }

        hideV2exPreviewChrome(document);
    }

    function getLinuxDoQuickPreviewFrameCss(bg) {
        return `
            .d-header,
            .d-header-wrap,
            .navigation-container,
            .post-notice,
            .topic-above-posts,
            .topic-below-posts-outlet,
            .footer-nav,
            .list-controls,
            .sidebar-wrapper,
            .powered-by-discourse {
                display: none !important;
            }
            html, body { background: ${bg} !important; overflow-y: auto !important; }
            body { min-width: 0 !important; }
            body.has-sidebar-page {
                --d-sidebar-width: 0 !important;
                --d-main-content-gap: 16px !important;
            }
            #main-outlet-wrapper,
            body.has-sidebar-page #main-outlet-wrapper {
                grid-template-areas: "content timeline" "below-content timeline" !important;
                grid-template-columns: minmax(0, 1fr) 220px !important;
                grid-template-rows: 1fr auto !important;
                gap: 16px !important;
                padding-left: 0 !important;
                align-items: start !important;
            }
            #main-outlet {
                width: min(1120px, calc(100vw - 32px)) !important;
                max-width: none !important;
                margin: 0 auto !important;
                padding: 16px 0 24px !important;
            }
            .topic-map {
                display: block !important;
                grid-area: timeline !important;
                position: sticky !important;
                top: 16px !important;
                align-self: start !important;
                max-height: calc(100vh - 32px) !important;
                overflow: auto !important;
            }
            .topic-footer-main-buttons {
                display: flex !important;
                flex-wrap: wrap !important;
                gap: 8px !important;
            }
            .topic-list,
            .topic-list-body,
            .topic-post,
            .topic-body,
            .topic-area,
            .posts-wrapper {
                max-width: 100% !important;
                box-sizing: border-box !important;
            }
            @media (max-width: 900px) {
                #main-outlet-wrapper,
                body.has-sidebar-page #main-outlet-wrapper {
                    grid-template-areas: "content" "timeline" "below-content" !important;
                    grid-template-columns: minmax(0, 1fr) !important;
                }
                .topic-map {
                    position: static !important;
                    max-height: none !important;
                }
            }
        `;
    }

    function getDevsYouQuickPreviewFrameCss(bg) {
        return `
            header[data-testid="shell-mobile-header"],
            header[data-testid="shell-desktop-header"],
            aside[data-testid="shell-left-dock"],
            nav[aria-label="移动端主导航"],
            [data-testid="s03-route-hairline"],
            .c02-read-header,
            section[data-testid="post-bottom-next-reads"] {
                display: none !important;
            }
            html, body { background: ${bg} !important; }
            [data-testid="shell-root"] {
                height: 100vh !important;
                min-height: 0 !important;
                overflow: hidden !important;
            }
            [data-shell-scroll="true"] {
                padding-bottom: 24px !important;
            }
            [data-testid="post-detail-canvas"] {
                min-height: 0 !important;
            }
            [data-testid="post-detail-canvas"] > div {
                padding-top: 20px !important;
                padding-bottom: 32px !important;
            }
        `;
    }

    function getQuickPreviewFrameCss(url, bg) {
        const previewSiteKey = resolveQuickPreviewSiteKey(url);
        const cssBuilderBySiteKey = {
            '2libra': get2LibraQuickPreviewFrameCss,
            'middlefun': getMiddlefunQuickPreviewFrameCss,
            'v2ex': getV2exQuickPreviewFrameCss,
            'linuxdo': getLinuxDoQuickPreviewFrameCss,
            'devsyou': getDevsYouQuickPreviewFrameCss
        };
        const cssBuilder = cssBuilderBySiteKey[previewSiteKey] || cssBuilderBySiteKey['2libra'];
        return cssBuilder(bg);
    }
