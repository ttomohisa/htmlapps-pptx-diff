# PPTX Diff — APP_SPEC.md

## Result navigation and visual zoom

- Expose changed-element counts separately from counts of matching slides; a change can appear in more than one category.
- Search both presentations' slide titles and text without any network call; combine query with existing category/changed-only filters and preserve the query across language changes.
- Render small matched-slide thumbnails only when they approach the visible area; disconnect observers and discard pending draws when results are replaced.
- Provide an explicit action on each change detail to navigate to the corresponding selected slide and highlight geometric changes. Explain when a change has no slide coordinates, such as speaker notes.
- Keep side-by-side / overlay / split / blink accessible through their labeled buttons without redundant on-screen headings or mode-description text.
- Allow local visual-only zoom steps of 50%, 75%, 100%, 125%, 150% and 200%; keep overflow within the preview viewport and retain split dragging and highlighting.
- Use one bordered minus / clickable percentage / plus control for zoom, not a separate reset button. Clicking the percentage resets to 100%, including when zoom is already 100%. Keep the preview frame dimensions fixed across zoom steps, and support mouse/pen drag-to-pan inside a zoomed frame while retaining natural touch scrolling. Place slide navigation directly below the frame without any duplicate controls or text labels.

- On wide screens, put a compact scrollable list to the left of the sticky preview for overlay/split/blink. In side-by-side mode let both slide previews use the full result width with the scrollable list below. On phones, use accessible list / preview tabs, with preview selected initially. Place the slide summary and change breakdown below the comparison view. Selecting a slide or a change opens its preview without rebuilding the comparison list.
- Position the slide pager directly after the fixed-height side-by-side frame. Put variable-length change markers and their previous/next controls *below* the pager; missing slides use same-as-slide placeholders and do not change the frame height. Avoid on-screen high-fidelity/basic renderer status text.
- Hide the intro sentence and local processing badge after either source PPTX is chosen, and style each Replace file button as an accessible text link without changing its picker action.
- Start at the first change on each newly selected slide, unless a specific change was requested. Show the one-based position and disable previous/next at the boundaries. Hide the controls for zero changes. Positionless entries still appear in the list but must not create invented coordinates.
- In Overlay mode, allow 0–100% opacity of the top selected slide and preserve it across mode changes without recomputing the Semantic Diff.

## Selected-file thumbnails and compact introduction

- Keep the app name in the header; omit the redundant hero title and use a short, practical introduction.
- Hide the local-processing badge and informational footer at 820px or narrower. Above 820px, keep the badge visible until a file is selected. The file pickers and review tabs switch layouts at 760px, so 761–820px retains desktop drop targets without the badge or footer.
- Use a PowerPoint slide-diff description rather than another local-processing claim in the header subtitle.
- Keep the feature explanations in How to use & Notes, not in a separate feature-card section; do not mention the host site in Help privacy copy.
- Present first-slide thumbnails when PPTX files are chosen (before Compare), using embedded resources only, preserving the local-only runtime contract.
- Prefer high-fidelity presentation rendering with a basic slide fallback; handle loading, invalid PPTX, replacement and swap without stale content or URLs.
- Keep Comparison settings expandable but without a surrounding border.

## File selection, footer and Help

- Keep the app name and question-mark Help button in the header. Do not display a version badge there. Use a short lead and programmatically associate each picker and replacement button with its Original or Revised heading.
- Above 760px, keep the drop zones visible. At 760px and below, omit the drop prompts and show two full-width native file-picker actions with a vertical swap icon. At 320 × 568 the initial Compare slides action must fit without scrolling.
- Place the version and MIT License beside a separate GitHub link in the desktop footer. The footer follows the results and stays near the bottom on short pages.
- End Help with a keyboard-accessible About this app disclosure on both phone and desktop. Use the app config version, actual manifest build time in UTC (not the current time), app license and renderer version. Include the MIT and embedded renderer license texts offline. Reopening Help starts at the instructions.
- Comparison stays local. Explain that the report can be limited to currently visible slides and that speaker note changes can be omitted without removing visible slide content.

