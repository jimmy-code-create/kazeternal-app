import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isAnniversaryDateValid, needsOnboarding } from '../src/lib/onboarding.ts';
import { CATALOG, GAMES, gameTitle, gameTagline } from '../src/features/games/catalog.ts';
import { avatarTone, clamp, getErrorMessage, graphemeCount, initials } from '../src/lib/utils.ts';
import { MIN_PASSWORD_LENGTH, authCopy, classifyAuthError, resolveAuthError } from '../src/lib/authErrors.ts';
import { imageBox, scaledDimensions } from '../src/lib/image.ts';
import { canDeleteForEveryone, copyTextForMessage, visibleMessages } from '../src/lib/chatHelpers.ts';
import { addYearsKey, anniversarySummary, daysTogether, localDateKey, nextMilestone } from '../src/lib/anniversary.ts';
import { DAILY_LINES, dailyLineFor, dailyLineIndex } from '../src/features/home/dailyLines.ts';
import { APP_VERSION, fetchLatestVersion, isNewerVersion, parseLatestVersion } from '../src/lib/version.ts';

test('app version is bumped to 1.0.3 with versionCode 4', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
  assert.equal(pkg.version, '1.0.3');
  assert.equal(APP_VERSION, '1.0.3');
  const gradle = readFileSync('android/app/build.gradle', 'utf8');
  assert.match(gradle, /versionCode\s+4\b/);
  assert.match(gradle, /versionName\s+"1\.0\.3"/);
});

test('days-together arithmetic is timezone-safe and milestone dates are hand-calculated', () => {
  assert.equal(daysTogether('2024-05-20', '2027-01-01'), 956);
  assert.equal(daysTogether('2024-05-20', '2024-05-20'), 0);
  assert.equal(daysTogether('2024-02-28', '2024-02-29'), 1);
  assert.equal(daysTogether('2024-05-20', new Date(2024, 4, 20, 23, 59)), 0);
  assert.equal(daysTogether('2024-05-20', new Date(2024, 4, 21, 0, 1)), 1);
  assert.equal(localDateKey(new Date(2027, 0, 1, 23, 59)), '2027-01-01');
  assert.equal(addYearsKey('2024-02-29', 1), '2025-02-28');

  const m100 = nextMilestone('2024-05-20', '2024-06-01');
  assert.equal(m100?.kind, 'days100');
  assert.equal(m100?.dateKey, '2024-08-28');
  assert.equal(m100?.daysLeft, 88);

  const mAnn = nextMilestone('2024-05-20', '2027-01-01');
  assert.equal(mAnn?.kind, 'anniversary');
  assert.equal(mAnn?.years, 3);
  assert.equal(mAnn?.dateKey, '2027-05-20');
  assert.equal(mAnn?.daysLeft, 139);

  const onDay = nextMilestone('2024-05-20', '2025-05-20');
  assert.equal(onDay?.kind, 'anniversary');
  assert.equal(onDay?.years, 1);
  assert.equal(onDay?.daysLeft, 0);

  const summary = anniversarySummary('2024-05-20', '2027-01-01');
  assert.equal(summary?.days, 956);
  assert.equal(summary?.nextMilestone.dateKey, '2027-05-20');
  assert.equal(anniversarySummary(null, '2027-01-01'), null);
  assert.equal(anniversarySummary('not-a-date', '2027-01-01'), null);
});

test('daily lines cover 30+ entries in English, Simplified and Traditional Chinese and stay stable by date', () => {
  assert.ok(DAILY_LINES.length >= 30);
  for (const line of DAILY_LINES) {
    assert.ok(line.en.trim().length > 0);
    assert.ok(line.zhCN.trim().length > 0);
    assert.ok(line.zhTW.trim().length > 0);
  }
  const day = new Date(2027, 0, 1);
  const index = dailyLineIndex(day);
  assert.equal(dailyLineFor(day, 'en'), DAILY_LINES[index].en);
  assert.equal(dailyLineFor('2027-01-01', 'zh-CN'), DAILY_LINES[index].zhCN);
  assert.equal(dailyLineFor('2027-01-01', 'zh-TW'), DAILY_LINES[index].zhTW);
  assert.equal(dailyLineFor('2027-01-01', 'fr'), DAILY_LINES[index].en);
  assert.equal(dailyLineFor('2027-01-01', 'en'), dailyLineFor(new Date(2027, 0, 1, 23, 59), 'en'));
  assert.notEqual(dailyLineFor('2027-01-01', 'en'), dailyLineFor('2027-01-02', 'en'));
});

