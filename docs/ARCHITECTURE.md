# Architecture

## Overview

The repository separates editable source from the release artifact:

```text
app.config.json              Product metadata
APP_SPEC.md                  Product behavior and acceptance contract
dependencies.json            Exact npm packages, assets, and update policy
dependencies.lock.json       Committed tarball SHA-256 lock
components/                   Reusable source snippets copied/adapted into apps
src/index.template.html      Editable application source
build-standalone.ps1         Dependency lock verification, embed, and build
scripts/check-dependency-updates.ps1  Update discovery/reporting
scripts/update-dependency.ps1          Reviewed upgrade helper
scripts/verify-standalone.ps1 Static release checks
dist/index.html              Generated readable release artifact
dist/index.self-extract.html Generated gzip self-extracting artifact
dist/build-size-report.json    Generated size and embedded-asset storage report
```

`dist/index.html` and `dist/index.self-extract.html` are generated and must not be edited manually.


## Reusable component layer

`components/` contains reusable source snippets for common UI and connection patterns. These files are not loaded at runtime and are not a separate bundle layer. An app copies or adapts the needed CSS, HTML, and JavaScript into `src/index.template.html`, preserving the one-file runtime model. Most components are dependency-free; dependency-aware components use the same pinned embedded-asset pipeline as the rest of the app.

The starter includes the canonical confirmation and toast APIs in the default source, while `components/` also carries the mobile bottom bar/page-tabs pattern, compact popover, preset/custom setting field, async source-state guard, and a fully serverless WebRTC QR-pairing component. Reversible operations should normally use Toast + Undo; irreversible/high-risk operations use `AppConfirm`. The WebRTC component is dependency-aware and uses the normal pinned embedded-asset pipeline rather than a runtime CDN. See `docs/COMPONENTS.md` and `docs/WEBRTC_QR_PAIRING.md`.

## Build pipeline

1. Read `app.config.json`, `dependencies.json`, and `dependencies.lock.json`.
2. Require one matching lock entry for every configured dependency.
3. Resolve each exact npm version through the npm registry when it is not already cached.
4. Verify the tarball SHA-256 against the committed lock before embedding anything.
5. Cache and extract each tarball.
6. Validate the package's own version.
7. Read only the explicitly listed asset files.
8. Calculate SHA-256 hashes for every original embedded asset.
9. Optionally gzip each declared asset (`gzip` / `auto`), then Base64-encode the stored bytes exactly once.
10. Embed the asset bundle JSON directly, avoiding a second Base64 wrapper around the whole bundle.
11. Expand the offline app information in Help. Insert the original `LICENSE` and each hash-checked bundled license into its localized disclosure. Keep `THIRD_PARTY_NOTICES.md` in the distribution for developers. Replace the build placeholders listed below.
12. Write and verify `dist/index.html`.
13. Gzip that HTML, embed it into a small ASCII-only native `DecompressionStream` loader, inherit the readable HTML favicon, and write `dist/index.self-extract.html`.
14. Verify that the loader stays ASCII-only and embedded-only, the favicon matches the readable HTML, and the gzip payload restores byte-for-byte.
15. Write manifests, `build-size-report.json`, and `dist/.nojekyll`; emit warning-only size-budget messages when configured thresholds are exceeded.
16. Reject the declared unresolved build placeholders and common external runtime resource references.

## Dependency maintenance lifecycle

The runtime build stays deterministic while release discovery remains separate from source changes:

1. `scripts/check-dependency-updates.ps1` reads update policies and queries npm for newer versions.
2. `.github/workflows/dependency-updates.yml` runs weekly and creates/refreshes one open maintenance Issue when updates exist.
3. No dependency source file is changed by the scheduled workflow.
4. A human reviews release notes and chooses whether to run `scripts/update-dependency.ps1`.
5. The update helper refreshes the selected lock entry, verifies declared asset paths, runs the standalone build, and rolls config/lock files back if the process fails.

The update checker is a repository-maintenance network operation. It does not run inside the distributed browser app and does not weaken the app's runtime `connect-src 'none'` boundary.

## Build placeholders

The source template contains exactly one of each data placeholder:

- `__APP_CONFIG_JSON__`
- `__BUILD_MANIFEST_JSON__`
- `__EMBEDDED_ASSET_BUNDLE_JSON__`

`__APP_ICON_DATA_URI__` intentionally appears exactly twice: once for the browser favicon and once for the upper-left application brand icon. The builder reads `assets/favicon.svg` once and substitutes the same Base64 data URI into both locations; the standalone verifier rejects mismatched icon payloads.

Do not rename or duplicate these placeholders without changing the builder and verifier. Other runtime identifiers that happen to use a `__NAME__` convention are allowed and must not be rejected as build placeholders.

## Embedded asset API

The generated page exposes `window.StandaloneAssets`:

```js
StandaloneAssets.list();
StandaloneAssets.has('library-id', 'asset-key');
StandaloneAssets.bytes('library-id', 'asset-key'); // uncompressed only
await StandaloneAssets.bytesAsync('library-id', 'asset-key'); // compressed or uncompressed
StandaloneAssets.text('library-id', 'asset-key'); // uncompressed only
await StandaloneAssets.textAsync('library-id', 'asset-key');
StandaloneAssets.blobUrl('library-id', 'asset-key'); // uncompressed only
await StandaloneAssets.blobUrlAsync('library-id', 'asset-key');
await StandaloneAssets.loadClassicScript('library-id', 'main', 'ExpectedGlobal');
const module = await StandaloneAssets.importModule('library-id', 'main');
```

