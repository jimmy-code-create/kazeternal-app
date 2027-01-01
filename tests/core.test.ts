import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG, GAMES, gameTitle, gameTagline } from '../src/features/games/catalog.ts';
import { avatarTone, clamp, getErrorMessage, graphemeCount, initials } from '../src/lib/utils.ts';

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
