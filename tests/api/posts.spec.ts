import { test, expect } from '@playwright/test';

const API = 'https://jsonplaceholder.typicode.com';

test.describe('Posts API', () => {
  test('GET /posts/1 returns 200 and the expected shape', async ({ request }) => {
    const response = await request.get(`${API}/posts/1`);
    expect(response.status()).toBe(200);

    const post = await response.json();
    expect(post).toEqual({
      userId: 1,
      id: 1,
      title: expect.any(String),
      body: expect.any(String),
    });
  });

  test('GET /posts returns 100 posts', async ({ request }) => {
    const response = await request.get(`${API}/posts`);
    expect(response.status()).toBe(200);

    const posts = await response.json();
    expect(posts).toHaveLength(100);
  });

  test('GET /posts/9999 returns 404', async ({ request }) => {
    const response = await request.get(`${API}/posts/9999`);
    expect(response.status()).toBe(404);
  });

  test('POST /posts creates a post and echoes the payload', async ({ request }) => {
    const payload = { title: 'Playwright course', body: 'Step 7', userId: 1 };
    const response = await request.post(`${API}/posts`, { data: payload });
    expect(response.status()).toBe(201);

    const created = await response.json();
    expect(created).toMatchObject(payload);
    expect(created.id).toEqual(expect.any(Number));
  });

  test('PUT /posts/1 replaces the post', async ({ request }) => {
    const payload = { id: 1, title: 'updated title', body: 'updated body', userId: 1 };
    const response = await request.put(`${API}/posts/1`, { data: payload });
    expect(response.status()).toBe(200);

    expect(await response.json()).toMatchObject(payload);
  });
});