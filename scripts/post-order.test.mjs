import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newestFirst } from '../src/lib/post-order.mjs';

const post = (id, date, version) => ({ id, data: { date: new Date(date), version } });
const order = (...posts) => posts.sort(newestFirst).map((p) => p.id);

test('newest date first', () => {
	assert.deepEqual(order(post('old', '2026-12-08'), post('new', '2026-12-09')), ['new', 'old']);
});

test('on the same day, the higher version first, compared as numbers', () => {
	assert.deepEqual(
		order(post('13.45.5', '2026-12-09', '13.45.5'), post('13.46.0', '2026-12-09', '13.46.0'), post('13.9.0', '2026-12-09', '13.9.0')),
		['13.46.0', '13.45.5', '13.9.0'],
	);
});

test('on the same day, a post without a version after a release', () => {
	assert.deepEqual(order(post('note', '2026-12-09'), post('release', '2026-12-09', '13.46.0')), ['release', 'note']);
});
