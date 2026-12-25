// Settings modal UI rendered from the declarative settings schema.

function escapeHtmlAttribute(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '&#10;');
}

function renderSettingCopy(definition) {
    return `
        <div class="settings-copy">
            <span class="settings-name">${definition.label}</span>
            <span class="settings-description">${definition.description}</span>
        </div>
    `;
}

function renderSettingOptions(definition) {
    return (definition.options || []).map(option => {
        return `<option value="${escapeHtmlAttribute(option.value)}">${option.label}</option>`;
    }).join('');
}

function renderSettingControl(definition) {
    const key = definition.key;
    const layout = definition.layout || 'inline';

    if (definition.type === 'switch') {
        return `
            <label class="settings-item">
                ${renderSettingCopy(definition)}
                <span class="settings-switch">
                    <input type="checkbox" data-setting="${key}">
                    <span class="settings-slider"></span>
                </span>
            </label>
        `;
    }

    if (definition.type === 'select' && layout === 'inline') {
        return `
            <label class="settings-item">
                ${renderSettingCopy(definition)}
                <select class="settings-input" data-setting="${key}" style="width: 90px; flex: 0 0 90px;">
                    ${renderSettingOptions(definition)}
                </select>
            </label>
        `;
    }

    if (definition.type === 'select') {
        return `
            <div class="settings-item-stack">
                ${renderSettingCopy(definition)}
                <select class="settings-input" data-setting="${key}">
                    ${renderSettingOptions(definition)}
                </select>
            </div>
        `;
    }

    if (definition.type === 'textarea') {
        const placeholder = definition.placeholder
            ? ` placeholder="${escapeHtmlAttribute(definition.placeholder)}"`
            : '';
        return `
            <div class="settings-item-stack">
                ${renderSettingCopy(definition)}
                <textarea class="settings-textarea" data-setting="${key}"${placeholder}></textarea>
            </div>
        `;
    }

    const placeholder = definition.placeholder
        ? ` placeholder="${escapeHtmlAttribute(definition.placeholder)}"`
        : '';
    return `
        <div class="settings-item-stack">
            ${renderSettingCopy(definition)}
            <input class="settings-input" type="text" data-setting="${key}"${placeholder}>
        </div>
    `;
}

function renderSettingsGroup(siteConfig) {
    const definitions = getSettingDefinitionsForSite(siteConfig.key);
    if (!definitions.length) return '';

    const controls = [];
    let subgroupOpen = false;

    definitions.forEach(definition => {
        const hasSubgroup = Boolean(definition.subgroup);
        if (hasSubgroup && !subgroupOpen) {
            controls.push('<div class="settings-subgroup">');
            subgroupOpen = true;
        } else if (!hasSubgroup && subgroupOpen) {
            controls.push('</div>');
            subgroupOpen = false;
        }
        controls.push(renderSettingControl(definition));
    });

    if (subgroupOpen) {
        controls.push('</div>');
    }

    const groupTitle = siteConfig.domains[0] || siteConfig.displayName;

    return `
        <section class="settings-group" data-site-group="${siteConfig.key}">
            <button class="settings-group-toggle" type="button" data-group-toggle="${siteConfig.key}" aria-expanded="false">
                <span class="settings-group-title">${groupTitle}</span>
                <span class="settings-group-chevron">▾</span>
            </button>
            <div class="settings-group-list">
                ${controls.join('')}
            </div>
        </section>
    `;
}

function getAppreciationImageDataUrl() {
    const value = String(CONFIG.appreciationImageDataUrl || '');
    return value.startsWith('data:image/') ? value : '';
}

function closeAppreciationDialog() {
    const modal = document.getElementById(CONFIG.settingsModalId);
    if (!modal) return;

    const appreciationDialog = modal.querySelector('.settings-appreciation-dialog');
    if (!appreciationDialog) return;

    appreciationDialog.classList.remove('active');
    appreciationDialog.setAttribute('aria-hidden', 'true');
}

