# AI-LOG.md

## 2026-12-04 — seminar study plan
Tool: Codex (OpenAI).
Asked for: a detailed plan for measuring retained edits (%) and serialized document size (bytes) when two users edit different parts of one note offline, comparing Yjs with last-write-wins (LWW) synchronization.
Kept: the experiment plan in `PLAN.md`, including paired inputs, both reconnect orders, raw logs, repeated runs, and deliverables traced to the seminar rubric.
Changed: framed the expected retained-edit outcome as a hypothesis rather than a result, because no benchmark had been run; the actual numbers must come from the future measurement logs.
Rejected: a general claim about all LWW systems. The planned baseline is specifically whole-note snapshot LWW, so results cannot be generalized to field-level or section-level LWW.

## 2026-12-15 — Step 1: question, sources and measurement design
Tool: Codex (OpenAI).
Asked for: carrying out the seminar plan step by step, starting with Step 1, reporting the work in detail, and making no commits without an explicit instruction.
Kept: the registered question, paired offline insertion workload, official Yjs API references, and exact Yjs 13.6.33 dependency pin verified against the tagged package manifest; npm generated the dependency lockfile.
Changed: clarified the original plan's ambiguous run count as five fixed-seed observations per scenario/order/engine, and narrowed the size metric to document payload. Reading the two serializer definitions showed that they do not measure an entire database or equivalent surviving content. Added visible-text byte controls and an independent full-text oracle to the protocol.
Rejected: interpreting the cross-engine size difference as pure CRDT overhead, since LWW may have lost content. Also rejected treating the December 4 schedule as current: the session date is December 15. The report remains a draft with no measured results or invented repository URL.

## 2026-12-16 — Step 2: benchmark and correctness checks
Tool: Codex (OpenAI).
Asked for: implementing the measurement harness and checking it against the Step 1 protocol.
Kept: the paired workloads, frozen snapshots for LWW, Yjs state-vector synchronization, independent final-text checks, and raw JSON logs. The hand-calculated fixture and other smoke checks passed, and the full 50-pair validation batch was checked against its summary.
Changed: documented native Node commands for optional output and summary paths after running the original npm argument forwarding command in PowerShell and seeing the output path misparsed.
Rejected: using `npm run measure -- --output <path>` in the instructions for this shell. The default `npm run measure` and the direct Node summary command ran successfully.

## 2026-12-16 — generated benchmark results
Tool: Codex (OpenAI).
Asked for: ignoring generated results so that readers can clone the source and run the benchmark themselves.
Kept: the benchmark commands and the raw logs from local validation.
Changed: ignored generated batches and updated the documentation to point readers to the output of their own run.
Rejected: ignoring the official evidence directory as well, because the rubric requires the raw logs behind the submitted numbers.
