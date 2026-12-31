const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, firefox, webkit } = require('playwright');
const assets = path.resolve(__dirname, '../assets');
const image = (name) => `<figure class="wp-block-image"><img src="/${name}.webp" alt="${name}" width="80" height="80" loading="lazy"></figure>`;
const gallery = (id, body) => `<div id="${id}" class="wp-block-gallery">${body}</div>`;

async function fixture(browser, body, settings = {}, options = {}) {
    const page = await browser.newPage(options);
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => route.fulfill({
        contentType: 'image/png',
        body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64')
    }));
    await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><base href="https://atlas.invalid/">' + body);
    await page.addStyleTag({path: path.join(assets, 'glightbox/glightbox.min.css')});
    await page.addStyleTag({path: path.join(assets, 'css/custom-lightbox.css')});
    await page.addScriptTag({path: path.join(assets, 'glightbox/glightbox.min.js')});
    await page.evaluate(options => { window.bealSettings = options; }, {
        loop:true, touchNavigation:true, closeButton:true, closeOnOutsideClick:true, preload:true,
        ...settings
    });
    await page.addScriptTag({path: path.join(assets, 'js/auto-lightbox.js')});
    assert.deepEqual(errors, []);
    return {page, errors};
}

async function open(page, selector, count) {
    await page.focus(selector);
    await page.keyboard.press('Enter');
    await page.waitForSelector('.gslide.current img', {state:'visible'});
    assert.equal(await page.locator('.gslide').count(), count);
    assert.equal(await page.getByRole('dialog',{name:'Image gallery'}).count(),1);
    assert(await page.evaluate(()=>document.querySelector('[role=dialog]').contains(document.activeElement)));
}
async function close(page, selector) {
    await page.keyboard.press('Escape');
    await page.waitForSelector('.glightbox-container', {state:'detached'});
    assert.equal(await page.evaluate(sel => document.activeElement.matches(sel), selector), true, 'focus restored');
}

