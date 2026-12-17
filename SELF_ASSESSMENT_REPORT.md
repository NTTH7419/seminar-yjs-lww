# Self-assessment — Seminar

Submitted by:

- 23127303 — Hồ Tấn Quốc
- 23127499 — Lê Huy Toàn
- 23127510 — Phùng Ngọc Tuấn

Total I claim: **90 / 100**

| Criterion | Max | I claim | Evidence |
|---|---:|---:|---|
| The question and the baseline | 15 | 15 | [REPORT.md, research question and “How we measured”](REPORT.md#how-we-measured) names both metrics with units. In each paired run, both methods receive the same note, insertions at the same positions and delivery order. The LWW baseline stores the whole copy received last. |
| The measurement re-runs | 30 | 27 | [README.md, “Run the experiment”](README.md#run-the-experiment) documents setup and `npm run measure`. The [run record](results/official/provenance.json) identifies the clean clone and the commands. The [manifest](results/official/manifest.json) lists 50 pairs, with five observations per workload and order. See the [raw logs](results/official/raw/) and [median and min–max summary](results/official/summary.json). Fresh Yjs client IDs can change the exact byte counts. |
| Findings and recommendation | 20 | 19 | [REPORT.md, “What survived and what it cost”](REPORT.md#what-survived-and-what-it-cost) compares 100% retention with 50% and explains the 719–721 extra bytes in the main workload. [“When to use each method”](REPORT.md#when-to-use-each-method) covers shared editing, full replacement and the limits of the simulated workload. |
| The talk | 15 | 12 | [TALK.md](TALK.md) links the 7:37 recording. The question appears at [0:00](https://youtu.be/0_Z4H_Nn6-4?t=0), the rebuilt table at [3:53](https://youtu.be/0_Z4H_Nn6-4?t=233), the raw log at [4:26](https://youtu.be/0_Z4H_Nn6-4?t=266), the headline results and ranges at [5:00](https://youtu.be/0_Z4H_Nn6-4?t=300), and the recommendation at [7:00](https://youtu.be/0_Z4H_Nn6-4?t=420). |
| Sources and facts | 10 | 9 | [docs/SOURCES.md](docs/SOURCES.md) records the official Yjs release and API references, along with the access date. The [manifest](results/official/manifest.json) records the versions and machine used for the measurements. |
| AI-LOG.md | 10 | 8 | [AI-LOG.md](AI-LOG.md) names Codex and describes what the team kept, changed and rejected. The Git setup entry documents how the team caught a copied course template in place of a completed log. The Step 3 entry records the decision to use only the clean-clone run for the official results. |
| **Total** | **100** | **90** | |

## What I did not manage

We measured insertions in separate parts of a plain-text note during one simulated offline session. We did not test deletions, overlapping edits or real network delays. The observed byte ranges summarize the official runs. We did not establish that a new run will always fall inside those exact ranges.

## What I would do differently

I would add cases for edits to the same passage and for deletion, then repeat each fixed input across more independently created Yjs sessions. That would give us better evidence about how much the byte counts vary across runs and whether the recommendation holds for a wider range of edits.
