Repository: https://github.com/NTTH7419/seminar-yjs-lww

# Offline note editing: Yjs versus whole-note LWW

Status: Step 2 draft, 2026-12-16. The harness passed its validation batch. Final measurements and analysis are pending Step 3.

## Question

When two users edit different parts of the same note while offline, how does Yjs compare with last-write-wins syncing in retained edits (%) and serialized document size (bytes) after reconnection?

## Setup and comparison

We will compare server-receipt-order, whole-note snapshot LWW against Yjs text synchronization. The baseline chooses the last snapshot received by the simulated server; this is our defined policy, not a claim about all LWW products. Both offline snapshots are captured before reconnection.

The two engines receive identical initial text, edit intentions, seeds and reconnect order on the same machine. Each uses its native document representation. Two clients insert unique, equal-length ASCII markers into disjoint sections while updates are withheld. After reconnection, both clients and the server must converge within each engine. No network latency is measured.

Yjs is pinned to 13.6.33, verified against its [official tagged manifest](https://raw.githubusercontent.com/yjs/yjs/v13.6.33/package.json) (accessed 2026-12-15). Locally observed tools: Node v24.18.0, npm 11.16.0. Full machine details will be recorded with measurement logs. Yjs uses one shared text, GC enabled and the V1 update format. The intended synchronization APIs are documented in [Document Updates](https://docs.yjs.dev/api/document-updates) (accessed 2026-12-15).

## Measurement protocol

Retained edits (%) is 100 times the number of submitted markers present exactly once in final text, divided by the number submitted. A separate text oracle detects content corruption. Serialized document payload (bytes) is full UTF-8 text for LWW and `Y.encodeStateAsUpdate(serverDoc).byteLength` for Yjs, without a target state vector. We also record UTF-8 bytes of visible final text. The comparison excludes transport envelopes, server ordering metadata and database overhead. A smaller LWW payload may partly reflect lost edits; the cross-engine size difference is not pure CRDT metadata overhead.

The main scenario uses 10,240 initial bytes and 10 insertions per client. Sensitivity scenarios use 1,024/102,400 bytes with 10 insertions each, and 10,240 bytes with 1/50 insertions each. Five fixed seeds are paired across engines, under both reconnect orders. This yields five observations per scenario/order/engine, summarized using median and min–max. The full protocol and planned checks are in [the Step 1 record](docs/STEP1.md).

## Findings and recommendation

See the [Step 2 check](docs/STEP2.md) for the validation procedure. Run `npm run measure` to generate a fresh batch. Final findings and the recommendation will follow the Step 3 reproduction run.

## Limits

This study covers insertions into disjoint regions, two clients, and one simulated offline cycle. It does not evaluate overlapping edits, deletion, rich text, real network behavior, long editing histories, or field-level LWW. Native payload formats and surviving text differ between engines. The fixed seeds are controlled workloads, not a sample of real users.
