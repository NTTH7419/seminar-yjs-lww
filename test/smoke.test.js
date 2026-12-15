import assert from 'node:assert/strict';
import test from 'node:test';
import { measureEngine } from '../src/sync.js';
import { makeWorkload, orders, scenarios, scoreMarkers, sha256 } from '../src/workload.js';

const initial = 'SECTION_A\nabc\nSECTION_B\nxyz';
const fixture = {
  initial,
  edits: [
    { client: 'A', marker: '[[A]]', offsetInSection: 1, baseIndex: 11 },
    { client: 'B', marker: '[[B]]', offsetInSection: 1, baseIndex: 25 },
  ],
};
const afterA = 'SECTION_A\na[[A]]bc\nSECTION_B\nxyz';
const afterB = 'SECTION_A\nabc\nSECTION_B\nx[[B]]yz';
const afterBoth = 'SECTION_A\na[[A]]bc\nSECTION_B\nx[[B]]yz';

for (const order of orders) {
  test(`hand-calculated fixture, reconnect ${order.join(' then ')}`, () => {
    const lww = measureEngine('lww', fixture, order);
    const yjs = measureEngine('yjs', fixture, order);
    const winner = order.at(-1);
    const expectedLww = winner === 'A' ? afterA : afterB;
    assert.equal(lww.final_sha256, sha256(expectedLww));
    assert.equal(yjs.final_sha256, sha256(afterBoth));
    assert.deepEqual(yjs.offline_sha256, { A: sha256(afterA), B: sha256(afterB) });
    assert.equal(lww.retained_edits_pct, 50);
    assert.equal(yjs.retained_edits_pct, 100);
    assert.deepEqual(lww.missing, [winner === 'A' ? '[[B]]' : '[[A]]']);
    assert.equal(lww.serialized_bytes, 32);
    assert.equal(yjs.visible_text_bytes, 37);
    assert.ok(yjs.serialized_bytes > yjs.visible_text_bytes);
    assert.equal(yjs.restored_sha256, yjs.final_sha256);
    assert.equal(yjs.sync.replay_idempotent, true);
  });
}

test('marker scorer rejects missing, truncated and duplicated edits', () => {
  const scores = scoreMarkers('[[A]] [[B]] [[B]] [[C]', ['[[A]]', '[[B]]', '[[C]]', '[[D]]']);
  assert.deepEqual(scores.retained, ['[[A]]']);
  assert.deepEqual(scores.duplicated, ['[[B]]']);
  assert.deepEqual(scores.missing, ['[[C]]', '[[D]]']);
  assert.equal(scores.retained_edits_pct, 25);
});

test('seeded workload reproduces inputs and places distinct edits inside both regions', () => {
  const scenario = scenarios.find(({ name }) => name === 'many-edits');
  const workload = makeWorkload(scenario, 101);
  assert.deepEqual(makeWorkload(scenario, 101), workload);
  assert.notEqual(makeWorkload(scenario, 202).initial, workload.initial);
  assert.equal(Buffer.byteLength(workload.initial), 10_240);
  assert.equal(workload.edits.length, 100);
  assert.equal(new Set(workload.edits.map((edit) => edit.baseIndex)).size, 100);
  assert.equal(new Set(workload.edits.map((edit) => edit.marker.length)).size, 1);
  const boundary = workload.initial.indexOf('SECTION_B');
  for (const { client, baseIndex } of workload.edits) {
    assert.ok(client === 'A' ? baseIndex < boundary : baseIndex > boundary + 'SECTION_B\n'.length);
  }
});
