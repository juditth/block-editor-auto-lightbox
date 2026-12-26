<?php
if (PHP_SAPI !== 'cli') { exit(1); }
require getcwd() . '/wp-load.php';
if (!defined('ATLAS_TEST_SUITE') || !ATLAS_TEST_SUITE) { throw new RuntimeException('Disposable site required'); }

function checkLightbox($ok, $label) {
    if (!$ok) { throw new RuntimeException($label); }
    echo "PASS $label\n";
}

$plugin = Block_Editor_Auto_Lightbox::get_instance();
$options = get_option('beal_settings');
checkLightbox(get_option('beal_version') === BEAL_VERSION && !empty($options['enabled']), 'activation sets defaults');
update_option('beal_settings', ['enabled'=>false, 'loop'=>false]);
$plugin->enqueue_frontend_assets();
checkLightbox(!wp_script_is('glightbox', 'enqueued'), 'disabled skips assets');
$plugin->activate();
$options = get_option('beal_settings');
checkLightbox(!$options['loop'] && !$options['enabled'] && $options['touch_navigation'], 'upgrade preserves choices');
set_error_handler(static function ($level, $message) { throw new ErrorException($message); });
try {
    $options = $plugin->sanitize_settings(['enabled'=>'1']);
} finally { restore_error_handler(); }
checkLightbox($options['enabled'] && !$options['loop'] && $options['block_selector'] === '', 'optional fields');
update_option('beal_settings', $options);
$plugin->enqueue_frontend_assets();
checkLightbox(wp_script_is('beal-auto-lightbox', 'enqueued') && wp_style_is('glightbox','enqueued'), 'enabled loads assets');
checkLightbox($plugin->add_settings_link([]) === [], 'anonymous user has no settings link');
wp_set_current_user((int)get_users(['role'=>'administrator','fields'=>'ID'])[0]);
checkLightbox(count($plugin->add_settings_link([])) === 1, 'administrator has settings link');
