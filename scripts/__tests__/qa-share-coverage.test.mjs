import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildShareCoverage, inspectShareSource } from '../qa-share-coverage.mjs';

test('comments and string examples are not live share components', () => {
  const source = inspectShareSource('// <ShareButtons />\nconst example = "<ShareSection />"; export default () => <p>{example}</p>;');
  assert.deepEqual(source.markers, []);
});
test('static and lazy imports are followed while JSX markers are collected', () => {
  const source = inspectShareSource('import Panel from "./Panel"; const lazy = () => import("./Later"); export default () => <ResultSharePanel><ShareButtons /></ResultSharePanel>;');
  assert.deepEqual(source.imports, ['./Panel', './Later']);
  assert.deepEqual(source.markers, ['ResultSharePanel', 'ShareButtons']);
});
test('custom native share and clipboard calls are candidates, not verified delivery', () => {
  assert.equal(inspectShareSource('navigator.share({url: "/"})').custom, true);
  assert.equal(inspectShareSource('window.navigator.share({url: "/"})').custom, true);
  assert.equal(inspectShareSource('navigator.clipboard.writeText("/")').custom, true);
  assert.equal(inspectShareSource('trackShare("copy")').custom, false);
});

test('a page without share code is reported; layouts, imported components and private pages are not', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'msy-share-coverage-'));
  t.after(() => { assert.equal(path.dirname(path.resolve(root)), path.resolve(os.tmpdir())); fs.rmSync(root, { recursive: true, force: true }); });
  const write = (file, text) => { const target = path.join(root, file); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, text); };
  const plain = 'export default () => <p>x</p>;';
  write('src/components/Panel.tsx', 'export default () => <ShareButtons />;');
  write('src/app/bare/page.tsx', plain);
  write('src/app/(group)/imported/page.tsx', 'import Panel from "@/components/Panel"; export default () => <Panel />;');
  write('src/app/covered/layout.tsx', 'export default () => <AutoShareSection />;');
  write('src/app/covered/[slug]/page.tsx', plain);
  write('src/app/contact/thanks/page.tsx', plain);
  const report = buildShareCoverage(root);
  assert.deepEqual(Object.fromEntries(report.records.map(row => [row.pathTemplate, row.sourceStatus])), { '/bare': 'missing-share-code',
    '/imported': 'reachable-share-code', '/covered/[slug]': 'reachable-share-code', '/contact/thanks': 'not-applicable' });
  assert.deepEqual(report.counts, { templates: 4, excluded: 1, missing: 1 });
});