## v1.0.3 — Bounded modal dialogs

- Lock root/body scrolling only while a native modal is open; release the lock automatically after dismissal.
- Preserve the existing Help shell. Bound report confirmation to the viewport with a non-shrinking header and internally scrolling body, including its Save/Cancel actions and mobile safe-area padding.
- Retain native dialog dismissal, comparison ownership, report generation, navigation, shield/check privacy badge, and pinned renderer unchanged.
- Test source/CSS contracts and unchanged confirmation callbacks separately from native-browser geometry, wheel/key scrolling, focus, and full compare/save verification.

## v1.0.2 — Icon normalization

- Use #16624f with exact quarter-width/quarter-height background corner arcs; retain all compound-path cutouts and supplied artwork.
- Keep header, favicon, and generated variants consistent; runtime dependencies and behavior stay unchanged.

## v1.1.0 — Find slides and choose what to save

- Convert the Added / Removed / Moved summary cells to accessible toggle buttons. They share the single active filter with semantic categories, combine with search and Changed slides only, and leave global summary counts unchanged. The existing All button clears the active status.
- Make the preview pager position a button that opens a labeled source-slide jump dialog. Both sides of a matched pair lead to the same row. Accept full-width digits; keep current filters and selection on invalid or hidden targets. On mobile, status filtering opens the list and direct navigation stays with the preview.
- Offer All slides and Visible slides in the report dialog. Capture visible row IDs with the comparison before confirmation. Show both counts; disable Visible slides when it would export zero rows. All slides and including note changes are the defaults on each opening.
- Pressing Space on the speaker notes checkbox toggles it and keeps the dialog open. Escape and a click on the backdrop cancel the export. A keyboard user who cancels returns to the Save button.
- Take snapshots and compute summary changes from the exported rows only. If Include speaker note changes is off, omit note diff content and note metrics. Recompute status without note changes while preserving matching results, move/review flags, and the live comparison. This is not a general redaction feature.
- Keep report generation offline, including its plain HTML fallback. Verify both outputs using distinct synthetic note text, including added / removed notes and a note-only matched slide.

## 1. Product identity

- **Name:** PPTX Diff
- **Version:** v1.1.4
- **Purpose:** Compare two `.pptx` files locally, match corresponding slides, review semantic and visual changes, compare speaker notes, and save a local high-fidelity HTML report.
- **Primary users:** People reviewing revisions of business presentations.
- **Release artifacts:** `dist/index.html` and `dist/index.self-extract.html`.

## 2. Problem and outcome

PowerPoint revisions are often checked by opening two files and comparing slides by eye. Slide-number comparison breaks when slides are inserted, removed, or reordered, and a purely visual comparison does not explain whether a change is text, an image replacement, a position adjustment, or formatting.

v1.0.0 is the stable release. It keeps the established Slide Matching, Semantic Diff, high-fidelity Visual Compare, speaker-note comparison, self-extracting HTML report, and v0.8.0 UI/UX behavior after final regression against representative decks. The stable-release pass intentionally adds no new feature scope.

The intended flow is:

```text
Original PPTX + Revised PPTX
        ↓
Local PPTX parsing
        ↓
Slide Matching Engine
        ↓
Semantic Diff
        ├─ Text / Number
        ├─ Object / Image
        ├─ Layout
        └─ Formatting
```

## 3. v1.0.0 core user flow

1. Open the app locally or through static hosting.
2. Choose or drag an Original `.pptx` file.
3. Choose or drag a Revised `.pptx` file.
4. Press **Compare slides**.
5. Review unchanged, changed, added, removed, moved, and Review slide states.
6. Filter changes by Text, Number, Object, Image, Layout, Formatting, or Speaker notes, optionally limiting the list to changed slides.
7. Select a slide and use high-fidelity Visual Compare with Side by side, Overlay, Split, or Blink.
8. Expand **View changes** to inspect property-level differences without losing the current Visual Compare selection.
9. Name and save an HTML report containing all or currently visible rows; speaker note changes are optional. Use self-extracting HTML when compression is available.
10. Adjust tiny position / size tolerance when strict geometry comparison is needed.
11. Expand parsed slide structure only when lower-level inspection is useful.

