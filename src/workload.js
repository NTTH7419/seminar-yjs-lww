import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

export const clients = ['A', 'B'];
export const orders = [['A', 'B'], ['B', 'A']];
export const seeds = [101, 202, 303, 404, 505];
export const scenarios = [
  { name: 'main', initialBytes: 10_240, editsPerClient: 10 },
  { name: 'small-note', initialBytes: 1_024, editsPerClient: 10 },
  { name: 'large-note', initialBytes: 102_400, editsPerClient: 10 },
  { name: 'few-edits', initialBytes: 10_240, editsPerClient: 1 },
  { name: 'many-edits', initialBytes: 10_240, editsPerClient: 50 },
];

export const anchors = { A: 'SECTION_A\n', B: '\nSECTION_B\n' };
const alphabet = 'abcdefghijklmnopqrstuvwxyz ';
export const sha256 = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

function seededRandom(seed) {
  let state = seed >>> 0;
  return (limit) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 2 ** 32 * limit);
  };
}

export function makeWorkload(scenario, seed) {
  const random = seededRandom(seed);
  const bodyBytes = scenario.initialBytes - anchors.A.length - anchors.B.length;
  const lengthA = Math.floor(bodyBytes / 2);
  const lengths = { A: lengthA, B: bodyBytes - lengthA };
  const makeBody = (length) => Array.from({ length }, () => alphabet[random(alphabet.length)]).join('');
  const initial = anchors.A + makeBody(lengths.A) + anchors.B + makeBody(lengths.B);
  assert.equal(Buffer.byteLength(initial, 'utf8'), scenario.initialBytes);

  const edits = clients.flatMap((client) => {
    const start = initial.indexOf(anchors[client]) + anchors[client].length;
    const width = Math.floor(lengths[client] / scenario.editsPerClient);
    assert.ok(width >= 2, 'Each insertion needs a slot strictly inside its region');
    return Array.from({ length: scenario.editsPerClient }, (_, index) => {
      const offsetInSection = index * width + 1 + random(width - 1);
      const marker = `[[EDIT-${String(seed).padStart(3, '0')}-${client}-${String(index + 1).padStart(2, '0')}]]`;
      return { client, marker, offsetInSection, baseIndex: start + offsetInSection };
    });
  });
  assert.equal(new Set(edits.map(({ marker }) => marker)).size, edits.length);
  return { scenario: scenario.name, seed, initial, edits };
}

// Runtime editing uses the current section anchor and accounts for previous local insertions.
export function applyOfflineEdits(readText, insert, edits, client) {
  let insertedLength = 0;
  for (const edit of edits.filter((entry) => entry.client === client)) {
    const text = readText();
    const anchor = anchors[client];
    const anchorIndex = text.indexOf(anchor);
    assert.ok(anchorIndex >= 0 && anchorIndex === text.lastIndexOf(anchor), 'Invalid section anchor');
    const index = anchorIndex + anchor.length + edit.offsetInSection + insertedLength;
    insert(index, edit.marker);
    insertedLength += edit.marker.length;
  }
}

// The oracle uses immutable base coordinates, not the runtime's anchor/index calculation.
export function expectedText(initial, edits) {
  const parts = [];
  let cursor = 0;
  for (const edit of edits.toSorted((a, b) => a.baseIndex - b.baseIndex)) {
    parts.push(initial.slice(cursor, edit.baseIndex), edit.marker);
    cursor = edit.baseIndex;
  }
  return [...parts, initial.slice(cursor)].join('');
}

export function scoreMarkers(text, markers) {
  const retained = [];
  const missing = [];
  const duplicated = [];
  for (const marker of markers) {
    const first = text.indexOf(marker);
    if (first === -1) missing.push(marker);
    else if (text.indexOf(marker, first + marker.length) >= 0) duplicated.push(marker);
    else retained.push(marker);
  }
  return {
    submitted_marker_count: markers.length,
    retained_marker_count: retained.length,
    retained_edits_pct: 100 * retained.length / markers.length,
    retained,
    missing,
    duplicated,
  };
}
