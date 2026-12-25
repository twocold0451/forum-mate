// Pure helpers for V2EX topic filtering.

function parseFilterValues(value) {
    return String(value ?? '')
        .split(/[\n,，]+/)
        .map(item => item.trim().toLowerCase())
        .filter(Boolean);
}

function evaluateV2exFilter({
    channelTokens = [],
    titleText = '',
    blockedChannels = [],
    titleKeywords = [],
    relation = 'and'
} = {}) {
    const hasChannelRule = blockedChannels.length > 0;
    const hasTitleRule = titleKeywords.length > 0;
    if (!hasChannelRule && !hasTitleRule) return false;

    const normalizedTokens = channelTokens
        .map(token => String(token ?? '').trim().toLowerCase())
        .filter(Boolean);

    let channelMatched = false;
    if (hasChannelRule) {
        channelMatched = normalizedTokens.length
            ? blockedChannels.some(channel => normalizedTokens.includes(channel))
            : false;
    }

    const normalizedTitle = String(titleText ?? '').trim().toLowerCase();
    const titleMatched = hasTitleRule
        ? titleKeywords.some(keyword => normalizedTitle.includes(keyword))
        : false;

    if (hasChannelRule && hasTitleRule) {
        return relation === 'or'
            ? (channelMatched || titleMatched)
            : (channelMatched && titleMatched);
    }

    return hasChannelRule ? channelMatched : titleMatched;
}

if (typeof window === 'undefined' && typeof module !== 'undefined' && module.exports) {
    module.exports = {
        parseFilterValues,
        evaluateV2exFilter
    };
}
