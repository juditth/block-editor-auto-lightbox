<?php
if (PHP_SAPI!=='cli' || !defined('ATLAS_TEST_SUITE') || !ATLAS_TEST_SUITE) exit(1);
$previous=get_option('beal_settings');
update_option('beal_settings',['enabled'=>true,'loop'=>false,'preload'=>false]);
$options=BEAL_Lightbox_Handler::get_config();
verify_case(BEAL_Lightbox_Handler::is_enabled() && !$options['loop'] && !$options['preload']
    && $options['touchNavigation'] && $options['selector']==='.glightbox','Partial configuration');
update_option('beal_settings',[]);
verify_case(!BEAL_Lightbox_Handler::is_enabled(),'Missing enable flag');
update_option('beal_settings',$previous);
echo "PASS Lightbox defaults and explicit flags\n";
