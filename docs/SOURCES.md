# Verified source register

Access date for all web sources: 2026-12-15 (Asia/Saigon).
These sources establish API semantics and the selected version, not experimental results.

| Source | Verified fact | Decision for this study |
|---|---|---|
| [Yjs v13.6.33 release](https://github.com/yjs/yjs/releases/tag/v13.6.33) and [tagged package manifest](https://raw.githubusercontent.com/yjs/yjs/v13.6.33/package.json) | This version exists; its manifest declares Node >=16 and npm >=8. | Pin `yjs` to exactly `13.6.33`. Do not use a floating version range or infer a release date from an abbreviated date. |
| [Document Updates](https://docs.yjs.dev/api/document-updates) | `applyUpdate` applies binary updates; `encodeStateVector` enables differential synchronization; `encodeStateAsUpdate(doc)` encodes full document state, while supplying a target vector produces missing differences. | Use differential updates for reconnect and the full-state call for the size metric. |
| [Y.Text](https://docs.yjs.dev/api/shared-types/y.text) | `getText`, `insert` and `toString` support the intended workload. Text length uses UTF-16 code units. | Use one top-level text named `note`; measure UTF-8 bytes separately. |
| [Y.Doc](https://docs.yjs.dev/api/y.doc) | Documents expose garbage-collection configuration and session-specific client IDs. | Explicitly enable GC and record generated IDs. Do not overwrite client IDs to make byte counts look deterministic. |
| [Node Buffer API](https://nodejs.org/docs/latest-v24.x/api/buffer.html#static-method-bufferbytelengthstring-encoding) | `Buffer.byteLength` returns encoded byte length. | Use UTF-8 byte length for LWW text and both visible-text controls. This moving documentation URL does not identify the locally installed Node version. |

Local observations: `node --version` returned `v24.18.0`; `npm --version` returned `11.16.0`. Compatibility of the implemented harness still requires the Step 2 smoke checks.

The baseline is our own server-receipt-order, whole-document LWW model. No claim is made that this is the policy of a named database or sync product.

Course requirements come from `SEMINAR — brief and rubric.pdf` in the repository (read in the planning session on 2026-12-04). Classroom announcements have not been rechecked here.