## 4. Functional requirements

- Accept exactly two user-selected `.pptx` inputs: Original and Revised.
- Support file picker and drag-and-drop.
- Parse OOXML ZIP containers entirely in the browser.
- Resolve slide order from the main slide list in `ppt/presentation.xml`; section metadata is not a separate slide.
- Extract slide title, text, object types, geometry, basic formatting, and embedded resource signatures.
- Match corresponding slides without assuming equal slide numbers.
- Classify slide states as unchanged, changed, added, removed, moved, or review.
- Match text-bearing objects and general slide objects without relying on object order alone.
- Detect changed, added, and removed text.
- Extract number changes independently from general text changes, preserving the distinction between currency symbols.
- Detect added / removed non-image objects.
- Detect added / removed / replaced images from embedded resource signatures.
- Treat movement or resizing of unchanged image data as Layout Diff, not Image replacement.
- Compare object X / Y / width / height / rotation and horizontal/vertical mirroring.
- Detect slide visibility, explicit picture-background data, and link target/action changes. Show link details as inert text.
- Compare basic font family / font size / bold / italic / text color, including their distribution over retained text, and paragraph alignment. Preserve empty paragraphs in text comparisons.
- Compare basic shape fill / line color / line width.
- Resolve theme colors and theme fonts to concrete values where the slide theme can be resolved.
- Allow tiny geometry differences to be ignored using a user-selectable tolerance.
- Flag changed charts, tables, groups, and other unsupported detailed structures as Review rather than silently reporting no change.
- Do not persist selected files or presentation contents in storage.
- Support Japanese and English without reload.
- Keep stale async-result guards for file replacement and repeated analysis.

## 5. Slide Matching Engine

Matching remains multi-stage.

### 5.1 Exact-content anchors

Use normalized slide structure while ignoring volatile OOXML identifiers. For colliding exact-content anchors, use secondary evidence including notes, explicit formatting, visibility, and background; consider corroborated slide IDs before nearest-position pairing. Mark unresolved non-identical duplicates for Review.

### 5.2 Slide identity evidence

PowerPoint slide IDs are useful inside revisions of the same deck but are not treated as globally unique. ID evidence requires supporting structure/content evidence or stable lineage across the deck.

### 5.3 Similarity matching

Remaining slides use weighted evidence from:

- title similarity
- body-text similarity
- object-type / placeholder profile
- embedded resource signatures
- coarse geometry

### 5.4 Move detection

Relative-order analysis identifies a minimal plausible set of moved slides so one insertion does not cascade false move flags.

### 5.5 Confidence

Matched pairs carry high / medium / low confidence. Low-confidence pairs are shown as **Review**.

## 6. Normalized presentation model

Conceptual model:

```text
Presentation
 ├─ filename
 ├─ slideCount
 └─ slides[]
      ├─ index
      ├─ id
      ├─ path
      ├─ title
      ├─ themePath
      ├─ text[]
      └─ objects[]
           ├─ type / id / name / placeholder
           ├─ text
           ├─ x / y / width / height / rotation
           ├─ formatting
           │    ├─ fontFamily
           │    ├─ fontSize
           │    ├─ bold / italic
           │    ├─ textColor
           │    ├─ fill
           │    ├─ lineColor
           │    └─ lineWidth
           ├─ detailSignature
           └─ resource
                ├─ path
                ├─ signature
                └─ size
```

## 7. Theme normalization

PPTX formatting frequently refers to theme values rather than direct RGB/font names.

v0.5.0 follows the slide relationship chain where available:

```text
slide → slideLayout → slideMaster → theme
```

The parser resolves:

