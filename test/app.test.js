import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';

import { createApp } from '../src/app.js';

const JSON_TYPE = 'application/json; charset=utf-8';

let server;
let baseUrl;

before(async () => {
  server = createApp();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  server.closeAllConnections();
  await once(server, 'close');
});

test('GET /healthz answers 200 with status ok', async () => {
  const res = await fetch(`${baseUrl}/healthz`);

  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), JSON_TYPE);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

test('GET /healthz ignores the query string', async () => {
  const res = await fetch(`${baseUrl}/healthz?verbose=1`);

  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

test('GET /api/rooms answers 200 with the four rooms in order', async () => {
  const res = await fetch(`${baseUrl}/api/rooms`);

  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), JSON_TYPE);
  assert.deepEqual(await res.json(), [
    { id: 'atlas', name: 'Atlas', capacity: 4 },
    { id: 'borealis', name: 'Borealis', capacity: 6 },
    { id: 'cosmos', name: 'Cosmos', capacity: 10 },
    { id: 'delta', name: 'Delta', capacity: 2 },
  ]);
});

test('an unknown path answers 404 with a JSON error', async () => {
  const res = await fetch(`${baseUrl}/unknown`);

  assert.equal(res.status, 404);
  assert.equal(res.headers.get('content-type'), JSON_TYPE);
  assert.deepEqual(await res.json(), { error: 'Not found' });
});
