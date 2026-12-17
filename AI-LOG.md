# AI-LOG.md

## 2026-12-04 — seminar study plan
Tool: Codex (OpenAI).
Asked for: a detailed plan for measuring retained edits (%) and serialized document size (bytes) when two users edit different parts of one note offline, comparing Yjs with last-write-wins (LWW) synchronization.
Kept: the registered question and the plan in `PLAN.md`, which the user chose to use when asking to begin Step 1. The plan pairs the same note and offline edits across both engines, tests both reconnect orders, and defines how to measure retained edits and serialized size.
Changed: None
Rejected: None

## 2026-12-15 — Git setup and AI log format
Tool: Codex (OpenAI).
Asked for: initializing Git and adding an AI log using the course template.
Kept: the local Git repository at the seminar project root. The user later asked Codex to create the first project commit in that repository.
Changed: the user clarified that the course template was a format to fill in. Codex replaced the copied instructions with dated entries describing the work it actually performed and the feedback the user gave.
Rejected: the first `AI-LOG.md` contained the course instructions and a sample about a different assignment. The user pointed out that the file needed to document the actual seminar work.

## 2026-12-15 — Step 1: question, sources and measurement design
Tool: Codex (OpenAI).
Asked for: carrying out the seminar plan step by step, starting with Step 1, reporting the work in detail, and making no commits without an explicit instruction.
Kept: the measurement protocol and verified sources in `docs/STEP1.md` and `docs/SOURCES.md`, plus the exact Yjs dependency lock. The user authorized committing this design and then asked to implement it. The protocol uses server receipt order for whole-note LWW, pairs five fixed seeds under both reconnect orders, and measures visible UTF-8 text alongside serialized state.
Changed: None
Rejected: None

## 2026-12-16 — Step 2: benchmark and correctness checks
Tool: Codex (OpenAI).
Asked for: implementing the measurement harness and checking it against the Step 1 protocol.
Kept: the benchmark and its correctness checks, which the user explicitly asked to keep in commit `9c5276d`. The runner applies the same offline edits to Yjs and LWW. The hand-calculated fixture checks the result under both reconnect orders, and the full validation covers replica convergence, restored text, and agreement between the raw logs and their summary.
Changed: None
Rejected: None

## 2026-12-16 — generated benchmark results
Tool: Codex (OpenAI).
Asked for: ignoring generated results so that readers can clone the source and run the benchmark themselves.
Kept: the policy of keeping the benchmark reproducible from a clone and tracking the official evidence in `results/official/`. The user later named that directory as the destination for the Step 3 logs.
Changed: the user asked to keep generated results out of Git so readers could run the measurement themselves. Codex added the output directories to `.gitignore`, updated the README to explain how to create and read a new batch, and verified that a run still passed all 50 pairs.
Rejected: None

## 2026-12-16 — Step 3: official run from a clean clone
Tool: Codex (OpenAI).
Asked for: committing Step 2, reproducing the measure from a clean clone, and saving and reporting the official logs.
Kept: the clean-clone run and the evidence the user requested in `results/official/`. The batch was produced from commit `9c5276d` after a fresh install from the lockfile. It includes 50 raw pair records, the summary and the run provenance. The findings in `REPORT.md` were checked against those records.
Changed: None
Rejected: Using the Step 2 validation results as the official results. The user required a fresh run from a clean clone and asked to save its raw logs in `results/official/`.

## 2026-12-16 — Step 4: final report and reader instructions
Tool: Codex (OpenAI).
Asked for: completing the written report and submission documents for Step 4 in language that a reader new to offline synchronization can follow.
Kept: the registered research question, the table of official results for both reconnect orders, and the explanation that 170 of the extra bytes in the main case came from the ten additional edits Yjs preserved. The README also kept the commands for running the benchmark and rebuilding the table from the official logs.
Changed: the user asked for a clearer explanation of the problem for first-time readers. The revised report follows two people editing a meeting note before introducing the metrics. The README walks through one pair of output rows and shows how to check the counts in a raw log.
Rejected: None

## 2026-12-16 — Step 5: seminar slides
Tool: Codex (OpenAI).
Asked for: preparing the English seminar slides for submission.
Kept: the registered question, the meeting-note example and the official batch. The slides use one raw run to show whose edits survived, then show median and min–max for both reconnect orders in the main case.
Changed: the user asked to add the three team members with their student IDs and replace the course code on the cover. They later specified the final heading, “AWAD 23KTPM1 - Seminar”, and asked to remove the scope box from the final slide.
Rejected: None

## 2026-12-16 — Step 5: seminar speaking script
Tool: Codex (OpenAI).
Asked for: drafting the talk and giving slide-by-slide directions for presenting the existing deck.
Kept: the six-slide sequence, the meeting-note example, the saved-run demo and the official results. The Vietnamese script adds timing, screen cues and a fallback for the demo.
Changed: None
Rejected: None
