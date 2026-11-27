import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import localAdmin from './vite-admin.js';
import { defaultRecord } from '../src/content/project-model.js';

test('local admin saves with conflict protection and validates uploads and origin', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'portfolio-admin-test-'));
  const content = path.join(root, 'src', 'content');
  const settings = path.join(content, 'project-settings.json');
  await mkdir(content, { recursive: true });
  await writeFile(settings, '[]\n');
  let handler;
  localAdmin().configureServer({ config: { root }, middlewares: { use: (_, fn) => { handler = fn; } } });
  const server = createServer((req, res) => handler(req, res));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  let uploaded;
  t.after(async () => {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    if (uploaded) {
      await unlink(uploaded);
      await rmdir(path.join(root, 'public', 'admin-media'));
      await rmdir(path.join(root, 'public'));
    }
    await unlink(settings);
    await rmdir(content);
    await rmdir(path.join(root, 'src'));
    await rmdir(root);
  });
  const request = (route, method = 'GET', body, requestOrigin = origin) => fetch(`${origin}${route}`, {
    method,
    headers: { Origin: requestOrigin, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const initial = await (await request('/settings')).json();
  const record = { ...defaultRecord({ title: 'Projekt', image: '/original.png' }), visible: false };
  const saved = await request('/settings', 'PUT', { records: [record], version: initial.version });
  assert.equal(saved.status, 200);
  assert.equal(JSON.parse(await readFile(settings, 'utf8'))[0].visible, false);
  assert.equal((await request('/settings', 'PUT', { records: [], version: initial.version })).status, 409);
  assert.equal((await request('/settings', 'PUT', { records: [], version: initial.version }, 'http://example.com')).status, 403);
  assert.equal((await request('/upload', 'POST', { data: Buffer.from('not an image').toString('base64') })).status, 400);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64');
  const response = await request('/upload', 'POST', { data: png.toString('base64') });
  assert.equal(response.status, 200);
  const { src } = await response.json();
  uploaded = path.join(root, 'public', 'admin-media', path.basename(src));
  assert.deepEqual(await readFile(uploaded), png);
});
