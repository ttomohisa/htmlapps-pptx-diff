# Changelog

## 1.1.4

- Fix the cross-platform release ZIP comparison so Windows and Linux agree on exact file membership and contents regardless of member order. Keep checksum and CRC validation, rejecting any missing, duplicate, extra or changed file.
- Add a real Windows-to-Linux PR artifact verification job using the same verification command and digest checks as production publication. No app features or dependencies changed.

## 1.1.3

- Update the offline PPTX renderer from 1.2.4 to 1.4.0. Use its native paragraph color handling, block external media on every rendering path, and include its bundled notices in Help and the release ZIP.
- Update preview tooling to Playwright 1.66.1 and Wrangler 4.177.0. Correct the dependency sync script so it accepts a single selected dependency ID.
- Read the presentation slide list without treating PowerPoint section metadata as slides, and match duplicated slides with notes/formatting evidence. Detect picture-background changes, mirroring, slide visibility, link target/action changes, mixed text style ranges, paragraph alignment, blank paragraphs, and currency-symbol changes.

- Fit both slide aspect ratios when overlaying, splitting, or switching views. Add a manual switch for reduced-motion users and keep keyboard focus visible when a narrow-screen selection opens the preview.
- Preserve localized object names, change types and image-resource details in exported reports. Reuse compact static previews where safe to reduce export time and expanded file size, while preserving chart and picture fidelity.
- Distinguish a disabled Pages site from API errors. Validate version changes, reuse a single immutable build across Pages and Release, support retries with verified artifact identity, and prevent stale publication.

## 1.1.2

- Keep slide previews in saved reports separate from the report document as static images. Only the compressed file's loader requires a script.
- Keep the save dialog open when toggling speaker note changes with the keyboard and restore focus to Save on cancellation.
- Start change navigation at the first change on a slide and keep the selected marker in sync with the counter.
- Improve contrast for disabled filters and simplify the preview heading while retaining its accessible name.
- Show each license once in Help alongside localized attribution. Correct the Japanese documentation for filtered reports.

## 1.1.1 - 2026-12-26

- Use the label color at full opacity for slide counts in the comparison filters.
- Make the source address and build details available offline in Help on phones and desktops.
- Add a version-only copy action with a manual fallback when clipboard access is denied.

## 1.1.0

- Save all slides or just the current filtered results as HTML. Optionally omit speaker-note changes, including their contribution to changed-slide and note counts, without altering the comparison.
- Select Added, Removed or Moved in the slide summary to filter the results.
- Select the position below the preview and enter either presentation's original slide number to open its matching comparison.
- Simplify slide summaries and report styling without removing comparison or navigation controls.

- Simplify the Japanese and English file selection screen. Keep desktop drop targets and give phone users two labeled pickers with the Compare action in view.
- Move the version out of the header. Add offline app and renderer licenses with the UTC build time at the end of Help, plus a desktop-only footer with the version, MIT License and GitHub link.
- Use singular English labels for one slide or change in search results, filters and summaries.
- Explain that the default All slides option includes slides hidden by filters.

## 1.0.5 - 2026-11-22

- Match identical blank slides and keep low-confidence one-slide wholesale rewrites together for review.
- Detect case/whitespace edits, picture crop/appearance edits, shape kind, slide background, slide size and overlapping shape order changes.
- Bound PPTX input sizes and ZIP inflation to reduce memory exhaustion from malformed or oversized archives.
- Include object-change totals in HTML reports and test the comparison engine across standalone distributions.
- Simplify the introduction and file-selection copy, remove the extra hero heading and framed comparison settings, hide the local-processing badge on phones, and move feature descriptions into Help.
- Show the first slide of each selected PPTX before comparison. Use the local high-fidelity renderer when possible, fall back to a basic thumbnail, and discard stale previews when files change.
- Replace the comparison result cards with a single slide-count strip and a two-column change breakdown; add SVG icons, clearer active states, and a separate differences toggle for visual compare modes.
- Add jump-to-change actions, lazy thumbnails in the matched-slide list, slide title/text search combined with filters, explicit element/slide count units, per-mode descriptions, and 50–200% visual zoom.
- Group zoom into a compact − / clickable percentage / + control and move slide pagination directly below the preview, including the phone layout.
- Keep the preview frame and adjacent slide navigation stationary across 50–200% zoom; pan the enlarged slide inside the frame, and recompute the frame only when its content or screen size changes.
- Arrange the slide list next to the preview on desktop and add list/preview tabs on phones. Remove redundant zoom and mode labels and the view-mode explanatory sentence. Add change-by-change navigation, mouse drag-to-pan when zoomed, and an adjustable top-layer opacity in overlay mode.
- Hide the introduction/local-processing badge once a PPTX is selected, display file-replacement buttons as text links, and remove the preview-renderer quality label. Give side-by-side slides the full comparison width and place the slide list below, with a consistent preview height and pager location even when one slide or its changes are absent.
- Correct the first-preview sizing order: reveal the result before measuring its slide container. Remove the side-by-side 75vh clip, reserve a full-height frame based on the decks' tallest slide ratio, and return the underneath slide list to compact thumbnails rather than oversized duplicate previews.
- Render slide-list thumbnails with the local presentation renderer, preserving backgrounds; refit existing thumbnails when switching layouts, resizing, or revealing the list to avoid white margins.
- Remove the redundant file-selection hint and use a compact borderless change-details disclosure in the slide list.
- Flatten the selected-file layout, comparison breakdown, preview chrome and structural inspection: remove nested cards and decorative shadows, keep the empty drop target and actual slide borders, and arrange the four structural metrics in a single row.
- Prioritize the visual comparison on all screen sizes; place the summary and change breakdown below it, group the search/filter controls, and use subtle unframed file groups without redundant slot numbers.
- Automatically package and publish a versioned Git tag and GitHub Release after a merged PR passes the main-branch build, with release asset checksums, duplicate protection, and draft recovery.

