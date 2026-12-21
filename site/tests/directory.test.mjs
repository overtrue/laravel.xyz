import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { chromium } from 'playwright-core';

const origin = process.env.ORBIT_TEST_URL || 'http://localhost:4379';
const google = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com|googlesyndication\.com/;

test('directories turn evidence and reading into practical next steps in both languages', {timeout:180000}, async () => {
  const browser=await chromium.launch({channel:process.env.ORBIT_CHROME_CHANNEL || 'chrome'});
  const errors=[];
  try {
    for (const prefix of ['', '/zh']) {
      const page=await browser.newPage({viewport:{width:320,height:790},reducedMotion:'reduce'});
      page.on('pageerror',error=>errors.push(error.message));
      await page.route(google,route=>route.abort());
      await page.addInitScript(()=>{
        window.dataLayer=[];
        window.gtag=function(){window.dataLayer.push(arguments)};
      });
      const open=path=>page.goto(origin+prefix+path);
      const select=(name,value)=>page.locator('[name="'+name+'"]').selectOption(value);
      const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url());
      const events=()=>page.evaluate(()=>window.dataLayer.filter(entry=>entry[0]==='event' && entry[1].startsWith('lab_')).map(entry=>[entry[1],entry[2]]));
      const checkLesson=async (lab,slug)=>{
        const recorded=await events();
        assert.equal(recorded.filter(([name,p])=>name==='lab_complete' && p.learning_path==='directory' && p.lab_id===lab).length,1);
        await page.locator('[data-lab-next]').click();
        await page.waitForURL(origin+prefix+'/learn/'+slug+'/');
        await page.waitForFunction(()=>window.dataLayer.some(entry=>entry[1]==='lab_next_lesson'));
        assert.ok((await events()).some(([name,p])=>name==='lab_next_lesson' && p.lab_id===lab && p.next_lesson_id===slug));
      };

      await open('/resources/');
      const rows=page.locator('.field-guide [data-step-code]');
      assert.equal(await rows.count(),6);
      await rows.first().locator('[data-answer=no]').click();
      assert.ok(await rows.first().locator('[role=status]').isVisible());
      assert.equal(await page.locator('.field-guide [data-done]').count(),0);
      for (const [index,answer] of [1,0,1,0,1,0].entries()) {
        const row=rows.nth(index);
        if (index) await row.locator('summary').click();
        await row.locator('button').nth(answer).click();
        assert.equal(await page.locator('.field-guide [data-done]').count(),index+1);
      }
      await fits();
      await checkLesson('diagnosis','feature-tests');
      await open('/resources/');
      assert.equal(await page.locator('.field-guide [data-done]').count(),6);
      assert.deepEqual(await events(),[]);

      await open('/packages/');
      const compare=page.locator('[data-compare]');
      await compare.click();
      await select('support','13.0');
      await compare.click();
      assert.equal(await page.locator('[data-step-code][data-done]').count(),1);
      await select('php','8.4');
      await compare.click();
      await select('support','12.0');
      await compare.click();
      await page.locator('#catalog-query').fill('overtrue/laravel-lang');
      assert.equal(await page.locator('.retired:visible').count(),1);
      await fits();
      await checkLesson('constraints','composer-autoload-lab');

      await open('/stars/');
      assert.equal(await page.locator('.assignment').count(),12);
      for (const group of ['start','view','quality','tools']) {
        await page.locator('[data-kind="'+group+'"]').click();
        assert.equal(await page.locator('.person:visible').count(),3);
      }
      await page.locator('.contact-sheet a[href="#aarondfrancis"]').click();
      await page.locator('#aarondfrancis details[open]').waitFor();
      assert.equal(await page.locator('#aarondfrancis .assignment a').getAttribute('href'),prefix+'/learn/explain-composite-index/');
      await page.locator('#catalog-query').fill(prefix?'服务商配置':'provider setting');
      assert.ok(await page.locator('#overtrue').isVisible());
      await page.locator('#overtrue summary').click();
      await fits();
      await page.locator('#overtrue .assignment a').click();
      await page.waitForURL(origin+prefix+'/tools/env-check/#try-it');

      await open('/reading/');
      const shelf=page.locator('.book-deck label');
      for (const [index,slug] of ['form-lab','reservation-idempotency','composer-autoload-lab'].entries()) {
        await shelf.nth(index).click();
        const link=await page.locator('.book-note:visible a').getAttribute('href');
        assert.ok(link.startsWith(prefix+'/') && link.includes(slug));
        await fits();
      }
      const legacy=page.locator('[data-save="https://laravel.com/learn"]');
      assert.equal(await legacy.locator('..').locator('a').getAttribute('href'),'https://www.youtube.com/watch?v=MOLZOXqaomM');
      assert.ok(await page.locator('a[href="'+prefix+'/go/"]').count());

      await open('/docs/');
      for (const major of ['12','13']) {
        await select('major',major);
        for (const topic of ['validation','scheduling','eloquent-relationships','routing']) {
          await select('chapter',topic);
          assert.equal(await page.locator('[data-major]:visible').getAttribute('href'),'https://laravel.com/php/docs/'+major+'.x/'+topic);
          await fits();
        }
      }

      await open('/sites/');
      await select('sample','1');
      const download=page.waitForEvent('download');
      await page.locator('[data-download]:visible').click();
      const file=await download;
      assert.equal(file.suggestedFilename(),'laravel-question.md');
      assert.match(await readFile(await file.path(),'utf8'),/GET \/tasks\?page=2/);
      await fits();

      await open('/jobs/');
      for (const input of await page.locator('.criterion input').all()) await input.check();
      assert.ok(await page.locator('[data-finished]').isVisible());
      await page.locator('.criterion input').nth(2).uncheck();
      assert.equal(await page.locator('[data-next]:visible a').getAttribute('href'),prefix+'/learn/validation-boundary-tests/');
      await fits();

      await open('/ecosystem/');
      assert.equal(await page.locator('.source-note').count(),6);
      await page.locator('#pingcrm summary').click();
      assert.match(await page.locator('#pingcrm .source-note p').innerText(),/withQueryString/);
      await fits();
      await page.close();
    }
    const plain=await browser.newPage({javaScriptEnabled:false});
    await plain.route(google,route=>route.abort());
    await plain.goto(origin+'/resources/');
    assert.ok(await plain.locator('.evidence [role=status] p').first().isVisible());
    await plain.goto(origin+'/docs/');
    assert.equal(await plain.locator('[data-major]:visible').count(),8);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});