- theme color scheme values such as `accent1`
- slide-master color mapping such as `tx1` / `bg1`
- common luminance modifiers on theme colors
- major / minor theme fonts and `+mj-*` / `+mn-*` references

If the theme cannot be resolved, unresolved values remain explicit tokens rather than being silently guessed.

## 8. Layout Semantic Diff

Matched objects are compared for:

- horizontal position (X)
- vertical position (Y)
- width
- height
- rotation
- horizontal and vertical mirroring
- slide visibility

Values are stored in OOXML units internally and shown in user-facing units:

- geometry: centimeters
- rotation: degrees

### Geometry tolerance

The user can choose:

- Auto — ignore approximately 1 pt or less
- Strict — compare exact geometry
- Ignore approximately 1 px or less
- Ignore approximately 2 px or less

Changing the tolerance recomputes Semantic Diff and slide changed/unchanged status so summary and detail views remain consistent.

## 9. Formatting Semantic Diff

Matched objects are compared for basic formatting:

- font family
- font size
- bold
- italic
- text color
- shape fill
- line color
- line width

Formatting values are normalized before comparison where possible.

For text containing multiple run styles, the app records a mixed-format state and compares style ranges over corresponding text. Split runs with the same style do not create a new difference. Paragraph alignment is also compared.

Detailed paragraph spacing, bullets, shadows, gradients, complex effects, masters, animations, SmartArt, and chart styling are not guaranteed in v0.5.0.

## 10. Image behavior

Image identity is based on the embedded resource signature, independently from object geometry.

- Different image data → Image replacement.
- Same image data at a different position/size → Layout change.
- Added image → Image added.
- Removed image → Image removed.

This avoids reporting a moved image as a replacement. For an explicit picture background, the relationship is normalized to the embedded resource signature; image replacement is detected even if the relationship ID and filename are unchanged.

## 11. Unsupported detailed structures

Charts, tables, groups, and graphic frames can contain changes not yet represented as fine-grained properties.

If normalized detail signatures indicate a meaningful internal change, the slide is marked **Review** and the object is surfaced rather than being called unchanged.

## 12. Comparison status model

Primary row states:

- unchanged
- changed
- added
- removed
- moved
- review

For matched slides, **Changed / Unchanged is derived from current Semantic Diff results**, including the selected geometry tolerance. This prevents formatting-only changes from appearing unchanged and prevents ignored micro-layout changes from remaining changed in the summary.

Moved can overlap with Changed.

## 13. Privacy and network

- Selected PPTX files and extracted contents remain in browser memory only.
- No runtime network requests, analytics, telemetry, account system, or cloud storage.
- CSP keeps `connect-src 'none'`.
- The app does not upload files.

## 14. UX and accessibility

- Follow current `htmlapps-template` layout and header typography.
- Primary color `#16624F`.
- `assets/favicon.svg` is also the upper-left app icon.
- Clear empty, ready, processing, result, review, and error states.
- Result filters: All / Text / Number / Objects / Images / Layout / Formatting / Speaker notes, or Added / Removed / Moved via the summary. Changed slides only and text search combine with the chosen filter.
- Property differences show Original → Revised values.
- Color properties include a visual swatch plus textual value; color is not the only signal.
- Status region uses `aria-live`.
- Keyboard-visible focus and labeled controls.
- Mobile layout works from 320px without horizontal scrolling.
- Smartphone filters, Visual Compare controls, navigation, and header actions provide enlarged tap targets.
- Expanding Semantic Diff inside a slide row does not trigger Visual Compare selection or collapse the detail panel.
- Selecting another Visual Compare slide does not rebuild the full result list, preserving open details and scroll position.
- Programmatic result scrolling accounts for the sticky app header.

## 15. Browser target

Current stable Chrome and Edge are primary. Firefox and Safari are best-effort. Direct `file://` opening remains a release requirement. Typical compressed PPTX parsing requires `DecompressionStream('deflate-raw')`.

## 16. Acceptance criteria

