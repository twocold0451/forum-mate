// Random loading animations and matching copy.

const loadingAnimations = [
    {
        class: 'sk-chase',
        html: `
            <div class="sk-chase">
                <div class="sk-chase-dot"></div>
                <div class="sk-chase-dot"></div>
                <div class="sk-chase-dot"></div>
                <div class="sk-chase-dot"></div>
                <div class="sk-chase-dot"></div>
                <div class="sk-chase-dot"></div>
            </div>
        `
    },
    {
        class: 'sk-pulse',
        html: '<div class="sk-pulse"></div>'
    },
    {
        class: 'sk-ripple',
        html: '<div class="sk-ripple"></div>'
    },
    {
        class: 'sk-rotate',
        html: '<div class="sk-rotate"></div>'
    },
    {
        class: 'sk-bounce',
        html: '<div class="sk-bounce"></div>'
    },
    {
        class: 'sk-wave',
        html: '<div class="sk-wave"></div>'
    },
    {
        class: 'sk-cube-grid',
        html: `
            <div class="sk-cube-grid">
                <div class="sk-cube"></div>
                <div class="sk-cube"></div>
                <div class="sk-cube"></div>
                <div class="sk-cube"></div>
                <div class="sk-cube"></div>
                <div class="sk-cube"></div>
                <div class="sk-cube"></div>
                <div class="sk-cube"></div>
                <div class="sk-cube"></div>
            </div>
        `
    }
];

const loadingTexts = [
    '正在加载精彩内容...',
    '正在飞速加载中...',
    '正在准备精彩内容...',
    '正在组装像素魔法...',
    '正在穿越网络的海洋...',
    '正在召唤帖子的灵魂...',
    '正在加载宇宙的奥秘...',
    '正在点亮知识的火花...',
    '正在编织信息的网络...',
    '正在唤醒沉睡的数据...',
    '正在绘制数字的画卷...',
    '正在解码比特的秘密...',
    '正在搭建内容的桥梁...',
    '正在收集思维的碎片...'
];

function getRandomLoadingContent() {
    const animation = loadingAnimations[Math.floor(Math.random() * loadingAnimations.length)];
    const text = loadingTexts[Math.floor(Math.random() * loadingTexts.length)];
    return { animation, text };
}
