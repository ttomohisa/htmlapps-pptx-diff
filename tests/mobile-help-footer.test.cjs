'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const html = read('src/index.template.html');
const help = html.slice(html.indexOf('<dialog id="helpDialog"'), html.indexOf('</dialog>', html.indexOf('id="helpDialog"')));

test('version moves out of the header; only the informational footer hides on phones', () => {
  assert.doesNotMatch(html, /versionBadge|version-badge/);
  assert.match(html, /@media\s*\(max-width:\s*820px\)\s*\{\s*\[data-bk-footer\]\s*\{\s*display:\s*none/);
  const footer = html.match(/<footer data-bk-footer>[\s\S]+?<\/footer>/)[0];
  assert.match(footer, /id="footerVersion"/);
  assert.match(footer, /(?:MIT License|<!--BK:LICENSE-->)/);
  assert.match(footer, /href="https:\/\/github.com\/ttomohisa\/htmlapps-pptx-diff"/);
});

test('final Help section includes version, generated UTC and both license texts', () => {
  assert.match(help, /<section class="help-build">\s*<details data-bk-about class="build-details">[\s\S]*<\/details>\s*<\/section>\s*<\/div>\s*$/);
  for (const id of ['buildVersion', 'builtAt', 'appLicenseText', 'rendererLicenseText']) {
    const pattern = new RegExp('id="' + id + '"', 'g');
    assert.equal(html.match(pattern)?.length, 1, id);
    assert.match(help, pattern);
  }
  assert.match(help, /class="about-icon"[\s\S]*?class="about-chevron"/);
  assert.ok(help.includes('<!--BK:ORIGINAL-->'));
  assert.match(help, /@aiden0z\/pptx-renderer/);
  assert.ok(help.includes('<!--BK:RENDERERLICENSE-->'));
  const built = read('pptx-diff.html').match(/<dialog id="helpDialog"[\s\S]+?<\/dialog>/)[0];
  assert.equal((built.match(/<pre\b/g)||[]).length,5);
  assert.ok(built.includes(read('LICENSE').trim().replaceAll('"','&quot;')));
  assert.match(built, /Apache License[\s\S]+Version 2\.0, January 2004[\s\S]+END OF TERMS AND CONDITIONS/);
  assert.doesNotMatch(built, /# Third-party notices|<!--BK:/);
});

test('the two native pickers and their visible actions retain distinct slot labels', () => {
  for (const slot of ['original','revised']) {
    assert.ok(html.includes('id="' + slot + 'Label"'));
    assert.match(html, new RegExp('id="' + slot + 'Input"[^>]*aria-labelledby="' + slot + 'Label"'));
    assert.match(html, new RegExp('data-pick="' + slot + '"[^>]*aria-labelledby="' + slot + 'Label ' + slot + 'Pick"'));
    assert.match(html, new RegExp('data-pick="' + slot + '"[^>]*aria-labelledby="' + slot + 'Label ' + slot + 'Replace"'));
  }
});

test('the footer identifies the main license', () => {
  const dir = require('node:path').join(__dirname, '..');
  const read = f => require('node:fs').readFileSync(require('node:path').join(dir,f), 'utf8');
  assert.equal(JSON.parse(read('src/app-info.json')).license, 'MIT License');
  const footer = read('src/index.template.html').match(/<footer\b[\s\S]*?<\/footer>/)[0];
  assert.ok(footer.includes('<!--BK:LICENSE-->') || footer.includes('MIT License'));
  assert.ok(read('LICENSE').includes('MIT License'));
});
