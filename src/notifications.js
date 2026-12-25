// Notifications quick-view modal and notification link behavior.

    function get2LibraNotificationsFrameCss(bg) {
        return `
            header, .navbar, aside, [role="banner"], [role="contentinfo"] { display: none !important; }
            .container { width: 100% !important; max-width: none !important; padding: 10px !important; }
            main { margin-top: 0 !important; }
            body { background: ${bg} !important; overflow-y: auto !important; }
            [data-right-sidebar="true"] { display: none !important; }
            .breadcrumbs { display: none !important; }
            .footer-horizontal { display: none !important; }
        `;
    }

    function createNotificationsModal() {
        if (document.getElementById(NOTIFICATIONS_MODAL_ID)) return;

        const modal = document.createElement('div');
        modal.id = NOTIFICATIONS_MODAL_ID;
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <span class="modal-title">快速查看</span>
                    <div class="modal-actions">
                        <button class="btn-back-notifications">返回通知</button>
                        <button class="btn-close">关闭</button>
                    </div>
                </div>
                <div class="forummate-modal-loading" id="notifications-modal-loading"></div>
                <iframe src=""></iframe>
            </div>
        `;

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeNotificationsModal();
            }
        });
        modal.querySelector('.btn-close').addEventListener('click', closeNotificationsModal);

        // Bind the return-to-notifications action
        modal.querySelector('.btn-back-notifications').addEventListener('click', () => {
             const iframe = modal.querySelector('iframe');
             iframe.src = '/notifications';
        });

        document.body.appendChild(modal);
    }

    function openNotificationsModal(url) {
        createNotificationsModal();
        const modal = document.getElementById(NOTIFICATIONS_MODAL_ID);

        let bg = window.getComputedStyle(document.body).backgroundColor;
        if (bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') {
            bg = window.getComputedStyle(document.documentElement).backgroundColor;
        }
        modal.style.setProperty('--forummate-dynamic-bg', bg);

        const iframe = modal.querySelector('iframe');
        const loading = modal.querySelector('#notifications-modal-loading');

        iframe.style.background = bg;
        iframe.style.opacity = '0';
        unbindEscapeKeyForIframe(iframe);

        // Show a random loading animation
        const { animation, text } = getRandomLoadingContent();
        loading.innerHTML = `
            <div class="loading-content">
                ${animation.html}
                <p class="loading-text">${text}</p>
            </div>
        `;
        loading.style.display = 'flex';

        iframe.src = url;

        modal.classList.add('active');
        syncBodyScrollLock();

        iframe.onload = () => {
            bindEscapeKeyForIframe(iframe, closeNotificationsModal);
            try {
                const doc = iframe.contentDocument;
                const css = get2LibraNotificationsFrameCss(bg);
                const style = doc.createElement('style');
                style.textContent = css;
                doc.head.appendChild(style);

                // Keep hiding the work-node list even after dynamic updates
                const hideWorkNodeList = () => {
                    const workNodeList = doc.querySelector('[role="work node list"]');
                    if (workNodeList && workNodeList.parentElement && workNodeList.parentElement.parentElement) {
                        const target = workNodeList.parentElement.parentElement;
                        if (target.style.display !== 'none') {
                            target.style.display = 'none';
                        }
                    }
                };

                // Run once immediately
                hideWorkNodeList();

                // Continue watching DOM changes
                const scheduleWorkNodeListHide = createFrameScheduler(hideWorkNodeList);
                const observer = new MutationObserver(mutations => {
                    if (hasAddedElementNodes(mutations)) {
                        scheduleWorkNodeListHide();
                    }
                });
                observer.observe(doc.body, { childList: true, subtree: true });

                // Reveal the iframe after loading finishes
                iframe.style.opacity = '1';
                loading.style.display = 'none';
            } catch (e) {
                iframe.style.opacity = '1';
                loading.style.display = 'none';
            }
        };
    }

    function closeNotificationsModal() {
        const modal = document.getElementById(NOTIFICATIONS_MODAL_ID);
        if (modal) {
            modal.classList.remove('active');
            const iframe = modal.querySelector('iframe');
            unbindEscapeKeyForIframe(iframe);
            iframe.src = '';
            syncBodyScrollLock();
        }
    }

    function updateNotificationLinkState() {
        const notificationLink = document.querySelector('a[href="/notifications"], a[href$="/notifications"]');
        if (notificationLink) {
            if (Settings.showQuickViewToast) {
                notificationLink.title = '点击快速查看通知';
                notificationLink.style.cursor = 'pointer';
            } else {
                notificationLink.title = '';
            }

            if (!notificationLink.dataset.notificationModalAdded) {
                notificationLink.dataset.notificationModalAdded = 'true';
                notificationLink.addEventListener('click', e => {
                    // Re-check the live setting so the toggle applies immediately
                    if (Settings.showQuickViewToast) {
                        // Respect Ctrl/Cmd-click and let the browser open a new tab
                        if (e.ctrlKey || e.metaKey) return;

                        e.preventDefault();
                        e.stopPropagation();
                        openNotificationsModal(notificationLink.href);
                    }
                });
            }
        }
    }

    function initializeNotificationQuickView() {
        if (!isCurrentSiteFeatureEnabled('notificationsQuickView')) return;

        updateNotificationLinkState();

        const scheduleUpdate = createFrameScheduler(updateNotificationLinkState);
        const observer = new MutationObserver(mutations => {
            if (hasAddedElementNodes(mutations)) {
                scheduleUpdate();
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }
