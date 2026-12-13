import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { answerQuestion, finishRound, foundation } from './quiz-round.mjs';

const origin = process.env.ORBIT_TEST_URL || 'http://localhost:4379';

test('record learner actions once across refreshes and translations, and grade each submitted attempt', {timeout: 180000}, async () => {
  const browser = await chromium.launch({channel: process.env.ORBIT_CHROME_CHANNEL || 'chrome'});
  try {
    const page = await browser.newPage();
    const open = path => page.goto(origin + path, {waitUntil:'domcontentloaded'});
    const calls = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('test:events') ?? '[]'));
    // Only the test double receives events, even if this suite targets a production build.
    await page.route(/googletagmanager\.com|google-analytics\.com|analytics\.google\.com/, route => route.abort());
    await page.addInitScript(() => {
      window.dataLayer = [];
      window.dataLayer.push = function(...entries) {
        const events = JSON.parse(sessionStorage.getItem('test:events') ?? '[]');
        for (const [command, name, params] of entries) if (command === 'event') events.push([name, params]);
        sessionStorage.setItem('test:events', JSON.stringify(events));
        return Array.prototype.push.apply(this, entries);
      };
      window.gtag = function() { window.dataLayer.push(arguments); };
    });
    const complete = page.locator('[data-complete]');
    const expected = [];
    const lesson = (event, lesson_id, course_id, path_step, site_locale, learning_path = 'web/beginner', series = 'php') =>
      expected.push([event, {series, course_id, learning_path, site_locale, lesson_id, path_step}]);
    const result = (course_id, result, score, site_locale, learning_path = 'web/beginner', series = 'php') =>
      expected.push(['challenge_result', {series, course_id, learning_path, site_locale, result, score}]);

    await open('/');
    assert.deepEqual(await calls(), []);
    await page.locator('[data-resume-link]').click();
    await complete.waitFor();
    lesson('lesson_start', 'laravel-request-lab', 'php-composer', 1, 'en');
    assert.deepEqual(await calls(), expected);
    await page.reload();
    await page.locator('a.language-link').click();
    await complete.click();
    lesson('lesson_complete', 'laravel-request-lab', 'php-composer', 1, 'zh');
    await complete.click();
    await complete.click();
    for (const [i, slug] of ['first-project', 'form-validation'].entries()) {
      await page.locator('[data-next-checkpoint]').click();
      await complete.click();
      lesson('lesson_start', slug, 'taskboard', i + 2, 'zh');
      lesson('lesson_complete', slug, 'taskboard', i + 2, 'zh');
    }
    await open('/learn/first-project/');
    assert.equal(await complete.getAttribute('aria-pressed'), 'true');
    assert.deepEqual(await calls(), expected);

    await open('/challenges/php-composer/');
    for (let i = 0; i < 3; i++) {
      await answerQuestion(page, i, foundation.perfect[i]);
      await page.locator('[data-question="' + i + '"] [data-advance]').click();
    }
    await page.locator('a.language-link').click();
    assert.deepEqual(await calls(), expected);
    await answerQuestion(page, 3, foundation.perfect[3]);
    result('php-composer', 'passed', 100, 'zh');
    assert.deepEqual(await calls(), expected);
    await page.reload();
    await page.locator('[data-question="3"] [data-advance]').click();
    await page.locator('[data-replay]').click();
    assert.deepEqual(await calls(), expected);
    await finishRound(page, foundation.half);
    result('php-composer', 'failed', 50, 'zh');
    await page.locator('#corrections summary').click();
    await page.locator('[data-missed] button[value="0"]').click();
    await page.locator('[data-missed] [data-more]').click();
    await page.locator('[data-missed] button[value="1"]').click();
    assert.equal(await page.locator('[data-practice-count]').innerText(),'2 / 2');
    assert.deepEqual(await calls(), expected);

    await open('/courses/?route=api&level=builder');
    await page.locator('[data-roadmap][data-ready]').waitFor();
    await page.locator('[data-next-task]').click();
    await complete.waitFor();
    lesson('lesson_start', 'api-resource-pagination', 'rest-api', 1, 'en', 'api/builder');
    const {funnel} = JSON.parse(await readFile(new URL('../../reports/beginner-funnel.json', import.meta.url), 'utf8'));
    assert.equal(funnel.isOpenFunnel, false);
    const steps = funnel.steps.map(({filterExpression: {funnelEventFilter: filter}}) => {
      const conditions = filter.funnelParameterFilterExpression.andGroup.expressions;
      return [filter.eventName, Object.fromEntries(conditions.map(({funnelParameterFilter: p}) => [p.eventParameterName, p.stringFilter.value]))];
    });
    const journey = (await calls()).filter(([name]) => name !== 'challenge_result');
    assert.deepEqual(steps, journey.map(([name, {learning_path, lesson_id}]) => [name, {learning_path, lesson_id}]));

    for (const [series, slug] of [['go', 'go-create-app'], ['rust', 'rust-beta']]) {
      const course = series + '-start';
      await open('/zh/' + series + '/learn/' + slug + '/');
      await complete.click();
      lesson('lesson_start', slug, course, 1, 'zh', series, series);
      lesson('lesson_complete', slug, course, 1, 'zh', series, series);
      await open('/' + series + '/challenges/' + course + '/');
      const key = await page.locator('[data-quiz]').getAttribute('data-key');
      await finishRound(page, [...key].map(Number));
      result(course, 'passed', 100, 'en', series, series);
    }
    assert.deepEqual(await calls(), expected);
  } finally {
    await browser.close();
  }
});
