const BASE_URL = 'https://zernio.com/api';

// ─── Exported Types ───

export interface CreatePostOptions {
  post?: string;
  platforms: string[];
  mediaUrls?: string[];
  isVideo?: boolean;
  scheduleDate?: string;
  title?: string;
  visibility?: string;
  /** Ignored by the compatibility API. */
  shortenLinks?: boolean;
  notes?: string;
  firstComment?: string;
  idempotencyKey?: string;
  twitterOptions?: Record<string, unknown>;
  instagramOptions?: Record<string, unknown>;
  youtubeOptions?: Record<string, unknown>;
  tikTokOptions?: Record<string, unknown>;
  linkedInOptions?: Record<string, unknown>;
  pinterestOptions?: Record<string, unknown>;
  redditOptions?: Record<string, unknown>;
  faceBookOptions?: Record<string, unknown>;
  threadsOptions?: Record<string, unknown>;
  gmb?: Record<string, unknown>;
  /** Use setProfileKey to scope a request. */
  profileKeys?: string[];
}

export type DeletePostOptions = { id: string } | { bulk: string[] };

export interface GetPostOptions {
  id: string;
}

export interface RetryPostOptions {
  id: string;
}

export interface UpdatePostOptions {
  id: string;
  isVideo?: boolean;
  post?: string;
  mediaUrls?: string[];
  scheduleDate?: string;
}

export interface HistoryOptions {
  lastRecords?: number;
  lastDays?: number;
  platform?: string;
  status?: string;
  id?: string;
}

export interface CreateProfileOptions {
  title: string;
}

export interface DeleteProfileOptions {
  profileKey: string;
}

export interface UpdateProfileOptions {
  profileKey: string;
  title: string;
}

export interface UnlinkSocialOptions {
  profileKey: string;
  platform: string;
}

export interface GenerateJWTOptions {
  domain: string;
  privateKey: string;
  profileKey?: string;
}

export interface UploadOptions {
  file: string;
  fileName?: string;
  description?: string;
}

export interface MediaUploadUrlOptions {
  fileName: string;
  contentType: string;
}

export interface VerifyMediaExistsOptions {
  mediaUrl: string;
}

export interface AnalyticsPostOptions {
  id: string;
  platforms?: string[];
}

export interface AnalyticsSocialOptions {
  platforms: string[];
}

export interface PostCommentOptions {
  id: string;
  platforms: string[];
  comment: string;
}

export interface GetCommentsOptions {
  id: string;
}

export interface DeleteCommentsOptions {
  id: string;
  platforms?: string[];
}

export interface ReplyCommentOptions {
  commentId: string;
  platforms: string[];
  comment: string;
}

export interface RegisterWebhookOptions {
  action: string;
  url: string;
}

export interface UnregisterWebhookOptions {
  action: string;
}

export interface SetAutoScheduleOptions {
  schedule: Record<string, string[]>;
  title?: string;
}

export interface DeleteAutoScheduleOptions {
  title: string;
}

export interface FeedAddOptions {
  url: string;
  type?: string;
}

export interface FeedDeleteOptions {
  id: string;
}

export interface FeedUpdateOptions {
  id: string;
  useFirstImage?: boolean;
  autoHashtag?: boolean;
}

export interface AutoHashtagsOptions {
  post: string;
  position?: string;
  max?: number;
}

export interface RecommendHashtagsOptions {
  keyword: string;
}

export interface CheckBannedHashtagsOptions {
  hashtag: string;
}

export interface ReviewsOptions {
  platform?: string;
}

export interface ReviewOptions {
  id: string;
  platform?: string;
}

export interface ReplyReviewOptions {
  reviewId: string;
  platform: string;
  reply: string;
}

export interface DeleteReplyReviewOptions {
  reviewId: string;
  platform: string;
}

export interface GeneratePostOptions {
  text: string;
  hashtags?: boolean;
  emojis?: boolean;
  twitter?: boolean;
}

export interface GenerateRewriteOptions {
  post: string;
  emojis?: boolean;
  hashtags?: boolean;
  twitter?: boolean;
  rewrites?: number;
}

export interface GenerateTranscriptionOptions {
  videoUrl: string;
}

export interface GenerateTranslationOptions {
  text: string;
  lang: string;
}

export interface GenerateAltTextOptions {
  url: string;
  keywords?: string;
  lang?: string;
}

export interface ErrorResponse {
  status: 'error';
  code?: number;
  message: string;
  action?: string;
  statusCode?: number;
}

