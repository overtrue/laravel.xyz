import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { chromium } from 'playwright-core';

const origin = process.env.ORBIT_TEST_URL || 'http://localhost:4379';

test('course experiments reproduce the PHP, HTTP and SQLite examples in both languages', {timeout:180000}, async () => {
  const browser = await chromium.launch({channel:process.env.ORBIT_CHROME_CHANNEL || 'chrome'});
  try {
    const errors = [];
    const page = await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/googletagmanager\.com|google-analytics\.com|analytics\.google\.com|googlesyndication\.com/,r=>r.abort());
    const output = page.locator('.monitor');
    const field = name=>page.locator('[data-lesson-lab] [name="'+name+'"]');
    async function check(pattern) {
      assert.match(await output.innerText(),pattern);
      assert.ok(await output.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1));
    }
    for (const prefix of ['', '/zh']) {
      const open = slug=>page.goto(origin+prefix+'/learn/'+slug+'/');
      await page.goto(origin+prefix+'/tools/');
      const links = await page.locator('.course-labs a').evaluateAll(list=>list.map(link=>link.href));
      assert.equal(links.length,10);
      await page.locator('.course-labs a').first().click();
      await page.waitForURL(links[0]);
      await check(/422/);
      await field('units').fill('50');
      await check(/19950/);
      await field('method').selectOption('POST');
      await check(/405/);
      await field('path').selectOption('/lab/estimates');
      await check(/404/);
      await page.locator('[data-lesson-lab] [type=reset]').click();
      await page.waitForFunction(()=>document.querySelector('.monitor strong').textContent.startsWith('422'));
      await field('key').selectOption('quantity');
      await check(/required/);

      await open('php-stock-values');
      await check(/InvalidArgumentException.*string/s);
      await page.locator('[data-units="3"]').click();
      await check(/1447/);
      await field('units').fill('3.0');
      await check(/float/);
      await field('units').fill('0');
      await check(/^250/);
      await field('price').fill('invalid');
      await check(/JsonException/);

      await open('composer-autoload-lab');
      await field('file').selectOption('src/Money.php');
      await check(/^14\.47/);
      await field('class').selectOption('Workshop\\Billing\\Money');
      await check(/src\/Billing\/Money.php/);
      await field('file').selectOption('src/Billing/Money.php');
      await check(/class → Workshop\\Money/);
      await field('namespace').selectOption('Workshop\\Billing');
      await check(/^14\.47/);

      await open('eager-loading');
      await check(/1 \+ 8 = 9.*1 \+ 1 = 2/s);
      await field('linked').selectOption('none');
      await check(/1 \+ 0 = 1.*1 \+ 0 = 1/s);
      await field('linked').selectOption('all');
      await field('render').uncheck();
      await check(/1 \+ 0 = 1.*1 \+ 1 = 2/s);
      const file = await page.locator('.lab a[download]').getAttribute('href');
      assert.equal(await (await page.request.get(origin+file)).text(),await readFile(new URL('../public/examples/QueryLab.php.txt',import.meta.url),'utf8'));

      await open('cursor-pagination-lab');
      await field('change').selectOption('insert');
      await check(/#7.*OFFSET 2 → 7 · 6.*id < 7 → 6 · 5/s);
      await field('change').selectOption('remove');
      await field('size').selectOption('3');
      await check(/#5.*OFFSET 3 → 4 · 3 · 2.*id < 6 → 5 · 4 · 3/s);

      await open('feature-tests');
      await check(/^1 \/ 3/);
      await field('has').check();
      await check(/^2 \/ 3/);
      await field('once').check();
      await check(/^3 \/ 3/);

      await open('first-project');
      if (prefix) assert.equal(await page.locator('[data-board-state]:visible').getAttribute('data-board-state'),'2');
      await page.locator('.board-states .options label').nth(1).click();
      await page.locator('[data-markup]').click();
      assert.equal(await page.locator('.sample-row:visible').innerText(),'<b>Blade</b>');
      assert.match(await page.locator('.encoded code').innerText(),/&lt;b&gt;Blade&lt;\/b&gt;/);
      await page.locator('.board-states .options label').last().click();
      assert.match(await page.locator('.encoded code').innerText(),/done|已完成/);
      await open('form-validation');
      for (const size of [121,120]) {
        await page.locator('[data-size="'+size+'"]').click();
        await page.locator('[data-task-form] [type=submit]').click();
        assert.equal(await page.locator('#practice-error').isVisible(),size>120);
        assert.equal(await page.locator('[data-task-rows] li:not([data-empty])').count(),size>120 ? 0 : 1);
      }
      const plain = await browser.newPage({javaScriptEnabled:false});
      await plain.goto(origin+prefix+'/learn/eager-loading/');
      assert.ok(await plain.locator('.lab a[download]').isVisible());
      await plain.locator('.lab summary').click();
      assert.match(await plain.locator('.lab details p').innerText(),/1 \+ 8/);
      await plain.close();
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});
