# Offline note editing with Yjs and last-write-wins

Two people open the same meeting note. While offline, one adds an agenda item and the other adds something to bring. When they reconnect, will both additions still be there? This project compares saving the last complete copy received by the server (whole-note LWW) with combining the individual changes (Yjs). See the [study report](REPORT.md) for the example, measurements and recommendation.

## Run the experiment

Install Git, Node.js 24.x and npm. The official run used Node 24.18.0 and npm 11.16.0. From a terminal:

```sh
git clone https://github.com/NTTH7419/seminar-yjs-lww.git
cd seminar-yjs-lww
npm ci
npm run measure:smoke
npm run measure
```

`npm ci` installs the versions in the lockfile. The smoke command checks a small note with a known answer in both reconnect orders, then checks how edits are counted and how test notes are generated. **`npm run measure` runs the full comparison.** It simulates the two devices and server locally. It prints a table and the path of a new `results/batch-*` directory.

## Read the output

Start with the rows labelled `main`. They use a 10,240-byte note and 10 edits per person. Read the two rows for A→B together. A sent its changes first and B second. The adjacent B→A rows reverse that order. Each row summarizes five test notes. The first number is the median, and the brackets give the smallest and largest observations.

| Console column | What it tells you |
|---|---|
| `retained %` | How many of the two people's additions survived. In the official main case, 50% means 10 of 20 edits and 100% means 20 of 20. |
| `serialized bytes` | How many bytes it took to save the final document so it could be restored. |
| `visible bytes` | How many bytes the readable text occupies in UTF-8. Comparing this with saved size shows how much larger the encoded document is than its text. |

For example, the official A→B main case reports a median saved size of 11,129 bytes with Yjs and 10,410 bytes with LWW. Read these alongside retention: Yjs also saved ten more edits. Fresh Yjs device IDs can change the byte counts in a repeat run.

## Check the submitted numbers

To rebuild the official table from the saved observations, run:

```sh
node src/measure.js --summarize results/official
```

Open [one raw comparison](results/official/raw/main-AB-101.json) and look under `engines.lww` and `engines.yjs`. Compare `submitted_marker_count` with `retained_marker_count` to check the percentage. The `missing` list identifies the lost edits. The [official summary](results/official/summary.json) groups the runs by workload, order and method. The [manifest](results/official/manifest.json) lists all 50 pairs, and the [run record](results/official/provenance.json) identifies the source commit and commands.

Ordinary generated batches stay on the machine that ran them. To summarize one of your own batches, substitute its printed path for `results/official` in the command above. To choose a new output directory yourself, run `node src/measure.js --output results/my-run`. If a correctness check fails during measurement, inspect the affected pair's JSON file under `raw/` for the error.
