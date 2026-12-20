import assert from 'node:assert/strict';
import test from 'node:test';
import { loadTypeScriptModules } from './helpers/load-typescript.mjs';

const [{ mergeLatest, mergeOlder }] = await loadTypeScriptModules([
  new URL('../src/pages/chat/messageCache.ts', import.meta.url),
]);

const page = (ids, nextCursor = null) => ({
  messages: ids.map((created) => ({
    id: String(created),
    created,
    sender: 'peer',
    text: String(created),
  })),
  nextCursor,
});

test('a delayed refresh preserves older history and messages sent in flight', () => {
  const latest = page([3, 4], '3');
  const history = mergeOlder(latest, '3', page([1, 2]));
  const sent = mergeLatest(history, page([5]));
  const refreshed = mergeLatest(sent, page([3, 4], '3'));
  assert.deepEqual(refreshed, page([1, 2, 3, 4, 5]));
});

test('a send response and an SSE refresh converge in either order', () => {
  const initial = page([2, 3], '2');
  const sent = page([4]);
  const refreshed = page([3, 4], '3');
  const expected = page([2, 3, 4], '2');
  assert.deepEqual(
    mergeLatest(mergeLatest(initial, sent), refreshed),
    expected,
  );
  assert.deepEqual(
    mergeLatest(mergeLatest(initial, refreshed), sent),
    expected,
  );
});

test('a stale page cannot recreate cleared history or rewind the cursor', () => {
  const older = page([2, 3], '2');
  assert.equal(mergeOlder(undefined, '4', older), undefined);
  const current = page([1, 2, 3, 4]);
  assert.equal(mergeOlder(current, '4', older), current);
});

test('a gap after a burst of messages can be filled from the new cursor', () => {
  const refreshed = mergeLatest(page([1, 2]), page([5, 6], '5'));
  assert.equal(refreshed.nextCursor, '5');
  assert.deepEqual(
    mergeOlder(refreshed, '5', page([2, 3, 4], '2')).messages,
    page([1, 2, 3, 4, 5, 6]).messages,
  );
});
