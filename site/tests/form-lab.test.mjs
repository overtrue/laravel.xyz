import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { chromium } from 'playwright-core';

const origin = process.env.ORBIT_TEST_URL || 'http://localhost:4379';

test('form lab matches the Laravel test cases and remains readable without scripts', async () => {
  const browser = await chromium.launch({channel:process.env.ORBIT_CHROME_CHANNEL || 'chrome'});
  try {
    const errors = [];
    for (const prefix of ['', '/zh']) {
      const page = await browser.newPage({viewport:{width:320,height:700}, reducedMotion:'reduce'});
      page.on('pageerror',error=>errors.push(error.message));
      await page.route(/googletagmanager\.com|google-analytics\.com|googlesyndication\.com/,route=>route.abort());
      const lab = prefix+'/tools/form-lab/';
      await page.goto(origin+prefix+'/');
      await page.locator('.featured-lab').click();
      await page.waitForURL(origin+lab);
      const result = page.locator('[data-response]:visible');
      for (const format of ['html','json']) {
        await page.locator('input[value="'+format+'"] + span').click();
        for (const title of ['blank','spaces','valid','limit','long']) {
          await page.locator('input[value="'+title+'"] + span').click();
          const valid = title==='valid' || title==='limit';
          assert.equal(await result.locator('strong').innerText(), format==='html' ? '302' : valid ? '201' : '422');
          const expected = format==='html' ? (valid ? 'created' : 'errors.title') : (valid ? 'data.title' : 'errors.title[0]');
          assert.ok((await result.locator('pre').innerText()).includes(expected));
          assert.equal(await page.locator('[data-reason]:visible').getAttribute('data-reason'),title);
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        }
      }
      const file = await page.locator('.notes a[download]').getAttribute('href');
      const response = await page.request.get(origin+file);
      assert.equal(await response.text(),await readFile(new URL('../public/examples/FormResponseTest.php.txt',import.meta.url),'utf8'));
      await page.goto(origin+prefix+'/resources/');
      await page.locator('.jump-index').click();
      await page.locator('#catalog-query').fill('horizon');
      assert.equal(await page.locator('[data-resource]:visible').count(),1);
      await page.locator('.field-guide a').first().click();
      await page.waitForURL(origin+lab);
      await page.close();
      const plain = await browser.newPage({javaScriptEnabled:false});
      await plain.goto(origin+lab);
      assert.equal(await plain.locator('.notes dt').count(),4);
      assert.ok(await plain.locator('.notes a[download]').isVisible());
      await plain.close();
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});
