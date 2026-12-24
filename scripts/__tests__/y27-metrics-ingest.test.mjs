// 콘솔 CSV 집계 도구(metrics-ingest.mjs) 회귀 검사 — 합성 CSV 와 임시 폴더만 쓴다(네트워크·저장소 쓰기 없음).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../metrics-ingest.mjs', import.meta.url));
const LOG = '| 날짜 | 창 | GA4 세션·소스 점유 | GSC 커버리지 | GSC 28일 블록 | AdSense | ex-mux 커버리지 | 비고 |\n|---|---|---|---|---|---|---|---|\n';
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });

function workspace(t) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'y27-metrics-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return (name, text) => { const file = path.join(dir, name); if (text !== undefined) writeFileSync(file, text, 'utf8'); return file; };
}

test('자가 점검이 통과한다', () => {
  const result = run('--selftest');
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('GA4 CSV: 빈 줄 뒤의 두 번째 표는 합산하지 않는다(CRLF·LF 모두)', t => {
  const file = workspace(t);
  const text = ['# 개요', '', '세션 소스/매체,세션수', 'naver / organic,70', '(direct) / (none),30', '', '일,세션수', '0,40', '1,60', ''];
  for (const newline of ['\n', '\r\n']) {
    const out = file('ga4.json');
    const result = run('ga4-sources', file('ga4.csv', text.join(newline)), '--out', out);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(readFileSync(out, 'utf8')).total, 100);
  }
  assert.equal(run('ga4-sources', file('ga4.csv'), file('ga4.csv')).status, 1, '둘째 파일을 조용히 버리지 않는다');
});

test('사유 축약: 소프트 404 와 401·403·4xx 차단을 404·robots 와 구분한다', t => {
  const file = workspace(t);
  const out = file('gsc.json'), log = file('log.md', LOG);
  const labels = rows => {
    assert.equal(run('gsc-coverage', file('issues.csv', '사유,소스,유효성 검사,페이지\n' + rows.map(([name, n]) => `${name},웹사이트,시작되지 않음,${n}`).join('\n')), '--out', out).status, 0);
    const result = run('log', '--date', '2026-12-25', '--gsc', out, '--file', log);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  assert.match(labels([['소프트 404', 9], ['찾을 수 없음(404)', 8], ['robots.txt에 의해 차단됨', 7]]), /사유: soft404 9·404 8·robots차단 7/);
  assert.match(labels([['승인되지 않은 요청(401)으로 인해 차단됨', 9], ['액세스 금지(403)로 인해 차단됨', 8], ['다른 4xx 문제로 인해 차단됨', 7]]),
    /사유: 차단\(401\) 9·차단\(403\) 8·차단\(4xx\) 7/);
});

test('깨진 퍼센트 인코딩 URL 이 있어도 섹션 집계가 멈추지 않는다', t => {
  const file = workspace(t), out = file('urls.json');
  const urls = file('urls.csv', 'URL,최종 크롤링\nhttps://www.moneysalary.com/bad/%E0%A4%A,2026-12-01\nhttps://www.moneysalary.com/salary-db/listed/000001,2026-12-01\n');
  const result = run('gsc-coverage', '--not-indexed', urls, '--section-total', '10', '--out', out);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(readFileSync(out, 'utf8')).section.notIndexed, 1);
});

test('서치콘솔 CSV: 빈 줄 뒤에 행이 남으면 색인률을 내지 않고 멈춘다', t => {
  const file = workspace(t), url = n => `https://www.moneysalary.com/salary-db/listed/00000${n},2026-12-01`;
  const indexed = file('indexed.csv', `URL,최종 크롤링\n${url(1)}\n\n`);
  assert.equal(run('gsc-coverage', '--indexed', indexed).status, 0, '끝의 빈 줄은 정상');
  for (const text of [`URL,최종 크롤링\n\n${url(2)}\n`, `URL,최종 크롤링\n${url(2)}\n\n${url(3)}\n`]) {
    const broken = file('broken.csv', text);
    for (const args of [['--indexed', indexed, '--not-indexed', broken], ['--indexed', broken], [broken]]) {
      const result = run('gsc-coverage', ...args);
      assert.equal(result.status, 1); assert.match(result.stderr, /1행이 더 있습니다/); assert.equal(result.stdout, '');
    }
  }
});

test('다른 작업 트리에 있는 저장소 로그에도 애드센스 수치를 쓰지 않는다', t => {
  const file = workspace(t), log = file('log.md', LOG), number = String(3);
  const args = ['log', '--date', '2026-12-25', '--adsense', number, '--file', log];
  assert.equal(run(...args).status, 0, '저장소 밖 로그는 허용');
  writeFileSync(log, LOG, 'utf8');
  mkdirSync(file('.git'));
  assert.equal(run(...args).status, 1); assert.equal(readFileSync(log, 'utf8'), LOG);
  assert.equal(run('log', '--date', '2026-12-25', '--adsense', '변화 없음', '--file', log).status, 0);
});

test('없는 날짜는 로그에 기록하지 않는다', t => {
  const file = workspace(t), log = file('log.md', LOG);
  for (const date of ['2026-02-29', '2026-11-31', '2026-13-01']) assert.equal(run('log', '--date', date, '--note', 'x', '--file', log).status, 1, date);
  assert.equal(readFileSync(log, 'utf8'), LOG);
  assert.equal(run('log', '--date', '2028-02-29', '--note', 'x', '--file', log).status, 0);
});
