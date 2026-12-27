# @zernio/social-media-api

Use [Zernio](https://zernio.com) with code written for Ayrshare’s `social-media-api`. This client supports posting, history, profiles, media and selected other operations. Check [method coverage](#supported-methods) before migrating.

## Install from npm

The published client is available under Zernio’s former npm scope. It requires a runtime with global `fetch`, such as Node.js 18 or later.

```sh
npm install @getlatedev/social-media-api
```

Update your import, reconnect your social accounts in Zernio and create a Zernio API key. Keep it on your server. Start with a read-only request.

```js
import SocialMediaAPI from '@getlatedev/social-media-api';

const social = new SocialMediaAPI(process.env.ZERNIO_API_KEY);
const result = await social.getProfiles();
if (result.status === 'error') throw new Error(result.message);
console.log(result.profiles.map(profile => profile.title));
```

For CommonJS, use the named export.

```js
const { SocialMediaAPI } = require('@getlatedev/social-media-api');
```

To select one profile, call `social.setProfileKey(profile.profileKey)` with a profile from `result.profiles`. Call `social.setProfileKey(null)` to clear it. Use a separate client for each concurrent profile. Ayrshare profile keys do not transfer.

## This checkout

This source builds `@zernio/social-media-api` and calls `https://zernio.com/api`. Version 1.1.0 of `@getlatedev/social-media-api` calls `https://getlate.dev/api`. Existing installations can keep using that package.

To try the new scope before its first registry release, run these commands in this repository.

```sh
npm ci
npm test
npm pack
```

Install the resulting tarball in a test project with `npm install /path/to/zernio-social-media-api-1.2.0.tgz`. Use `import SocialMediaAPI from '@zernio/social-media-api'` or `const SocialMediaAPI = require('@zernio/social-media-api')`. Named and default exports also work.

## Supported methods

| Area | Methods | Details |
| --- | --- | --- |
| Posts | `post`, `getPost`, `updatePost`, `delete`, `retryPost` | Pass a nonempty `platforms` array to post. Omitting `scheduleDate` requests immediate publication. You cannot delete published posts here. Retry applies to failed or partially published posts. |
| History | `history` | Pass `{ id }` for one item or `{ lastRecords: 10 }` for a list. |
| Profiles | `user`, `getProfiles`, `createProfile`, `updateProfile`, `deleteProfile`, `setProfileKey` | Updating requires a profile key and a title. |
| Media | `upload`, `media`, `mediaUploadUrl`, `verifyMediaExists` | Upload accepts base64. Media listing uses files attached to posts. |
| Analytics | `analyticsPost`, `analyticsSocial` | Available metrics depend on the platform and account. |
| Comments | `postComment`, `getComments` | Check each platform’s result. |
| Webhooks | `registerWebhook`, `unregisterWebhook`, `listWebhooks` | Use a supported action such as `post.published`. |
| Queues | `setAutoSchedule`, `deleteAutoSchedule`, `listAutoSchedule` | Use weekday names and times such as `{ monday: ['09:00'] }`. |
| Hashtags | `checkBannedHashtags` | Checks a static list of restricted Instagram hashtags. |

HTTP errors resolve to results with `status: 'error'`. Check the result even after HTTP 200. Network failures reject the promise. A post may have a separate status for each platform. Retention settings can make post text null.

## Not yet available

The client in this checkout reports these operations as unavailable. The older 1.1.0 client can report success for comment deletion without deleting anything, return an error for comment replies, or return empty or null review data. Use the [Zernio API](https://docs.zernio.com) for comment and review management.

| Area | Methods |
| --- | --- |
| Comments and reviews | `deleteComments`, `replyComment`, `reviews`, `review`, `replyReview`, `deleteReplyReview` |
| AI | `generatePost`, `generateRewrite`, `generateTranscription`, `generateTranslation`, `generateAltText` |
| RSS | `feedAdd`, `feedDelete`, `feedGet`, `feedUpdate` |
| Hashtags | `autoHashtags`, `recommendHashtags` |
| Links | `shortLink`, `shorten`, `shortLinkAnalytics`, `analyticsLinks` |
| Media | `resizeImage`, `mediaMeta` |
| Accounts | `unlinkSocial`, `generateJWT`, `getBrandByUser`, `setTwitterByo`, `clearTwitterByo` |

Ayrshare’s X OAuth helpers and link session methods are absent. Do not send provider credentials or private keys to compatibility endpoints.

## License

MIT
