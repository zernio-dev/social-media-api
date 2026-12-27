import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import SocialMediaAPI, { SocialMediaAPI as Named } from '@zernio/social-media-api';

const CommonJS = createRequire(import.meta.url)('@zernio/social-media-api');

test('both module systems expose the constructor and retain named and default exports', () => {
  assert.equal(Named, SocialMediaAPI);
  assert.equal(CommonJS, CommonJS.default);
  assert.equal(CommonJS, CommonJS.SocialMediaAPI);
  for (const Client of [CommonJS, SocialMediaAPI]) {
    assert.throws(() => new Client(''), /API key/);
  }
});

const routes = {
  post: 'POST /post',
  delete: 'DELETE /post',
  getPost: 'GET /post/a%2Fb%3Fc',
  retryPost: 'PUT /post/retry',
  updatePost: 'PUT /post',
  history: 'GET /history/a%2Fb%3Fc',
  user: 'GET /user',
  createProfile: 'POST /profiles/profile',
  deleteProfile: 'DELETE /profiles/profile',
  updateProfile: 'PUT /profiles/profile',
  getProfiles: 'GET /profiles',
  upload: 'POST /upload',
  media: 'GET /media',
  mediaUploadUrl: 'GET /media/uploadUrl?fileName=a+%26+b.png&contentType=image%2Fpng',
  verifyMediaExists: 'POST /media/urlExists',
  analyticsPost: 'POST /analytics/post',
  analyticsSocial: 'POST /analytics/social',
  postComment: 'POST /comments',
  getComments: 'GET /comments/a%2Fb%3Fc',
  registerWebhook: 'POST /hook/webhook',
  unregisterWebhook: 'DELETE /hook/webhook',
  listWebhooks: 'GET /hook/webhook',
  setAutoSchedule: 'POST /auto-schedule/set',
  deleteAutoSchedule: 'DELETE /auto-schedule/delete',
  listAutoSchedule: 'GET /auto-schedule/list',
  checkBannedHashtags: 'GET /hashtags/banned?hashtag=%23demo',
};

const unavailable = {
  unlinkSocial: 'DELETE /profiles/social',
  resizeImage: 'POST /media/resize',
  mediaMeta: 'GET /media/meta',
  analyticsLinks: 'GET /analytics/links',
  feedAdd: 'POST /feed',
  feedDelete: 'DELETE /feed',
  feedGet: 'GET /feed',
  feedUpdate: 'PUT /feed',
  autoHashtags: 'POST /hashtags/auto',
  recommendHashtags: 'GET /hashtags/recommend?keyword=a%2Bb',
  shortLink: 'POST /shorten',
  shorten: 'POST /shorten',
  shortLinkAnalytics: 'GET /links/a%2Fb%3Fc',
  replyReview: 'POST /reviews',
  deleteReplyReview: 'DELETE /reviews',
  getBrandByUser: 'GET /brand/byUser?id=a%2Fb%3Fc',
  generatePost: 'POST /generate/post',
  generateRewrite: 'POST /generate/rewrite',
  generateTranscription: 'POST /generate/transcription',
  generateTranslation: 'POST /generate/translation',
  generateAltText: 'POST /generate/altText',
};

const local = ['generateJWT', 'setTwitterByo', 'clearTwitterByo', 'deleteComments', 'replyComment', 'reviews', 'review'];

for (const [format, Client] of Object.entries({ CommonJS, ESM: SocialMediaAPI })) {
  test(format + ' covers every public method', async t => {
    const client = new Client('example');
    const methods = Object.getOwnPropertyNames(Client.prototype).filter(name => !['constructor', 'request'].includes(name));
    assert.deepEqual(methods.sort(), [...Object.keys(routes), ...Object.keys(unavailable), ...local, 'setProfileKey'].sort());

    const mock = t.mock.method(globalThis, 'fetch', () => { throw Error('Unexpected request'); });
    for (const method of local) {
      const result = await client[method]({});
      assert.equal(result.status, 'error');
      assert.equal(result.code, 501);
    }
    assert.equal(mock.mock.callCount(), 0);
    assert.equal(client.setProfileKey('profile'), client);

    for (const [method, request] of Object.entries({ ...routes, ...unavailable })) {
      const [verb, path] = request.split(' ');
      const input = { id: 'a/b?c', platforms: ['twitter'], post: 'Example' };
      if (method === 'mediaUploadUrl') Object.assign(input, { fileName: 'a & b.png', contentType: 'image/png' });
      if (method === 'checkBannedHashtags') input.hashtag = '#demo';
      if (method === 'recommendHashtags') input.keyword = 'a+b';
      if (method === 'getBrandByUser') Object.assign(input, { platforms: undefined, post: undefined });
      const expected = method in unavailable
        ? { status: 'error', code: 501, message: 'Unavailable' }
        : { status: 'success', id: 'example' };
      mock.mock.mockImplementationOnce((url, init) => {
        assert.equal(url, 'https://zernio.com/api' + path, method);
        assert.equal(init.method, verb);
        const headers = new Headers(init.headers);
        assert.equal(headers.get('Authorization'), 'Bearer example');
        assert.equal(headers.get('Content-Type'), 'application/json');
        assert.equal(headers.get('Profile-Key'), 'profile');
        assert.equal(init.body, verb === 'GET' ? undefined : JSON.stringify(input));
        return Response.json(expected, { status: expected.code ?? 200 });
      });
      assert.deepEqual(await client[method](input), expected, method);
    }
  });
}

test('history forwards filters, preserves arrays and clears the profile header', async t => {
  const client = new SocialMediaAPI('example').setProfileKey('demo').setProfileKey(null);
  t.mock.method(globalThis, 'fetch', (url, init) => {
    assert.equal(url, 'https://zernio.com/api/history?lastRecords=5&lastDays=0&platform=a%2Bb&status=draft');
    assert.equal(new Headers(init.headers).has('Profile-Key'), false);
    return Response.json([]);
  });
  assert.deepEqual(await client.history({ lastRecords: 5, lastDays: 0, platform: 'a+b', status: 'draft' }), []);
  await assert.rejects(client.getPost({ id: '..' }), /valid id/);
  await assert.rejects(client.history({ id: '' }), /valid id/);
});

test('HTTP errors resolve with a useful message and non-JSON cannot look successful', async t => {
  const client = new SocialMediaAPI('example');
  const mock = t.mock.method(globalThis, 'fetch', () => new Response('<html/>'));
  mock.mock.mockImplementationOnce(() => Response.json({ message: 'Invalid key' }, { status: 401 }));
  assert.deepEqual(await client.user(), { status: 'error', code: 401, message: 'Invalid key' });
  assert.equal((await client.user()).status, 'error');
  mock.mock.mockImplementationOnce(() => { throw new Error('offline'); });
  await assert.rejects(client.user(), /offline/);
});
