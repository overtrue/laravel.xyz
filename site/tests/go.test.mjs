import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { finishRound } from './quiz-round.mjs';

const origin = process.env.ORBIT_TEST_URL || 'http://localhost:4379';

test('the Go catalogue, lessons and rounds are discoverable in both languages', async () => {
  const catalog = await (await fetch(origin + '/account-catalog.json')).json();
  const lessons = catalog.lessons.filter(id => id.startsWith('go-'));
  const rounds = Object.keys(catalog.quizzes).filter(id => id.startsWith('go-'));
  assert.equal(lessons.length, 21);
  assert.equal(rounds.length, 7);
  assert.equal(catalog.quizzes['go-start'], '1201');
  for (const prefix of ['', '/zh']) {
    const entries = await (await fetch(origin + prefix + '/search.json')).json();
    const paths = new Set(entries.map(entry => entry.href));
    for (const id of lessons) assert.ok(paths.has(`${prefix}/go/learn/${id}/`), id);
    for (const id of rounds) {
      assert.ok(paths.has(`${prefix}/go/${id}/`), id);
      assert.ok(paths.has(`${prefix}/go/challenges/${id}/`), id);
    }
  }
});

test('a Go learner can explore a response, resume, save a lesson and clear their own round', {timeout: 180000}, async () => {
  const browser = await chromium.launch({channel: process.env.ORBIT_CHROME_CHANNEL || 'chrome'});
  try {
    const page = await browser.newPage({viewport: {width: 390, height: 844}, reducedMotion:'reduce'});
    const open = path => page.goto(origin + path, {waitUntil:'domcontentloaded'});
    await open('/go/');
    const desk = page.locator('#reading-desk');
    await desk.getByText('Missing book', {exact:true}).click();
    assert.equal(await desk.locator('.response:visible b').innerText(), '404');
    assert.deepEqual(JSON.parse(await desk.locator('.response:visible pre').innerText()), {message:'Not Found'});
    await desk.getByText('Filter by Go', {exact:true}).click();
    assert.deepEqual(JSON.parse(await desk.locator('.response:visible pre').innerText()).map(book => book.slug), ['quiet-code', 'field-guide']);

    await page.getByRole('link', {name:'Start the first lesson'}).click();
    await page.locator('[data-save="/go/learn/go-create-app/"]').click();
    await page.locator('[data-complete]').click();
    await open('/zh/go/');
    await page.locator('[data-series-progress]:visible').waitFor();
    assert.equal(await page.locator('[data-series-start]').getAttribute('href'),'/zh/go/learn/go-first-boot/');
    await open('/zh/orbit/');
    assert.equal(await page.locator('[data-resume-link]').getAttribute('href'), '/zh/go/learn/go-first-boot/');
    await page.locator('[data-saved-link][href="/zh/go/learn/go-create-app/"]').waitFor();

    // Finish out of order so the last completed lesson is in the middle of the course.
    for (const slug of ['go-route-map','go-first-boot']) {
      await open('/zh/go/learn/'+slug+'/');
      await page.locator('[data-complete]').click();
    }
    assert.equal(await page.locator('[data-next-checkpoint]').getAttribute('href'), '/zh/go/challenges/go-start/');
    await page.locator('[data-next-checkpoint]').click();
    await finishRound(page,[1,2,2,1]);
    assert.equal(await page.locator('[data-next-round]').getAttribute('href'), '/zh/go/challenges/go-catalog/');
    assert.equal(await page.locator('[data-review-for]:visible a').getAttribute('href'), '/zh/go/learn/go-route-map/');
    await open('/go/challenges/');
    await page.locator('[data-score-stop="go-start"][data-result="passed"]').waitFor();
    assert.equal(await page.locator('[data-total-score]').innerText(),'75');
    for (const path of ['/rust/challenges/','/challenges/']) {
      await open(path);
      assert.equal(await page.locator('[data-clears]').innerText(), '0');
    }
  } finally {
    await browser.close();
  }
});