- Existing v0.1.0–v0.4.0 matching, text, number, object, and image regression cases remain valid.
- Moving a matched shape produces Layout Diff with before / after values.
- Resizing a matched shape produces Layout Diff.
- Rotating a matched shape produces Layout Diff in degrees.
- A formatting-only change marks the slide Changed and produces Formatting Diff while Layout stays zero.
- Font, size, bold, italic, text color, fill, line color, and line width changes are displayed property by property.
- Moving the exact same image produces Layout Diff and **zero Image replacement** items.
- Theme `accent1` and an equivalent direct RGB value compare equal when the theme resolves to that RGB.
- Auto tolerance ignores a sub-threshold geometry shift and marks the slide unchanged when there are no other changes.
- Strict tolerance surfaces the same small geometry shift.
- Visual Compare preserves each side’s slide aspect ratio. Overlay, Split and Blink align the widths and top edges, with the stack covering the greater height; never crop the longer slide to Original’s geometry. When reduced motion is requested, Blink offers an explicit manual Original/Revised switch. Keyboard selection on a narrow layout transfers focus from the hidden slide list to the active preview tab.
- Split clips the revised layer without resizing it and provides an on-canvas draggable boundary.
- Original / Revised labels do not overlap in layered modes.
- Plain text boxes do not receive synthetic borders or fills when none are present in the PPTX.
- Embedded images render from local PPTX resources without network access.
- Japanese and English fit at 360px without horizontal scrolling.
- `connect-src 'none'` remains in CSP.
- No runtime external resources are introduced.
- Both single-HTML release variants contain no unresolved build placeholders.
- Speaker-note changes are detected independently from visible slide text changes.
- Note-only slide changes mark the matched slide Changed.
- Speaker-note filtering returns only rows with note changes.
- Changed slides only hides unchanged rows without altering comparison data or the global slide summary.
- HTML report export is a single local HTML file and includes a privacy warning before save.
- The report contains no source PPTX binary and requires no runtime network access.

## 17. Non-goals for v1.0.0

- Manual slide re-matching.
- Detailed master / layout inheritance visualization.
- Detailed chart data/style diff.
- Detailed SmartArt / animation / transition diff.
- `.ppt`, `.pptm`, `.ppsx`, or password-protected presentations.
- Full PowerPoint-compatible rendering.

## 18. v0.7.x result review and report

- Read each slide's related `notesSlide` and extract speaker-note body text while excluding slide-image, header/footer, date, and slide-number placeholders.
- Compare speaker notes separately from slide text and classify note changes as added, removed, or changed.
- Add Speaker notes to Semantic Diff summary and filtering.
- Add an independent **Changed slides only** toggle that keeps the existing category filter intact.
- Export comparison results as a gzip-compressed self-extracting HTML report.
- The report contains file names, comparison summary, semantic differences, speaker-note changes, and high-fidelity slide previews; it does not embed the source PPTX files.
- Freeze each rendered slide as a self-contained image with computed styles, embedded media and a text alternative. Share identical computed declarations within each static SVG image and keep differing values inline; preserve the full rendered extent and media. Object and image report entries retain the localized change description, names, types and resource details. Keep renderer markup out of the report DOM. The report needs no renderer or scripts for layout, resizing or disclosure controls.
- Disallow scripts in the readable report. The compressed wrapper may execute only its own decompression script. Both formats must open offline, preserve slide aspect ratios, and keep links in slide previews inactive.
- Make each slide/page section collapsible with native `<details>` / `<summary>`.
- Show the template confirmation dialog before export and warn that the report can contain presentation text, images, and speaker notes.
- Format layout values in user-facing units (cm / pt / degrees as appropriate), never raw PowerPoint EMU values.
- The generated report performs no runtime network requests.
- The report wrapper uses `DecompressionStream('gzip')` to restore the full report locally when opened, with a normal uncompressed HTML fallback if `CompressionStream` is unavailable during export.
- Embed the canonical app favicon into both the readable report payload and the self-extracting wrapper.

