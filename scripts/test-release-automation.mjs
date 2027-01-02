import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const deploy=read('.github/workflows/deploy-pages.yml');
const validate=read('.github/workflows/build-standalone.yml');
const packageScript=read('scripts/package-release.py');
const config=JSON.parse(read('app.config.json'));


test('PR validation performs a full offline release package dry-run',()=>{
  assert.match(validate,/scripts\/package-release\.py/);
  assert.match(validate,/SHA256SUMS\.txt/);
  assert.match(validate,/actions\/setup-python@v6/);
  assert.match(validate,/\.github\/workflows\/deploy-pages\.yml/);
  assert.match(packageScript,/Self-extract manifest mismatch/);
  assert.match(packageScript,/ZipFile\(archive,/);
  assert.match(packageScript,/changelog_section\(version, args.commit\)/);
  assert.match(packageScript,/SHA256SUMS\.txt/);
  assert.match(packageScript,/release-notes\.md/);
  assert.match(config.version,/^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/);
  assert.ok(read('CHANGELOG.md').includes('## '+config.version),'the configured version has changelog notes');
});