test('release version check parses newer versions and fails softly when unreachable', async () => {
  assert.equal(parseLatestVersion({ tag_name: 'v1.4.2' }), '1.4.2');
  assert.equal(parseLatestVersion({ version: '1.4.2' }), '1.4.2');
  assert.equal(parseLatestVersion({ name: 'Kazeternal v1.4.2' }), '1.4.2');
  assert.equal(parseLatestVersion('Release 1.4.2'), '1.4.2');
  assert.equal(parseLatestVersion({}), null);
  assert.equal(isNewerVersion('1.0.4', '1.0.3'), true);
  assert.equal(isNewerVersion('1.0.3', '1.0.3'), false);
  assert.equal(isNewerVersion('1.10.0', '1.9.9'), true);
  assert.equal(isNewerVersion('2.0', '1.9.9'), true);
  assert.equal(isNewerVersion('not-a-version', '1.0.3'), false);

  const mockFetch = (async () => ({ ok: true, json: async () => ({ tag_name: 'v1.9.0' }) })) as unknown as typeof fetch;
  assert.equal(await fetchLatestVersion(mockFetch, 'https://example.test/releases'), '1.9.0');
  const offlineFetch = (async () => { throw new Error('offline'); }) as unknown as typeof fetch;
  assert.equal(await fetchLatestVersion(offlineFetch, 'https://example.test/releases'), null);
  const errorFetch = (async () => ({ ok: false, json: async () => ({}) })) as unknown as typeof fetch;
  assert.equal(await fetchLatestVersion(errorFetch, 'https://example.test/releases'), null);
});

test('photo helpers downscale large images and size placeholders without layout jump', () => {
  assert.deepEqual(scaledDimensions(4000, 3000), { width: 1600, height: 1200 });
  assert.deepEqual(scaledDimensions(3000, 4000), { width: 1200, height: 1600 });
  assert.deepEqual(scaledDimensions(1200, 900), { width: 1200, height: 900 });
  assert.deepEqual(scaledDimensions(0, 0), { width: 1, height: 1 });

  const landscape = imageBox(1600, 1200);
  assert.equal(landscape.width, 280);
  assert.equal(landscape.height, 210);
  assert.equal(landscape.aspectRatio, '280 / 210');

  const portrait = imageBox(1200, 1600);
  assert.equal(portrait.width, 255);
  assert.equal(portrait.height, 340);

  const fallback = imageBox(0, 0);
  assert.equal(fallback.aspectRatio, '280 / 210');
});

test('message actions only show delete for everyone to the sender and copy useful text', () => {
  assert.equal(canDeleteForEveryone({ sender_id: 'me', deleted_at: null }, 'me'), true);
  assert.equal(canDeleteForEveryone({ sender_id: 'other', deleted_at: null }, 'me'), false);
  assert.equal(canDeleteForEveryone({ sender_id: 'me', deleted_at: '2027-01-01' }, 'me'), false);
  assert.equal(canDeleteForEveryone({ sender_id: 'me', deleted_at: null }, null), false);

  assert.equal(copyTextForMessage({ kind: 'text', body: 'hello', attachment_url: null, deleted_at: null }), 'hello');
  assert.equal(copyTextForMessage({ kind: 'image', body: '', attachment_url: 'https://example.test/photo.jpg', deleted_at: null }), 'https://example.test/photo.jpg');
  assert.equal(copyTextForMessage({ kind: 'text', body: '', attachment_url: null, deleted_at: null }), '');
  assert.equal(copyTextForMessage({ kind: 'text', body: 'gone', attachment_url: null, deleted_at: '2027-01-01' }), '');

  assert.deepEqual(visibleMessages([{ id: 'a' }, { id: 'b' }], new Set(['b'])), [{ id: 'a' }]);
  assert.deepEqual(visibleMessages([{ id: 'a' }], new Set()), [{ id: 'a' }]);
});

test('onboarding is gated on a missing anniversary date and validates dates', () => {
  assert.equal(needsOnboarding(null), false);
  assert.equal(needsOnboarding({}), true);
  assert.equal(needsOnboarding({ anniversary_date: null }), true);
  assert.equal(needsOnboarding({ anniversary_date: '' }), true);
  assert.equal(needsOnboarding({ anniversary_date: '2024-05-20' }), false);

  const today = new Date(2027, 0, 1);
  assert.equal(isAnniversaryDateValid('2027-01-01', today), true);
  assert.equal(isAnniversaryDateValid('2026-12-31', today), true);
  assert.equal(isAnniversaryDateValid('2027-01-02', today), false);
  assert.equal(isAnniversaryDateValid('2024-02-30', today), false);
  assert.equal(isAnniversaryDateValid('', today), false);
  assert.equal(isAnniversaryDateValid('20-05-2024', today), false);
});