- Allow an editable, sanitized report filename and correct export success messages and input-limit descriptions.
- Standardize the phone informational footer, final Help build metadata, and equivalent local-processing badge wording.


- Add localized First / Last controls for the currently filtered comparison rows, with disabled boundary/empty states and a separate navigation row on narrow screens.
- Expose the current comparison row with `aria-current`, retaining expanded details, focus, and scroll position when navigating.
- Cover navigation and current-row state with synthetic regression checks across source, root, readable, and self-extract releases; preserve the report implementation byte-for-byte.

- Keep asynchronous parsing and renderer results owned by their current comparison; stale completion cannot replace a new result or clear its busy indicator.
- Capture one comparison and language for report export, cancel stale reports after source/recomparison/tolerance changes, and isolate temporary report media cleanup.
- Add source-level lifecycle regressions and source/root/readable/self-extract parity checks, and regenerate the root download during default builds.

## 1.0.4 - 2026-10-27

- Keep the header version badge visible at narrow widths by truncating only the app title.
- Remove redundant language-switching instructions from Japanese and English Help.


## 1.0.3

- Lock background page scrolling while Help or the report confirmation is open.
- Keep the report confirmation header visible and let its body, including Save/Cancel, scroll within short viewports; retain smartphone safe-area padding and the existing Help shell.
- Update Japanese/English Help and usage notes. Add modal CSS/confirmation-logic guards for source, root download, readable, and restored self-extract targets.
- Preserve comparison, report, navigation, local-processing shield/check, and dependencies. Source/VM guards do not establish native-browser layout or download behavior.

## 1.0.2 - 2026-10-09

- Normalize icon background green and exact 25% corner geometry, retaining all foreground and cutout paths.
- Rebuild matching header/favicon and standalone aliases without changing runtime assets.

## 1.0.1

- Normalize the language switch to EN / JA and describe the target language in localized accessible names and tooltips.
- Preserve localized Help labels, privacy wording, and header layout; document the language controls in Help.
- Add source, readable, root-alias, and self-extract header regressions for repeated switching and saved language restoration.

## 1.0.0

- Promote PPTX Diff from the v0.9.0 release candidate to the first stable release without expanding feature scope.
- Re-run end-to-end regression for slide matching, Semantic Diff, Visual Compare, chart rendering, speaker notes, filters, and HTML report export.
- Re-verify identical-deck behavior, invalid-file handling, added-slide preview, difference-marker focus, and no-rerender overlay toggling.
- Re-verify Japanese / English layouts at desktop and 320 / 360 / 390 px smartphone widths, including long file names and zero horizontal scrolling.
- Re-verify readable and self-extracting single-HTML artifacts, embedded dependency integrity, `connect-src 'none'`, and byte-for-byte self-extract restoration.
- Finalize stable-release metadata, README release status, screenshots, APP_SPEC, and release guard tests for v1.0.0.

## 0.9.0

- Promote PPTX Diff to release-candidate status after full regression of slide matching, Semantic Diff, Visual Compare, speaker notes, chart rendering, filters, and HTML report export.
- Re-verify representative added, changed, moved, and unchanged slide scenarios, including text, number, object, image, layout, formatting, and chart/detail review cases.
- Re-verify note-only changes and Speaker notes filtering with a dedicated notes regression deck.
- Re-verify high-fidelity chart rendering in both Visual Compare and exported report snapshots.
- Re-verify report confirmation, collapsible slide sections, human-readable geometry units, favicon embedding, gzip self-extraction, and fully local viewing.
- Re-verify Japanese / English layouts at desktop and 320–390 px smartphone widths, including long file names and zero horizontal scrolling.
- Rewrite English and Japanese README files to match the repository style used by PDF Organizer, with a concise feature overview, quick start, privacy model, build layout, limitations, dependencies, and release-oriented usage guidance.
- Add release-candidate guard tests for version metadata, UI/UX invariants, chart-mount ordering, report behavior, CSP, embedded dependencies, and standalone artifact consistency.

