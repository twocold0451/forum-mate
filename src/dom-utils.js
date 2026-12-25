// Small DOM helpers shared by content-script features.

function createFrameScheduler(callback) {
    let scheduled = false;

    return function schedule() {
        if (scheduled) return;
        scheduled = true;

        const run = () => {
            scheduled = false;
            callback();
        };

        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
            window.requestAnimationFrame(run);
        } else {
            setTimeout(run, 16);
        }
    };
}

function hasAddedElementNodes(mutations) {
    return Array.from(mutations || []).some(mutation => {
        if (!mutation || !mutation.addedNodes) return false;
        return Array.from(mutation.addedNodes).some(node => node && node.nodeType === 1);
    });
}
