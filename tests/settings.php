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
checkLightbox($options['auto_bricks'] && $options['auto_elementor'] && $options['auto_divi'], 'builders enabled by default');
update_option('beal_settings', ['enabled'=>false, 'loop'=>false, 'auto_divi'=>false, 'block_selector'=>'.my-article']);
$plugin->enqueue_frontend_assets();
checkLightbox(!wp_script_is('glightbox', 'enqueued'), 'disabled skips assets');
$plugin->activate();
$options = get_option('beal_settings');
checkLightbox(!$options['loop'] && !$options['enabled'] && $options['touch_navigation'], 'upgrade preserves choices');
checkLightbox(!$options['auto_divi'] && $options['auto_bricks'] && $options['auto_elementor']
    && $options['block_selector']==='.my-article', 'upgrade preserves disabled builders and custom targets');
set_error_handler(static function ($level, $message) { throw new ErrorException($message); });
try {
    $options = $plugin->sanitize_settings(['enabled'=>'1','auto_elementor'=>'1']);
} finally { restore_error_handler(); }
checkLightbox($options['enabled'] && !$options['loop'] && $options['block_selector'] === '', 'optional fields');
checkLightbox($options['close_button'] === true, 'saving settings retains the close button');
$options['close_button'] = false;
update_option('beal_settings', $options);
checkLightbox(BEAL_Lightbox_Handler::get_config()['closeButton'] === true, 'legacy settings cannot hide close button');
$plugin->enqueue_frontend_assets();
$inline = wp_scripts()->get_data('beal-auto-lightbox','data');
checkLightbox(preg_match('/"closeButton":(?:true|"1")/', $inline), 'legacy settings enable close on frontend');
checkLightbox(str_contains($inline, '"postSelectors":[".elementor-widget-theme-post-content"]'), 'only the enabled builder reaches the frontend');
checkLightbox(wp_script_is('beal-auto-lightbox', 'enqueued') && wp_style_is('glightbox','enqueued'), 'enabled loads assets');
checkLightbox($plugin->add_settings_link([]) === [], 'anonymous user has no settings link');
wp_set_current_user((int)get_users(['role'=>'administrator','fields'=>'ID'])[0]);
checkLightbox(count($plugin->add_settings_link([])) === 1, 'administrator has settings link');
