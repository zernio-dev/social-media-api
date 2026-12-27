import SDK = require('@zernio/social-media-api');
import { SocialMediaAPI, type HistoryItem, type Result } from '@zernio/social-media-api';

const client = new SocialMediaAPI('example');
const named: SocialMediaAPI = new SDK.SocialMediaAPI('example');
const fromDefault = new SDK.default('example');
const historyList: Promise<Result<HistoryItem[]>> = client.history();
named.setProfileKey('profile').user();
fromDefault.user();