Blob URLs are revoked after script/module loading and on page exit. Gzip assets are expanded with native `DecompressionStream` and cached in memory after first use.

### Important limitation

`importModule` does not rewrite relative imports inside a module. Choose a self-contained browser bundle, list every required file and implement a package-specific loader, or bundle the library before embedding.

## Runtime security boundary

The default Content Security Policy blocks ordinary fetch/XHR/WebSocket-style runtime connections with `connect-src 'none'`. It also blocks frames, objects, forms, and external base URLs. Inline CSS and JavaScript are allowed because the release is intentionally one HTML document. Embedded scripts and workers may be loaded through `blob:` URLs. An application that intentionally uses peer-to-peer WebRTC DataChannels may still keep this CSP and the fully serverless `iceServers: []` design; its privacy copy must distinguish “no server/cloud transfer” from “no data leaves this device.”

Static scanning is a guardrail, not a proof. Browser developer tools should still be used to verify that the generated app makes no unexpected request.

## Large applications

Keep source in one HTML while it remains understandable. When an app grows substantially, development files may be split under `src/` and assembled by the build script. Preserve these properties:

- Two generated one-file release variants.
- Pinned and auditable dependencies.
- No runtime external resource.
- Clear state ownership.
- A build that fails on missing input.

## Comparison/report lifecycle

`resetComparison` advances the analysis generation and clears derived state. Analysis owns its parsed models until publication and checks its generation before renderer commits, progress, error state, and busy-control cleanup. Retired renderer caches are detached from the next comparison.

Report jobs snapshot comparison rows, the current filtered row IDs, filenames, language, and presentation references before confirmation. `guardReport` checks the job identity and source generation across confirmation, slide readiness, chart readiness, media embedding, compression, and download. Each report has independent media caches; it always releases its own handles/caches, while only the active job can update the report controls. Source/recomparison/tolerance changes retire the active job. The all-slides default ignores filters. For filtered export, only the captured visible IDs are in scope. The report projects that subset, with the requested note arrays and summary, before rendering snapshots. Display changes after capture and navigation do not mutate a pending report.

For each preview, the exporter inlines computed styles and local media, converts chart canvases to PNGs and removes interactive content. It serializes the result into a data URL for an SVG image. The image boundary keeps renderer markup outside the report DOM. An outer SVG scales the entire preview with its text, including in WebKit. Native disclosure controls and the SVG view box keep the readable report usable with `script-src 'none'`. A fresh nonce permits the compressed wrapper's decompression script.

The default builder refreshes the tracked `pptx-diff.html` alias. Repository checks execute the same ownership regressions against source, readable release, root alias, and the locally inflated self-extract release. Custom output builds do not update the root alias.

## Automated GitHub Release after merge

`.github/workflows/deploy-pages.yml` runs when `main` receives a push. The Windows prepare job validates both HTML variants and the release package, retaining one immutable artifact with site and release subdirectories. The entire publication workflow is serialized and only publishes a version increase from the exact merged PR commit of current `main`. Both the Pages and contents-write Release jobs download that same artifact by ID. Manual dispatch and direct pushes validate without publishing.

The release gate checks stable Semantic Versioning, source revision, build time, manifests, ZIP content and checksums. The deployment step distinguishes a confirmed disabled Pages site from API failures, uses an attempt-qualified Pages artifact, and verifies the actual served HTML and manifests before Release publication. Release creation checks that main has not advanced, uses a draft, and verifies every uploaded asset before making it public. If an earlier draft or public Release exists, its identity and existing asset digests must match. Full retries restore the original publication artifact; failed-job retries keep its ID. If it expired, bump the version rather than rebuild the same release. Previously published tags and assets are never overwritten.

`.github/workflows/build-standalone.yml` builds the same site/release artifact on Windows, uploads it, and downloads it by ID in an Ubuntu job. The Linux job runs the production verifier and compares the producer digest, without publishing a tag or release. The ZIP creator uses platform-independent string ordering and the verifier checks unique membership, CRC and exact file contents rather than platform-dependent list order.

## Visible comparison navigation

Change IDs are scoped to a slide pair. When a filter selects a new pair, the app discards the previous change ID. The first change becomes current unless the user requested a specific entry. The counter, disabled arrows and marker's `aria-current` describe the same selection.

The status summary and semantic category buttons share `state.diffFilter`, while search and Changed slides only remain independent conditions. The preview position opens a source-slide lookup through the visible matched rows; it calls `selectVisualPair` rather than rematching. First / Last derive their targets from `visibleVisualRows` and reuse `selectVisualPair`, so category and changed-only filters define the navigation order. Repeated activation at the current boundary is a no-op. Initial row rendering and `syncMatchSelection` keep `aria-current` aligned with the existing visual selection, without replacing result nodes during navigation. Boundary navigation and report ownership regressions run against every release variant. Browser tests also exercise source slide number lookup, status filters and the contents of filtered and note-free exports.
