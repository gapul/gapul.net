import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const base = process.argv[2] ?? 'http://127.0.0.1:8787';
const request = (path, options) => fetch(new URL(path, base), {
  ...options,
  redirect: 'manual',
  signal: AbortSignal.timeout(5000),
});

const html = await request('/', { headers: { 'User-Agent': 'Mozilla/5.0' } });
assert.equal(html.status, 200);
assert.match(html.headers.get('Content-Type'), /^text\/html/);
assert.match(html.headers.get('Vary'), /\buser-agent\b/i);
assert.match(await html.text(), /<title>gapul\.net<\/title>/);

const card = await request('/', { headers: { 'User-Agent': 'curl/8.0' } });
assert.equal(card.status, 200);
assert.match(card.headers.get('Content-Type'), /^text\/plain/);
assert.match(card.headers.get('Vary'), /\buser-agent\b/i);
assert.equal(await card.text(), await readFile('dist/card.txt', 'utf8'));

assert.equal((await request('/blog/')).status, 200);
assert.equal((await request('/__workers_smoke_missing__')).status, 404);

for (const path of ['matrix/client', 'matrix/server', 'nostr.json']) {
  const route = '/.well-known/' + path;
  const response = await request(route);
  assert.equal(response.status, 200, route);
  assert.match(response.headers.get('Content-Type'), /^application\/json/);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), '*', route);
  assert.equal(await response.text(), await readFile('public' + route, 'utf8'));
}

for (const path of ['webfinger?resource=acct%3Agapul%40gapul.net', 'host-meta', 'nodeinfo']) {
  const route = '/.well-known/' + path;
  const response = await request(route);
  assert.equal(response.status, 301, route);
  assert.equal(response.headers.get('Location'), 'https://social.gapul.net' + route);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), '*', route);
}

for (const back of ['/contact/', '/en/contact/']) {
  const honeypot = await request('/api/contact', {
    method: 'POST',
    body: new URLSearchParams({ back, company: 'smoke-test' }),
  });
  assert.equal(honeypot.status, 303);
  assert.equal(honeypot.headers.get('Location'), new URL(back + '?sent=1', base).href);

  const invalid = await request('/api/contact', {
    method: 'POST',
    body: new URLSearchParams({ back }),
  });
  assert.equal(invalid.status, 303);
  assert.equal(invalid.headers.get('Location'), new URL(back + '?error=1', base).href);
}

console.log('Worker routes, discovery responses, and contact redirects passed');