## 0.8.0

- Finish the comparison flow for desktop and smartphone without changing Semantic Diff or high-fidelity rendering behavior.
- Keep the result heading visible below the sticky app header after comparison and show the compared file names in the result header.
- Fix slide-row interaction so **View changes** can be expanded without the parent row swallowing the click.
- Preserve expanded Semantic Diff panels when selecting another Visual Compare slide or using Previous / Next by avoiding unnecessary result-list rebuilds.
- Add clear processing indicators to comparison and report export actions.
- Disable empty category filters while keeping the active filter usable.
- Increase smartphone tap targets for filters, Visual Compare controls, navigation, and header actions.
- Remove nested button semantics from file drop areas while keeping the visible file-picker buttons and full drop-zone pointer behavior.
- Replace the development-version scope section with a user-facing capability summary.
- Verify Japanese / English layouts at 320–390 px, long file names, report export, and no horizontal scrolling.

## 0.7.3

- Fix high-fidelity chart rendering in Visual Compare by mounting rendered slides before awaiting renderer readiness.
- Fix chart rendering in exported high-fidelity HTML reports and wait for ECharts to finish before snapshotting.
- Keep chart diff detection and existing semantic comparison behavior unchanged.

## 0.7.2

- Replace the app favicon with the supplied canonical SVG and embed the same icon into exported comparison reports.
- Compress high-fidelity HTML reports with gzip and save them as self-extracting HTML files that restore locally with `DecompressionStream`.
- Keep report export fully local and fall back to normal readable HTML only when browser-side `CompressionStream` is unavailable.

## 0.7.1

- Replace the native save confirmation with the template confirmation dialog and explicitly warn that exported reports can contain slide text, images, and speaker notes.
- Make every slide section in the exported HTML report collapsible.
- Export high-fidelity slide previews by freezing the local `@aiden0z/pptx-renderer` DOM into the report, including embedded local images, without embedding the source PPTX files.
- Format layout geometry values using user-facing units such as cm instead of raw PowerPoint EMU values.

## 0.7.0

- Add speaker-note extraction from PPTX notes slides and semantic note diff.
- Add Speaker notes to result summary and category filters.
- Add a Changed slides only toggle that composes with existing filters.
- Add fully local single-HTML comparison report export with a privacy warning.
- Include comparison summary, semantic differences, note changes, and simple slide previews in exported reports.
- Keep source PPTX files out of the generated report.

## 0.6.7

- Simplify visual text highlighting to the full matched text-box bounds instead of estimating individual text extents.
- Keep the red/green text-box border treatment while avoiding misleading fine-grained highlight geometry.
- Keep clickable Visual Compare change labels, but remove automatic scrolling when a label is clicked; only the linked highlight and detail card pulse in place.

## 0.6.6

- Restore compact visual-diff labels in a dedicated strip above the slide so labels no longer cover slide content.
- Make each visual-diff label clickable; selecting one focuses the matching highlight region and the corresponding Semantic Diff card.
- Remove inline re-rendered text differences from the slide preview while keeping the red/green text-region borders.
- Keep the existing no-rerender show/hide behavior for Visual Diff overlays.

## 0.6.5

- Replace on-slide diff labels for text changes with inline before/after highlighting: removed text is shown in red on the original slide and added text in green on the revised slide.
- Keep non-text visual differences as lightweight region outlines without label pills.
- Make the Visual Compare difference toggle hide/show only the overlay layer, avoiding high-fidelity slide re-rendering and visible flicker.

## 0.6.4

- Keep Previous / Next controls in a fixed Visual Compare header position so long slide titles no longer move the navigation.
- Link on-slide highlight markers to the Semantic Diff cards by showing the same category name and ordinal number on both.
- Add a show / hide control for Visual Compare difference markers without changing the underlying Semantic Diff results.

## 0.6.3

- Fix text colors in high-fidelity Visual Compare when paragraph `defRPr` colors were incorrectly overridden by shape-level `fontRef` colors.
- Apply the renderer correction as a narrow in-memory compatibility patch while keeping the pinned `@aiden0z/pptx-renderer` 1.2.4 asset unchanged and hash-locked.
- Tighten Visual Compare highlight regions: text-only changes use estimated text-content bounds rather than the entire text-box rectangle.
- Use a lighter, thinner highlight style and dashed outlines for layout-only changes.