export type Result<T> = T | ErrorResponse;
type Success<T> = Result<{ status: 'success' } & T>;

export interface PostResponse {
  status: 'success' | 'error';
  id: string;
  refId: string;
  postIds: Array<{
    status: string;
    id: string | null;
    postUrl: string | null;
    platform: string;
  }>;
  scheduleDate?: string;
  post: string | null;
  contentNotRetained?: boolean;
  mediaUrls: string[];
  warnings?: unknown[];
}

export interface HistoryItem extends Omit<PostResponse, 'refId' | 'status' | 'warnings'> {
  platforms: string[];
  status: string;
  created: string;
  title?: string;
}

export interface DeleteResult {
  status: 'success' | 'error';
  id: string;
  message?: string;
}

export interface UserResponse {
  status: 'success';
  email: string;
  displayNames: Record<string, string>;
  activeSocialAccounts: string[];
  created: string;
}

export interface ProfileResponse {
  status: 'success';
  profileKey: string;
  title: string;
  created: string;
}

export interface MediaItem {
  id: string;
  url: string;
  fileName: string;
  type: string;
  created: string;
}

export interface Webhook extends RegisterWebhookOptions {
  isActive: boolean;
}

export interface Schedule {
  title: string;
  schedule: Record<string, string[]>;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
}

function unsupported(feature: string): ErrorResponse {
  return { status: 'error', code: 501, message: feature + ' is unavailable in the Zernio compatibility API.' };
}

function pathId(id: string): string {
  if (!id || id === '.' || id === '..') throw new Error('A valid id is required');
  return encodeURIComponent(id);
}

class SocialMediaAPI {
  private apiKey: string;
  private profileKey: string | null = null;

  constructor(apiKey: string) {
    if (!apiKey) throw new Error('API key is required');
    this.apiKey = apiKey;
  }

  /**
   * Set the active profile key for subsequent requests.
   */
  setProfileKey(profileKey: string | null): this {
    this.profileKey = profileKey;
    return this;
  }

  // ─── Core Post Methods ───

  async post(options: CreatePostOptions): Promise<Result<PostResponse>> {
    return this.request('/post', { method: 'POST', body: options });
  }

  async delete(options: DeletePostOptions): Promise<Result<DeleteResult | { status: 'success' | 'error'; results: DeleteResult[] }>> {
    return this.request('/post', { method: 'DELETE', body: options });
  }

  async getPost(options: GetPostOptions): Promise<Result<HistoryItem>> {
    return this.request(`/post/${pathId(options.id)}`);
  }

  async retryPost(options: RetryPostOptions): Promise<Result<PostResponse>> {
    return this.request('/post/retry', { method: 'PUT', body: options });
  }

  async updatePost(options: UpdatePostOptions): Promise<Result<PostResponse>> {
    return this.request('/post', { method: 'PUT', body: options });
  }

  // ─── History ───

  async history(options: HistoryOptions & { id: string }): Promise<Result<HistoryItem>>;
  async history(options?: HistoryOptions & { id?: undefined }): Promise<Result<HistoryItem[]>>;
  async history(options?: HistoryOptions): Promise<Result<HistoryItem[] | HistoryItem>>;
  async history(options?: HistoryOptions): Promise<Result<HistoryItem[] | HistoryItem>> {
    if (options?.id !== undefined) {
      return this.request(`/history/${pathId(options.id)}`);
    }
    const params = new URLSearchParams();
    if (options?.lastRecords !== undefined) params.set('lastRecords', String(options.lastRecords));
    if (options?.lastDays !== undefined) params.set('lastDays', String(options.lastDays));
    if (options?.platform) params.set('platform', options.platform);
    if (options?.status) params.set('status', options.status);
    const qs = params.toString();
    return this.request(`/history${qs ? `?${qs}` : ''}`);
  }

  // ─── User & Profiles ───

  async user(): Promise<Result<UserResponse>> {
    return this.request('/user');
  }

  async createProfile(options: CreateProfileOptions): Promise<Result<ProfileResponse>> {
    return this.request('/profiles/profile', { method: 'POST', body: options });
  }

  async deleteProfile(options: DeleteProfileOptions): Promise<Success<{ message: string }>> {
    return this.request('/profiles/profile', { method: 'DELETE', body: options });
  }

  async updateProfile(options: UpdateProfileOptions): Promise<Result<ProfileResponse>> {
    return this.request('/profiles/profile', { method: 'PUT', body: options });
  }

  async getProfiles(): Promise<Success<{ profiles: ProfileResponse[] }>> {
    return this.request('/profiles');
  }

