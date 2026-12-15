import assert from 'node:assert/strict';
import * as Y from 'yjs';
import { applyOfflineEdits, clients, expectedText, scoreMarkers, sha256 } from './workload.js';

function runLww({ initial, edits }, order) {
  const offline = Object.fromEntries(clients.map((client) => {
    let text = initial;
    applyOfflineEdits(() => text, (index, marker) => {
      text = text.slice(0, index) + marker + text.slice(index);
    }, edits, client);
    return [client, text];
  }));
  const inbox = order.map((client, index) => ({
    client, receiptSequence: index + 1, text: offline[client],
  }));
  let winner;
  for (const snapshot of inbox) {
    if (!winner || snapshot.receiptSequence > winner.receiptSequence) winner = snapshot;
  }

  const serialized = Buffer.from(winner.text, 'utf8');
  const replicas = Object.fromEntries(clients.map((client) => [client, winner.text]));
  return {
    offline,
    replicas,
    serverText: winner.text,
    restoredText: serialized.toString('utf8'),
    serialized,
    sync: { winner: winner.client, receipts: inbox.map(({ client, receiptSequence }) => ({ client, receiptSequence })) },
  };
}

function diff(source, target) {
  return Y.encodeStateAsUpdate(source, Y.encodeStateVector(target));
}

function runYjs({ initial, edits }, order) {
  const docs = [];
  const makeDoc = () => {
    const doc = new Y.Doc({ gc: true });
    docs.push(doc);
    return doc;
  };
  try {
    const server = makeDoc();
    const peers = { A: makeDoc(), B: makeDoc() };
    const serverText = server.getText('note');
    serverText.insert(0, initial);
    const initialBytes = Y.encodeStateAsUpdate(server);
    for (const peer of Object.values(peers)) Y.applyUpdate(peer, initialBytes);
    for (const client of clients) {
      const text = peers[client].getText('note');
      assert.equal(sha256(text.toString()), sha256(initial), 'Peer did not start from the shared initial note');
      applyOfflineEdits(() => text.toString(), (index, marker) => text.insert(index, marker), edits, client);
    }
    const offline = Object.fromEntries(clients.map((client) => [client, peers[client].getText('note').toString()]));
    assert.equal(sha256(serverText.toString()), sha256(initial), 'Server changed while peers were offline');

    const inbox = order.map((client) => diff(peers[client], server));
    for (const update of inbox) Y.applyUpdate(server, update);
    for (const peer of Object.values(peers)) Y.applyUpdate(peer, diff(server, peer));

    const finalText = serverText.toString();
    const serialized = Y.encodeStateAsUpdate(server);
    const restored = makeDoc();
    Y.applyUpdate(restored, serialized);
    const restoredText = restored.getText('note').toString();

    for (const update of inbox) Y.applyUpdate(server, update);
    assert.equal(sha256(serverText.toString()), sha256(finalText), 'Replaying updates changed server text');
    assert.deepEqual(Y.encodeStateAsUpdate(server), serialized, 'Replaying updates changed server state');

    return {
      offline, serverText: finalText, serialized, restoredText,
      replicas: Object.fromEntries(clients.map((client) => [client, peers[client].getText('note').toString()])),
      sync: {
        replay_idempotent: true,
        client_ids: { server: server.clientID, A: peers.A.clientID, B: peers.B.clientID },
      },
    };
  } finally {
    for (const doc of docs) doc.destroy();
  }
}

const engines = { lww: runLww, yjs: runYjs };
export const engineNames = Object.keys(engines);

export function measureEngine(engine, workload, order) {
  const { initial, edits } = workload;
  const outcome = engines[engine](workload, order);
  const { offline, replicas, serverText, restoredText, serialized, sync } = outcome;
  const initialHash = sha256(initial);
  const workloadHash = sha256(JSON.stringify({ initial, edits }));
  const finalHash = sha256(serverText);

  for (const client of clients) {
    const ownEdits = edits.filter((edit) => edit.client === client);
    assert.equal(sha256(offline[client]), sha256(expectedText(initial, ownEdits)), `Offline text incorrect for ${client}`);
    assert.equal(sha256(replicas[client]), finalHash, `Replica ${client} failed to converge`);
  }
  const winner = order.at(-1);
  const surviving = engine === 'yjs' ? edits : edits.filter((edit) => edit.client === winner);
  const oracleHash = sha256(expectedText(initial, surviving));
  assert.equal(finalHash, oracleHash, `${engine} final text differs from oracle`);
  assert.equal(sha256(restoredText), finalHash, `${engine} serialized state does not restore final text`);

  const scores = scoreMarkers(serverText, edits.map(({ marker }) => marker));
  assert.deepEqual(scores.duplicated, [], 'Duplicate markers in final text');
  assert.deepEqual(scores.retained, surviving.map(({ marker }) => marker), 'Unexpected surviving markers');

  return {
    status: 'passed', engine, initial_sha256: initialHash, workload_sha256: workloadHash,
    final_sha256: finalHash, oracle_sha256: oracleHash,
    offline_sha256: Object.fromEntries(clients.map((client) => [client, sha256(offline[client])])),
    replica_sha256: Object.fromEntries(clients.map((client) => [client, sha256(replicas[client])])),
    restored_sha256: sha256(restoredText),
    serialized_bytes: serialized.byteLength,
    serialized_format: engine === 'yjs' ? 'Yjs full document update V1' : 'UTF-8 plain text',
    visible_text_bytes: Buffer.byteLength(serverText, 'utf8'),
    ...scores, sync,
  };
}
