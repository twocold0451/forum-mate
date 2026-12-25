// Topic list processing and V2EX topic filtering.

    function getTitleLinkDisplayText(titleLink) {
        const siteConfig = getSiteConfigFromUrl(titleLink.href);
        if (siteConfig && siteConfig.key === 'devsyou') {
            const article = typeof titleLink.closest === 'function' ? titleLink.closest('article') : null;
            const articleTitle = article ? article.querySelector('.post-title, h1, h2, h3') : null;
            if (articleTitle && articleTitle.textContent.trim()) {
                return articleTitle.textContent.trim();
            }
            const cardTitle = titleLink.querySelector('.line-clamp-2, .line-clamp-1, [class*="font-bold"]');
            if (cardTitle && cardTitle.textContent.trim()) {
                return cardTitle.textContent.trim();
            }
        }

        const directText = (titleLink.textContent || '').trim();
        if (directText) return directText;

        const article = typeof titleLink.closest === 'function' ? titleLink.closest('article') : null;
        const articleTitle = article ? article.querySelector('.post-title, h1, h2, h3') : null;
        if (articleTitle && articleTitle.textContent.trim()) {
            return articleTitle.textContent.trim();
        }

        const ariaLabel = (titleLink.getAttribute('aria-label') || '').trim();
        if (ariaLabel) {
            return ariaLabel.replace(/^帖子[:：]\s*/, '').trim();
        }
        return '';
    }

    // 更新标题链接样式和行为
    function updateTitleLinkStyle(titleLink, settingKey = 'clickTitleQuickView') {
        if (!titleLink) return;

        const resolvedSettingKey = getTitleQuickViewSettingKeyForUrl(titleLink.href, settingKey);
        const isEnabled = Boolean(Settings[resolvedSettingKey]);

        if (isEnabled) {
            titleLink.classList.add('forummate-title-link-quick-view');
            titleLink.title = '点击快速查看';

            if (!titleLink.dataset.forummateClickAdded) {
                titleLink.dataset.forummateClickAdded = 'true';
                titleLink.addEventListener('click', (e) => {
                    if (!Settings[resolvedSettingKey]) return;
                    if (e.ctrlKey || e.metaKey) return;

                    e.preventDefault();
                    e.stopPropagation();
                    openModal(titleLink.href, getTitleLinkDisplayText(titleLink));
                });
            }
        } else {
            titleLink.classList.remove('forummate-title-link-quick-view');
            if (titleLink.title === '点击快速查看') {
                titleLink.title = '';
            }
        }
    }

    // 主逻辑：尝试为单个 LI 元素添加按钮
