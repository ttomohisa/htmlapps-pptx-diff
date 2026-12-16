# Offline Verification

1. Run `build-standalone.bat`.
2. Open `dist/index.html` and `dist/index.self-extract.html` directly.
3. Open browser developer tools and clear the Network panel.
4. Enable offline mode or disconnect the device.
5. Reload the local HTML.
6. Compare two synthetic .pptx files with one changed slide and an unchanged slide. Check first-slide previews, filtering, zoom and navigation. Swap the inputs and compare again.
7. Confirm there is no failed external resource request and no console error.
8. Change the suggested output filename, export, and confirm both the filename and file contents are correct.
9. If the app can replace its primary input while processing, change the input mid-process and confirm no stale result from the old input appears.
10. Confirm output files still open correctly.

For GitHub Pages, one initial request downloads the HTML. Clear the Network panel after the page has loaded, then test the complete app flow.


## Self-extracting variant

Open `dist/index.html` first and confirm that the browser favicon and upper-left application brand icon use the same artwork from `assets/favicon.svg`. Then open `dist/index.self-extract.html` directly, confirm that the loading screen text is readable, the same favicon as `dist/index.html` is visible, and the loading screen disappears. Repeat the same offline checks and verify that the browser console contains no decompression or CSP errors. `scripts/verify-self-extract.ps1` also enforces an ASCII-only loader and byte-for-byte restoration of the readable HTML.

## PPTX Diff checks

- At desktop width, check both drop areas, the local-processing badge and the footer. The footer GitHub link is optional navigation, not a runtime dependency.
- At 320 × 568, check that both file pickers and Compare slides fit on the initial screen, with no drop prompt, local badge or footer. Use both file pickers and check that the previews replace the blank controls.
- In Japanese and English, open Help with the question mark. Expand About this app, then the MIT and third-party licenses. Compare the version with app.config.json and the UTC build time with the embedded build manifest. The final line must be reachable even on a short screen.
- Apply Changed slides only, save a report with a custom name, and reopen it offline. Check that the saved report still includes the unchanged slide. Confirm that replacing or swapping files clears previous results and that the new comparison reflects the correct order.
