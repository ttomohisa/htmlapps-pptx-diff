# PPTX Diff

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-pptx-diff/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-pptx-diff/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-pptx-diff/)

[日本語版 README](README.ja.md)

PPTX Diff is a privacy-focused, single-HTML app for comparing two PowerPoint (`.pptx`) files without uploading the selected presentations to a server. It matches corresponding slides even when slides were inserted or moved, then combines semantic differences with a high-fidelity visual comparison.

## 🚀 Live demo

### [Open PPTX Diff on GitHub Pages](https://ttomohisa.github.io/htmlapps-pptx-diff/)

GitHub Pages delivers the initial HTML. After it loads, PPTX parsing, slide matching, difference detection, visual rendering, and report generation run locally in your browser. The presentations you select are not uploaded by the app.

[![PPTX Diff screenshot](assets/screenshot-en.png)](https://ttomohisa.github.io/htmlapps-pptx-diff/)

## Features

- **Preview selected files** — See the first slide of each PPTX as soon as it is chosen, before running the comparison. Selecting the first file hides the introduction and local-processing badge; Replace file is styled as a link.
- **Jump to a change** — Use “Show in preview” in a change detail to select its slide and highlight the affected area when positional information exists. Notes and other non-positional changes cannot be outlined on a slide.
- **Find slides faster** — Slide-list thumbnails render lazily as they become visible. Search slide titles and text, and combine the search with existing difference filters.
- **Zoom a visual comparison** — Use the joined minus / percentage / plus controls beneath the slide at 50–200%. Select the percentage to return to 100%. The preview frame and slide pager remain fixed; drag with a mouse to pan enlarged content (swipe on phones). Neither action changes computed differences.
- **Distinguish counts** — Breakdown numbers count changed elements, while filter numbers count slides. One change can be counted in more than one breakdown category.
- **Match slides across revisions** — Compare corresponding slides without relying only on slide numbers, including added, removed, and moved slides.
- **Review semantic changes** — Detect text, numbers (including currency symbols), objects, images, layout, formatting, and speaker-note changes slide by slide. Picture backgrounds, mirroring, run-level basic text formatting, paragraph alignment, slide visibility, and hyperlink/action targets are also checked.
- **Confirm changes visually** — On desktop, Side by side uses the full result width with a compact slide list below; its complete preview is sized correctly on the first render. Other modes show the list beside the preview. On phones, the preview opens first, and you can switch to the slide list. The slide summary and change breakdown follow the comparison view. Step through individual changes and adjust the top slide opacity in Overlay mode.
- **Keep chart previews visible** — Charts rendered by the embedded PPTX renderer are initialized after the slide DOM is mounted, so chart-heavy slides can be reviewed visually.
- **Filter large comparisons** — Show only a change category or only slides that changed without altering the underlying comparison.
- **Save a local comparison report** — Export a collapsible HTML report with high-fidelity slide previews. The report is gzip-compressed into a self-extracting single HTML file when supported.
- **Private, single-HTML operation** — The PPTX renderer is embedded, runtime network access is blocked, and the UI is available in Japanese and English.

## Quick start

### Use the web demo

Just [open the demo](https://ttomohisa.github.io/htmlapps-pptx-diff/). No installation or account is required.

### Use the downloaded single HTML

1. Download the readable or self-extracting HTML from [GitHub Releases](https://github.com/ttomohisa/htmlapps-pptx-diff/releases), or use `dist/index.html` or `dist/index.self-extract.html` from a build.
2. Open the file in a current browser.
3. Select the Original and Revised `.pptx` files and start the comparison.

`index.html` is the readable standalone build. `index.self-extract.html` stores the same app as a gzip-compressed payload and restores it locally when opened.

### Build it locally

1. Download or clone this repository on Windows.
2. Double-click `build-standalone.bat`, or run `./build-standalone.ps1` from PowerShell.
3. The first build downloads the exact dependency version pinned in `dependencies.lock.json`.
4. Use the generated `dist/index.html` or `dist/index.self-extract.html`.

The builder uses Windows PowerShell and `tar.exe`; Node.js, Python, and a local web server are not required for the normal build. The full `scripts/check-repository.ps1` regression check additionally requires Node.js 22 or newer and checks the source, root download, readable build, and restored self-extract build. Default builds also refresh `pptx-diff.html`; custom `-OutputPath` builds leave that root download unchanged.

## Usage

1. Under **Original**, choose the earlier .pptx file. On desktop you can also drop it into that area.
2. Under **Revised**, choose the newer .pptx file. Use the arrows between the files to swap them.
3. Select **Compare slides**.
4. Use the pager below the preview to step through slides. Select the position (for example, **2 / 12**) to jump by a slide number in either file.
5. Review the matched slide list. Slides can be marked Unchanged, Changed, Added, Removed, Moved, or Review.
6. Expand **View changes** for text, number, object, image, layout, formatting, and speaker-note differences. Select a row or use Show in preview to return to that slide.
7. Switch between **Side by side**, **Overlay**, **Split**, and **Blink**. Difference markers can be hidden without re-rendering the slide.
8. Filter by change type or use **Changed slides only**. Select **Added**, **Removed**, or **Moved** in the slide summary to filter by that status. Select **All** to clear the status filter.
9. Select **Save comparison as HTML**. Name the file, choose which slides to save, and decide whether to include speaker note changes.

Open **? → How to use & notes → About this app** for the version, UTC build time and license texts. The desktop footer also links to GitHub. The comparison and Help work offline; opening GitHub requires a connection.

### Visual comparison

Use **First / Previous / Next / Last** directly below the preview to move through the currently filtered comparison rows. In Side by side mode the pager and viewport retain their positions when one slide is missing or the number of detected changes varies. First and Last jump to the visible boundaries, including added and removed slides. Navigation retains open change details and avoids jumping the page. To enter a number, select the position, choose a presentation, and enter a slide number from that file. If the slide is hidden, clear the current filter and try again.

The arrows below the pager step through changes on the current slide. The first change is selected when you open a slide. **Show in preview** takes you directly to the change you chose. Notes and changes without positional data cannot be outlined on a slide. On phones, switch between the **Slide list** and **Preview** tabs.

Semantic Diff is the source of truth for detected changes. The visual renderer is used to confirm how those changes look on the slide.

When slide aspect ratios differ, Overlay, Split and Blink align widths and top edges and retain the full height of both slides; the area outside a shorter slide is not part of that slide. With reduced-motion enabled, Blink uses a manual Original/Revised switch instead of animation.

For text changes, PPTX Diff outlines the matched text box rather than guessing the exact changed word position on the rendered slide. The detailed before/after text view below the preview provides the fine-grained text and number highlighting.

### HTML report

Replacing or swapping files, comparing again, or changing geometry tolerance cancels a pending report. Save again from the new comparison. The save dialog shows how many slides each choice includes. **All slides** ignores the filters. **Visible slides** uses the results as they stand when you open the dialog, and is unavailable when no slides match.

The summary and previews cover only the exported slides. Uncheck **Include speaker note changes** to leave out note text and note-change counts. A slide changed only in its notes is then marked Unchanged unless it was moved or requires review. The comparison on screen is unaffected.

The report contains static slide images and text, including text alternatives for the previews. Object and image changes retain the localized change description, affected object names and available image resource details. Computed preview styles are shared within each static image to avoid unnecessary duplication without changing its resolution. Links within the slides are inactive. The report does not embed the original PPTX files. Even when notes are excluded, review the slide content before sharing.

When `CompressionStream` is available, the report is gzip-compressed into a self-extracting HTML file. Opening that file uses `DecompressionStream` locally and does not require a network request.

## Publish with GitHub Pages

The repository includes a workflow that deploys the exact validated HTML used in each GitHub Release.

1. Push the repository to GitHub as `htmlapps-pptx-diff`.
2. Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Merge a pull request with an increased stable version into `main`. Manual runs validate and package the current build but do not publish it.
4. After a successful deployment, the app is available at `https://ttomohisa.github.io/htmlapps-pptx-diff/`.

Each deployment rebuilds the embedded dependency from its pinned lock entry, verifies the standalone HTML, and checks that runtime network access remains blocked.

## Development and build layout

```text
.
├─ src/index.template.html       # Editable application source
├─ assets/favicon.svg            # Canonical app/report icon
├─ dependencies.json             # Embedded dependency definition
├─ dependencies.lock.json        # Pinned package + tarball hash
├─ build-standalone.bat          # Windows build entry point
├─ build-standalone.ps1          # Standalone HTML builder
├─ scripts/                      # Verification and release guards
├─ dist/index.html               # Readable standalone build
├─ dist/index.self-extract.html  # Gzip self-extracting standalone build
└─ .github/workflows/
   ├─ build-standalone.yml       # Pull request build validation
   └─ deploy-pages.yml           # GitHub Pages deployment
```

### Update dependencies

Edit `dependencies.json`, update the corresponding lock entry with the repository scripts, and rebuild. The builder verifies the pinned npm tarball SHA-256 before embedding it.

The build process also:

- Gzip-compresses the PPTX renderer before embedding it
- Embeds the canonical SVG favicon into the standalone app
- Rejects unresolved build placeholders
- Verifies the Content Security Policy and runtime network block
- Generates dependency, size, and self-extract manifests
- Produces both readable and self-extracting single-HTML artifacts

## Privacy and runtime network protection

PPTX Diff is designed for fully local processing after the app HTML has loaded.

The generated app includes:

- A Content Security Policy containing `connect-src 'none'`
- The pinned PPTX rendering runtime embedded in the HTML
- Local Blob URLs only for embedded modules and presentation resources
- No analytics or telemetry
- No upload endpoint for selected PowerPoint files

The GitHub Pages version requires the initial page request, but the selected PPTX contents are not transmitted by the app. For offline use, open the generated standalone HTML directly.

## Limitations

- Only `.pptx` is supported. Legacy `.ppt`, `.pptm`, `.ppsx`, and password-protected presentations are not supported.
- ZIP64 PPTX containers and ZIP compression methods other than Stored/DEFLATE are not supported by the local parser.
- Detailed chart data/style diff is not implemented. Chart/detail changes that cannot be compared safely are surfaced as **Review**, while the chart can still be inspected in Visual compare.
- SmartArt, animations, transitions, complex groups, and some inherited PowerPoint behaviors are not compared in full detail.
- High-fidelity rendering is intended for review, but it is not a complete PowerPoint rendering engine. Complex effects may differ from PowerPoint.
- PPTX inputs larger than 100 MiB, ZIP entries larger than 64 MiB when expanded, and archives advertising more than 256 MiB of expanded data or containing more than 10,000 ZIP entries are rejected to limit memory exhaustion.
- Heavily rewritten or ambiguous duplicate slides may be matched conservatively with a **Review** status. Shape kinds, picture crops, slide backgrounds and overlapping object stacking changes that cannot be described at property level are flagged for review; slide-size changes are reported under Layout.
- Master/layout inheritance, animations and other unsupported effects may still escape semantic detection; use Visual compare for an additional check. Link destinations and actions are compared as metadata, and the comparison details show them as plain text.
- Very large decks, high-resolution images, and chart-heavy presentations can use substantial browser memory.
- A saved HTML report can contain presentation text, images, and speaker notes even though it does not contain the original PPTX binaries.
- Compressed PPTX/report handling depends on the browser's `DecompressionStream` support; report compression additionally uses `CompressionStream` when available.

## Dependencies

| Library | Version | License | Purpose |
| --- | ---: | --- | --- |
| @aiden0z/pptx-renderer | 1.4.0 | Apache-2.0 | High-fidelity PPTX slide rendering, including supported charts |

PPTX ZIP parsing, slide matching, Semantic Diff, filtering, and report generation are implemented in the app itself. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for license details and the narrow local text-color compatibility patch applied before importing the embedded renderer.

## Release status

**Source version: v1.1.4.** See [GitHub Releases](https://github.com/ttomohisa/htmlapps-pptx-diff/releases/latest) for the current published version.

When a pull request is merged into `main` and `app.config.json` contains an unpublished stable Semantic Version, the `deploy-pages.yml` workflow builds and verifies the two standalone HTML files, then creates the matching `vX.Y.Z` Git tag and publishes a GitHub Release. Direct pushes and manual workflow runs do not publish releases. Existing tags and releases are never overwritten; a further release requires a version bump.

Each release includes readable and self-extracting standalone HTML, a distribution ZIP with documentation and license notices, and `SHA256SUMS.txt`. Release downloads are made from the exact successful `main` build artifact; PR validation packages the release on Windows and then verifies that same uploaded artifact on Linux, using the production verification command and comparing its digest. If publication fails, retry the original push workflow while its verified artifact is retained. A failed deploy or release job can reuse the same bytes; re-running all jobs reuses the original artifact. If Pages was disabled, enable it and re-run all jobs of that original workflow. If the retained artifact expired before recovery, bump the version rather than regenerating a different same-version release. An indeterminate Pages API result fails instead of being treated as disabled, and stale main revisions do not publish. Merging PRs is always manual.

## Contributing

Bug reports and feature proposals are welcome through GitHub Issues. See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## License

Copyright © 2026 ttomohisa

Licensed under the [MIT License](LICENSE).

## Version and licensing

In Help, open **About this app** for the version, UTC build time, full app license and source address. This works even in a saved HTML file with no connection. **Copy version info** copies only public build details. Input and filenames stay out of the clipboard. Review the separate credits and licenses for bundled software or assets.

## v1.1.2

Reports use static previews. Change navigation starts at the first change, zero-result filters remain readable, and Help shows each license once.
