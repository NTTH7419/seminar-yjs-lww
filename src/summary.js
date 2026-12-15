import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const metrics = ['retained_edits_pct', 'serialized_bytes', 'visible_text_bytes'];

function summarize(values) {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  return { median, min: sorted[0], max: sorted.at(-1) };
}

export function summarizeBatch(batchDir) {
  const manifest = JSON.parse(readFileSync(join(batchDir, 'manifest.json'), 'utf8'));
  assert.equal(manifest.status, 'passed', 'Only a complete passing batch can be summarized');
  const groups = new Map();
  for (const { id, scenario, seed, order } of manifest.pairs) {
    const row = JSON.parse(readFileSync(join(batchDir, 'raw', id + '.json'), 'utf8'));
    assert.deepEqual([row.scenario, row.seed, row.reconnect_order], [scenario, seed, order], 'Raw pair metadata mismatch');
    assert.equal(row.status, 'passed');
    for (const engine of manifest.engines) {
      const result = row.engines[engine];
      assert.equal(result.status, 'passed');
      assert.equal(result.workload_sha256, row.workload_sha256);
      const key = JSON.stringify([scenario, order, engine]);
      if (!groups.has(key)) groups.set(key, new Map());
      const group = groups.get(key);
      assert.ok(!group.has(seed), 'Duplicate seed in summary group');
      for (const metric of metrics) assert.ok(Number.isFinite(result[metric]), `Missing numeric ${metric}`);
      group.set(seed, result);
    }
  }
  const rows = Array.from(groups, ([key, group]) => {
    const [scenario, reconnect_order, engine] = JSON.parse(key);
    assert.deepEqual([...group.keys()].sort(), [...manifest.seeds].sort(), 'Missing seed in summary group');
    const results = [...group.values()];
    return {
      scenario, reconnect_order, engine, observations: results.length,
      ...Object.fromEntries(metrics.map((metric) => [metric, summarize(results.map((result) => result[metric]))])),
    };
  });
  assert.equal(rows.length, manifest.scenarios.length * manifest.orders.length * manifest.engines.length);
  return { schema_version: 1, batch: manifest.batch, paired_runs: manifest.pairs.length, rows };
}

export function printSummary({ rows }) {
  const spread = ({ median, min, max }) => `${median} [${min}–${max}]`;
  console.table(rows.map((row) => ({
    scenario: row.scenario, order: row.reconnect_order.join('→'), engine: row.engine, n: row.observations,
    'retained %': spread(row.retained_edits_pct),
    'serialized bytes': spread(row.serialized_bytes),
    'visible bytes': spread(row.visible_text_bytes),
  })));
}
