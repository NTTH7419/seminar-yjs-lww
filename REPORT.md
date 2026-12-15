Repository: https://github.com/NTTH7419/seminar-yjs-lww

# Offline note editing: Yjs versus whole-note LWW

Status: Step 3 analysis, 2026-12-16. The results below are from the official batch.

## Question

When two users edit different parts of the same note while offline, how does Yjs compare with last-write-wins syncing in retained edits (%) and serialized document size (bytes) after reconnection?

## Setup and comparison

We compared server-receipt-order, whole-note snapshot LWW against Yjs text synchronization. The baseline chooses the last snapshot received by the simulated server. Both offline snapshots are captured before reconnection.

The two engines receive identical initial text, edit intentions, seeds and reconnect order on the same machine. Each uses its native document representation. Two clients insert unique, equal-length ASCII markers into disjoint sections while updates are withheld. After reconnection, both clients and the server must converge within each engine. No network latency is measured.

Yjs 13.6.33 uses one shared text, GC enabled and the V1 update format. The official run used a clean clone of commit `9c5276d` on Windows x64 with an Intel Core i5-12500H, Node v24.18.0 and npm 11.16.0. The exact commands and machine details are in the [provenance record](results/official/provenance.json) and [manifest](results/official/manifest.json). The [tagged Yjs manifest](https://raw.githubusercontent.com/yjs/yjs/v13.6.33/package.json) and [Document Updates](https://docs.yjs.dev/api/document-updates) were checked on 2026-12-15.

## Measurement protocol

Retained edits (%) is 100 times the number of submitted markers present exactly once in final text, divided by the number submitted. A separate text oracle detects content corruption. Serialized document payload (bytes) is full UTF-8 text for LWW and `Y.encodeStateAsUpdate(serverDoc).byteLength` for Yjs, called without a target state vector. We also record UTF-8 bytes of visible final text. The byte count covers the document payload. Its difference between engines includes the extra text preserved by Yjs and the difference between storage representations.

The main scenario uses 10,240 initial bytes and 10 insertions per client. Sensitivity scenarios use 1,024/102,400 bytes with 10 insertions each, and 10,240 bytes with 1/50 insertions each. Five fixed seeds are paired across engines, under both reconnect orders. This yields five observations per scenario/order/engine, summarized using median and min–max. The full protocol and planned checks are in [the Step 1 record](docs/STEP1.md).

## Findings and recommendation

All 50 pairs passed the offline isolation, convergence and restore checks. Across every scenario and reconnect order, Yjs retained **100% [100–100]** and LWW retained **50% [50–50]**. LWW kept the edits from the last client received by the server. In the main scenario that means 20 edits survived with Yjs and 10 survived with LWW.

Serialized document size below is in bytes, shown as median [min–max] with 5 observations per cell. LWW had the same value on every seed under both reconnect orders.

| Scenario | LWW, either order | Yjs, A→B | Yjs, B→A |
|---|---:|---:|---:|
| Main | 10,410 [10,410–10,410] | 11,129 [11,071–11,130] | 11,131 [11,127–11,132] |
| Small note | 1,194 [1,194–1,194] | 1,889 [1,889–1,889] | 1,889 [1,888–1,889] |
| Large note | 102,570 [102,570–102,570] | 103,340 [103,336–103,343] | 103,340 [103,336–103,343] |
| Few edits | 10,257 [10,257–10,257] | 10,358 [10,357–10,358] | 10,358 [10,351–10,358] |
| Many edits | 11,090 [11,090–11,090] | 14,496 [14,495–14,499] | 14,496 [14,196–14,499] |

For the main scenario, the median Yjs payload was 719 bytes larger for A→B and 721 bytes larger for B→A. The visible text was 10,580 bytes with Yjs and 10,410 with LWW, a 170-byte difference from ten additional markers. Across scenarios, the largest median size gap in bytes was 3,406 in the 50 + 50 edit case. All values can be traced to the [official summary](results/official/summary.json) and [raw runs](results/official/raw/).

Yjs is a good fit for a shared offline note where both users' independent edits should survive. Whole-note LWW remains a simpler policy where each write intentionally replaces the full note, such as a single-writer workflow. This study quantified the document size tradeoff.

## Limits

This study covers insertions into disjoint regions, two clients, and one simulated offline cycle. It does not evaluate overlapping edits, deletion, rich text, real network behavior, long editing histories, or field-level LWW. The fixed seeds represent controlled workloads. Each Yjs replica generates a client ID independently. For example, [main A→B seed 404](results/official/raw/main-AB-404.json) and [the reverse order](results/official/raw/main-BA-404.json) have identical final text hashes and different IDs and serialized sizes. The logged min–max describes this batch. Fresh runs can observe other byte counts.
