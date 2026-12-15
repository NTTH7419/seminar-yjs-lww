import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { arch, cpus, platform, release } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { engineNames, measureEngine } from './sync.js';
import { makeWorkload, orders, scenarios, seeds, sha256 } from './workload.js';
import { printSummary, summarizeBatch } from './summary.js';

const require = createRequire(import.meta.url);
const { values } = parseArgs({ options: { output: { type: 'string' }, summarize: { type: 'string' } } });
assert.ok(!(values.output && values.summarize), 'Use either --output or --summarize');

if (values.summarize) {
  printSummary(summarizeBatch(resolve(values.summarize)));
} else {
  measure(resolve(values.output ?? join('results', `batch-${Date.now()}-${randomUUID().slice(0, 8)}`)));
}

function measure(batchDir) {
  mkdirSync(resolve(batchDir, '..'), { recursive: true });
  mkdirSync(batchDir); // An existing batch is never overwritten.
  mkdirSync(join(batchDir, 'raw'));
  const writeJson = (file, value) => writeFileSync(join(batchDir, file), JSON.stringify(value, null, 2) + '\n');

  const pairs = seeds.flatMap((seed) => scenarios.flatMap(({ name }) => orders.map((order) => ({
    id: `${name}-${order.join('')}-${seed}`, scenario: name, seed, order,
  }))));
  const sourceFiles = ['workload.js', 'sync.js', 'measure.js', 'summary.js'];
  const manifest = {
    schema_version: 1, batch: basename(batchDir), status: 'running',
    started_at_utc: new Date().toISOString(),
    runtime: {
      node: process.version, yjs: require('yjs/package.json').version,
      platform: platform(), release: release(), arch: arch(), cpu: cpus()[0]?.model ?? null,
    },
    source_sha256: Object.fromEntries(sourceFiles.map((name) => [
      name, sha256(readFileSync(new URL(name, import.meta.url), 'utf8').replaceAll('\r\n', '\n')),
    ])),
    lockfile_sha256: sha256(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8').replaceAll('\r\n', '\n')),
    scenarios, orders, seeds, engines: engineNames, pairs,
  };
  writeJson('manifest.json', manifest);

  let failed = 0;
  for (const { id, scenario, seed, order } of pairs) {
    const record = { id, scenario, seed, reconnect_order: order, engines: {} };
    try {
      const config = scenarios.find(({ name }) => name === scenario);
      const workload = makeWorkload(config, seed);
      const { initial, edits } = workload;
      record.initial_bytes = Buffer.byteLength(initial, 'utf8');
      record.initial_sha256 = sha256(initial);
      record.workload_sha256 = sha256(JSON.stringify({ initial, edits }));
      record.edits = edits;
      record.expected_markers = edits.map(({ marker }) => marker);
      for (const engine of engineNames) {
        try {
          const result = measureEngine(engine, workload, order);
          assert.equal(result.initial_sha256, record.initial_sha256);
          assert.equal(result.workload_sha256, record.workload_sha256);
          record.engines[engine] = result;
        } catch (error) {
          record.engines[engine] = { status: 'failed', message: error.message };
        }
      }
      const { lww, yjs } = record.engines;
      if (lww.status === 'passed' && yjs.status === 'passed') {
        assert.deepEqual(lww.offline_sha256, yjs.offline_sha256, 'Engines started reconnect with different snapshots');
        record.status = 'passed';
      } else {
        record.status = 'failed';
      }
    } catch (error) {
      record.status = 'failed';
      record.message = error.message;
    }
    if (record.status === 'failed') {
      failed++;
      console.error(`Failed: ${id} (see raw log)`);
    }
    writeJson(join('raw', id + '.json'), record);
  }
  manifest.failed_pairs = failed;
  manifest.finished_at_utc = new Date().toISOString();
  manifest.status = failed ? 'failed' : 'passed';
  writeJson('manifest.json', manifest);
  console.log(`${pairs.length - failed}/${pairs.length} pairs passed. Logs: ${batchDir}`);
  if (failed) {
    process.exitCode = 1;
    return;
  }
  try {
    const summary = summarizeBatch(batchDir);
    writeJson('summary.json', summary);
    printSummary(summary);
  } catch (error) {
    manifest.status = 'failed';
    manifest.summary_error = error.message;
    writeJson('manifest.json', manifest);
    throw error;
  }
}
