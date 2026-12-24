// 2026-12-25: 달력에 없는 날짜를 기간으로 받아 일수를 틀리게 세던 문제의 확인(합성 자료만 사용).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../adsense-report.mjs', import.meta.url));

test('window refuses a date that is not on the calendar and accepts the real month end', t => {
  const dir = mkdtempSync(path.join(tmpdir(), 'y27-adsense-report-'));
  t.after(() => {
    assert.equal(path.dirname(path.resolve(dir)), path.resolve(tmpdir()));
    rmSync(dir, { recursive: true, force: true });
  });
  const file = path.join(dir, 'daily.csv');
  writeFileSync(file, 'Date,Estimated earnings,Page views,Impressions,Clicks\n2026-02-28,1,100,200,1\n');
  const run = (from, to) => spawnSync(process.execPath, [cli, 'window', file, from, to], { encoding: 'utf8' });
  for (const [from, to] of [['2026-02-28', '2026-02-29'], ['2026-02-28', '2026-02-31'], ['2026-02-28', '2026-04-31']]) {
    const result = run(from, to);
    assert.equal(result.status, 1, to);
    assert.match(result.stderr, /날짜 형식 오류\(창1 to\)/);
  }
  const ok = run('2026-02-28', '2026-02-28');
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /1\/1/);
});
