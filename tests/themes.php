<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { exit(1); }
require getcwd() . '/wp-load.php';
if (!defined('ATLAS_TEST_SUITE') || !ATLAS_TEST_SUITE) { exit(1); }
require_once ABSPATH . 'wp-admin/includes/image.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
if (get_stylesheet() !== getenv('ATLAS_THEME')) { throw new RuntimeException('Unexpected theme ' . get_stylesheet()); }
$uploads = wp_upload_dir();
$path = $uploads['path'] . '/gallery.jpg';
imagejpeg(imagecreatetruecolor(800, 600), $path, 90);
$file = apply_filters('wp_handle_upload', [
    'file'=>$path, 'url'=>$uploads['url'].'/gallery.jpg', 'type'=>'image/jpeg',
], 'upload');
if ($file['type'] !== 'image/webp' || !is_file($file['file'])) { throw new RuntimeException('Missing WebP image'); }
$id = wp_insert_attachment(['post_mime_type'=>'image/webp', 'post_title'=>'Gallery fixture'], $file['file']);
update_post_meta($id, '_wp_attachment_image_alt', 'Photo');
wp_update_attachment_metadata($id, wp_generate_attachment_metadata($id, $file['file']));
$product = new WC_Product_Simple();
$product->set_name('Gallery fixture');
$product->set_image_id($id);
$product->set_gallery_image_ids([$id]);
$product->save();
$image = $product->get_image('full');
if (!str_contains($image, '.webp') || !str_contains($image, 'alt="Photo"') || !str_contains($image, 'srcset=')) {
    throw new RuntimeException('WooCommerce image output');
}
$block = '<!-- wp:gallery --><figure class="wp-block-gallery has-nested-images"><!-- wp:image {"id":'.$id.'} --><figure class="wp-block-image">'.$image.'<figcaption>Caption</figcaption></figure><!-- /wp:image --></figure><!-- /wp:gallery -->';
$html = do_blocks($block);
foreach (['wp-block-gallery','wp-block-image','alt="Photo"','srcset=','Caption','.webp'] as $required) {
    if (!str_contains($html, $required)) { throw new RuntimeException('Missing '.$required); }
}
file_put_contents(getenv('ATLAS_OUTPUT'), $html);
$product->delete(true);
wp_delete_attachment($id, true);
echo 'PASS product and gallery markup with ' . get_stylesheet() . PHP_EOL;
