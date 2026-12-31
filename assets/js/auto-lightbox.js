/**
 * Atlas Auto Lightbox
 * Automatically adds GLightbox to images in specified blocks
 * 
 * @package Block_Editor_Auto_Lightbox
 * @since 1.0.0
 */

(function () {
    'use strict';

    /**
     * Helper to extract the URL of the largest available image
     * 
     * @param {HTMLImageElement} img - The image element
     * @return {string|null} The original image URL or null
     */
    function getOriginalImageUrl(img) {
        // 1. Try to get the largest image from srcset (or data-srcset for lazy load)
        const srcsetAttr = img.getAttribute('data-srcset') || img.srcset;
        let urlFromSrcset = null;

        if (srcsetAttr) {
            const srcsetArray = srcsetAttr.split(',').map(item => {
                item = item.trim();

                // Safe split for URL and width descriptor
                const spaceIndex = item.lastIndexOf(' ');
                if (spaceIndex === -1) {
                    return { url: item, width: 0 };
                }

                const url = item.substring(0, spaceIndex);
                const widthStr = item.substring(spaceIndex + 1).replace('w', '');

                return {
                    url: url,
                    width: parseFloat(widthStr) || 0
                };
            });

            // Sort by width descending
            srcsetArray.sort((a, b) => b.width - a.width);

            if (srcsetArray.length > 0) {
                urlFromSrcset = srcsetArray[0].url;
            }
        }

        // 2. Fallback to data-src or src
        const candidateUrl = urlFromSrcset || img.getAttribute('data-src') || img.src;

        // Skip invalid or empty URLs
        if (!candidateUrl || candidateUrl.startsWith('data:')) {
            return null;
        }

        // 3. Strip WordPress size suffixes (e.g. -150x150, -1024x768)
        const originalUrl = candidateUrl.replace(/-\d+x\d+(\.[a-zA-Z0-9]+)(?=[?#]|$)/, '$1');

        return originalUrl;
    }

    function initLightbox() {
        if (typeof GLightbox !== 'function' || typeof bealSettings === 'undefined') return;

        const settings = bealSettings;
        const selectors = [];
        // wp_localize_script serializes disabled flags as empty strings.
        const enabled = value => value === undefined || value === true || value === 1 || value === '1';
        if (enabled(settings.hasAutoWpImage)) selectors.push('.wp-block-image');
        if (enabled(settings.hasAutoWpGallery)) selectors.push('.wp-block-gallery');
        for (const raw of (settings.blockSelector || '').split(/[\n,]+/)) {
            const selector = raw.trim();
            if (!selector) continue;
            try {
                document.body.matches(selector);
                selectors.push(selector);
            } catch {
                // A typo in one custom selector must not disable the other blocks.
            }
        }
        const selector = selectors.join(',');
        const postSelector = (settings.postSelectors || []).join(',');
        if (!selector && !postSelector) return;
        const groups = new WeakMap();

        function prepare(img) {
            if (img.closest('.wp-lightbox-container, .wp-lightbox-overlay, .glightbox-container, button')) return;
            const gallery = img.closest('.wp-block-gallery');
            if (gallery && (!selector || !gallery.matches(selector))) return;
            // Keep explicit selectors and disabled Gutenberg blocks independent of the builder.
            const container = gallery || (selector && img.closest(selector)) ||
                (postSelector && !img.closest('.wp-block-image') && img.closest(postSelector));
            if (!container) return;

            const media = img.closest('picture') || img;
            let link = media.closest('a');
            if (link && groups.has(link)) {
                groups.set(link, container);
                return;
            }
            const original = getOriginalImageUrl(img);
            if (!original || /\.svg(?:[?#]|$)/i.test(original)) return;
            if (link) {
                // Keep navigation and download links working as authored.
                if (link.hasAttribute('download') || link.classList.contains('glightbox')) return;
                if (link.getAttribute('href') && !/\.(jpe?g|gif|png|webp|bmp|avif)$/i.test(link.pathname)) return;
                if (!link.getAttribute('href') || link.href === img.src) link.setAttribute('href', original);
            } else {
                link = document.createElement('a');
                link.setAttribute('href', original);
                media.before(link);
                link.appendChild(media);
            }
            groups.set(link, container);
            link.classList.add('glightbox');
            if (!link.hasAttribute('aria-label')) {
                link.setAttribute('aria-label', (settings.viewLarger || 'View larger image') + (img.alt ? ': ' + img.alt : ''));
            }
        }

        function scan(root) {
            if (root.nodeType !== Node.ELEMENT_NODE || root.closest('.glightbox-container')) return;
            if (root.matches('img')) prepare(root);
            else root.querySelectorAll('img').forEach(prepare);
        }
        scan(document.body);
        const observer = new MutationObserver(records => {
            for (const record of records) record.addedNodes.forEach(scan);
        });
        observer.observe(document.body, { childList: true, subtree: true });

        // Resolve current group membership at open time, including AJAX additions and removals.
        document.addEventListener('click', event => {
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
                event.shiftKey || event.altKey) return;
            const link = event.target.closest('a.glightbox');
            if (!link || !groups.has(link)) return;
            const group = groups.get(link);
            const scope = settings.groupPageImages ? document : group;
            const links = Array.from(scope.querySelectorAll('a.glightbox')).filter(item =>
                groups.has(item) && (settings.groupPageImages || groups.get(item) === group));
            const index = links.indexOf(link);
            if (index < 0) return;
            event.preventDefault();
            const viewer = GLightbox({
                elements: links.map(item => ({
                    href: item.href,
                    type: 'image',
                    alt: item.querySelector('img')?.alt || ''
                })),
                touchNavigation: settings.touchNavigation,
                loop: settings.loop,
                autoplayVideos: settings.autoplayVideos,
                // Older cached pages may still pass closeButton: false.
                closeButton: true,
                closeOnOutsideClick: settings.closeOnOutsideClick,
                preload: settings.preload,
                descPosition: false
            });
            viewer.on('close', () => {
                if (link.isConnected) link.focus({ preventScroll: true });
            });
            viewer.openAt(index);
            const dialog = document.getElementById('glightbox-body');
            if (dialog) {
                dialog.classList.add('beal-dialog');
                dialog.setAttribute('aria-label', settings.galleryLabel || 'Image gallery');
                dialog.setAttribute('aria-modal', 'true');
                dialog.querySelector('.gclose')?.setAttribute('aria-label', settings.closeLabel || 'Close');
                dialog.querySelector('.gprev')?.setAttribute('aria-label', settings.prevLabel || 'Previous image');
                dialog.querySelector('.gnext')?.setAttribute('aria-label', settings.nextLabel || 'Next image');
                dialog.focus({ preventScroll: true });
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initLightbox);
    } else {
        initLightbox();
    }
})();
