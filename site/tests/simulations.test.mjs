import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const origin = process.env.ORBIT_TEST_URL || 'http://localhost:4379';
const google = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com|googlesyndication\.com/;

test('beginner simulations teach recovery, keep progress and credit the actual next lesson', {timeout:240000}, async () => {
  const browser = await chromium.launch({channel:process.env.ORBIT_CHROME_CHANNEL || 'chrome'});
  const errors = [];
  try {
    for (const prefix of ['', '/zh']) {
      const page = await browser.newPage({viewport:{width:320,height:730},reducedMotion:'reduce'});
      page.setDefaultTimeout(10000);
      page.on('pageerror',e=>errors.push(e.message));
      await page.route(google, r=>r.abort());
      await page.addInitScript(()=>{
        const events=JSON.parse(sessionStorage.getItem('test:events') || '[]');
        window.dataLayer=[];
        window.dataLayer.push=function(...items) {
          for (const [cmd,name,p] of items) if (cmd==='event' && name.startsWith('lab_')) {
            events.push([name,p]);
            sessionStorage.setItem('test:events',JSON.stringify(events));
          }
          return Array.prototype.push.apply(this,items);
        };
        window.gtag=function(){window.dataLayer.push(arguments)};
      });
      const sim=page.locator('[data-sim]');
      const click=key=>sim.locator('[data-action="'+key+'"]').click();
      const choose=(name,value)=>page.locator('[name="'+name+'"]').selectOption(value);
      const values=()=>sim.locator('dd').allTextContents();
      const events=()=>page.evaluate(()=>JSON.parse(sessionStorage.getItem('test:events') || '[]'));
      let id;
      async function start(path) {
        await page.goto(origin+prefix+path);
        await sim.locator('[data-experiment]').waitFor();
        id=await sim.getAttribute('data-sim');
        await click('reset');
        assert.ok(!(await events()).some(([,p])=>p.lab_id===id));
      }
      async function finish() {
        const recap=sim.locator('[data-lab-recap]');
        assert.ok(await recap.isVisible(),id+' '+JSON.stringify(await values()));
        assert.ok(await sim.evaluate(el=>document.documentElement.scrollWidth<=innerWidth+1 && el.scrollWidth<=el.clientWidth+1),id);
        const link=recap.locator('[data-lab-next]');
        const next=await link.getAttribute('href');
        assert.equal(next.startsWith('/zh/'),!!prefix);
        await link.click();
        await page.waitForURL(origin+next);
        await page.waitForFunction(id=>JSON.parse(sessionStorage.getItem('test:events')).some(([key,p])=>key==='lab_next_lesson' && p.lab_id===id),id);
        const recorded=(await events()).filter(([,p])=>p.lab_id===id);
        for (const key of ['lab_start','lab_complete','lab_next_lesson']) assert.equal(recorded.filter(([name])=>name===key).length,1,id+' '+key);
        assert.equal(recorded.at(-1)[1].next_lesson_id,next.split('/').at(-2));
        assert.doesNotMatch(JSON.stringify(recorded),/Nova|Quiet Code|Revised|MISSING|2026-01/);
      }

      await start('/learn/conditional-stock-update/');
      await choose('sku','MISSING');
      await click('order');
      assert.deepEqual(await values(),['5','0','false']);
      await click('order');
      await click('order');
      assert.ok(await sim.locator('summary span').isVisible());
      await sim.locator('summary').click();
      await choose('sku','BOOK');
      await click('order');
      assert.ok(await sim.locator('summary span').isHidden());
      for (const name of ['lab_retry','lab_hint']) {
        assert.equal((await events()).filter(([key,p])=>key===name && p.lab_step==='win').length,1);
      }
      assert.deepEqual(await values(),['1','1','true']);
      await click('order');
      assert.deepEqual(await values(),['1','0','false']);
      await page.reload();
      await choose('qty','0');
      await click('order');
      assert.deepEqual(await values(),['5','—','throw']);
      await finish();

      await start('/learn/dispatch-after-commit/');
      for (const action of ['open','work','rollback','open','commit']) await click(action);
      assert.deepEqual(await values(),['1','1','0']);
      await click('work');
      assert.deepEqual(await values(),['1','0','1']);
      await finish();

      await start('/go/learn/go-filter-slice/');
      await click('filter');
      assert.match(await sim.locator('.readout').innerText(),/Quiet Code.*Field Guide/s);
      await choose('topic','music');
      await choose('slice','nil');
      await click('filter');
      assert.deepEqual(await values(),['3','0','null']);
      await choose('slice','empty');
      await click('filter');
      assert.match(await sim.locator('.readout code').innerText(),/200\s+\[\]/);
      await finish();

      await start('/rust/learn/rust-note-policy/');
      await click('send');
      assert.deepEqual(await values(),['403','Draft','Original']);
      await choose('actor','Ada');
      await click('send');
      assert.deepEqual(await values(),['allow','Draft','Revised']);
      await choose('edit','blank');
      await click('send');
      assert.deepEqual(await values(),['required','Draft','Original']);
      await finish();

      await start('/tools/artisan/');
      for (const action of ['save','migrate','save','column']) await click(action);
      assert.equal((await values())[0],'Pending');
      await click('migrate');
      await click('save');
      assert.equal((await values())[0],'Ran');
      await finish();

      await start('/tools/env-check/');
      for (const action of ['edit','restart','cache']) await click(action);
      assert.deepEqual(await values(),['Nova','Nova','Orbit']);
      await click('restart');
      assert.deepEqual(await values(),['Nova','Nova','Nova']);
      await finish();

      await start('/tools/validation/');
      await click('validate');
      await choose('date','spaces');
      await click('validate');
      assert.deepEqual((await values()).slice(1),['null','date']);
      await choose('rules','nullable|date');
      await click('validate');
      assert.deepEqual((await values()).slice(1),['null','pass']);
      for (const date of ['2026-02-29','2028-02-29']) {
        await choose('date',date);
        await click('validate');
        assert.equal((await values())[2],date.startsWith('2026')?'date':'pass');
      }
      await finish();

      await start('/tools/schedule/');
      assert.notEqual((await values())[0],'—');
      await choose('timezone','Asia/Shanghai');
      await click('check');
      assert.deepEqual((await values()).slice(0,2),['2026-01-05 01:00','2026-01-05 09:00']);
      await click('advance');
      await choose('frequency','weekly');
      await choose('day','0');
      await click('next');
      assert.equal((await values())[0],'2026-01-11 01:00');
      await choose('timezone','America/New_York');
      await choose('frequency','daily');
      await page.locator('[name=run-time]').fill('02:30');
      await page.locator('[name=utc]').fill('2026-03-08T06:59');
      await click('next');
      assert.equal((await values())[0],'2026-03-09 06:30');
      await finish();
      await page.close();
    }
    const plain=await browser.newPage({javaScriptEnabled:false});
    await plain.route(google,r=>r.abort());
    await plain.goto(origin+'/learn/dispatch-after-commit/');
    assert.ok(await plain.locator('[data-console]').isHidden());
    await plain.locator('[data-sim] summary').click();
    assert.ok(await plain.locator('[data-sim] details p').isVisible());
    assert.ok(await plain.locator('a[download="TransactionLab.php"]').isVisible());
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});

test('a slow script cannot lose first-lesson choices made before progress loads', async () => {
  const browser = await chromium.launch({channel:process.env.ORBIT_CHROME_CHANNEL || 'chrome'});
  try {
    const page=await browser.newPage();
    const gate=Promise.withResolvers();
    await page.route(/\.js$/, async route=>{
      await gate.promise;
      await route.continue();
    });
    await page.route(google,r=>r.abort());
    await page.goto(origin+'/learn/laravel-request-lab/',{waitUntil:'commit'});
    const choices=page.locator('.practice-cases label');
    await choices.nth(1).click();
    await choices.nth(2).click();
    assert.ok(await page.locator('[data-goals]').isHidden());
    gate.resolve();
    await page.locator('[data-goals]').waitFor();
    assert.equal(await page.locator('[data-goal][data-done]').count(),2);
    assert.equal(await page.locator('[data-early-choice]').count(),0);
  } finally { await browser.close(); }
});