test('game library has 24 unique titles with valid metadata', () => {
  assert.equal(GAMES.length, 24);
  assert.equal(new Set(GAMES.map((g) => g.key)).size, 24);
  for (const g of GAMES) {
    assert.ok(g.titleEn.length > 0 && g.titleZh.length > 0, `${g.key} has bilingual titles`);
    assert.ok(g.taglineEn.length > 0 && g.taglineZh.length > 0, `${g.key} has bilingual taglines`);
    assert.ok(g.howEn.length >= 3 && g.howZh.length >= 3, `${g.key} has instructions`);
    assert.ok(g.modes.length > 0, `${g.key} has at least one mode`);
    assert.equal(CATALOG[g.key].key, g.key);
    assert.ok(g.playersMin >= 1 && g.playersMax >= g.playersMin);
    if (g.online) assert.ok(g.modes.includes('online'), `${g.key} online flag matches modes`);
    if (g.localKind) assert.ok(g.modes.includes('solo') || g.modes.includes('local'), `${g.key} local kind matches modes`);
  }
});

test('game localization helpers switch language', () => {
  const wyr = CATALOG.would_you_rather;
  assert.equal(gameTitle(wyr, 'zh-CN'), wyr.titleZh);
  assert.equal(gameTitle(wyr, 'en'), wyr.titleEn);
  assert.equal(gameTagline(wyr, 'zh-TW'), wyr.taglineZh);
  assert.equal(gameTagline(wyr, 'fr'), wyr.taglineEn);
});

test('username initials handle latin and Chinese names', () => {
  assert.equal(initials('Aria Wren'), 'AW');
  assert.equal(initials('kaze'), 'KA');
  assert.equal(initials('风不止'), '风不');
  assert.equal(initials('   '), '?');
});

test('avatar tone is deterministic and in palette', () => {
  const tones = new Set(['lavender', 'mint', 'peach', 'sky']);
  assert.equal(avatarTone('aria_wind'), avatarTone('aria_wind'));
  assert.ok(tones.has(avatarTone('aria_wind')));
  assert.ok(tones.has(avatarTone('ren_sea')));
});

test('text and number helpers behave as expected', () => {
  assert.equal(graphemeCount('风不止'), 3);
  assert.equal(graphemeCount('hello'), 5);
  assert.equal(clamp(12, 0, 10), 10);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(4, 0, 10), 4);
});

test('error messages are mapped to friendly text', () => {
  assert.equal(getErrorMessage({ message: 'Invalid login credentials' }), 'Incorrect email or password.');
  assert.equal(getErrorMessage({ message: 'Email not confirmed' }), 'Please verify your email first.');
  assert.equal(getErrorMessage({ message: 'Failed to fetch' }), 'Network unavailable. Check your connection and try again.');
  assert.equal(getErrorMessage('plain error'), 'plain error');
  assert.equal(getErrorMessage(null, 'fallback'), 'fallback');
});

test('auth errors explain the real reason and never show a bare rate-limit message', () => {
  assert.equal(MIN_PASSWORD_LENGTH, 6);
  const rate = resolveAuthError({ code: 'over_email_send_rate_limit', message: 'email rate limit exceeded', status: 429 }, 'en');
  assert.equal(rate.kind, 'rateLimit');
  assert.equal(rate.message, 'Too many tries. Wait a few minutes and try again.');
  assert.equal(resolveAuthError({ message: 'Too many attempts' }, 'en').message, 'Too many tries. Wait a few minutes and try again.');
  assert.match(resolveAuthError({ message: 'Too many requests' }, 'zh-CN').message, /等几分钟/);

  const existing = resolveAuthError({ code: 'user_already_exists', message: 'User already registered' }, 'en');
  assert.equal(existing.kind, 'emailInUse');
  assert.match(existing.message, /already has an account/);
  assert.match(resolveAuthError({ message: 'A user with this email address has already been registered' }, 'en').message, /already has an account/);

  const short = resolveAuthError({ code: 'weak_password', message: 'Password should be at least 6 characters.' }, 'en');
  assert.equal(short.kind, 'passwordTooShort');
  assert.match(short.message, /at least 6 characters/);
  assert.match(resolveAuthError({ message: 'Password is too short' }, 'zh-CN').message, /6 个字符/);
});

test('generic auth errors keep a useful reason and hide internal details', () => {
  assert.equal(resolveAuthError({ message: 'Signups are paused for this project' }, 'en').message, 'Signups are paused for this project');
  assert.equal(resolveAuthError({ message: 'Database error saving new user' }, 'en').message, 'Something went wrong. Please try again.');
  assert.equal(resolveAuthError(null, 'en').message, 'Something went wrong. Please try again.');
  assert.equal(classifyAuthError({ message: 'Failed to fetch' }).kind, 'network');
  assert.equal(classifyAuthError({ message: 'Invalid login credentials' }).kind, 'invalidCredentials');
  assert.equal(authCopy('zh-TW').retry, '再試一次');
});
