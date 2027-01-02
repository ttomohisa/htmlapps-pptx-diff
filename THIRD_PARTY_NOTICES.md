# Third-party notices

PPTX Diff embeds the following pinned runtime component in the generated standalone HTML.

## PowerPoint renderer

- Package: `@aiden0z/pptx-renderer`
- Version: `1.4.0`
- License: Apache-2.0
- Project: https://github.com/aiden0z/pptx-renderer
- Purpose: local high-fidelity PPTX rendering for Visual Compare

The renderer is downloaded only by repository build tooling, hash-locked through the Browser Kitty single-HTML template dependency system, and embedded into the generated HTML. It is not fetched from a CDN or any other network location at runtime.

PPTX Diff continues to use its own local OOXML parsing and Semantic Diff logic as the source of truth for change detection. The third-party renderer is used only for visual confirmation of slides. If the renderer cannot initialize, the application can fall back to its local structural preview.

### Bundled notices

The renderer is used unmodified. Its distribution includes mtx-decompressor 1.4.2 (MPL-2.0) and generated ECMA-376 geometry data. The upstream notices and license texts are reproduced under [licenses/bundled](licenses/bundled/) and in the standalone app’s offline Help. The MPL-covered source is available at [mtx-decompressor v1.4.2](https://github.com/ChristopherVR/mtx-decompressor/tree/v1.4.2).

## Runtime behavior

No third-party asset is fetched at runtime. The PPTX renderer is embedded in the standalone HTML, and the app CSP keeps `connect-src 'none'`.

The application otherwise uses browser-native APIs for file access, ZIP DEFLATE decompression, XML parsing, Blob URLs, dynamic import of the embedded renderer, and local UI behavior. System fonts are used where available.

Keep this file and `LICENSE` with source redistributions of this application.
