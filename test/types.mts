import SocialMediaAPI, { SocialMediaAPI as Named, type HistoryItem, type Result } from '@zernio/social-media-api';

const sdk: Named = new SocialMediaAPI('example').setProfileKey(null);
const list: Result<HistoryItem[]> = await sdk.history({ lastRecords: 3 });
if (Array.isArray(list)) list[0]?.post?.toUpperCase();
else list.message.toUpperCase();

const single: Result<HistoryItem> = await sdk.history({ id: 'example' });
if ('id' in single) single.post?.toUpperCase();
const user = await sdk.user();
if (user.status === 'success') user.email.toLowerCase();
else user.message.toUpperCase();

const uploaded = await sdk.mediaUploadUrl({ fileName: 'a.png', contentType: 'image/png' });
if (uploaded.status === 'success') uploaded.uploadUrl.toString();
const created = await sdk.post({ platforms: ['twitter'], post: 'Example' });
if ('id' in created) created.postIds.map(entry => entry.platform);

// @ts-expect-error The handler requires platforms.
sdk.post({ post: 'Example' });
// @ts-expect-error A profile update requires a title.
sdk.updateProfile({ profileKey: 'example' });
// @ts-expect-error A deletion needs a single id or a bulk list.
sdk.delete({});