(async () => {
    for (const engine of [chromium, firefox, webkit]) {
    console.log('▶ Lightbox', engine.name());
    const browser = await engine.launch({headless:true});
    try {
        for (const file of process.argv.slice(2)) {
            const body = require('node:fs').readFileSync(file, 'utf8');
            const {page, errors} = await fixture(browser, body);
            const selector = '.wp-block-gallery a.glightbox';
            assert.equal(await page.locator(selector).count(), 1);
            assert.equal(await page.locator(selector+' img').getAttribute('alt'), 'Photo');
            assert.equal(await page.locator('figcaption').textContent(), 'Caption');
            await open(page, selector, 1);
            await close(page, selector);
            assert.deepEqual(errors, []);
            await page.close();
            console.log('PASS rendered gallery', path.basename(file));
        }
        {
            const {page, errors} = await fixture(browser,
                gallery('gallery', image('one') + image('two')) + image('outside'));
            assert.equal(await page.locator('a.glightbox').count(), 3);
            const attrs = await page.locator('#gallery img').first().evaluate(n=>[n.alt,n.width,n.height,n.loading]);
            assert.deepEqual(attrs,['one',80,80,'lazy']);
            await open(page, '#gallery a', 2);
            await page.keyboard.press('ArrowRight');
            await page.waitForSelector('.gslide.current img[src$="two.webp"]');
            await close(page, '#gallery a');
            await page.evaluate(markup => document.querySelector('#gallery').insertAdjacentHTML('beforeend', markup), image('three'));
            assert.equal(await page.locator('#gallery a').count(), 3, 'AJAX addition inside existing gallery');
            await open(page, 'a[href$="three.webp"]', 3);
            await close(page, 'a[href$="three.webp"]');
            await page.evaluate(() => document.querySelector('#gallery figure').remove());
            await open(page, '#gallery a', 2);
            await close(page, '#gallery a');
            assert.deepEqual(errors, []);
            await page.close();
            console.log('PASS gallery, keyboard, focus, dynamic insertion and removal');
        }
        {
            const {page, errors} = await fixture(browser, `
                <div class="wp-block-image"><a href="/product/"><img src="/small.jpg"></a></div>
                <div class="wp-block-image wp-lightbox-container"><img src="/native.jpg"></div>
                <div class="wp-block-image"><img src="/logo.svg?v=2"></div>
                <div class="wp-block-image"><picture><img src="data:," data-srcset="/small.jpg 320w, /big-900x600.jpg?v=3 900w" alt="Photo"></picture></div>
                <div class="wp-block-image"><a href="/chosen.webp" aria-label="Custom"><img src="/thumb.jpg"></a></div>
                <div class="custom"><img src="/extra.webp"></div>`, {blockSelector:'[, .custom',groupPageImages:true});
            assert.equal(await page.locator('a[href="/product/"]:not(.glightbox)').count(), 1);
            assert.equal(await page.locator('.wp-lightbox-container a').count(), 0);
            assert.equal(await page.locator('a.glightbox').count(), 3);
            assert.equal(await page.locator('a:has(>picture)').getAttribute('href'), '/big.jpg?v=3');
            assert.equal(await page.locator('a[href="/chosen.webp"]').getAttribute('aria-label'), 'Custom');
            await open(page, '.custom a', 3);
            await close(page, '.custom a');
            assert.deepEqual(errors, []);
            await page.close();
            console.log('PASS original URLs, lazy images, intentional links, native blocks, custom selectors, grouping');
        }
        {
            const postSelectors = ['.brxe-post-content', '.elementor-widget-theme-post-content', '.et_pb_post_content'];
            const body = postSelectors.map((selector,i) =>
                `<section class="${selector.slice(1)}"><div><img src="/post-${i}.jpg"><img src="/more-${i}.jpg"></div>
                <a href="/detail/"><img src="/link.jpg"></a>${image('single')}${gallery('g'+i,image('group'))}</section>`
            ).join('') + '<aside><img src="/outside.jpg"></aside><div class="custom"><img src="/custom.jpg"></div>';
            const {page, errors} = await fixture(browser, body, {
                postSelectors, blockSelector:'.custom', hasAutoWpImage:'', hasAutoWpGallery:''
            });
            assert.equal(await page.locator('a.glightbox').count(),7);
            assert.equal(await page.locator('aside a, .wp-block-image a, a.glightbox[href="/detail/"]').count(),0);
            for (const selector of postSelectors) {
                const link = selector + ' div a:first-child';
                await open(page, link, 2);
                await close(page, link);
            }
            assert.deepEqual(errors, []);
            await page.close();
            const one = await fixture(browser, body, {
                postSelectors:[postSelectors[1]], hasAutoWpImage:false, hasAutoWpGallery:false
            });
            assert.equal(await one.page.locator('a.glightbox').count(),2);
            assert.equal(await one.page.locator(postSelectors[1]+' a.glightbox').count(),2);
            assert.deepEqual(one.errors, []);
            await one.page.close();
            console.log('PASS builder post content, independent groups, disabled blocks and custom targets');
        }
        {
            const {page, errors} = await fixture(browser, gallery('gallery',image('one')) + image('outside'),
                {hasAutoWpGallery:false});
            assert.equal(await page.locator('#gallery a').count(),0);
            assert.equal(await page.locator('a.glightbox').count(),1);
            assert.deepEqual(errors, []);
            await page.close();
            console.log('PASS disabled gallery stays untouched');
        }
        for (const width of [1280, 375]) {
            const {page, errors} = await fixture(browser,
                '<header>Menu</header><main style="padding-top:120px">' + image('header-test') + '</main>',
                { closeButton:false, closeOnOutsideClick:false }, {viewport:{width,height:720},hasTouch:width===375});
            await page.addStyleTag({content: `
                header { position:fixed; inset:0 0 auto; height:100px; background:white; z-index:2000000000; }
                button { padding:24px; }
            `});
            await open(page, 'main a', 1);
            const closeButton = page.locator('#glightbox-body .gclose');
            assert.equal(await closeButton.count(), 1, 'Single image must have a close button even with legacy settings');
            const reachable = await closeButton.evaluate(button => {
                const box = button.getBoundingClientRect();
                const target = document.elementFromPoint(box.x + box.width/2, box.y + box.height/2);
                return button.contains(target) && button.querySelector('svg').getBoundingClientRect().width > 0;
            });
            assert.ok(reachable, 'Close icon must be visible and clickable above fixed navigation');
            if (width === 375) await closeButton.tap();
            else await closeButton.click();
            await page.waitForSelector('.glightbox-container', {state:'detached'});
            assert.equal(await page.evaluate(()=>document.elementFromPoint(10,10).tagName),'HEADER');
            assert.deepEqual(errors, []);
            await page.close();
            console.log('PASS close above fixed navigation',width);
        }
        {
            const {page, errors} = await fixture(browser, image('mobile'), {}, {
                viewport: {width:390, height:844}, hasTouch:true, isMobile:engine !== firefox
            });
            await page.addStyleTag({content:'figure img { width:80px; height:80px; }'});
            await page.tap('figure img');
            await page.waitForSelector('.gslide.current img[src$="mobile.webp"]');
            await page.tap('.gclose');
            await page.waitForSelector('.glightbox-container', {state:'detached'});
            assert.deepEqual(errors, []);
            await page.close();
            console.log('PASS mobile tap and close');
        }
    } finally { await browser.close(); }
    }
})().catch(err => {console.error(err); process.exitCode = 1;});
