document.addEventListener('DOMContentLoaded', function () {
    const sideAdIframes = Array.from(document.querySelectorAll('.ad-sidescroll iframe'));
    if (!sideAdIframes.length) return;

    sideAdIframes.forEach((iframe) => {
        iframe.dataset.originalSrc = iframe.dataset.adSrc || iframe.src;
        iframe.dataset.originalWidth = iframe.width;
        iframe.dataset.originalHeight = iframe.height;
    });

    function updateSideAds() {
        const width = window.innerWidth || document.documentElement.clientWidth;
        const useMobileBanner = width < 771;

        sideAdIframes.forEach((iframe) => {
            const nextSrc = useMobileBanner ? '/ads/banner320' : (iframe.dataset.originalSrc || '/ads/banner728');
            iframe.dataset.adSrc = nextSrc;
            iframe.width = useMobileBanner ? 320 : (iframe.dataset.originalWidth || 728);
            iframe.height = useMobileBanner ? 50 : (iframe.dataset.originalHeight || 90);

            if (iframe.dataset.loaded === 'true' && iframe.src !== nextSrc) {
                iframe.src = nextSrc;
            }
        });
    }

    let resizeTimeout;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(updateSideAds, 150);
    });

    updateSideAds();
});