  async unlinkSocial(options: UnlinkSocialOptions): Promise<ErrorResponse> {
    return this.request('/profiles/social', { method: 'DELETE', body: options });
  }

  async generateJWT(_options: GenerateJWTOptions): Promise<ErrorResponse> {
    return unsupported('JWT generation');
  }

  // Zernio has no /twitter/byo handler. Never forward provider credentials.
  async setTwitterByo(_options: {
    consumerKey: string;
    consumerSecret: string;
    accessToken: string;
    accessTokenSecret: string;
  }): Promise<ErrorResponse> {
    return unsupported('X app configuration');
  }

  async clearTwitterByo(): Promise<ErrorResponse> {
    return unsupported('X app configuration');
  }

  // ─── Media ───

  async upload(options: UploadOptions): Promise<Success<{ url: string; accessUrl: string; fileName: string }>> {
    return this.request('/upload', { method: 'POST', body: options });
  }

  async media(): Promise<Success<{ media: MediaItem[] }>> {
    return this.request('/media');
  }

  async mediaUploadUrl(options: MediaUploadUrlOptions): Promise<Success<{ uploadUrl: string; accessUrl: string; contentType: string }>> {
    const params = new URLSearchParams({ fileName: options.fileName, contentType: options.contentType });
    return this.request(`/media/uploadUrl?${params.toString()}`);
  }

  async verifyMediaExists(options: VerifyMediaExistsOptions): Promise<Success<{ exists: boolean; contentType?: string; contentLength?: number }>> {
    return this.request('/media/urlExists', { method: 'POST', body: options });
  }

  async resizeImage(options: Record<string, unknown>): Promise<ErrorResponse> {
    return this.request('/media/resize', { method: 'POST', body: options });
  }

  async mediaMeta(): Promise<ErrorResponse> {
    return this.request('/media/meta');
  }

  // ─── Analytics ───

  async analyticsPost(options: AnalyticsPostOptions): Promise<Success<{ id: string; analytics: Record<string, Record<string, unknown>> }>> {
    return this.request('/analytics/post', { method: 'POST', body: options });
  }

  async analyticsSocial(options: AnalyticsSocialOptions): Promise<Success<{ analytics: Record<string, Record<string, unknown>> }>> {
    return this.request('/analytics/social', { method: 'POST', body: options });
  }

  async analyticsLinks(): Promise<ErrorResponse> {
    return this.request('/analytics/links');
  }

  // ─── Comments ───

  async postComment(options: PostCommentOptions): Promise<Result<{ status: 'success' | 'error'; [platform: string]: unknown }>> {
    return this.request('/comments', { method: 'POST', body: options });
  }

  async getComments(options: GetCommentsOptions): Promise<Success<{ comments: Record<string, unknown>[] }>> {
    return this.request(`/comments/${pathId(options.id)}`);
  }

  async deleteComments(_options: DeleteCommentsOptions): Promise<ErrorResponse> {
    return unsupported('Comment deletion');
  }

  async replyComment(_options: ReplyCommentOptions): Promise<ErrorResponse> {
    return unsupported('Comment replies');
  }

  // ─── Webhooks ───

  async registerWebhook(options: RegisterWebhookOptions): Promise<Success<RegisterWebhookOptions>> {
    return this.request('/hook/webhook', { method: 'POST', body: options });
  }

  async unregisterWebhook(options: UnregisterWebhookOptions): Promise<Success<{ action: string; message: string }>> {
    return this.request('/hook/webhook', { method: 'DELETE', body: options });
  }

  async listWebhooks(): Promise<Success<{ webhooks: Webhook[] }>> {
    return this.request('/hook/webhook');
  }

  // ─── Auto-Schedule ───

  async setAutoSchedule(options: SetAutoScheduleOptions): Promise<Success<Schedule>> {
    return this.request('/auto-schedule/set', { method: 'POST', body: options });
  }

  async deleteAutoSchedule(options: DeleteAutoScheduleOptions): Promise<Success<{ title: string; message: string }>> {
    return this.request('/auto-schedule/delete', { method: 'DELETE', body: options });
  }

  async listAutoSchedule(): Promise<Success<{ schedules: (Schedule & { active: boolean })[] }>> {
    return this.request('/auto-schedule/list');
  }

  // ─── Feed ───

  async feedAdd(options: FeedAddOptions): Promise<ErrorResponse> {
    return this.request('/feed', { method: 'POST', body: options });
  }

