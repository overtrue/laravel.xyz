import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { answerQuestion, finishRound, foundation } from './quiz-round.mjs';

const origin = process.env.ORBIT_TEST_URL || 'http://localhost:4379';

test('guest rounds survive a browser restart, including feedback and migrated tab progress', {timeout:150000}, async () => {
  const directory = await mkdtemp(join(tmpdir(),'orbit-guest-'));
  let context;
  const errors = [], writes = [];
  async function launch() {
    context = await chromium.launchPersistentContext(directory,{
      channel:process.env.ORBIT_CHROME_CHANNEL || 'chrome', reducedMotion:'reduce',
      viewport:{width:390,height:844},
    });
    await context.route(/googletagmanager\.com|google-analytics\.com|analytics\.google\.com/,route=>route.abort());
    const page = context.pages()[0];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',request=>{
      if (new URL(request.url()).pathname === '/api/progress') writes.push(request.method());
    });
    return page;
  }
  const open = (page,path) => page.goto(origin+path,{waitUntil:'domcontentloaded'});
  try {
    const first = await launch();
    await open(first,'/challenges/php-composer/');
    await answerQuestion(first,0,foundation.perfect[0]);
    await first.locator('[data-question="0"] [data-advance]').click();
    await answerQuestion(first,1,foundation.perfect[1]);
    await open(first,'/go/challenges/go-start/');
    await answerQuestion(first,0,1);
    await first.locator('[data-question="0"] [data-advance]').click();
    await first.evaluate(()=>sessionStorage.setItem('orbit-quiz:guest:v1:rust-start',JSON.stringify({index:1,answers:[1]})));
    await open(first,'/rust/challenges/rust-start/');
    await first.locator('[data-question="1"]:visible').waitFor();
    await context.close();

    const second = await launch();
    await open(second,'/zh/orbit/');
    await second.locator('[data-resume-round="php-composer"]:visible').waitFor();
    assert.equal(await second.locator('[data-resume-round]:visible').count(),3);
    await second.locator('[data-resume-round="php-composer"]').click();
    await second.locator('[data-question="1"] [data-explanation]').waitFor();
    assert.ok(await second.locator('[data-question="1"] input[value="2"]').isChecked());
    assert.equal(await second.locator('[data-round-score]').innerText(),'50');
    await second.locator('[data-question="1"] [data-advance]').click();
    await finishRound(second,foundation.perfect,2);
    await open(second,'/zh/go/challenges/go-start/');
    await second.locator('[data-question="1"]:visible').waitFor();
    const other = await context.newPage();
    await open(other,'/go/challenges/go-start/');
    await answerQuestion(other,1,2);
    await second.locator('[data-question="1"] [data-explanation]').waitFor();
    await open(second,'/orbit/');
    await second.locator('[data-resume-round="rust-start"]:visible').waitFor();
    assert.equal(await second.locator('[data-resume-round]:visible').count(),2);
    assert.equal(await second.locator('[data-total-score]').innerText(),'100');
    assert.deepEqual(errors,[]);
    assert.deepEqual(writes,[]);
  } finally {
    await context?.close();
    await rm(directory,{recursive:true,force:true});
  }
});
