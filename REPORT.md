[Project repository on GitHub](https://github.com/NTTH7419/seminar-yjs-lww)

# What survives when two people edit a note offline?

When two users edit different parts of the same note while offline, how does Yjs compare with last-write-wins syncing in retained edits (%) and serialized document size (bytes) after reconnection?

Imagine a shared meeting note with two empty fields, **Agenda** and **Bring**. Both people open the same note and lose their connection. A writes “Budget review” under Agenda. B writes “Projector” under Bring. Each still sees an empty field where the other person typed.

With **whole-note last-write-wins (LWW)**, each person sends a complete copy of the note. If the server receives A’s copy and then B’s, it saves B’s copy. Everyone sees “Projector”, but Agenda is empty again. Here, “last” means the order in which the server receives the copies. With **Yjs**, each device sends the changes the server is missing. It can apply A’s insertion to Agenda and B’s to Bring, then send the combined note back to both people. The meeting note illustrates the choices. The measurements below use generated text. [Yjs document updates](https://docs.yjs.dev/api/document-updates) (accessed 2026-12-15).

**In the main experiment, Yjs kept 20 of 20 edits and LWW kept 10 of 20.** Saving the Yjs document took a median of 719 extra bytes when A reconnected first and 721 extra bytes when B reconnected first. [Official measurements](results/official/summary.json)

## How we measured

We simulated two devices and a server on one computer. For each pair of runs, both methods received the same starting note, the same insertions at the same positions and the same reconnect order. Each insertion added a short, unique piece of text called a *marker*. Both devices finished editing before either sent changes. We used five fixed seeds (numbers that recreate the same test inputs) for each of five workloads and tried each reconnect order, giving 50 paired comparisons.

- **Retained edits (%)** = 100 × markers present exactly once in the final note ÷ markers inserted by both people. We also checked every character against the expected note. A marker at the wrong position would fail that check even if its count looked right.
- **Serialized document size (bytes)** measures the data needed to save the final note and open it again. For LWW we counted the winning text encoded in UTF-8. For Yjs we counted its full binary document update, including the information used to merge edits. We also counted the UTF-8 bytes of the visible text for each method. Network traffic and storage service metadata fall outside these measurements.

All 50 pairs passed the checks that the devices edited independently, both devices and the server ended with the same text within each method, and the saved bytes restored that text. We ran commit `9c5276d` from a clean clone on Windows x64 (Intel Core i5-12500H), with Node 24.18.0, npm 11.16.0 and Yjs 13.6.33. [Run record](results/official/provenance.json) · [Machine and workload details](results/official/manifest.json) · [Yjs release](https://github.com/yjs/yjs/releases/tag/v13.6.33) (accessed 2026-12-15).

## What survived and what it cost

Across all workloads and both orders, retention was **100% [100–100] for Yjs** and **50% [50–50] for LWW**. Both people made the same number of insertions, so keeping only the last person's copy kept exactly half. Reversing the order changed *whose* edits survived under LWW.

The table gives saved document size in **bytes**. Each Yjs cell shows the middle of five observations (the median), followed by the smallest and largest in brackets. Each LWW size was identical in all five observations under both orders. A→B means A’s changes reached the server first.

| Starting bytes | Edits per person | LWW, either order | Yjs, A→B | Yjs, B→A |
|---:|---:|---:|---:|---:|
| **10,240** | **10 (main)** | **10,410** | **11,129 [11,071–11,130]** | **11,131 [11,127–11,132]** |
| 1,024 | 10 | 1,194 | 1,889 [1,889–1,889] | 1,889 [1,888–1,889] |
| 102,400 | 10 | 102,570 | 103,340 [103,336–103,343] | 103,340 [103,336–103,343] |
| 10,240 | 1 | 10,257 | 10,358 [10,357–10,358] | 10,358 [10,351–10,358] |
| 10,240 | 50 | 11,090 | 14,496 [14,495–14,499] | 14,496 [14,196–14,499] |

In the main workload, Yjs saved 10,580 bytes of visible text and LWW saved 10,410. Of the extra 719–721 bytes, **170 bytes were the ten edits Yjs preserved**. The remaining 549 or 551 bytes were the difference between Yjs’s encoded document and its visible text. With the same starting note and 50 edits per person, the median gap grew to 3,406 bytes. [Summary by workload](results/official/summary.json) · [Individual runs](results/official/raw/)

## When to use each method

Choose Yjs for a shared note when both people expect their offline additions to survive. Whole-note LWW fits a workflow where the newest complete copy is the desired outcome, for example when one designated editor replaces a published note. If users can edit together, choosing that policy also means accepting that one person’s additions can disappear.

These results cover two people inserting plain text in separate sections during one offline session. The workload gives each person equal numbers of edits. Deletions, edits to the same passage, real network delays, or choosing a winner separately for each field would require different experiments. Yjs generates fresh device IDs on each run, so byte counts can vary even for identical final text. The ranges above describe the five observations in each cell. [Paired example, A→B](results/official/raw/main-AB-404.json) · [B→A](results/official/raw/main-BA-404.json) · [Yjs document IDs](https://docs.yjs.dev/api/y.doc) (accessed 2026-12-15).
