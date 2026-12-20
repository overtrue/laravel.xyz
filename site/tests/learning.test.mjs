import { finishRound, starter } from './quiz-round.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

const origin = process.env.ORBIT_TEST_URL || 'http://localhost:4379';

test('practice, navigation and completion follow the same learning path', {timeout:180000}, async () => {
  const browser = await chromium.launch({channel:process.env.ORBIT_CHROME_CHANNEL || 'chrome'});
  try {
    for (const prefix of ['', '/zh']) {
      const page = await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'});
      const open = path => page.goto(origin+prefix+path,{waitUntil:'domcontentloaded'});
      const rail = page.locator('[data-steps]:visible');
      const next = page.locator('.article-paging:visible [data-paging-next]');
      const finish = async target => {
        await page.locator('[data-complete]').click();
        assert.equal(await page.locator('[data-next-checkpoint]').getAttribute('href'),prefix+target);
        assert.equal(await next.getAttribute('href'),prefix+target);
      };
      await open('/courses/?route=web&level=beginner');
      await page.locator('[data-roadmap][data-ready]').waitFor();
      const action = page.locator('[data-next-task]');
      const box = await action.boundingBox();
      assert.ok(box && box.y >= 0 && box.y+box.height <= 568, 'the first action fits on a small phone');
      const settings = page.locator('[data-route-settings]');
      assert.equal(await settings.evaluate(el=>el.open),false);
      await settings.locator('summary').focus(); await page.keyboard.press('Enter');
      assert.ok(await page.locator('#skill').isVisible());
      await settings.locator('summary').click();
      await action.click();
      await rail.waitFor();
      assert.equal(await rail.locator('[data-rail]').count(),3);
      assert.equal(await next.getAttribute('href'),prefix+'/learn/first-project/');
      const goals = page.locator('[data-goal][data-done]');
      const examples = page.locator('.practice-cases label');
      await examples.nth(1).click();
      await goals.first().waitFor();
      assert.equal(await goals.count(),1);
      await examples.nth(2).click();
      assert.equal(await goals.count(),2);
      await finish('/learn/first-project/');
      await next.click();
      await page.locator('[data-goals]').waitFor();
      const states = page.locator('.board-states label');
      await states.nth(0).click();
      assert.equal(await page.locator('[data-board-state]:visible').getAttribute('data-board-state'),'0');
      await states.nth(2).click();
      assert.match(await page.locator('[data-board-state]:visible .sample-row').innerText(),/done|已完成/);
      assert.equal(await goals.count(),2);
      await open('/learn/first-project/#try-it');
      await page.locator('.language-link').click();
      assert.equal(new URL(page.url()).hash,'#try-it');
      assert.equal(await page.locator('[data-board-state]:visible').getAttribute('data-board-state'),'2');
      await page.locator('.language-link').click();
      await finish('/learn/form-validation/');
      await next.click();
      const form = page.locator('[data-task-form]');
      const input = form.locator('[name=title]');
      const rows = page.locator('[data-task-rows] li:not([data-empty])');
      await form.locator('[type=submit]').click();
      assert.equal(await input.getAttribute('aria-invalid'),'true');
      assert.equal(await rows.count(),0);
      await input.fill('  Plan <chapter> & notes  '); await input.press('Enter');
      assert.deepEqual(await rows.allTextContents(),['Plan <chapter> & notes']);
      assert.equal(await input.inputValue(),'');
      await input.press('Enter');
      assert.equal(await rows.count(),1);
      assert.equal(await goals.count(),2);
      await finish('/challenges/starter/');
      await next.click();
      await finishRound(page,starter);
      await page.locator('[data-next-round]').click();
      await page.locator('[data-roadmap][data-track=api][data-ready]').waitFor();
      await action.click();
      await rail.waitFor();
      assert.equal(await rail.locator('[data-rail]').count(),6);
      await finish('/learn/api-validated-writes/');
      await next.click();
      await input.fill(' '); await input.press('Enter');
      const http = page.locator('[data-http-status]'), response = page.locator('[data-api-body]');
      assert.equal(await http.innerText(),'422');
      const missingTitle = 'The title field is required.';
      assert.deepEqual(JSON.parse(await response.innerText()),{message:missingTitle,errors:{title:[missingTitle]}});
      await input.fill('界'.repeat(121)); await input.press('Enter');
      assert.equal(await http.innerText(),'422');
      await input.fill('  Plan tomorrow  '); await page.locator('[name=done]').check();
      await form.locator('[type=submit]').click();
      assert.equal(await http.innerText(),'201');
      assert.deepEqual(JSON.parse(await response.innerText()),{data:{id:1,title:'Plan tomorrow',done:false}});
      await page.locator('[data-sent] summary').click();
      assert.deepEqual(JSON.parse(await page.locator('[data-sent] pre').innerText()),{title:'  Plan tomorrow  ',done:true});
      await finish('/learn/api-contract-tests/');
      await next.click();
      await finish('/learn/sanctum-owner-scope/');
      await open('/orbit/');
      assert.equal(await page.locator('[data-resume-link]').getAttribute('href'),prefix+'/learn/sanctum-owner-scope/');
      assert.equal(await page.locator('[data-resume-progress] progress').getAttribute('max'),'6');
      assert.equal(await page.locator('[data-resume-progress] progress').getAttribute('value'),'3');
      for (const [lesson,target] of [['sanctum-owner-scope','/learn/task-update-policy/'],['task-update-policy','/learn/authorization-matrix-tests/'],['authorization-matrix-tests','/challenges/rest-api/']]) {
        await open('/learn/'+lesson+'/');
        await finish(target);
      }
      await open('/courses/?route=api&level=builder');
      await page.locator('[data-roadmap][data-ready]').waitFor();
      assert.equal(await action.getAttribute('href'),prefix+'/challenges/rest-api/');
      await open('/');
      assert.equal(await page.locator('[data-resume-link]').getAttribute('href'),prefix+'/challenges/rest-api/');
      assert.equal(await page.locator('[data-home-secondary]').getAttribute('href'),prefix+'/courses/#course-library');
      await open('/courses/?route=ship&level=advanced');
      await page.locator('[data-roadmap][data-ready]').waitFor();
      await open('/learn/first-project/');
      assert.equal(await rail.getAttribute('data-trail'),'course');
      assert.equal(await rail.locator('[data-rail]').count(),6);
      await page.close();
    }
    const native = await browser.newPage();
    await native.route('**/_astro/*.js',route=>route.abort());
    await native.goto(origin+'/learn/first-project/#try-it');
    await native.locator('.board-states label').nth(2).click();
    await native.locator('.language-link').click();
    assert.equal(new URL(native.url()).hash,'#try-it');
    assert.equal(await native.locator('[data-board-state]:visible').getAttribute('data-board-state'),'2');
    await native.close();

    const plain = await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}});
    await plain.goto(origin+'/learn/first-project/');
    await plain.locator('.board-states label').nth(0).click();
    assert.equal(await plain.locator('[data-board-state]:visible .sample-row').innerText(),'No tasks yet.');
    assert.equal(await plain.locator('.article-paging:visible [data-paging-next]').getAttribute('href'),'/learn/form-validation/');
    await plain.goto(origin+'/zh/learn/form-validation/');
    await plain.locator('#try-it noscript details summary').first().click();
    assert.match(await plain.locator('#try-it noscript details[open] p').innerText(),/缺少标题/);
  } finally { await browser.close(); }
});

