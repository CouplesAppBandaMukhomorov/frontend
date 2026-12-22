import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

const api = 'https://api.coupled.test';
const userId = 'c524ec67-60bf-4096-bd73-9551541aefd0';
const avatarId = '357e599a-852c-48af-a999-c4914953d245';
const path = `/users/${userId}/avatar/${avatarId}`;
const invitationPath = `/invitations/AB12CD34/avatar/${avatarId}`;
const url = `${api}/api/v1${path}`;
const clientModule = new URL('../src/api/client.ts', import.meta.url).href;
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === './client' || specifier === './createCloud') {
      return next(new URL(`../src/api/${specifier.slice(2)}.ts`, import.meta.url).href, context);
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    const result = next(url, context);
    if (url !== clientModule) return result;
    return { ...result, source: `import.meta.env = { VITE_API_URL: ${JSON.stringify(api)} };\n${result.source}` };
  },
});

const { getAvatarPath, getAvatarFileError, uploadMyAvatar } = await import('../src/api/avatars.ts');
const { apiRequestBlob, ApiError } = await import('../src/api/client.ts');
const { updateMyProfile } = await import('../src/api/users.ts');
hooks.deregister();

test('only configured user and invitation avatar routes use authenticated reads', () => {
  assert.equal(getAvatarPath(url), path);
  assert.equal(getAvatarPath(`${api}/api/v1${invitationPath}`), invitationPath);
  for (const other of [
    url.replace('api.coupled.test', 'external.test'),
    url.replace('api.coupled.test', 'api.coupled.test.external.test'),
    `${url}?redirect=external.test`, `${url}/extra`, `${url}#fragment`,
    `${api}/api/v1/users/me/avatar`, 'blob:preview', 'https://example.com/avatar.png',
  ]) assert.equal(getAvatarPath(other), null);
});

test('accepts supported formats through 25 MiB and rejects incompatible files', () => {
  for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
    assert.equal(getAvatarFileError(new File(['image'], 'photo', { type })), null);
  }
  assert.equal(getAvatarFileError(new File(['image'], 'PHOTO.JPEG')), null);
  assert.equal(getAvatarFileError(new File(['image'], 'photo.gif', { type: 'image/gif' })), 'photoFormat');
  assert.equal(getAvatarFileError(new File(['image'], 'photo.svg', { type: 'image/svg+xml' })), 'photoFormat');
  assert.equal(getAvatarFileError(new File(['image'], 'photo.png', { type: 'text/plain' })), 'photoFormat');
  assert.equal(getAvatarFileError(new File(['image'], 'photo')), 'photoFormat');
  assert.equal(getAvatarFileError(new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'photo.png')), null);
  assert.equal(getAvatarFileError(new File([new Uint8Array(25 * 1024 * 1024)], 'photo.png')), null);
  assert.equal(getAvatarFileError(new File([new Uint8Array(25 * 1024 * 1024 + 1)], 'photo.png')), 'photoTooLarge');
});

test('uploads one multipart file, reads both private routes with refresh, and clears via PATCH', async t => {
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
  let uploadError;
  let responseUrl = url;
  t.mock.method(globalThis, 'fetch', async (input, init) => {
    const request = new Request(input, init);
    if (request.url.endsWith('/auth/refresh')) {
      refreshes++;
      return Response.json({ access_token: 'fresh', refresh_token: 'new-refresh' });
    }
    if (request.headers.get('Authorization') === 'Bearer expired') {
      return Response.json({ code: 'invalid_token' }, { status: 401 });
    }
    assert.equal(request.headers.get('Authorization'), 'Bearer fresh');
    if (request.method === 'POST') {
      assert.equal(request.url, `${api}/api/v1/users/me/avatar`);
      assert.match(request.headers.get('Content-Type'), /^multipart\/form-data; boundary=/);
      const entries = [...(await request.formData()).entries()];
      assert.equal(entries.length, 1);
      assert.equal(entries[0][0], 'file');
      assert.equal(entries[0][1].name, 'avatar.png');
      if (uploadError) return Response.json({ code: uploadError }, { status: 400 });
      return Response.json({ avatar_url: responseUrl }, { status: 201 });
    }
    if (request.method === 'PATCH') {
      assert.equal(request.url, `${api}/api/v1/users/me`);
      assert.deepEqual(await request.json(), { avatar_url: null });
      return Response.json({ avatar_url: null });
    }
    assert.ok([url, `${api}/api/v1${invitationPath}`].includes(request.url));
    assert.equal(request.redirect, 'error');
    assert.equal(request.cache, 'no-store');
    return new Response('webp data', { headers: { 'Content-Type': 'image/webp' } });
  });

  const file = new File(['image data'], 'avatar.png', { type: 'image/png' });
  assert.equal(await uploadMyAvatar(file), url);
  assert.equal(refreshes, 1);
  const { signal } = new AbortController();
  for (const readPath of [path, invitationPath]) {
    assert.equal(await (await apiRequestBlob(readPath, signal)).text(), 'webp data');
  }
  assert.deepEqual(await updateMyProfile({ avatar_url: null }), { avatar_url: null });
  uploadError = 'avatar_invalid';
  await assert.rejects(uploadMyAvatar(file), error => error instanceof ApiError && error.code === uploadError);
  uploadError = undefined;
  responseUrl = 'https://external.test/photo.webp';
  await assert.rejects(uploadMyAvatar(file), error => error instanceof ApiError && error.code === 'invalid_response');
});