### Visual Compare behavior retained from v0.6.x

- Visual Compare accepts matched, added, and removed slide rows.
- First / previous / next / last controls move through the currently visible comparison rows, respecting the category and Changed slides only filters. First / last select the first / last visible row, including added and removed slides; these are result positions, not source slide numbers.
- First / previous are disabled at the first visible result; next / last are disabled at the last. All four controls are disabled for an empty result, and repeated first / last activation at the same boundary does not rerender the preview.
- Exactly one visible selected row exposes `aria-current="true"`; other rows omit the attribute. Empty filtered results expose no current row. Selection changes retain existing result-row DOM, expanded details, focus, and scroll state.
- Semantic changes for the selected slide are repeated immediately below the visual canvas.
- Split comparison uses only the draggable boundary handle on the canvas. No duplicate range slider is shown.
- Overlay comparison lets the user choose Original or Revised as the upper semi-transparent layer.
- Visual rendering uses the embedded `@aiden0z/pptx-renderer` 1.4.0 browser module when available.
- Semantic Diff remains the source of truth. The renderer is used for visual confirmation only.
- If the high-fidelity renderer cannot initialize, the local structural renderer remains available as a fallback.


### Text color compatibility correction

The renderer handles explicit paragraph/run colors before shape-level font references without rewriting its code. All render paths block external media and keep the optional PDF.js integration off.

### Visual change marker precision

Visual Compare deliberately avoids estimating the exact changed word position inside rendered PowerPoint text. Text changes use the full matched text-box geometry, shown with a thin red border on Original and a thin green border on Revised. This is less precise visually, but avoids misleading fine-grained locations. The detailed Semantic Diff below the preview remains responsible for word- and number-level change highlighting. Layout, image, object, fill, and line changes continue to use the affected object geometry.

### Visual Compare navigation and marker linkage

- Slide navigation stays immediately below the preview: next to zoom on desktop, in its own row on phones. It does not shift with the slide title or the change list.
- Change labels use the same category labels and ordinal numbers as the corresponding cards under **Changes on this slide** (for example, `Text 1`, `Layout 1`, `Formatting 1`).
- Clicking a change label highlights the linked visual frame and Semantic Diff card in place. It does not scroll the page or move the user to another location.
- Users can hide or show all on-slide markers without changing comparison results or the Semantic Diff cards.

## 19. v0.8.0 UI / UX finish

- Keep the result heading visible below the sticky header after comparison.
- Show the compared Original and Revised file names in the result header.
- Separate slide-row selection from nested Semantic Diff controls so **View changes** opens normally.
- Update Visual Compare selection classes without rebuilding the result list when selecting another row or using Previous / Next.
- Add visible busy indicators for comparison and report generation.
- Disable zero-result category filters unless that filter is currently active.
- Remove nested interactive semantics from drop zones while retaining visible file picker buttons.
- Enlarge primary smartphone tap targets and keep 320px layouts free of horizontal scrolling.
- Replace development-version copy in the UI with user-facing capability descriptions.

## 20. v1.0.0 stable-release validation

- Re-run the full Original → Revised comparison flow with representative additions, removals, moves, text, numbers, objects, images, layout, formatting, charts, and unchanged slides.
- Verify note-only changes and the Speaker notes filter with a dedicated notes regression deck.
- Verify high-fidelity Visual Compare in Side by side, Overlay, Split, and Blink modes, including chart rendering after the slide DOM is mounted.
- Verify Added / Removed slide preview, fixed Previous / Next navigation, show/hide difference overlays, and marker focus without automatic scrolling.
- Verify HTML report confirmation, high-fidelity snapshots, chart capture, collapsible slide sections, human-readable geometry values, favicon embedding, gzip self-extraction, and zero runtime network access.
- Verify Japanese / English UI and 320 / 360 / 390 px smartphone widths with long file names and no horizontal scrolling.
- Verify readable and self-extracting single-HTML artifacts contain no unresolved placeholders and retain `connect-src 'none'`.