test('the request diagram can be explored and replayed across screen sizes', {timeout:90000}, async () => {
  const browser = await chromium.launch({channel:process.env.ORBIT_CHROME_CHANNEL || 'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
    const stage = page.locator('[data-module]:visible');
    const run = page.locator('[data-send]');
    for (const prefix of ['', '/zh']) {
      await page.goto(origin+prefix+'/');
      assert.equal(await stage.getAttribute('data-module'),'route');
      const notice = page.locator('[data-course-news]');
      if (!prefix) {
        assert.equal(await notice.locator('a').getAttribute('href'),'/courses/blade-components/');
        await notice.locator('button').click();
      }
      assert.ok(await notice.isHidden(),'dismissing the course notice persists across languages');
      assert.deepEqual(await page.locator('#featured-courses a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
        ['/courses/?route=web&level=beginner','/courses/?route=api&level=builder','/rust/','/go/'].map(url=>prefix+url));
      await page.locator('#inspect-route').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await stage.getAttribute('data-module'),'blade');
      await run.click();
      await page.locator('[data-running="route"]').waitFor();
      await page.locator('[data-running="blade"]').waitFor();
      await page.locator('[data-running="browser"]').waitFor();
      assert.equal(await stage.getAttribute('data-module'),'browser');
      await run.click();
      await page.locator('label.step[for=inspect-blade]').click();
      assert.equal(await page.locator('[data-engine]').getAttribute('data-running'),null);
      assert.equal(await stage.getAttribute('data-module'),'blade');
      const more = page.locator('.nav-more');
      await more.locator('summary').click();
      await more.locator('a').first().focus();
      await page.keyboard.press('Escape');
      assert.equal(await more.evaluate(el => el.open),false);
      assert.equal(await more.locator('summary').evaluate(el => el===document.activeElement),true);
      await more.locator('summary').click();
      await more.locator('a[href="'+prefix+'/stars/"]').click();
      await page.waitForURL(origin+prefix+'/stars/');
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(origin+'/');
    await run.click();
    assert.equal(await stage.getAttribute('data-module'),'browser');
    await page.setViewportSize({width:1280,height:800});
    assert.equal(await stage.getAttribute('data-module'),'browser');
    const copy = await page.locator('#home-title').boundingBox();
    assert.ok((await stage.boundingBox()).x >= copy.x + copy.width);
    await page.locator('#inspect-browser').focus();
    await page.keyboard.press('ArrowLeft');
    assert.equal(await stage.getAttribute('data-module'),'blade');
    assert.equal(await stage.evaluate(el=>el.getAnimations({subtree:true}).length),0);
    const plain = await browser.newPage({viewport:{width:320,height:568},javaScriptEnabled:false});
    await plain.goto(origin+'/zh/');
    await plain.locator('label.step[for=inspect-browser]').click();
    assert.equal(await plain.locator('[data-module]:visible').getAttribute('data-module'),'browser');
    assert.match(await plain.locator('.step-note:visible').innerText(),/读完入门篇/);
    assert.ok(await plain.locator('[data-send]').isHidden());
    await plain.locator('.nav-more summary').click();
    await plain.locator('.nav-more a[href="/zh/docs/"]').click();
    await plain.waitForURL(origin+'/zh/docs/');
  } finally { await browser.close(); }
});

test('find a lesson, edit its Blade preview and practice without changing the score', {timeout:120000}, async () => {
  const browser = await chromium.launch({channel:process.env.ORBIT_CHROME_CHANNEL || 'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:360,height:760},reducedMotion:'reduce'});
    await page.goto(origin+'/zh/',{waitUntil:'domcontentloaded'});
    await page.locator('[data-search-open]').click();
    await page.getByRole('button',{name:'课程',exact:true}).click();
    await page.locator('[data-more-results]').click();
    assert.equal(await page.locator('#search-results a').count(),20);
    await page.locator('#search-query').fill('Blade');
    await page.locator('#search-results a[href="/zh/learn/blade-attributes/"]').click();
    const studio = page.locator('[data-studio]');
    await studio.locator('[name=body]').fill('<strong>文字</strong>');
    assert.equal(await studio.locator('[data-body]').innerText(),'<strong>文字</strong>');
    await studio.locator('[name=tone]').selectOption('success');
    await studio.locator('[name=compact]').uncheck();
    assert.equal(await studio.locator('[data-classes]').innerText(),'class="notice"');
    await studio.locator('[type=reset]').click();
    await studio.locator('[data-classes]').filter({hasText:'class="notice warning compact"'}).waitFor();
    assert.equal(await studio.locator('[data-body]').innerText(),'已添加任务。');
    for (const path of [null,'/go/learn/go-create-app/','/rust/learn/rust-greeting/']) {
      if (path) await page.goto(origin+path,{waitUntil:'domcontentloaded'});
      const review = page.locator('[data-lesson-review]');
      await review.locator('summary').first().click();
      const drills = review.locator('[data-drill]');
      await drills.first().waitFor();
      for (const drill of await drills.all()) {
        const correct = await drill.getAttribute('data-correct');
        await drill.locator('[data-pick]:not([data-pick="'+correct+'"])').first().click();
        assert.ok(await drill.locator('.why').isHidden());
        await drill.locator('[data-pick="'+correct+'"]').click();
        assert.ok(await drill.locator('.why').isVisible());
      }
      await review.locator('.reset').click();
      assert.equal(await review.locator('[data-solved]').count(),0);
      assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.includes('quiz:'))),false);
    }
  } finally { await browser.close(); }
});
