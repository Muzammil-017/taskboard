// These tests run without MongoDB, so they work in any CI stage.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

let server;
let base;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test('GET /api/health returns ok and a version', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
  assert.ok(body.version);
});

test('GET /api/ready returns 503 when the database is not connected', async () => {
  const res = await fetch(`${base}/api/ready`);
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.equal(body.db, 'disconnected');
});

test('POST /api/tasks rejects an empty title', async () => {
  const res = await fetch(`${base}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '   ' }),
  });
  assert.equal(res.status, 400);
});

test('PATCH /api/tasks/:id rejects an invalid id', async () => {
  const res = await fetch(`${base}/api/tasks/not-an-id`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ done: true }),
  });
  assert.equal(res.status, 400);
});

test('unknown API route returns 404', async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 404);
});
