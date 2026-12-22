import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

const api = 'https://api.coupled.test';
const photosPath = '/couple/wishlists/photos';
const photoId = 'c524ec67-60bf-4096-bd73-9551541aefd0';
const photoUrl = `${api}/api/v1${photosPath}/${photoId}`;
const clientModule = new URL('../src/api/client.ts', import.meta.url).href;

const hooks = registerHooks({
  resolve(specifier, context, next) {
    return next(specifier === './client' ? clientModule : specifier, context);
  },
  load(url, context, next) {
    const result = next(url, context);
    if (url !== clientModule) return result;
    return { ...result, source: `import.meta.env = { VITE_API_URL: ${JSON.stringify(api)} };\n${result.source}` };
  },
});

const { uploadIdeasPhoto, getIdeasPhotoPath, getIdeasPhoto, updateIdeasFolder } = await import('../src/api/ideas.ts');
hooks.deregister();

test('only the configured wishlist photo route uses the authenticated reader', () => {
  assert.equal(getIdeasPhotoPath(photoUrl), `${photosPath}/${photoId}`);
  assert.equal(getIdeasPhotoPath(photoUrl.replace('api.coupled.test', 'external.test')), null);
  assert.equal(getIdeasPhotoPath(`${photoUrl}?redirect=external.test`), null);
  assert.equal(getIdeasPhotoPath(`${api}/photo.webp`), null);
});

test('uploads multipart, refreshes parallel photo reads once, and sends explicit removal as JSON', async t => {
  const tokens = new Map([['access_token', 'expired'], ['refresh_token', 'refresh']]);
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: key => tokens.get(key), setItem: (key, value) => tokens.set(key, value), removeItem: key => tokens.delete(key) },
  });
  t.after(() => {
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage);
    else delete globalThis.localStorage;
  });

  let refreshes = 0;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const request = new Request(url, init);
    if (request.url.endsWith('/auth/refresh')) {
      refreshes++;
      return Response.json({ access_token: 'fresh', refresh_token: 'new-refresh' });
    }
    const authorization = request.headers.get('Authorization');
    if (request.method === 'POST') {
      assert.equal(authorization, 'Bearer expired');
      assert.equal(request.url, `${api}/api/v1${photosPath}`);
      assert.match(request.headers.get('Content-Type'), /^multipart\/form-data; boundary=/);
      assert.equal((await request.formData()).get('file').name, 'cover.png');
      return Response.json({ photo_url: photoUrl }, { status: 201 });
    }
    if (request.method === 'PATCH') {
      assert.equal(authorization, 'Bearer fresh');
      assert.equal(request.headers.get('Content-Type'), 'application/json');
      assert.deepEqual(await request.json(), { photo_url: null });
      return Response.json({ photo_url: null });
    }
    assert.equal(request.url, photoUrl);
    assert.equal(request.redirect, 'error');
    if (authorization === 'Bearer expired') return Response.json({ code: 'invalid_token' }, { status: 401 });
    assert.equal(authorization, 'Bearer fresh');
    return new Response('webp data', { headers: { 'Content-Type': 'image/webp' } });
  });

  assert.equal(await uploadIdeasPhoto(new File(['png data'], 'cover.png', { type: 'image/png' })), photoUrl);
  const path = getIdeasPhotoPath(photoUrl);
  const { signal } = new AbortController();
  const photos = await Promise.all([getIdeasPhoto(path, signal), getIdeasPhoto(path, signal)]);
  assert.deepEqual(await Promise.all(photos.map(photo => photo.text())), ['webp data', 'webp data']);
  assert.equal(refreshes, 1);
  assert.deepEqual(await updateIdeasFolder('folder', { photo_url: null }), { photo_url: null });
});
