<?php
if (PHP_SAPI!=='cli' || !defined('ATLAS_TEST_SUITE') || !ATLAS_TEST_SUITE) exit(1);
$previous=get_option('beal_settings');
update_option('beal_settings',['enabled'=>true,'loop'=>false,'preload'=>false]);
$handler=new BEAL_Lightbox_Handler();
verify_case($handler::is_enabled() && !$handler::get_config()['loop'],'Handler uses saved settings');
update_option('beal_settings',['enabled'=>false,'loop'=>true,'touch_navigation'=>false]);
verify_case(!$handler::is_enabled() && $handler::get_config()['loop'] && !$handler::get_config()['touchNavigation'],
    'Handler reads changed options without stale state');
update_option('beal_settings',['enabled'=>true,'loop'=>false,'preload'=>false]);
$options=BEAL_Lightbox_Handler::get_config();
verify_case(BEAL_Lightbox_Handler::is_enabled() && !$options['loop'] && !$options['preload']
    && $options['touchNavigation'] && $options['selector']==='.glightbox','Partial configuration');
update_option('beal_settings',[]);
verify_case(!BEAL_Lightbox_Handler::is_enabled(),'Missing enable flag');
update_option('beal_settings',$previous);
echo "PASS Lightbox defaults and explicit flags\n";
