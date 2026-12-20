import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const origin = process.env.ORBIT_TEST_URL || 'http://localhost:4379';

test('only intentional lab milestones count, and continuation requires a real lesson arrival', {timeout:180000}, async () => {
  const browser = await chromium.launch({channel:process.env.ORBIT_CHROME_CHANNEL || 'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:360,height:800}, reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route(/googletagmanager\.com|google-analytics\.com|analytics\.google\.com|googlesyndication\.com/,route=>route.abort());
    await page.addInitScript(()=>{
      window.dataLayer = [];
      window.dataLayer.push = function(...items) {
        const events = JSON.parse(sessionStorage.getItem('test:labs') || '[]');
        for (const [cmd,name,params] of items) if (cmd==='event' && name.startsWith('lab_')) events.push([name,params]);
        sessionStorage.setItem('test:labs',JSON.stringify(events));
        return Array.prototype.push.apply(this,items);
      };
      window.gtag = function(){window.dataLayer.push(arguments)};
    });
    const calls = () => page.evaluate(()=>JSON.parse(sessionStorage.getItem('test:labs') || '[]'));
    const events = async id => (await calls()).filter(([,p])=>p.lab_id===id).map(([name,p])=>[name,p.lab_step || p.next_lesson_id]);
    const open = path=>page.goto(origin+path);
    const lab = page.locator('[data-lesson-lab]');
    const field = name=>lab.locator('[name="'+name+'"]');
    const commit = async (name,value)=>{
      await field(name).fill(value);
      await field(name).blur();
    };
    const expectComplete = async id => {
      assert.equal((await events(id)).filter(([name])=>name==='lab_complete').length,1,id);
    };

    await open('/learn/laravel-request-lab/');
    assert.deepEqual(await calls(),[]);
    await lab.locator('[type=reset]').click();
    assert.deepEqual(await calls(),[]);
    await field('units').fill('secret');
    await field('units').blur();
    await commit('units','0');
    await commit('units','999');
    await commit('units','88');
    await lab.locator('summary').click();
    await page.waitForFunction(()=>sessionStorage.getItem('test:labs').includes('lab_hint'));
    await field('path').selectOption('/lab/estimates');
    assert.deepEqual(await events('route'),[
      ['lab_start',undefined],['lab_retry','missing_path'],['lab_hint','missing_path'],['lab_step','missing_path']
    ]);
    assert.equal(JSON.stringify(await calls()).includes('secret'),false);
    await page.reload();
    await page.locator('.language-link').click();
    await lab.locator("form").waitFor();
    assert.equal(await lab.locator('[data-done]').count(),1);
    await commit('units','50');
    await expectComplete('route');
    assert.equal((await events('route')).length,6);
    await page.locator('[data-lab-next]').click();
    await page.waitForURL(origin+'/zh/learn/first-project/');
    await page.locator("[data-complete]").waitFor();
    assert.deepEqual((await events('route')).at(-1),['lab_next_lesson','first-project']);
    const next = (await calls()).at(-1)[1];
    assert.equal(next.lesson_id,'laravel-request-lab');
    assert.equal(next.learning_path,'web/beginner');
    assert.equal(next.site_locale,'zh');
    await page.reload();
    assert.equal((await events('route')).length,7);

    await page.locator('.board-states .options label').first().click();
    await page.locator('.board-states .options label').last().click();
    await expectComplete('first-project');
    await open('/learn/feature-tests/');
    assert.equal((await events('first-project')).some(([name])=>name==='lab_next_lesson'),false);
    await field('has').check();
    await field('once').check();
    await expectComplete('assertions');

    await open('/learn/php-stock-values/');
    for (const value of ['3','"3"','0']) await page.getByRole('button',{name:value,exact:true}).click();
    await expectComplete('stock');
    await open('/learn/composer-autoload-lab/');
    assert.deepEqual((await events('stock')).at(-1),['lab_next_lesson','composer-autoload-lab']);
    await field('file').selectOption('src/Money.php');
    await field('class').selectOption('Workshop\\Billing\\Money');
    await field('file').selectOption('src/Billing/Money.php');
    await field('namespace').selectOption('Workshop\\Billing');
    await expectComplete('composer');

    await open('/learn/eager-loading/');
    await field('linked').selectOption('none');
    await field('linked').selectOption('all');
    await field('render').uncheck();
    await expectComplete('queries');
    await open('/learn/cursor-pagination-lab/');
    await field('change').selectOption('insert');
    await field('change').selectOption('remove');
    await expectComplete('pages');
    await open('/tools/form-lab/');
    for (const value of ['valid','spaces','json','limit']) await page.locator('[value="'+value+'"] + span').click();
    await expectComplete('form-lab');
    await page.evaluate(()=>{
      const key='orbit:analytics:completed-lab';
      const source=JSON.parse(sessionStorage.getItem(key));
      source.at-=31*60*1000;
      sessionStorage.setItem(key,JSON.stringify(source));
    });
    await open('/learn/form-validation/');
    assert.equal((await events('form-lab')).length,6);
    await page.locator('[data-task-form] [type=submit]').click();
    await page.locator('[name=title]').fill('private draft');
    await page.locator('[data-task-form] [type=submit]').click();
    await expectComplete('form-validation');
    assert.equal(JSON.stringify(await calls()).includes('private draft'),false);
    await open('/learn/laravel-request-lab/');
    for (const i of [1,2]) await page.locator('.practice-cases label').nth(i).click();
    await expectComplete('laravel-request-lab');
    await open('/learn/api-resource-pagination/');
    for (const i of [2,1]) await page.locator('.practice-cases label').nth(i).click();
    await expectComplete('api-resource-pagination');
    await open('/learn/api-validated-writes/');
    await page.locator('[data-task-form] [type=submit]').click();
    await page.locator('[name=title]').fill('private draft');
    await page.locator('[data-task-form] [type=submit]').click();
    await expectComplete('api-validated-writes');

    for (const slug of ['blade-slot','blade-props','blade-attributes']) {
      await open('/learn/'+slug+'/');
      if (slug==='blade-slot') {
        await page.locator('[name=body]').fill('private draft');
        await page.locator('[name=body]').blur();
      } else if (slug==='blade-props') {
        await page.locator('[name=heading]').fill('private draft');
        await page.locator('[name=heading]').blur();
        await page.locator('[name=tone]').selectOption('warning');
      } else {
        await page.locator('[name=compact]').uncheck();
        await page.locator('[name=tone]').selectOption('success');
      }
      await expectComplete(slug);
    }
    const all = await calls();
    assert.equal(all.filter(([name])=>name==='lab_complete').length,15);
    for (const [,params] of all) {
      const {lab_id,lab_step,content_group} = params;
      assert.equal(content_group, ['lab',lab_id,lab_step].filter(Boolean).join('/'));
    }
    assert.equal(JSON.stringify(all).includes('private draft'),false);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});