function openAppreciationDialog() {
    const modal = document.getElementById(CONFIG.settingsModalId);
    if (!modal) return;

    const imageDataUrl = getAppreciationImageDataUrl();
    if (!imageDataUrl) {
        window.open(CONFIG.appreciationUrl, '_blank', 'noopener,noreferrer');
        return;
    }

    const appreciationDialog = modal.querySelector('.settings-appreciation-dialog');
    if (!appreciationDialog) return;

    const appreciationImage = appreciationDialog.querySelector('.settings-appreciation-image');
    if (appreciationImage && appreciationImage.getAttribute('src') !== imageDataUrl) {
        appreciationImage.setAttribute('src', imageDataUrl);
    }

    appreciationDialog.classList.add('active');
    appreciationDialog.setAttribute('aria-hidden', 'false');

    const closeButton = appreciationDialog.querySelector('.btn-close-appreciation');
    if (closeButton) {
        closeButton.focus();
    }
}

function syncBodyScrollLock() {
    const activeModalIds = [CONFIG.modalId, NOTIFICATIONS_MODAL_ID, CONFIG.settingsModalId];
    const hasActiveModal = activeModalIds.some(id => {
        const element = document.getElementById(id);
        return element && element.classList.contains('active');
    });
    document.body.style.overflow = hasActiveModal ? 'hidden' : '';
}

function syncSettingsModalState() {
    const modal = document.getElementById(CONFIG.settingsModalId);
    if (!modal) return;

    modal.querySelectorAll('[data-setting]').forEach(control => {
        const key = control.dataset.setting;
        const value = Settings[key];
        if (control.type === 'checkbox') {
            control.checked = Boolean(value);
        } else {
            control.value = String(value ?? '');
        }
    });
}

function setSettingsGroupExpanded(groupElement, expanded) {
    groupElement.classList.toggle('is-collapsed', !expanded);
    const toggleButton = groupElement.querySelector('[data-group-toggle]');
    if (toggleButton) {
        toggleButton.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }
}

function setAllSettingsGroupsExpanded(modal, expanded) {
    modal.querySelectorAll('.settings-group[data-site-group]').forEach(groupElement => {
        setSettingsGroupExpanded(groupElement, expanded);
    });
}

function resetSettingsGroupsForCurrentSite(modal, forcedHostname) {
    const currentSiteKey = getCurrentSiteKey(forcedHostname);
    modal.querySelectorAll('.settings-group[data-site-group]').forEach(groupElement => {
        const groupSiteKey = groupElement.dataset.siteGroup;
        setSettingsGroupExpanded(groupElement, groupSiteKey === currentSiteKey);
    });
}

