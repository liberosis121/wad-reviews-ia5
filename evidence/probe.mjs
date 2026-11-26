// Probe: edge cases of docs/api/ that neither checks/ nor the examples send.
// usage: node evidence/probe.mjs .   (starts src/server.js on a free port; run from the root of the folder)
import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';

const REPO = path.resolve(process.argv[2] || '.');
const port = await new Promise((res) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const child = spawn(process.execPath, ['src/server.js'], { cwd: REPO, env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
const base = `http://127.0.0.1:${port}`;
for (let i = 0; i < 80; i++) { try { if ((await fetch(base + '/api/health')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }

let fails = 0, n = 0;
async function call(method, p, body, headers = {}) {
  const init = { method, headers: { ...headers } };
  if (body !== undefined) { init.body = body; if (!('Content-Type' in headers)) init.headers['Content-Type'] = 'application/json'; }
  const r = await fetch(base + p, init);
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch {}
  return { status: r.status, type: r.headers.get('content-type') || '', text, json };
}
function expect(label, res, status, check = () => true) {
  n++;
  const okType = status === 204 ? res.text === '' : /application\/json/.test(res.type) && res.json !== undefined;
  let ok = res.status === status && okType;
  let why = '';
  try { if (ok && check(res.json) === false) { ok = false; why = 'check() false'; } } catch (e) { ok = false; why = e.message; }
  if (!ok) fails++;
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${label} → ${res.status} ${res.text.slice(0, 140)} ${why}`);
}
const fieldsAre = (...k) => (j) => j.error.code === 'VALIDATION' && Object.keys(j).join() === 'error' && Object.keys(j.error).sort().join() === 'code,fields,message' && JSON.stringify(Object.keys(j.error.fields).sort()) === JSON.stringify(k.sort());
const code = (c) => (j) => j.error.code === c && Object.keys(j.error).sort().join() === 'code,message';
const J = JSON.stringify;

// D1
for (const q of ['limit=0', 'limit=-1', 'limit=abc', 'limit=2.5', 'limit=100', 'limit=51', 'limit=', 'limit=1&limit=2', 'limit=+5', 'limit=%205', 'limit=1e1', 'limit=0x5'])
  expect(`D1 ?${q}`, await call('GET', `/api/products/cap/reviews?${q}`), 400, fieldsAre('limit'));
for (const q of ['page=0', 'page=-1', 'page=abc', 'page=2.5', 'page=', 'page=1&page=2'])
  expect(`D1 ?${q}`, await call('GET', `/api/products/cap/reviews?${q}`), 400, fieldsAre('page'));
expect('D1 both bad', await call('GET', '/api/products/cap/reviews?limit=0&page=abc'), 400, fieldsAre('limit', 'page'));
expect('D1 limit=50', await call('GET', '/api/products/cap/reviews?limit=50'), 200, (j) => j.limit === 50 && j.total === 2);
expect('D1 limit=1', await call('GET', '/api/products/cap/reviews?limit=1'), 200, (j) => j.reviews.length === 1 && j.reviews[0].id === 'r2');
expect('D1 page=999', await call('GET', '/api/products/cap/reviews?page=999'), 200, (j) => j.reviews.length === 0 && j.page === 999 && j.total === 2);
expect('D1 leading zero limit=05', await call('GET', '/api/products/cap/reviews?limit=05'), 200, (j) => j.limit === 5);
expect('unknown query ignored', await call('GET', '/api/products/cap/reviews?sort=x'), 200, (j) => j.total === 2);
expect('D5-ish bad limit, unknown product', await call('GET', '/api/products/kimono/reviews?limit=0'), 404, code('NOT_FOUND'));

// D2
expect('D2 text missing', await call('POST', '/api/products/jacket/reviews', J({ author: 'T1', rating: 3 })), 201, (j) => j.text === '');
expect('D2 text empty', await call('POST', '/api/products/jacket/reviews', J({ author: 'T2', rating: 3, text: '' })), 201, (j) => j.text === '');
expect('D2 text trimmed', await call('POST', '/api/products/jacket/reviews', J({ author: 'T3', rating: 3, text: '  hi  ' })), 201, (j) => j.text === 'hi');
expect('D2 text 500+spaces', await call('POST', '/api/products/jacket/reviews', J({ author: 'T4', rating: 3, text: ` ${'a'.repeat(500)} ` })), 201, (j) => j.text.length === 500);
expect('D2 text null', await call('POST', '/api/products/jacket/reviews', J({ author: 'T5', rating: 3, text: null })), 400, fieldsAre('text'));
expect('D2 text array', await call('POST', '/api/products/jacket/reviews', J({ author: 'T5', rating: 3, text: ['x'] })), 400, fieldsAre('text'));
expect('code points: 500 emoji', await call('POST', '/api/products/jacket/reviews', J({ author: 'T6', rating: 3, text: '😀'.repeat(500) })), 201);
expect('code points: 60 emoji author', await call('POST', '/api/products/jacket/reviews', J({ author: '😀'.repeat(60), rating: 3 })), 201);
expect('code points: 61 emoji author', await call('POST', '/api/products/jacket/reviews', J({ author: '😀'.repeat(61), rating: 3 })), 400, fieldsAre('author'));

// D3
expect('D3 An', await call('POST', '/api/products/scarf/reviews', J({ author: 'An', rating: 5 })), 201, (j) => j.author === 'An');
expect('D3 an', await call('POST', '/api/products/scarf/reviews', J({ author: 'an', rating: 5 })), 409, code('CONFLICT'));
expect('D3 " AN "', await call('POST', '/api/products/scarf/reviews', J({ author: ' AN ', rating: 5 })), 409, code('CONFLICT'));
expect('D3 minh on cap', await call('POST', '/api/products/cap/reviews', J({ author: 'MINH', rating: 5 })), 409, code('CONFLICT'));
expect('D3 invalid + conflict → 400 first', await call('POST', '/api/products/cap/reviews', J({ author: 'Minh', rating: 9 })), 400, fieldsAre('rating'));

// D4
expect('D4 empty rating', await call('GET', '/api/products/somi/rating'), 200, (j) => j.count === 0 && j.average === null && Object.keys(j).length === 3);

// D5
expect('D5 unknown product, invalid body', await call('POST', '/api/products/kimono/reviews', J({ rating: '5' })), 404, code('NOT_FOUND'));
expect('D5 unknown product, bad JSON', await call('POST', '/api/products/kimono/reviews', '{"a":'), 400, code('INVALID_JSON'));

// body shapes
for (const b of ['[]', '"x"', '5', 'null', '[{"author":"A","rating":5}]'])
  expect(`top-level ${b}`, await call('POST', '/api/products/cap/reviews', b), 400, code('INVALID_JSON'));
expect('no body', await call('POST', '/api/products/cap/reviews'), 400, fieldsAre('author', 'rating'));
expect('text/plain body', await call('POST', '/api/products/cap/reviews', '{"author":"X","rating":5}', { 'Content-Type': 'text/plain' }), 400, fieldsAre('author', 'rating'));
expect('too large', await call('POST', '/api/products/cap/reviews', J({ author: 'Big', rating: 5, text: 'x'.repeat(200000) })), 413, code('PAYLOAD_TOO_LARGE'));
expect('rating 5.0', await call('POST', '/api/products/socks/reviews', '{"author":"Five","rating":5.0}'), 201, (j) => j.rating === 5);
expect('rating true', await call('POST', '/api/products/socks/reviews', J({ author: 'Bool', rating: true })), 400, fieldsAre('rating'));
expect('author null', await call('POST', '/api/products/socks/reviews', J({ author: null, rating: 3 })), 400, fieldsAre('author'));

// paths and methods
expect('GET /api/nope', await call('GET', '/api/nope'), 404, code('NOT_FOUND'));
expect('GET /', await call('GET', '/'), 404, code('NOT_FOUND'));
expect('PUT /api/reviews/r1', await call('PUT', '/api/reviews/r1', '{}'), 404, code('NOT_FOUND'));
expect('DELETE /api/products/cap/reviews', await call('DELETE', '/api/products/cap/reviews'), 404, code('NOT_FOUND'));
expect('POST /api/products/cap/rating', await call('POST', '/api/products/cap/rating', '{}'), 404, code('NOT_FOUND'));
expect('CAP case-sensitive', await call('GET', '/api/products/CAP/reviews'), 404, code('NOT_FOUND'));
expect('GET /api/reviews/r1 (no such route)', await call('GET', '/api/reviews/r1'), 404, code('NOT_FOUND'));
expect('bad JSON on unknown path', await call('POST', '/api/nope', '{"a":'), 400, code('INVALID_JSON'));

// rules added in the review of the spec
const msg = (c, m) => (j) => code(c)(j) && j.error.message === m;
expect('OPTIONS → 404 JSON', await call('OPTIONS', '/api/products/cap/reviews'), 404, msg('NOT_FOUND', 'Endpoint not found.'));
{ const r = await fetch(base + '/api/health', { method: 'HEAD' }); n++; const ok = r.status === 200 && (await r.text()) === ''; if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'}  HEAD /api/health → ${r.status}`); }
expect('trailing slash list', await call('GET', '/api/products/cap/reviews/'), 200, (j) => j.total === 2);
expect('trailing slash rating', await call('GET', '/api/products/cap/rating/'), 200, (j) => j.count === 2);

expect('DELETE with bad JSON body keeps review', await call('DELETE', '/api/reviews/r1', '{'), 400, msg('INVALID_JSON', 'The request body is not valid JSON.'));
expect('r1 still there', await call('GET', '/api/products/cap/rating'), 200, (j) => j.count === 2);
expect('empty JSON body → {}', await call('POST', '/api/products/cap/reviews', ''), 400, fieldsAre('author', 'rating'));
expect('large text/plain body not read', await call('POST', '/api/products/cap/reviews', 'x'.repeat(200000), { 'Content-Type': 'text/plain' }), 400, fieldsAre('author', 'rating'));
expect('Content-Type case + charset', await call('POST', '/api/products/socks/reviews', J({ author: 'Charset', rating: 2 }), { 'Content-Type': 'Application/JSON; charset=utf-8' }), 201);
expect('rating 5e0', await call('POST', '/api/products/socks/reviews', '{"author":"Exp","rating":5e0}'), 201, (j) => j.rating === 5);
expect('top-level object msg', await call('POST', '/api/products/cap/reviews', '[]'), 400, msg('INVALID_JSON', 'The request body must be a JSON object.'));
expect('too large msg', await call('POST', '/api/nope', J({ t: 'x'.repeat(102400) })), 413, msg('PAYLOAD_TOO_LARGE', 'The request body is larger than 100 kB.'));
expect('exactly 102400 bytes ok', await call('POST', '/api/products/cap/reviews', J({ author: 'Edge', rating: 5, pad: 'x'.repeat(102400 - J({ author: 'Edge', rating: 5, pad: '' }).length) })), 201);
expect('unknown path msg', await call('GET', '/api/nope'), 404, msg('NOT_FOUND', 'Endpoint not found.'));
expect('unknown review msg', await call('DELETE', '/api/reviews/zzz'), 404, msg('NOT_FOUND', 'Review not found.'));
expect('unknown product msg', await call('GET', '/api/products/x/rating'), 404, msg('NOT_FOUND', 'Product not found.'));
expect('VALIDATION list msg', await call('GET', '/api/products/cap/reviews?limit=0'), 400, (j) => j.error.message === 'The query has invalid parameters.' && j.error.fields.limit === 'Must be a whole number from 1 to 50.');
expect('VALIDATION post msgs', await call('POST', '/api/products/cap/reviews', J({ author: 1, rating: 0, text: 1 })), 400, (j) => j.error.message === 'The review has invalid fields.' && j.error.fields.author === 'Must be a string of 1 to 60 characters.' && j.error.fields.rating === 'Must be a whole number from 1 to 5.' && j.error.fields.text === 'Must be a string of at most 500 characters.');
expect('CONFLICT msg', await call('POST', '/api/products/cap/reviews', J({ author: 'lan', rating: 1 })), 409, msg('CONFLICT', 'This author has already reviewed this product.'));
expect('list review keys in order', await call('GET', '/api/products/cap/reviews?limit=1'), 200, (j) => Object.keys(j).join() === 'reviews,page,limit,total' && Object.keys(j.reviews[0]).join() === 'id,productId,author,rating,text,createdAt');

expect('bad %-escape in product id', await call('GET', '/api/products/%ZZ/reviews'), 404, msg('NOT_FOUND', 'Product not found.'));
expect('JSON with charset=latin1 still JSON', await call('POST', '/api/products/socks/reviews', J({ author: 'Latin', rating: 3 }), { 'Content-Type': 'application/json; charset=latin1' }), 201);
expect('/API/health is not a row', await call('GET', '/API/health'), 404, msg('NOT_FOUND', 'Endpoint not found.'));
expect('page 9007199254740991 ok', await call('GET', '/api/products/cap/reviews?page=9007199254740991'), 200, (j) => j.page === 9007199254740991 && j.reviews.length === 0);
expect('page 9007199254740992 → 400', await call('GET', '/api/products/cap/reviews?page=9007199254740992'), 400, fieldsAre('page'));
expect('page 400 digits → 400', await call('GET', '/api/products/cap/reviews?page=' + '9'.repeat(400)), 400, fieldsAre('page'));

// ids
const a = await call('POST', '/api/products/tshirt/reviews', J({ author: 'Id1', rating: 4 }));
expect('id format', a, 201, (j) => /^r\d+$/.test(j.id));
expect('delete it', await call('DELETE', `/api/reviews/${a.json.id}`), 204);
const b = await call('POST', '/api/products/tshirt/reviews', J({ author: 'Id1', rating: 4 }));
expect('same author after delete, new id', b, 201, (j) => j.id !== a.json.id);
expect('rating rounding 1,2,2 → 1.67', await (async () => { for (const [au, r] of [['x1', 1], ['x2', 2], ['x3', 2]]) await call('POST', '/api/products/hoodie/reviews', J({ author: au, rating: r })); return call('GET', '/api/products/hoodie/rating'); })(), 200, (j) => j.average === 1.67 && j.count === 3);
expect('500 never HTML (health ok)', await call('GET', '/api/health'), 200, (j) => j.ok === true);

child.kill();
console.log(`\n${n - fails}/${n} probes as the spec says; ${fails} FAIL`);
process.exit(fails ? 1 : 0);
