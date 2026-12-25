// 2026-12-25 운영 도구 정정 — 네트워크 없음(가짜 fetch · 임시 파일만).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { computeRefreshDue } from "../fact-sentinel/lib/report.mjs";
import qaHttp from "../lib/qa-production-http.cjs";

const REPO = fileURLToPath(new URL("../..", import.meta.url));
const read = (rel) => readFileSync(join(REPO, rel), "utf8").replace(/\r\n/g, "\n");
const tmp = mkdtempSync(join(tmpdir(), "y27-ops-"));
after(() => rmSync(tmp, { recursive: true, force: true }));

test("gsc-snipe: 영어 화면 내보내기(Top queries)도 읽는다", () => {
  const csv = join(tmp, "queries.csv");
  writeFileSync(csv, "Top queries,Clicks,Impressions,CTR,Position\nsynthetic query,1,200,0.5%,9\n");
  const r = spawnSync(process.execPath, ["scripts/gsc-snipe.mjs", csv], { cwd: REPO, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /\| synthetic query \| 200 \| 1 \| 0\.5% \| 9\.0 \|/);
  assert.match(r.stdout, /동결기\(11\/1~1\/31\)에는 새 URL 0개/);
});

test("health-check: 정리 Worker 상태를 GET 1회로 보고, 그 주소는 안전 규칙을 통과한다", () => {
  const src = read("scripts/health-check.mjs");
  const path = "/api/participation/summary?target=samsung_bonus";
  assert.equal(src.split(path).length - 1, 1);
  assert.ok(src.includes(`["${path}", 200, '"ok":true',`));
  assert.equal(qaHttp.assertProductionQaTarget(`https://www.moneysalary.com${path}`), `https://www.moneysalary.com${path}`);
});

/** 시세 스냅숏을 가짜 응답으로 --dry-run */
function snapshot(body) {
  const stub = `globalThis.fetch = async () => new Response(${JSON.stringify(JSON.stringify(body))}, { status: 200 });`;
  return spawnSync(process.execPath, ["--import", "tsx", "--import",
    `data:text/javascript;base64,${Buffer.from(stub).toString("base64")}`,
    "scripts/fetch-market-snapshot.ts", "--sample", "--dry-run"], { cwd: REPO, encoding: "utf8", timeout: 20000 });
}

test("시세 스냅숏: 응답 속 오류 코드는 그대로 알리고, '데이터 없음'만 앞달로 넘어간다", () => {
  const before = readFileSync(join(REPO, "src/data/marketSnapshot.json"));
  const denied = snapshot({ RESULT: { CODE: "ERROR-290", MESSAGE: "synthetic" } });
  assert.equal(denied.status, 1, denied.stderr);
  assert.match(denied.stderr, /응답 코드 ERROR-290/);
  const empty = snapshot({ RESULT: { CODE: "INFO-200", MESSAGE: "synthetic" } });
  assert.equal(empty.status, 1, empty.stderr);
  assert.match(empty.stderr, /최근 3개월 안에 R-ONE 중위가격 발표월이 없다/);
  assert.deepEqual(readFileSync(join(REPO, "src/data/marketSnapshot.json")), before);
});

test("갱신 슬롯: 실제 발표 시기(하반기 TAI 12/22 · OPI 확정 1/16)에 창이 열려 있다", () => {
  const { slots } = JSON.parse(read("scripts/fact-sentinel/refresh-slots.json"));
  const noDocs = () => {
    throw new Error("문서 확인은 fact-sentinel.test.mjs 가 한다");
  };
  const open = (day) => computeRefreshDue(slots, day, noDocs).filter((s) => s.status === "진행 중").map((s) => s.id);
  assert.ok(open("2026-12-22").includes("samsung-tai-h2"));
  for (const day of ["2026-12-30", "2027-01-16"]) assert.ok(open(day).includes("samsung-opi"), day);
  assert.ok(open("2027-01-15").includes("hometax-simplified"));
  assert.ok(open("2027-02-05").includes("sk-hynix-ps"));
  assert.ok(open("2027-07-06").includes("samsung-tai-h1"));
});
