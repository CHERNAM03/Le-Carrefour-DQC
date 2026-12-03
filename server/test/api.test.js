import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';

const testDirectory = await mkdtemp(path.join(tmpdir(), 'carrefour-dqc-test-'));
process.env.DB_FILE = path.join(testDirectory, 'db.json');
process.env.JWT_SECRET = 'test-secret-for-isolated-api-tests';
process.env.NODE_ENV = 'test';

const { app } = await import('../src/index.js');
let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    server.close();
    await once(server, 'close');
  }
  await rm(testDirectory, { recursive: true, force: true });
});

async function request(pathname, { token, ...options } = {}) {
  const headers = { ...(options.body ? { 'content-type': 'application/json' } : {}) };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers: { ...headers, ...options.headers },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  return {
    status: response.status,
    body: response.status === 204 ? null : await response.json(),
  };
}

test('API enforces access and supports registration through article publication', async () => {
  assert.equal((await request('/api/articles', { method: 'POST', body: {} })).status, 401);
  assert.deepEqual((await request('/api/articles')).body, { articles: [] });

  const adminRegistration = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Admin', email: 'admin@example.com', password: 'a-secure-password', job: 'cyber' },
  });
  assert.equal(adminRegistration.status, 201);
  assert.equal(adminRegistration.body.user.role, 'admin');

  const memberRegistration = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'Membre', email: 'member@example.com', password: 'another-secure-password', job: 'data' },
  });
  assert.equal(memberRegistration.status, 201);
  assert.equal(memberRegistration.body.user.role, 'member');

  const articleInput = {
    title: 'Tester une API',
    summary: 'Un parcours fonctionnel couvert par les tests.',
    body: 'Des vérifications garantissent le bon fonctionnement.',
    job: 'test',
    tech: 'node',
  };
  const created = await request('/api/articles', {
    method: 'POST',
    token: memberRegistration.body.token,
    body: articleInput,
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.article.status, 'draft');
  assert.deepEqual((await request('/api/articles')).body, { articles: [] });

  const memberReviewAccess = await request('/api/articles/review', { token: memberRegistration.body.token });
  assert.equal(memberReviewAccess.status, 403);

  const submitted = await request(`/api/articles/${created.body.article.id}/submit`, {
    method: 'POST',
    token: memberRegistration.body.token,
    body: {},
  });
  assert.equal(submitted.status, 200);
  assert.equal(submitted.body.article.status, 'review');

  const reviewQueue = await request('/api/articles/review', { token: adminRegistration.body.token });
  assert.equal(reviewQueue.status, 200);
  assert.equal(reviewQueue.body.articles.length, 1);

  const published = await request(`/api/articles/${created.body.article.id}/publish`, {
    method: 'POST',
    token: adminRegistration.body.token,
    body: {},
  });
  assert.equal(published.status, 200);
  assert.equal(published.body.article.status, 'published');

  const publicArticles = await request('/api/articles');
  assert.equal(publicArticles.body.articles.length, 1);
  assert.equal(publicArticles.body.articles[0].title, articleInput.title);
});
