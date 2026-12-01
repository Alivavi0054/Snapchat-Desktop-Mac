'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isSnapchatUrl, isExternalWebUrl } = require('../url-policy');

test('only HTTPS Snapchat domains can navigate inside the app', () => {
  for (const url of ['https://web.snapchat.com/', 'https://accounts.snapchat.com/login', 'https://snapchat.com/']) {
    assert.equal(isSnapchatUrl(url), true, url);
  }
  for (const url of ['http://web.snapchat.com/', 'https://snapchat.com.example.org/', 'https://notsnapchat.com/', 'file:///tmp/test', 'not a url']) {
    assert.equal(isSnapchatUrl(url), false, url);
  }
});

test('only HTTP(S) links can be opened in an external browser', () => {
  assert.equal(isExternalWebUrl('https://example.com/'), true);
  assert.equal(isExternalWebUrl('http://example.com/'), true);
  assert.equal(isExternalWebUrl('javascript:alert(1)'), false);
  assert.equal(isExternalWebUrl('file:///tmp/test'), false);
});
