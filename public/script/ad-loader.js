document.addEventListener('DOMContentLoaded', () => {
    const adIframes = Array.from(document.querySelectorAll('iframe[data-ad-src]'));
    if (!adIframes.length) return;

    const loadAd = (iframe) => {
        if (iframe.dataset.loaded === 'true') return;
        iframe.dataset.loaded = 'true';
        iframe.src = iframe.dataset.adSrc;
    };

    const startLoading = () => {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        loadAd(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, { rootMargin: '300px 0px' });

            adIframes.forEach((iframe) => observer.observe(iframe));
        } else {
            adIframes.forEach(loadAd);
        }
    };

    if (document.readyState === 'complete') {
        window.setTimeout(startLoading, 1200);
    } else {
        window.addEventListener('load', () => window.setTimeout(startLoading, 1200), { once: true });
    }
});
