'use strict';

function isSnapchatUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      (url.hostname === 'snapchat.com' || url.hostname.endsWith('.snapchat.com'));
  } catch {
    return false;
  }
}

function isExternalWebUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

module.exports = { isSnapchatUrl, isExternalWebUrl };
