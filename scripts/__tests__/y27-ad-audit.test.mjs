// 2026-12-25: 광고 감사가 "아무것도 보지 못한 채 통과"하던 길을 막은 뒤의 확인.
// 임시 git 저장소에 scripts/ad-audit.mjs 를 복사해 돌린다(네트워크·서버 없음).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../..', import.meta.url));
const SCRIPT = path.join(repo, 'scripts', 'ad-audit.mjs');

function fixture(t, files) {
  const root = mkdtempSync(path.join(tmpdir(), 'y27-ad-audit-'));
  t.after(() => {
    assert.equal(path.dirname(path.resolve(root)), path.resolve(tmpdir()));
    rmSync(root, { recursive: true, force: true });
  });
  const write = (name, text) => {
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    writeFileSync(path.join(root, name), text);
  };
  mkdirSync(path.join(root, 'scripts'), { recursive: true });
  copyFileSync(SCRIPT, path.join(root, 'scripts', 'ad-audit.mjs'));
  for (const [name, text] of Object.entries(files)) write(name, text);
  const git = (...args) => {
    const result = spawnSync('git', ['-c', 'core.autocrlf=false', '-c', 'user.name=y27-test', '-c', 'user.email=y27-test@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd: root, encoding: 'utf8', windowsHide: true });
    assert.equal(result.status, 0, result.stderr);
  };
  const run = (...args) => {
    const result = spawnSync(process.execPath, [path.join(root, 'scripts', 'ad-audit.mjs'), ...args], { cwd: root, encoding: 'utf8', timeout: 60000, windowsHide: true, env: { ...process.env, CI: '' } });
    return { status: result.status, out: result.stdout + result.stderr };
  };
  return { write, git, run };
}

const page = (extra = '') => `export default function Page() {\n  return (\n    <main>\n      <h1>Title</h1>\n${extra}      <CalcResultAd />\n    </main>\n  );\n}\n`;

test('an empty or missing --base value stops the gate instead of comparing with HEAD', () => {
  for (const args of [['--diff', '--base'], ['--diff', '--base', '']]) {
    const result = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', timeout: 60000, windowsHide: true });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /--base 값이 올바르지 않습니다/);
    assert.equal(result.stdout, '');
  }
});

test('a mistyped option stops the gate instead of silently checking less', () => {
  for (const [args, message] of [
    [['--diff', '--base=origin/main'], /알 수 없는 인자: --base=origin\/main/],
    [['--dif'], /알 수 없는 인자: --dif/],
    [['--diff', 'origin/main'], /알 수 없는 인자: origin\/main/],
    [['--base', 'HEAD'], /--base 는 --diff 와 함께/],
  ]) {
    const result = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', timeout: 60000, windowsHide: true });
    assert.equal(result.status, 1, args.join(' '));
    assert.match(result.stderr, message);
    assert.equal(result.stdout, '');
  }
});

test('personal git settings and Korean file names cannot hide a new block above an ad', t => {
  for (const [name, configs] of [
    ['src/app/x/page.tsx', [['diff.noprefix', 'true']]],
    ['src/app/x/page.tsx', [['diff.mnemonicPrefix', 'true'], ['color.ui', 'always']]],
    ['src/app/연봉/page.tsx', []],
  ]) {
    const f = fixture(t, { [name]: page() });
    f.git('init', '-q');
    for (const [key, value] of configs) f.git('config', key, value);
    f.git('add', '-A');
    f.git('commit', '-q', '-m', 'base');
    f.write(name, page('      <p>new</p>\n'));
    const { status, out } = f.run('--diff');
    assert.equal(status, 1, `${name} ${JSON.stringify(configs)}\n${out}`);
    assert.ok(out.includes(`ERROR  ${name}:5 광고 <CalcResultAd>`), out);
  }
});

test('blank lines and renamed files are still compared when personal git settings change them', t => {
  const f = fixture(t, { 'src/app/x/page.tsx': page('\n'), 'src/app/old/page.tsx': page() });
  f.git('init', '-q');
  f.git('config', 'diff.suppressBlankEmpty', 'true');
  f.git('config', 'diff.renames', 'false');
  f.git('add', '-A');
  f.git('commit', '-q', '-m', 'base');
  f.write('src/app/x/page.tsx', page('      <p>new</p>\n\n'));
  f.git('mv', 'src/app/old', 'src/app/new');
  f.write('src/app/new/page.tsx', page('      <p>new</p>\n'));
  const { status, out } = f.run('--diff', '--base', 'HEAD');
  assert.equal(status, 1, out);
  assert.ok(out.includes('ERROR  src/app/x/page.tsx:5 광고 <CalcResultAd>(:7)'), out);
  assert.ok(out.includes('ERROR  src/app/new/page.tsx:5 광고 <CalcResultAd>(:6)'), out);
});

test('an ad far down the import chain, or behind a re-export, still counts as a duplicate slot', t => {
  const files = { 'src/app/x/page.tsx': 'import A from "@/components/A";\nexport default () => <><InArticleAd /><A /></>;\n' };
  const chain = ['A', 'B', 'C', 'D', 'E', 'F'];
  chain.forEach((name, i) => {
    const next = chain[i + 1];
    files[`src/components/${name}.tsx`] = !next ? 'export default () => <InArticleAd />;\n'
      : name === 'C' ? `export { default } from "./${next}";\n`
        : `import ${next} from "./${next}";\nexport default () => <${next} />;\n`;
  });
  const { status, out } = fixture(t, files).run();
  assert.equal(status, 1, out);
  assert.match(out, /ERROR {2}\/x {2}\[IN_ARTICLE\] page 서브트리 내 2회 → 뒤쪽 소멸: src\/app\/x\/page\.tsx:2 vs src\/components\/F\.tsx:1/);
});

test('an exception that covers no conflict is reported', t => {
  const allow = (slot) => JSON.stringify([{ route: '/x', slot, reason: 'test' }]);
  const twice = 'export default () => <>\n<InArticleAd />\n<InArticleAd />\n</>;\n';
  const used = fixture(t, { 'src/app/x/page.tsx': twice, 'scripts/ad-audit-allow.json': allow('IN_ARTICLE') }).run();
  assert.equal(used.status, 0, used.out);
  assert.doesNotMatch(used.out, /덮는 충돌이 없음/);
  const stale = fixture(t, { 'src/app/x/page.tsx': page(), 'scripts/ad-audit-allow.json': allow('IN_ARTICLE') }).run();
  assert.equal(stale.status, 0, stale.out);
  assert.match(stale.out, /WARN {3}allowlist \/x \[IN_ARTICLE\] 가 덮는 충돌이 없음/);
});

test('every ad component exported by AdPlacement.tsx is known to the audit', () => {
  const placement = readFileSync(path.join(repo, 'src/components/AdPlacement.tsx'), 'utf8');
  const names = [...placement.matchAll(/^export (?:function|const) (\w*Ad)\b/gm)].map(match => match[1]);
  assert.ok(names.length >= 9, `only ${names.length} ad components found`);
  const audit = readFileSync(SCRIPT, 'utf8');
  const map = audit.slice(audit.indexOf('const SLOT_OF = {'), audit.indexOf('const AD_COMPONENT_RE'));
  for (const name of names) assert.match(map, new RegExp(`^ {2}${name}: \\[`, 'm'), `${name} is missing from SLOT_OF`);
});
