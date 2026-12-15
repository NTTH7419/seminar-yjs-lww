# Offline note editing: Yjs versus whole-note LWW

This benchmark compares retained edits and serialized document size after two users edit different parts of a shared note offline.

## Run from a new clone

Use Node.js 24.x and npm. The validation run used Node 24.18.0 and npm 11.16.0, and the lockfile pins Yjs 13.6.33.

```sh
git clone https://github.com/NTTH7419/seminar-yjs-lww.git
cd seminar-yjs-lww
npm ci
npm run measure:smoke
npm run measure
```

The four smoke checks cover a hand-calculated note under both reconnect orders, missing and duplicate markers, and deterministic fixture generation. `npm run measure` runs 5 fixed seeds across 5 scenarios and 2 reconnect orders. Each of the 50 pairs runs both engines from fresh replicas. The benchmark simulates reconnect within a single process. It reports retention and storage bytes.

## Read or regenerate the numbers

The command prints median and [min–max] for each scenario, order, and engine and prints the path to a new `results/batch-*` directory. These generated batches are ignored by Git. Each directory contains:

- `manifest.json` with the matrix, software and machine details, source hashes, and batch status.
- `raw/*.json` with a record for each pair. The initial and workload hashes, insertion positions and markers, offline and final text hashes, expected and observed markers, and byte counts make the individual observations traceable. Each run uses the same workload in its two engines.
- `summary.json` computed by reading the raw files. A failing pair leaves an error in its raw log and the command exits nonzero with the batch marked failed.

To regenerate the console summary for a run on your machine, replace `results/batch-...` with the path printed by the command:

```sh
node src/measure.js --summarize "results/batch-..."
```

To create a batch at an explicit path, use `node src/measure.js --output results/my-run`. The destination must be new. These direct Node commands also work in PowerShell.

The [official summary](results/official/summary.json), [raw logs](results/official/raw/) and [provenance record](results/official/provenance.json) support the reported results. Rebuild that console summary with `node src/measure.js --summarize results/official`. Run `npm run measure` after installing the dependencies to produce your own batch.

## What the metrics mean

- **Retained edits (%)** counts markers present exactly once, divided by all submitted markers. The benchmark also compares the entire final text to an independently constructed expected result.
- **Serialized document size (bytes)** counts the UTF-8 snapshot for LWW and the full V1 update for Yjs, excluding transport and server metadata. The payloads are decoded again to verify that they restore the final text.
- **Visible text (bytes)** counts final text in UTF-8 in either engine. It helps explain how much of the size difference comes from the fact that more edits survive with Yjs.

The baseline chooses the whole snapshot the server receives last. The Yjs adapter exchanges missing updates against replica state vectors and measures the full document only after both peers and the server converge. Descriptions of the workload and the official references are in [STEP1.md](docs/STEP1.md) and [SOURCES.md](docs/SOURCES.md). The range reports the observed spread of five inputs per cell. Each new Yjs document uses its generated client ID, so byte counts can vary across executions even with the same workload seeds.
