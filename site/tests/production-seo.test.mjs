import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = resolve('dist');
const origin = 'https://laravel.xyz';
const sitemap = await readFile(join(root, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.ok(urls.length > 0, 'Production sitemap must not be empty');
assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap URLs');
const indexed = new Set(urls);
const html = new Map();
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (entry.name === 'index.html') {
      const route = '/' + path.slice(root.length + 1).replace(/index\.html$/, '');
      html.set(new URL(route, origin).href, await readFile(path, 'utf8'));
    }
  }
}
await walk(root);
function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
}
function tags(source, name) {
  return [...source.matchAll(new RegExp('<' + name + '\\b[^>]*>', 'gi'))].map(m => attrs(m[0]));
}
for (const url of urls) {
  assert.equal(new URL(url).origin, origin, url);
  const source = html.get(url);
  assert.ok(source, 'Missing sitemap page: ' + url);
  assert.ok(!tags(source, 'meta').some(a => a.name === 'robots' && /noindex/i.test(a.content)), url);
  const links = tags(source, 'link');
  assert.equal(links.find(a => a.rel === 'canonical')?.href, url);
  for (const lang of ['en', 'zh-CN', 'x-default']) {
    const target = links.find(a => a.rel === 'alternate' && a.hreflang === lang)?.href;
    assert.ok(indexed.has(target), 'Missing alternate: ' + url + ' ' + lang);
    assert.equal(tags(html.get(target), 'link').find(a => a.rel === 'alternate' && a.hreflang === (new URL(url).pathname.startsWith('/zh/') ? 'zh-CN' : 'en'))?.href, url);
  }
}
for (const path of ['/', '/zh/', '/privacy/', '/zh/privacy/']) assert.ok(indexed.has(origin + path), path);
for (const path of ['/orbit/', '/zh/orbit/']) {
  assert.ok(!indexed.has(origin + path), path);
  assert.ok(tags(html.get(origin + path), 'meta').some(a => a.name === 'robots' && /noindex/i.test(a.content)), path);
}
for (const path of ['/privacy/', '/zh/privacy/']) assert.ok(html.get(origin + path).includes('Google AdSense'), path);
for (const [url, source] of html) {
  for (const a of tags(source, 'a')) {
    if (!a.href || !a.href.startsWith('/') || a.href.startsWith('//')) continue;
    const target = new URL(a.href, origin);
    if (!target.pathname.endsWith('/')) continue;
    assert.ok(html.has(origin + target.pathname), 'Broken internal link: ' + url + ' -> ' + a.href);
  }
}
console.log('Validated ' + urls.length + ' indexed URLs and internal directory links across ' + html.size + ' pages.');
