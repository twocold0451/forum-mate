// Declarative settings schema: drives defaults, storage accessors, UI and change handlers.

const MODAL_WIDTH_OPTIONS = Object.freeze(
    [60, 70, 80, 90].map(width => Object.freeze({ value: String(width), label: `${width}%` }))
);

const SETTING_DEFINITIONS = Object.freeze([
    {
        key: 'clickTitleQuickView',
        site: '2libra',
        type: 'switch',
        default: true,
        label: '点击帖子标题快速查看',
        description: '开启后点击标题直接弹出预览；关闭后恢复为右侧“快速查看”按钮。',
        onChange: 'titleQuickView'
    },
    {
        key: 'quickViewModalWidth',
        site: '2libra',
        type: 'select',
        valueType: 'modalWidth',
        default: '80',
        label: '预览弹窗宽度',
        description: '预览弹窗宽度',
        options: MODAL_WIDTH_OPTIONS,
        layout: 'inline',
        onChange: 'modalWidth'
    },
    {
        key: 'showQuickViewToast',
        site: '2libra',
        type: 'switch',
        default: true,
        label: '通知快速查看',
        description: '开启后点击通知入口会在弹框内查看；关闭后按论坛默认方式打开通知页。',
        onChange: 'notification'
    },
    {
        key: 'showBackToTopButton',
        site: '2libra',
        type: 'switch',
        default: true,
        label: '返回顶部按钮',
        description: '开启后滚动页面会在右下方显示返回顶部按钮；关闭后不再显示。',
        onChange: 'backToTop'
    },
    {
        key: 'middlefunClickTitleQuickView',
        site: 'middlefun',
        type: 'switch',
        default: true,
        label: '点击帖子标题快速查看',
        description: '开启后点击标题直接弹出预览',
        onChange: 'titleQuickView'
    },
    {
        key: 'middlefunQuickViewModalWidth',
        site: 'middlefun',
        type: 'select',
        valueType: 'modalWidth',
        default: '80',
        label: '预览弹窗宽度',
        description: '预览弹窗宽度',
        options: MODAL_WIDTH_OPTIONS,
        layout: 'inline',
        onChange: 'modalWidth'
    },
    {
        key: 'middlefunShowBackToTopButton',
        site: 'middlefun',
        type: 'switch',
        default: true,
        label: '返回顶部按钮',
        description: '开启后滚动页面会显示返回顶部按钮；关闭后不再显示。',
        onChange: 'backToTop'
    },
    {
        key: 'v2exClickTitleQuickView',
        site: 'v2ex',
        type: 'switch',
        default: true,
        label: '点击帖子标题快速查看',
        description: '开启后点击标题直接弹出预览',
        onChange: 'titleQuickView'
    },
    {
        key: 'v2exQuickViewModalWidth',
        site: 'v2ex',
        type: 'select',
        valueType: 'modalWidth',
        default: '80',
        label: '预览弹窗宽度',
        description: '预览弹窗宽度',
        options: MODAL_WIDTH_OPTIONS,
        layout: 'inline',
        onChange: 'modalWidth'
    },
    {
        key: 'v2exShowBackToTopButton',
        site: 'v2ex',
        type: 'switch',
        default: true,
        label: '返回顶部按钮',
        description: '开启后滚动页面会显示返回顶部按钮；关闭后不再显示。',
        onChange: 'backToTop'
    },
    {
        key: 'v2exChannelFilterEnabled',
        site: 'v2ex',
        type: 'switch',
        default: false,
        label: '屏蔽指定频道帖子',
        description: '开启后按下面的子规则隐藏 V2EX 列表项',
        onChange: 'v2exFilter'
    },
    {
        key: 'v2exBlockedChannels',
        site: 'v2ex',
        type: 'textarea',
        default: '',
        label: '屏蔽频道',
        description: '子规则 1。支持中文频道名或英文 slug，多个可用逗号、中文逗号或换行分隔，例如：推广、promotions。',
        placeholder: '推广\npromotions',
        subgroup: 'v2exFilter',
        layout: 'stack',
        onChange: 'v2exFilter'
    },
    {
        key: 'v2exTitleKeywords',
        site: 'v2ex',
        type: 'text',
        default: '',
        label: '标题关键字',
        description: '子规则 2。可单独生效；多个可用逗号、中文逗号或换行分隔。',
        placeholder: '中转站, 送码',
        subgroup: 'v2exFilter',
        layout: 'stack',
        onChange: 'v2exFilter'
    },
    {
        key: 'v2exFilterRelation',
        site: 'v2ex',
        type: 'select',
        valueType: 'relation',
        default: 'and',
        label: '规则关系',
        description: '当“屏蔽频道”和“标题关键字”都填写时，选择同时满足（and）还是任一满足（or）。只填写其中一项时，该项会单独生效。',
        options: Object.freeze([
            Object.freeze({ value: 'and', label: '屏蔽频道 and 标题关键字' }),
            Object.freeze({ value: 'or', label: '屏蔽频道 or 标题关键字' })
        ]),
        subgroup: 'v2exFilter',
        layout: 'stack',
        onChange: 'v2exFilter'
    },
    {
        key: 'linuxdoClickTitleQuickView',
        site: 'linuxdo',
        type: 'switch',
        default: true,
        label: '点击帖子标题快速查看',
        description: '开启后点击标题直接弹出预览',
        onChange: 'titleQuickView'
    },
    {
        key: 'linuxdoQuickViewModalWidth',
        site: 'linuxdo',
        type: 'select',
        valueType: 'modalWidth',
        default: '80',
        label: '预览弹窗宽度',
        description: '预览弹窗宽度',
        options: MODAL_WIDTH_OPTIONS,
        layout: 'inline',
        onChange: 'modalWidth'
    },
    {
        key: 'linuxdoShowBackToTopButton',
        site: 'linuxdo',
        type: 'switch',
        default: true,
        label: '返回顶部按钮',
        description: '开启后滚动页面会显示返回顶部按钮；关闭后不再显示。',
        onChange: 'backToTop'
    },
    {
        key: 'devsyouClickTitleQuickView',
        site: 'devsyou',
        type: 'switch',
        default: true,
        label: '点击帖子标题快速查看',
        description: '开启后点击标题直接弹出预览',
        onChange: 'titleQuickView'
    },
    {
        key: 'devsyouQuickViewModalWidth',
        site: 'devsyou',
        type: 'select',
        valueType: 'modalWidth',
        default: '80',
        label: '预览弹窗宽度',
        description: '预览弹窗宽度',
        options: MODAL_WIDTH_OPTIONS,
        layout: 'inline',
        onChange: 'modalWidth'
    },
    {
        key: 'devsyouShowBackToTopButton',
        site: 'devsyou',
        type: 'switch',
        default: true,
        label: '返回顶部按钮',
        description: '开启后滚动页面会显示返回顶部按钮；关闭后不再显示。',
        onChange: 'backToTop'
    }
]);

const SETTING_DEFINITIONS_BY_KEY = Object.freeze(
    SETTING_DEFINITIONS.reduce((definitionsByKey, definition) => {
        definitionsByKey[definition.key] = definition;
        return definitionsByKey;
    }, {})
);

const DEFAULT_SETTINGS = Object.freeze(
    SETTING_DEFINITIONS.reduce((defaults, definition) => {
        defaults[definition.key] = definition.default;
        return defaults;
    }, {})
);

function getSettingDefinitionsForSite(siteKey) {
    return SETTING_DEFINITIONS.filter(definition => definition.site === siteKey);
}

if (typeof window === 'undefined' && typeof module !== 'undefined' && module.exports) {
    module.exports = {
        SETTING_DEFINITIONS,
        SETTING_DEFINITIONS_BY_KEY,
        DEFAULT_SETTINGS,
        getSettingDefinitionsForSite
    };
}
