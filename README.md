=== Atlas Auto Lightbox ===
Contributors: jitka88
Tags: lightbox, gallery, blocks, image, glightbox
Requires at least: 7.0
Tested up to: 7.2
Stable tag: 2.1.1
Requires PHP: 8.2
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Automatically adds a responsive lightbox to your WordPress block images. Supports galleries and lazy-loading.

== Description ==

Atlas Auto Lightbox is a lightweight, zero-configuration plugin that automatically adds a beautiful lightbox to your WordPress image and gallery blocks. Built with the powerful GLightbox library.

Post Content is enabled by default for Bricks (.brxe-post-content), Elementor Pro (.elementor-widget-theme-post-content) and Divi (.et_pb_post_content). Each builder can be disabled independently in General Settings. Custom selectors remain separate.

**Key Features:**

*   **Zero Configuration:** Works out of the box with standard WordPress blocks (`.wp-block-image`, `.wp-block-gallery`).
*   **Original Image Detection:** Automatically finds and displays the full-size image, even if you inserted a smaller size.
*   **Lazy Load Support:** Fully compatible with WordPress native lazy loading.
*   **Accessibility:** Built with accessibility in mind (ARIA support, keyboard navigation).
*   **Smart Grouping:** Automatically groups images in the same gallery block. Option to group ALL page images.
*   **Touch Friendly:** Swipe navigation for mobile devices.

== Installation ==

1.  Upload the plugin files to the `/wp-content/plugins/block-editor-auto-lightbox` directory, or install the plugin through the WordPress plugins screen.
2.  Activate the plugin through the 'Plugins' screen in WordPress.
3.  Navigate to **Settings -> Atlas Auto Lightbox** to configure options (optional).

== Frequently Asked Questions ==

= Does this work with custom blocks? =
Yes! You can add any CSS selector in the plugin settings to target custom blocks or containers.

== Changelog ==

= 2.1.1 =
* Always show the close button, including for single images and previously saved settings.

= 2.1.0 =
* Add separate Post Content selectors for Bricks, Elementor Pro and Divi. Respect disabled WordPress image and gallery options inside builders. Keep the viewer above sticky menus and enlarge the close button. Update Plugin Update Checker.

= 2.0.1 =
* Extend tests for default settings, dynamically inserted gallery images, keyboard focus and download links.

= 2.0.0 =

* Require WordPress 7.0 or later and PHP 8.2 or later.
* Introduce the shared Atlas settings interface and Czech translations.
* Update galleries when images are added or removed and respect existing links and native WordPress lightboxes.
* Improve keyboard focus, translated dialog labels and touch navigation.
* Remove the stored plugin version on uninstall.

= 1.0.9 =

* Use the Atlas Auto Lightbox display name without changing plugin identifiers.
* Standardize author, GPL license and PHP 8.2+/WordPress 6.0+ requirements.
* Align menu position and provide a localized, permission-aware Settings link.
* Correct documentation and update metadata.

= 1.0.8 =
*   Fix release version to udpate plugin properly

= 1.0.7 =
*   Fix visible caption

= 1.0.6 =
*   Disabled captions/descriptions in lightbox view.

= 1.0.5 =
*   Switched to custom update server to avoid GitHub API rate limits.

= 1.0.4 =
*   Fixed settings persistence issue where settings would disappear after plugin updates.
*   Added version tracking and automatic settings migration.
*   Changed default for "Group All Page Images" to OFF (unchecked) for better out-of-box experience.
*   Settings now properly merge with defaults on every page load.

= 1.0.3 =
*   Refactored lightbox engine for strict block isolation using per-block GLightbox instances.
*   Fixed issue where single images were incorrectly grouped with galleries.
*   Improved compatibility with lazy-loaded images and attachment page links.

= 1.0.2 =
*   Fixed hanging issue when lightbox opening images linked to attachment pages.
*   Improved image link detection.

= 1.0.1 =
*   Added plugin update checker for WP

= 1.0.0 =
*   Initial release.