## 21. Release status

Release automation: After an approved PR is manually merged into `main`, the existing Windows standalone build must pass before the versioned `vX.Y.Z` tag and GitHub Release are published. Publication is triggered by a `main` push only if its commit is associated with a merged PR and its stable `app.config.json` version has not been released. The artifact contains both validated HTML variants, a ZIP distribution, and SHA-256 checksums; tag/release names match the existing v1.0.4 convention. Pages and Release share one immutable verified publication artifact; a version conflict or stale main commit fails. Full and failed-job retries reuse the original artifact until it expires. Only explicitly disabled Pages may skip, and when enabled, its published bytes must match before Release publication. Manual workflows validate only; no already-published release is overwritten. The owner still merges PRs manually.

## 21.1. Historical release notes

- **v1.0.1** — Stable release with normalized header language controls

## 22. Comparison and report ownership

- Source replacement, swapping, and repeated comparison invalidate prior parsing, renderer preparation, results, and report work. Only the current analysis may publish renderer/model state, errors, progress, or busy-control cleanup.
- Invalid/empty file-picker input does not replace a valid source. No new Cancel control is introduced.
- A report captures one comparison's filenames, semantic rows, visible IDs, language, and renderer presentations before confirmation. Duplicate save clicks do not open overlapping confirmations. The confirmation dialog includes an editable filename; sanitize unsafe characters and append the .html extension before downloading.
- Replacing/swapping files, comparing again, or changing geometry tolerance cancels a pending report. Stale snapshot/compression completions do not download or show saved/failed notifications for the new comparison.
- Report media caches and transient render handles belong to the report that created them; obsolete cleanup cannot clear a successor report's busy state or media.
- Reports default to all rows. The visible-only option captures the active search/filter together with the comparison. Report options never mutate or rematch the source rows. Renderer failure retains structural comparison and report preview fallbacks.
- Regression checks use tiny fictitious slides with parser, renderer, and DOM boundary doubles. They cover interrupted success/failure, retry, confirmation cancellation, busy ownership, matching/filter/navigation controls, and source/root/readable/self-extract parity. They do not establish real browser PPTX rendering or download behavior.

## Header language controls

- Japanese UI shows `EN`; English UI shows `JA`. Both switch without a reload and retain the language preference.
- The language button title and accessible name describe the target language in the current UI language: `英語に切り替え` / `Switch to Japanese`.
- Keep the existing localized Help button title, accessible name, icon and dialog heading.
- Keep Japanese privacy copy `完全ローカル処理` and the existing accurate English equivalent.
- Header styles, responsive layout, and application workflows remain unchanged.

## Offline application information

- Keep the app title, language switch and Help in the header. Use the desktop footer for the version, the app license and the configured GitHub link. At 820 CSS pixels or less hide the informational footer, preserving controls and operational notices.
- Finish Help with a collapsed **アプリ情報 / About this app** section. Show the same release version, a UTC build timestamp and each original license once. Localize the renderer's purpose and attribution, keeping the developer Markdown in the source distribution. Keep the source address readable offline. A repository link opens only at the user's request.
- Copy only the public app name, version, build time, variant and source revision when available. If clipboard access fails, offer the same text for manual copying. Never read the clipboard or include file paths or user input in this operation.
- Test both languages with a keyboard, a narrow viewport and a clean offline browser. Verify the last line of the license is reachable, Escape closes Help and keyboard focus returns to the trigger.
- Keep `src/app-info.json` aligned with `LICENSE`, the repository configuration and the actual distributed components. The builder reads these files locally through `scripts/expand-app-info.ps1`. Review the original attribution, license, notice, applicable source and distribution terms before changing a component or its recorded digest. Bundled text hashes use UTF-8 without BOM, trimmed and with LF line endings.

## Comparison filter contrast

Use the label color at full opacity for slide counts in the comparison filters, including disabled zero-result filters. Distinguish unavailable filters with a muted foreground and background while keeping text contrast at least 4.5:1.
