// Back-to-top button logic.

    let topButton = null;

    function getCurrentBackToTopSettingKey() {
        const currentSiteConfig = getCurrentSiteConfig() || getSiteConfigByKey(DEFAULT_SITE_KEY);
        return currentSiteConfig && currentSiteConfig.settings ? currentSiteConfig.settings.backToTop : '';
    }

    function isBackToTopButtonEnabledForCurrentSite() {
        const settingKey = getCurrentBackToTopSettingKey();
        if (!settingKey) return false;
        return Boolean(Settings[settingKey]);
    }

    function hideTopButtonImmediately() {
        if (!topButton) return;
        topButton.classList.remove('visible');
        topButton.style.display = 'none';
    }

    function initializeBackToTopButton() {
        if (topButton) return;

        // 1. Create the button and mount it once
        topButton = document.createElement('button');
        topButton.id = 'custom-back-to-top';
        topButton.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 19V5M12 5L5 12M12 5L19 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        `;
        document.body.appendChild(topButton);

        // 2. Bind the scroll-to-top action
        topButton.addEventListener('click', () => {
            if (!isBackToTopButtonEnabledForCurrentSite()) return;

            window.scrollTo({ top: 0, behavior: 'smooth' });

            const scrollTargets = new Set();
            const anchorElement = getTopButtonAnchorElement();
            if (anchorElement) {
                scrollTargets.add(anchorElement);
                let current = anchorElement.parentElement;
                while (current && current !== document.body && current !== document.documentElement) {
                    if (isScrollableElement(current)) {
                        scrollTargets.add(current);
                    }
                    current = current.parentElement;
                }
            }
            if (lastScrollSource) {
                scrollTargets.add(lastScrollSource);
            }

            scrollTargets.forEach(target => {
                if (typeof target.scrollTo === 'function') {
                    target.scrollTo({ top: 0, behavior: 'smooth' });
                } else if (typeof target.scrollTop === 'number') {
                    target.scrollTop = 0;
                }
            });
        });

        window.addEventListener('scroll', throttledUpdater);
        document.addEventListener('scroll', throttledUpdater, true);
        window.addEventListener('resize', throttledUpdater);
        window.addEventListener('wheel', throttledUpdater, { passive: true });
        window.addEventListener('touchmove', throttledUpdater, { passive: true });
        document.addEventListener('keydown', throttledUpdater);
        setInterval(throttledUpdater, 800);
        setTimeout(refreshBackToTopButtonState, 500);
    }

    function queryFirstVisibleElement(selectors = []) {
        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element) {
                return element;
            }
        }
        return null;
    }

    function getTallestCardElement() {
        const cardCandidates = Array.from(document.querySelectorAll('ul.card'));
        if (!cardCandidates.length) {
            return null;
        }
        return cardCandidates.reduce((maxCard, currentCard) => {
            return currentCard.getBoundingClientRect().height > maxCard.getBoundingClientRect().height
                ? currentCard
                : maxCard;
        });
    }
    function isScrollableElement(element) {
        if (!element || element === document.body || element === document.documentElement) {
            return false;
        }

        const computedStyle = window.getComputedStyle(element);
        const overflowY = computedStyle ? computedStyle.overflowY : '';
        const supportsScroll = overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay';
        return supportsScroll && element.scrollHeight > element.clientHeight;
    }

    function getScrollableAncestorScrollTop(element) {
        let currentElement = element;
        while (currentElement && currentElement !== document.body && currentElement !== document.documentElement) {
            if (isScrollableElement(currentElement) && typeof currentElement.scrollTop === 'number') {
                return currentElement.scrollTop;
            }
            currentElement = currentElement.parentElement;
        }
        return 0;
    }

    function getCurrentPageScrollTop(anchorElement) {
        const baseScrollTop = Math.max(
            window.scrollY || 0,
            document.documentElement ? document.documentElement.scrollTop : 0,
            document.body ? document.body.scrollTop : 0,
            document.scrollingElement ? document.scrollingElement.scrollTop : 0,
            lastScrollSource && typeof lastScrollSource.scrollTop === 'number' ? lastScrollSource.scrollTop : 0
        );

        const anchorScrollTop = anchorElement && typeof anchorElement.scrollTop === 'number'
            ? anchorElement.scrollTop
            : 0;
        const anchorAncestorScrollTop = getScrollableAncestorScrollTop(anchorElement);

        return Math.max(baseScrollTop, anchorScrollTop, anchorAncestorScrollTop);
    }

    // 3. Keep the button positioned and visible when needed
    function getTopButtonAnchorElement() {
        const currentSiteConfig = getCurrentSiteConfig() || getSiteConfigByKey(DEFAULT_SITE_KEY);
        const anchorSelectors = currentSiteConfig && currentSiteConfig.selectors
            ? currentSiteConfig.selectors.backToTopAnchors
            : [];

        const primaryAnchor = queryFirstVisibleElement(anchorSelectors);
        if (primaryAnchor) return primaryAnchor;

        const allowTallestCardFallback = Boolean(
            currentSiteConfig
            && currentSiteConfig.features
            && currentSiteConfig.features.backToTopUseTallestCardFallback
        );

        if (allowTallestCardFallback) {
            return getTallestCardElement();
        }

        return null;
    }

    function updateTopButtonPosition() {
        if (!topButton) return;
        if (!isBackToTopButtonEnabledForCurrentSite()) {
            hideTopButtonImmediately();
            return;
        }

        const anchorElement = getTopButtonAnchorElement();
        const pageScrollTop = getCurrentPageScrollTop(anchorElement);
        const isScrolledDown = pageScrollTop > 100;

        if (!isScrolledDown) {
            if (topButton.classList.contains('visible')) {
                topButton.classList.remove('visible');
                setTimeout(() => {
                    if (!topButton.classList.contains('visible')) topButton.style.display = 'none';
                }, 300);
            }
            return;
        }

        topButton.style.display = 'flex';
        requestAnimationFrame(() => {
            topButton.classList.add('visible');
        });

        // Prefer anchoring to the content column when there is enough room.
        if (anchorElement) {
            const anchorRect = anchorElement.getBoundingClientRect();
            const isAnchorUsable = anchorRect.width > 0 && anchorRect.height > 0;
            const requiredWidth = anchorRect.width + 60;
            const hasEnoughSpace = window.innerWidth >= requiredWidth;

            if (isAnchorUsable && hasEnoughSpace) {
                const maxLeft = Math.max(16, window.innerWidth - topButton.offsetWidth - 16);
                const desiredLeft = anchorRect.right + TOP_BUTTON_HORIZONTAL_OFFSET;
                topButton.style.left = `${Math.max(16, Math.min(desiredLeft, maxLeft))}px`;
                topButton.style.right = 'auto';

                const desiredBottomOffset = 24;
                const buttonHeight = topButton.offsetHeight;
                const fixedPos = window.innerHeight - buttonHeight - desiredBottomOffset;
                const stickyPos = anchorRect.bottom - buttonHeight;
                const anchoredTop = stickyPos > 0 ? Math.min(fixedPos, stickyPos) : fixedPos;

                topButton.style.top = `${Math.max(16, anchoredTop)}px`;
                topButton.style.bottom = 'auto';
                return;
            }
        }

        // Fallback: keep it visible at bottom-right on narrow layouts.
        topButton.style.left = 'auto';
        topButton.style.right = '24px';
        topButton.style.top = 'auto';
        topButton.style.bottom = '24px';
    }
    let lastScrollSource = null;
    let ticking = false;
    function throttledUpdater(event) {
        if (event && event.target && typeof event.target.scrollTop === 'number') {
            lastScrollSource = event.target;
        }

        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateTopButtonPosition();
                ticking = false;
            });
            ticking = true;
        }
    }
    function refreshBackToTopButtonState() {
        if (!isBackToTopButtonEnabledForCurrentSite()) {
            hideTopButtonImmediately();
            return;
        }
        throttledUpdater();
    }


