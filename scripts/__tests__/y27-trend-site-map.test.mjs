// node --test scripts/__tests__/y27-trend-site-map.test.mjs — 2026-12-25 스크립트 점검에서 고친 곳 (scripts-10)
// 오프라인: 저장소 파일과 임시 폴더만 읽는다.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { metadataTitle, walkRoutes } from "../trend-radar/lib/site-map.mjs";
import { parseArgs, UsageError } from "../trend-radar/run.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const AUTOADS = join(ROOT, "scripts", "verify-autoads-paths.mjs");

test("페이지 제목은 metadata 에서만 읽고 본문 카드 제목은 쓰지 않는다", () => {
  const card = 'const CARDS = [{ title: "카드 제목" }];\n';
  assert.equal(metadataTitle(`${card}export default function P() {}`), "");
  assert.equal(metadataTitle(`${card}export const metadata: Metadata = buildPageMetadata({\n  // title: "옛 제목"\n  title: "새 제목, 둘째",\n});\n`), "새 제목, 둘째");
  assert.equal(metadataTitle(`export const metadata = {\n  path: "/x",\n};\n${card}`), "");
  assert.equal(metadataTitle('export const metadata = {\r\n  title: { template: "%s | 사이트", default: "기본 제목" },\r\n};\r\n'), "기본 제목");
});

test("상수·조건식·도우미 함수·계산값이 든 제목도 읽는다", () => {
  const meta = "export const metadata: Metadata = {\n  ...buildPageMetadata({\n    title: PAGE_TITLE,\n  }),\n};\n";
  assert.equal(metadataTitle(`const PAGE_TITLE = "회사 성과급 계산기";\n${meta}`), "회사 성과급 계산기");
  assert.equal(metadataTitle(`const PAGE_TITLE = OK\n  ? \`확정 \${man(1)}만원\`\n  : "예상";\n${meta}`), "확정 만원");
  assert.equal(metadataTitle(`import { PAGE_TITLE } from "./t";\n${meta}`), "");
  assert.equal(metadataTitle('const T = "인상 계산기";\nexport const metadata = buildPageMetadata({\n  title: `${T} 2027 — 요율`,\n});\n'), "인상 계산기 2027 — 요율");
  assert.equal(metadataTitle('export const metadata = buildToolMetadata({\n  name: "연차 계산기",\n});\n'), "연차 계산기");
  assert.equal(metadataTitle('export const metadata = buildPageMetadata({\n  title: yearEndLeadTitle("체크리스트", "점검표"),\n});\n'), "연말정산 체크리스트");
});

test("실제 페이지: 허브와 봉급표 쪽이 자기 제목으로 색인된다", () => {
  const titles = new Map(walkRoutes(ROOT).map((r) => [r.route, r.title]));
  assert.match(titles.get("/teacher-pay-2027"), /교사 봉급표/); // 종전에는 본문 카드 '공무원보수위원회 권고 — 완료'
  assert.match(titles.get("/year-end-tax-2027"), /연말정산.*2027/); // 종전에는 빈 제목. 연도는 상수라 주소에서 붙인다
  assert.match(titles.get("/calc/samsung-bonus"), /성과급 계산기/);
  assert.match(titles.get("/tools/finance/bonus"), /성과급/);
  const empty = [...titles].filter(([, t]) => !t).map(([r]) => r);
  assert.ok(empty.length <= 10, `제목 없는 정적 페이지 ${empty.length}곳: ${empty.join(", ")}`);
});

test("레이더 --today: 달력에 없는 날짜는 사용법 오류", () => {
  for (const bad of ["2026-02-31", "2027-02-29", "2026-13-01", "2026-1-1"]) assert.throws(() => parseArgs(["--fixtures", "--today", bad]), UsageError, bad);
  assert.equal(parseArgs(["--fixtures", "--today", "2028-02-29"]).today, "2028-02-29");
});

test("자동광고 경로 게이트: 옵션 값이 빠지면 다른 빌드를 검사하지 않고 실패한다", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "autoads-args-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, "server", "app"), { recursive: true });
  const baseline = join(dir, "baseline.json");
  const run = (...args) => spawnSync(process.execPath, [AUTOADS, ...args], { encoding: "utf8" });
  for (const args of [["--next-dir"], ["--next-dir", ""], ["--next-dir", "--update"], ["--baseline"]]) {
    const r = run(...args);
    assert.equal(r.status, 1, args.join(" "));
    assert.match(r.stderr, /값이 없습니다/);
  }
  const empty = run("--next-dir", dir, "--baseline", baseline, "--update", "--pages", ",");
  assert.equal(empty.status, 1);
  assert.match(empty.stderr, /--pages 에 페이지가 없습니다/);
  assert.ok(!existsSync(baseline)); // 빈 기준선을 쓰지 않는다
});
