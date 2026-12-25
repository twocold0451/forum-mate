// Settings accessors and change dispatch, generated from the settings schema.

function normalizeSettingValue(key, value) {
    const definition = SETTING_DEFINITIONS_BY_KEY[key];
    if (!definition) return value;

    if (definition.type === 'switch') {
        return Boolean(value);
    }
    if (definition.valueType === 'modalWidth') {
        return String(normalizeModalWidthPercent(value, definition.default));
    }
    if (definition.valueType === 'relation') {
        return value === 'or' ? 'or' : 'and';
    }
    return String(value ?? '').trim();
}

function handleTitleQuickViewSettingChange() {
    if (typeof processAllPostItems === 'function') processAllPostItems();
    syncSettingsModalState();
}

function handleNotificationSettingChange() {
    if (typeof updateNotificationLinkState === 'function') updateNotificationLinkState();
    syncSettingsModalState();
}

function handleModalWidthSettingChange() {
    if (typeof refreshActiveQuickViewModalWidth === 'function') refreshActiveQuickViewModalWidth();
    syncSettingsModalState();
}

function handleBackToTopSettingChange() {
    if (typeof refreshBackToTopButtonState === 'function') refreshBackToTopButtonState();
    syncSettingsModalState();
}

function handleV2exFilterSettingChange() {
    if (typeof processAllPostItems === 'function') processAllPostItems();
    syncSettingsModalState();
}

const SETTING_CHANGE_HANDLERS = Object.freeze({
    titleQuickView: handleTitleQuickViewSettingChange,
    notification: handleNotificationSettingChange,
    modalWidth: handleModalWidthSettingChange,
    backToTop: handleBackToTopSettingChange,
    v2exFilter: handleV2exFilterSettingChange
});

function getSettingChangeHandler(key) {
    const definition = SETTING_DEFINITIONS_BY_KEY[key];
    if (!definition) return null;
    return SETTING_CHANGE_HANDLERS[definition.onChange] || null;
}

function updateSetting(key, value, options = {}) {
    const definition = SETTING_DEFINITIONS_BY_KEY[key];
    if (!definition) return;

    const normalizedValue = normalizeSettingValue(key, value);
    const currentValue = normalizeSettingValue(
        key,
        ForumMateAdapter.getValue(key, definition.default)
    );

    if (currentValue === normalizedValue && !options.forceHandlers) {
        syncSettingsModalState();
        return;
    }

    ForumMateAdapter.setValue(key, normalizedValue);

    const changeHandler = getSettingChangeHandler(key);
    if (typeof changeHandler === 'function') {
        changeHandler(normalizedValue, options);
    }
}

const Settings = {};
SETTING_DEFINITIONS.forEach(definition => {
    Object.defineProperty(Settings, definition.key, {
        enumerable: true,
        get() {
            const rawValue = ForumMateAdapter.getValue(definition.key, definition.default);
            return normalizeSettingValue(definition.key, rawValue);
        },
        set(value) {
            updateSetting(definition.key, value);
        }
    });
});
