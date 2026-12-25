import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shareOrCopy } from './share.js';

const data = { url: 'https://fullcontrolmtg.com/decks/x', title: 'X', text: 'desc' };

function abortError() {
  const err = new Error('cancelled');
  err.name = 'AbortError';
  return err;
}

test('uses navigator.share with url, title and text when available', async () => {
  let shared;
  let copied = false;
  const nav = {
    share: async (d) => { shared = d; },
    clipboard: { writeText: async () => { copied = true; } },
  };
  assert.equal(await shareOrCopy(nav, data), 'shared');
  assert.deepEqual(shared, data);
  assert.equal(copied, false);
});

test('a user cancelling the share sheet is silent and does not copy', async () => {
  let copied = false;
  const nav = {
    share: async () => { throw abortError(); },
    clipboard: { writeText: async () => { copied = true; } },
  };
  assert.equal(await shareOrCopy(nav, data), 'cancelled');
  assert.equal(copied, false);
});

test('falls back to copying when share fails for another reason', async () => {
  let copied;
  const nav = {
    share: async () => { throw new Error('NotAllowedError'); },
    clipboard: { writeText: async (u) => { copied = u; } },
  };
  assert.equal(await shareOrCopy(nav, data), 'copied');
  assert.equal(copied, data.url);
});

test('copies the url when navigator.share is missing', async () => {
  let copied;
  const nav = { clipboard: { writeText: async (u) => { copied = u; } } };
  assert.equal(await shareOrCopy(nav, data), 'copied');
  assert.equal(copied, data.url);
});

test('reports failure when the clipboard rejects or is missing', async () => {
  const rejecting = { clipboard: { writeText: async () => { throw new Error('denied'); } } };
  assert.equal(await shareOrCopy(rejecting, data), 'failed');
  assert.equal(await shareOrCopy({}, data), 'failed');
});