  async feedDelete(options: FeedDeleteOptions): Promise<ErrorResponse> {
    return this.request('/feed', { method: 'DELETE', body: options });
  }

  async feedGet(): Promise<ErrorResponse> {
    return this.request('/feed');
  }

  async feedUpdate(options: FeedUpdateOptions): Promise<ErrorResponse> {
    return this.request('/feed', { method: 'PUT', body: options });
  }

  // ─── Hashtags ───

  async autoHashtags(options: AutoHashtagsOptions): Promise<ErrorResponse> {
    return this.request('/hashtags/auto', { method: 'POST', body: options });
  }

  async recommendHashtags(options: RecommendHashtagsOptions): Promise<ErrorResponse> {
    const params = new URLSearchParams({ keyword: options.keyword });
    return this.request(`/hashtags/recommend?${params.toString()}`);
  }

  async checkBannedHashtags(options: CheckBannedHashtagsOptions): Promise<Success<{ hashtag: string; isBanned: boolean }>> {
    const params = new URLSearchParams({ hashtag: options.hashtag });
    return this.request(`/hashtags/banned?${params.toString()}`);
  }

  // ─── Links ───

  async shortLink(options: Record<string, unknown>): Promise<ErrorResponse> {
    return this.request('/shorten', { method: 'POST', body: options });
  }

  /** Alias for shortLink */
  async shorten(options: Record<string, unknown>): Promise<ErrorResponse> {
    return this.shortLink(options);
  }

  async shortLinkAnalytics(options: { id: string }): Promise<ErrorResponse> {
    return this.request(`/links/${pathId(options.id)}`);
  }

  // ─── Reviews ───

  async reviews(_options?: ReviewsOptions): Promise<ErrorResponse> {
    return unsupported('Review listing');
  }

  async review(_options: ReviewOptions): Promise<ErrorResponse> {
    return unsupported('Review lookup');
  }

  async replyReview(options: ReplyReviewOptions): Promise<ErrorResponse> {
    return this.request('/reviews', { method: 'POST', body: options });
  }

  async deleteReplyReview(options: DeleteReplyReviewOptions): Promise<ErrorResponse> {
    return this.request('/reviews', { method: 'DELETE', body: options });
  }

  // ─── Brand ───

  async getBrandByUser(options?: Record<string, unknown>): Promise<ErrorResponse> {
    const params = new URLSearchParams();
    if (options) {
      for (const [key, value] of Object.entries(options)) {
        if (value !== undefined) params.set(key, String(value));
      }
    }
    const qs = params.toString();
    return this.request(`/brand/byUser${qs ? `?${qs}` : ''}`);
  }

  // ─── AI Generation ───

  async generatePost(options: GeneratePostOptions): Promise<ErrorResponse> {
    return this.request('/generate/post', { method: 'POST', body: options });
  }

  async generateRewrite(options: GenerateRewriteOptions): Promise<ErrorResponse> {
    return this.request('/generate/rewrite', { method: 'POST', body: options });
  }

  async generateTranscription(options: GenerateTranscriptionOptions): Promise<ErrorResponse> {
    return this.request('/generate/transcription', { method: 'POST', body: options });
  }

  async generateTranslation(options: GenerateTranslationOptions): Promise<ErrorResponse> {
    return this.request('/generate/translation', { method: 'POST', body: options });
  }

  async generateAltText(options: GenerateAltTextOptions): Promise<ErrorResponse> {
    return this.request('/generate/altText', { method: 'POST', body: options });
  }

  // ─── Internal ───

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T | ErrorResponse> {
    const { method = 'GET', body } = options;

    const requestHeaders: Record<string, string> = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    };

    if (this.profileKey) {
      requestHeaders['Profile-Key'] = this.profileKey;
    }

    const fetchOptions: RequestInit = {
      method,
      headers: requestHeaders,
    };

    if (body && method !== 'GET') {
      fetchOptions.body = JSON.stringify(body);
    }

    const response = await fetch(`${BASE_URL}${path}`, fetchOptions);

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json') || contentType.includes('+json')) {
      const result = await response.json();
      if (response.ok) return result;
      return {
        ...result,
        status: 'error',
        code: result?.code ?? response.status,
        message: result?.message ?? result?.detail ?? response.statusText,
      };
    }

    return {
      status: 'error',
      code: response.status,
      statusCode: response.status,
      message: 'Expected JSON from Zernio (HTTP ' + response.status + ')',
    };
  }
}

export default SocialMediaAPI;
export { SocialMediaAPI };