## 0.6.2

- Remove the redundant Split range slider and keep direct canvas drag / keyboard control on the split handle.
- Show the selected slide's Semantic Diff directly inside Visual Compare.
- Allow Added and Removed slide rows to be selected and preview the side that exists.
- Add Previous / Next slide navigation inside Visual Compare.
- Add Overlay layer order controls so Original or Revised can be placed on top.
- Integrate the same `@aiden0z/pptx-renderer` 1.2.4 high-fidelity rendering path used by Presentation Video Maker, with the existing structural preview retained as fallback.


## 0.6.1

- Fix Split mode so clipping no longer changes the revised slide size.
- Add a draggable splitter directly on the slide canvas, while keeping the range input as an accessible fallback.
- Move Original / Revised labels outside layered Overlay / Split / Blink canvases to prevent badge overlap.
- Use the source slide aspect ratio consistently in all four visual modes.
- Scale text from PowerPoint point sizes with the preview canvas and honor text-box alignment and internal margins more closely.
- Stop drawing synthetic borders and fills on plain text boxes when the PPTX specifies none.
- Render embedded PPTX images from local Blob URLs for closer visual fidelity.


## 0.6.0

- Add Visual Compare for matched slide pairs with Side by side, Overlay, Split, and Blink modes.
- Highlight slide objects implicated by Semantic Diff so layout, formatting, text, number, object, and image changes are easier to spot visually.
- Carry presentation slide size into the extracted slide model so previews preserve the source aspect ratio.
- Keep approximate slide previews fully local with no runtime network access or extra dependencies.


## 0.5.0

- Add Layout Semantic Diff for object X/Y position, width, height, and rotation.
- Add Formatting Semantic Diff for font family, font size, bold, italic, text color, fill, line color, and line width.
- Resolve per-slide theme colors and theme fonts through slide layout / master / theme relationships where available.
- Move unchanged-image position/size changes from the Image category into Layout Diff.
- Add All / Text / Number / Object / Image / Layout / Formatting filters and six semantic summary cards.
- Add configurable tiny-geometry tolerance: Auto, Strict, about 1 px, or about 2 px.
- Recompute slide changed/unchanged status from Semantic Diff so formatting-only and ignored micro-layout changes remain consistent with the summary.
- Add property-level Original → Revised cards with human-readable centimeters, degrees, points, and color swatches.
- Preserve fully local processing with no new runtime dependencies or network access.


## 0.4.0

- Add Object / Image Semantic Diff inside matched slides.
- Match slide objects using shape identity, placeholder roles, embedded resource signatures, text, and geometry evidence.
- Detect added and removed non-image objects without relying on object order alone.
- Detect image additions, removals, and replacements from embedded image signatures.
- Distinguish layout-only changes when the exact same image data is moved or resized.
- Flag changed charts, tables, groups, and other unsupported detailed structures as Review instead of reporting them as unchanged.
- Add Object and Image summary cards, filters, and detailed change cards.
- Keep runtime processing fully local with no new third-party dependencies.


## 0.3.0

- Add Text Semantic Diff for matched slides using shape identity, placeholder roles, text similarity, and geometry.
- Show Original / Revised text with changed spans highlighted and added/removed text elements identified.
- Extract number changes independently, including decimals, percentages, currency-prefixed numbers, and common magnitude suffixes.
- Add All / Text changes / Number changes filters and semantic change summary counts.
- Preserve numeric equivalence across formatting-only changes such as `1,200` vs `1200`.
- Rework the canonical icon with a clear `P` tile, two presentation revisions, and explicit plus/minus diff marks.


## 0.2.0

- Add Slide Matching Engine using exact content, slide identity, and structural similarity evidence.
- Detect added, removed, changed, and minimally reordered slides without slide-number cascade errors.
- Add confidence levels and Review state for uncertain matches.
- Add resource signatures for embedded image/chart relationships to strengthen matching.
- Add matching summary and paired-slide result UI while retaining parsed structure inspection.
- Rework the canonical icon as two landscape presentation slides with visible plus/minus differences.
- Restore the sticky header typography to the template rules exactly.
- Hide the Review banner correctly when there are no uncertain matches.

## 0.1.0

- Add two-file PPTX input with drag-and-drop.
- Add fully local OOXML ZIP parsing for standard stored/DEFLATE entries.
- Resolve presentation slide order from `presentation.xml` relationships.
- Add normalized slide/object extraction for titles, text, object identity, and basic geometry.
- Add bilingual structural inspection UI for validating the parsing foundation.
- Add stale asynchronous-result guards and clear processing/error states.
