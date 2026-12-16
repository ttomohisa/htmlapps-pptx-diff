PPTX Diff
=========

To use the app, open pptx-diff.html and select the original and revised .pptx
files. The comparison runs in your browser. Read README.md or README.ja.md
for supported formats, limitations and report privacy. You can export all
slides or only the filtered results, with or without speaker note changes.

For development, read AGENTS.md and APP_SPEC.md first. Edit
src/index.template.html, not the generated HTML. Run build-standalone.bat
on Windows; the first build retrieves the pinned renderer. The default build
refreshes pptx-diff.html, dist/index.html and dist/index.self-extract.html.

Run scripts/check-repository.ps1 with PowerShell and Node.js 22 or later.
Then follow VERIFY_OFFLINE.md with both builds. The release version comes
from app.config.json, not the version displayed by a previous download.