function removeListItemQuickButton(li) {
        const existingBtn = li ? li.querySelector('.forummate-quick-btn') : null;
        if (existingBtn) {
            existingBtn.remove();
        }
    }

    // Main list-item processing entry
    function processListItem(li) {
        if (!li) return;

        const currentSiteConfig = getCurrentSiteConfig();
        const supportsQuickButton = Boolean(currentSiteConfig && currentSiteConfig.features && currentSiteConfig.features.listQuickButtonEnabled);
        if (!supportsQuickButton) {
            removeListItemQuickButton(li);
            return;
        }

        const quickViewSettingKey = currentSiteConfig && currentSiteConfig.settings
            ? currentSiteConfig.settings.titleQuickView
            : 'clickTitleQuickView';

        // Skip button injection when click-to-preview is enabled
        if (Boolean(Settings[quickViewSettingKey])) {
            // Remove any existing quick-view button to keep the UI consistent
            removeListItemQuickButton(li);
            return;
        }

        // Find the timestamp element in the current row
        const timeEl = li.querySelector('time');
        if (!timeEl) return;

        // Find the topic title link
        const titleLink = timeEl.parentElement.parentElement.querySelector('a.link');
        if (!titleLink || titleLink.tagName !== 'A') return;

        // Find the metadata row below the title
        const metaRow = timeEl.closest('.flex.items-center.gap-2');
        if (!metaRow) return;

        // Mark processed items so hover styles can target them
        if (!li.classList.contains('forummate-post-item')) {
            li.classList.add('forummate-post-item');
        }

        let btn = li.querySelector('.forummate-quick-btn');
        // Create the quick-view button only once
        if (!btn) {
            // Ensure the parent creates a positioning context
            if (getComputedStyle(metaRow.parentElement).position === 'static') {
                metaRow.parentElement.style.position = 'relative';
            }

            btn = document.createElement('button');
            btn.className = 'forummate-quick-btn';
            btn.textContent = CONFIG.btnText;
            btn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                openModal(titleLink.href, titleLink.textContent);
            };
            // Append the button next to the metadata row
            metaRow.parentElement.appendChild(btn);

            li.dataset.forummateQuickBtnAdded = 'true';
        }

        // Measure the rendered content width to place the button correctly
        const children = Array.from(metaRow.children).filter(c => getComputedStyle(c).display !== 'none');
        let contentRightEdge = 0;
        if (children.length > 0) {
            // Use the right-most visible child as the anchor edge
            children.forEach(child => {
                const right = child.offsetLeft + child.offsetWidth;
                if (right > contentRightEdge) contentRightEdge = right;
            });
        } else {
            contentRightEdge = metaRow.offsetWidth;
        }

        // Align the button to the right edge of the metadata content
        const leftPos = metaRow.offsetLeft + contentRightEdge + 8;
        btn.style.left = `${leftPos}px`;

        // Vertically center the button against the metadata row
        const topPos = metaRow.offsetTop + (metaRow.offsetHeight / 2);
        btn.style.top = `${topPos}px`;
    }

    function process2LibraPostItems() {
        const postLinks = document.querySelectorAll('a.link.link-hover.leading-4');
        postLinks.forEach(postLink => {
            const li = postLink.closest('li');
            if (li) {
                processListItem(li);
            }
        });

        let postFlatLinks = document.querySelectorAll('a[href^="/post-flat"], a[href^="/posts/"], a[href*="://middlefun.com/posts/"]');
        if (!postFlatLinks || postFlatLinks.length === 0) {
            postFlatLinks = document.querySelectorAll('a[href^="/post/"]');
        }

        postFlatLinks.forEach(postLink => {
            if (postLink.classList.contains('join-item')) return;
            updateTitleLinkStyle(postLink);
        });
    }

    function getV2exTopicCell(topicLink) {
        const topicCell = topicLink.closest('.cell.item');
        return topicCell || null;
    }
    function getV2exChannelTokens(topicCell) {
        const channelLink = topicCell ? topicCell.querySelector('a[href^="/go/"], a[href^="https://v2ex.com/go/"], a[href^="https://www.v2ex.com/go/"]') : null;
        if (!channelLink) return [];
        const href = channelLink.getAttribute('href') || '';
        const match = href.match(/\/go\/([^/?#]+)/i);
        const tokens = [];
        const label = channelLink.textContent ? channelLink.textContent.trim().toLowerCase() : '';
        const slug = match ? match[1].trim().toLowerCase() : '';
        if (label) tokens.push(label);
        if (slug && !tokens.includes(slug)) tokens.push(slug);
        return tokens;
    }
    function shouldHideV2exTopic(topicLink) {
        if (!isCurrentSiteFeatureEnabled('v2exTopicFilter') || !Settings.v2exChannelFilterEnabled) return false;
        const topicCell = getV2exTopicCell(topicLink);
        if (!topicCell) return false;

        return evaluateV2exFilter({
            channelTokens: getV2exChannelTokens(topicCell),
            titleText: topicLink.textContent || '',
            blockedChannels: parseFilterValues(Settings.v2exBlockedChannels),
            titleKeywords: parseFilterValues(Settings.v2exTitleKeywords),
            relation: Settings.v2exFilterRelation
        });
    }
    function applyV2exTopicVisibility(topicLink) {
        const topicCell = getV2exTopicCell(topicLink);
        if (!topicCell) return;
        topicCell.style.display = shouldHideV2exTopic(topicLink) ? 'none' : '';
    }
    function processV2exTopicLinks() {
        const topicLinks = document.querySelectorAll('.item_title a[href^="/t/"], .item_title a[href^="https://v2ex.com/t/"], .item_title a[href^="https://www.v2ex.com/t/"], a.topic-link[href^="/t/"], a.topic-link[href^="https://v2ex.com/t/"], a.topic-link[href^="https://www.v2ex.com/t/"]');
        topicLinks.forEach(topicLink => {
            if (!isV2exTopicUrl(topicLink.href)) return;
            updateTitleLinkStyle(topicLink);
            applyV2exTopicVisibility(topicLink);
        });
    }
    function processLinuxDoTopicLinks() {
        const topicLinks = document.querySelectorAll('.topic-list a[href^="/t/"], .topic-list a[href^="https://linux.do/t/"], .topic-list a[href^="https://www.linux.do/t/"], a.title.raw-link.raw-topic-link[href^="/t/"], a.title.raw-link.raw-topic-link[href^="https://linux.do/t/"], a.title.raw-link.raw-topic-link[href^="https://www.linux.do/t/"]');
        topicLinks.forEach(topicLink => {
            if (!isLinuxDoTopicUrl(topicLink.href)) return;
            updateTitleLinkStyle(topicLink);
        });
    }
    function processDevsYouPostLinks() {
        const postLinks = document.querySelectorAll('a[href^="/posts/"], a[href^="https://devs.you/posts/"], a[href^="https://www.devs.you/posts/"]');
        postLinks.forEach(postLink => {
            const href = postLink.getAttribute('href') || '';
            if (/\/posts\/create(?:[/?#]|$)/.test(href)) return;
            if (!isUrlMatchedBySiteRule(postLink.href, 'devsyou', 'topicPathPattern')) return;
            updateTitleLinkStyle(postLink);
        });
    }
    function processAllPostItems() {
        const processorBySiteKey = {
            '2libra': process2LibraPostItems,
            'middlefun': process2LibraPostItems,
            'v2ex': processV2exTopicLinks,
            'linuxdo': processLinuxDoTopicLinks,
            'devsyou': processDevsYouPostLinks
        };
        const processor = processorBySiteKey[getCurrentSiteKey()] || process2LibraPostItems;
        processor();
    }

    function initializeTopicProcessing() {
        // Strategy 1: lazy processing on mouseover
        document.body.addEventListener('mouseover', (e) => {
            if (!isCurrentSiteFeatureEnabled('lazyListItemProcessing')) return;

            const li = e.target.closest('li');
            if (li) {
                processListItem(li);
            }
        }, { passive: true });

        // Initial pass for topic title quick preview
        processAllPostItems();

        // Coalesce DOM mutations into one pass per frame
        const scheduleProcessing = createFrameScheduler(processAllPostItems);
        const postListObserver = new MutationObserver(mutations => {
            if (hasAddedElementNodes(mutations)) {
                scheduleProcessing();
            }
        });
        postListObserver.observe(document.body, { childList: true, subtree: true });
    }