function createSettingsModal() {
    if (document.getElementById(CONFIG.settingsModalId)) return;

    const modal = document.createElement('div');
    modal.id = CONFIG.settingsModalId;
    modal.innerHTML = `
        <div class="settings-panel">
            <div class="settings-header">
                <div>
                    <div class="settings-title">ForumMate 设置</div>
                    <div class="settings-subtitle">修改后立即生效 · v${CONFIG.version}</div>
                </div>
                <button class="btn-close-settings" type="button">完成</button>
            </div>
            <div class="settings-body">
                <div class="settings-actions">
                    <button class="btn-settings-action" type="button" data-settings-action="expand-all">展开全部</button>
                    <button class="btn-settings-action" type="button" data-settings-action="collapse-all">收起全部</button>
                </div>
                ${SITE_CONFIG_LIST.map(renderSettingsGroup).join('')}
            </div>
            <div class="settings-footer">
                <div class="settings-footer-actions">
                    <button class="btn-feedback-settings" type="button">反馈</button>
                    <button class="btn-appreciation-settings" type="button">赞赏</button>
                </div>
            </div>
            <div class="settings-appreciation-dialog" aria-hidden="true">
                <div class="settings-appreciation-card" role="dialog" aria-modal="true" aria-label="微信赞赏码">
                    <button class="btn-close-appreciation" type="button" aria-label="关闭赞赏弹窗">×</button>
                    <div class="settings-appreciation-title">感谢支持</div>
                    <div class="settings-appreciation-subtitle">微信扫一扫即可赞赏</div>
                    <img class="settings-appreciation-image" alt="微信赞赏码">
                </div>
            </div>
        </div>
    `;

    modal.addEventListener('click', event => {
        if (event.target === modal) {
            closeSettingsModal();
        }
    });

    modal.querySelector('.btn-close-settings').addEventListener('click', closeSettingsModal);
    modal.querySelector('.btn-feedback-settings').addEventListener('click', () => {
        window.open(CONFIG.feedbackUrl, '_blank', 'noopener,noreferrer');
    });
    modal.querySelector('.btn-appreciation-settings').addEventListener('click', () => {
        openAppreciationDialog();
    });

    const appreciationDialog = modal.querySelector('.settings-appreciation-dialog');
    if (appreciationDialog) {
        appreciationDialog.addEventListener('click', event => {
            if (event.target === appreciationDialog) {
                closeAppreciationDialog();
            }
        });
    }

    const closeAppreciationButton = modal.querySelector('.btn-close-appreciation');
    if (closeAppreciationButton) {
        closeAppreciationButton.addEventListener('click', closeAppreciationDialog);
    }

    modal.querySelectorAll('[data-group-toggle]').forEach(toggleButton => {
        toggleButton.addEventListener('click', event => {
            const currentButton = event.currentTarget;
            const groupSiteKey = currentButton.dataset.groupToggle;
            const groupElement = modal.querySelector('.settings-group[data-site-group="' + groupSiteKey + '"]');
            if (!groupElement) return;

            const isExpanded = currentButton.getAttribute('aria-expanded') === 'true';
            setSettingsGroupExpanded(groupElement, !isExpanded);
        });
    });

    const expandAllButton = modal.querySelector('[data-settings-action="expand-all"]');
    if (expandAllButton) {
        expandAllButton.addEventListener('click', () => {
            setAllSettingsGroupsExpanded(modal, true);
        });
    }

    const collapseAllButton = modal.querySelector('[data-settings-action="collapse-all"]');
    if (collapseAllButton) {
        collapseAllButton.addEventListener('click', () => {
            setAllSettingsGroupsExpanded(modal, false);
        });
    }

    modal.querySelectorAll('[data-setting]').forEach(control => {
        const isCheckbox = control.type === 'checkbox';
        const isSelect = control.tagName && control.tagName.toLowerCase() === 'select';
        const eventName = (isCheckbox || isSelect) ? 'change' : 'input';
        control.addEventListener(eventName, event => {
            const currentControl = event.currentTarget;
            const nextValue = currentControl.type === 'checkbox' ? currentControl.checked : currentControl.value;
            Settings[currentControl.dataset.setting] = nextValue;
        });
    });

    document.body.appendChild(modal);
    syncSettingsModalState();
}

function openSettingsModal(forcedHostname) {
    createSettingsModal();
    const modal = document.getElementById(CONFIG.settingsModalId);
    const currentSiteConfig = getCurrentSiteConfig(forcedHostname) || getSiteConfigByKey(DEFAULT_SITE_KEY);

    let bg = window.getComputedStyle(document.body).backgroundColor;
    if (isTransparentColor(bg)) {
        bg = window.getComputedStyle(document.documentElement).backgroundColor;
    }

    const transparentBgFallback = currentSiteConfig && currentSiteConfig.styles
        ? currentSiteConfig.styles.transparentBgFallback
        : '';
    if (transparentBgFallback && isTransparentColor(bg)) {
        bg = transparentBgFallback;
    }

    modal.style.setProperty('--forummate-dynamic-bg', bg);
    modal.dataset.forummateSite = currentSiteConfig ? currentSiteConfig.key : DEFAULT_SITE_KEY;
    resetSettingsGroupsForCurrentSite(modal, forcedHostname);
    syncSettingsModalState();
    modal.classList.add('active');
    syncBodyScrollLock();
}

function closeSettingsModal() {
    const modal = document.getElementById(CONFIG.settingsModalId);
    if (!modal) return;

    closeAppreciationDialog();
    modal.classList.remove('active');
    syncBodyScrollLock();
}

function handleSettingsModalEscapeKey(event) {
    if (event.key !== 'Escape') return false;

    const settingsModal = document.getElementById(CONFIG.settingsModalId);
    if (!settingsModal || !settingsModal.classList.contains('active')) return false;

    const appreciationDialog = settingsModal.querySelector('.settings-appreciation-dialog');
    if (appreciationDialog && appreciationDialog.classList.contains('active')) {
        event.preventDefault();
        event.stopPropagation();
        closeAppreciationDialog();
        return true;
    }

    event.preventDefault();
    event.stopPropagation();
    closeSettingsModal();
    return true;
}
