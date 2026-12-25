// 2026-12-25 자료 도구 점검에서 고친 것의 회귀 시험 — 네트워크 0회.
//  · fact-sentinel/facts.json   한국은행 기준금리 3.25%(2026-11-26~)
//  · dart-etl.mjs               시스템 점검 응답을 "공시 없음"으로 저장하지 않기, --force 이어받기, 지난해 응답 보존
//  · check-worker-size.mjs      빈 폴더를 통과시키지 않기
//  · cf-purge-after-deploy.mjs  빈 설정값을 0 으로 읽지 않기
// 실행: node --test scripts/__tests__/y27-data-tools.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { readCanonical, resolveFacts } from "../fact-sentinel/lib/canonical.mjs";
import { main as purgeMain } from "../cf-purge-after-deploy.mjs";

const SCRIPTS = fileURLToPath(new URL("..", import.meta.url));
const REPO = join(SCRIPTS, "..");
const json = (file) => JSON.parse(readFileSync(file, "utf8"));

test("facts.json: 기준금리는 2026-11-26 부터 3.25%, 그 전 값은 과거값으로 남는다", () => {
  const canonical = readCanonical((rel) => readFileSync(join(REPO, rel), "utf8"));
  const facts = resolveFacts(json(join(SCRIPTS, "fact-sentinel", "facts.json")), canonical, "2026-12-25");
  const bok = facts.find((f) => f.id === "bok-base-rate");
  assert.deepEqual([bok.current.raw, bok.current.since], ["3.25", "2026-11-26"]);
  assert.deepEqual(bok.old[0], { value: 3, from: "2026-08-27", to: "2026-11-25" });
  // 과거 기간은 빈 날 없이 이어진다 — 한 칸이라도 비면 옛 값의 시점을 판정할 수 없다
  let next = bok.current.since;
  for (const o of bok.old) {
    assert.equal(new Date(Date.parse(`${o.to}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10), next);
    next = o.from;
  }
});

/** dart-etl.mjs 를 임시 폴더에 옮겨 가짜 응답으로 실행한다(캐시·산출물이 모두 임시 폴더 안에 생긴다). */
function dartSandbox(t) {
  const root = mkdtempSync(join(tmpdir(), "dart-etl-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const cache = join(root, "scripts", ".dart-cache");
  mkdirSync(join(root, "scripts", "lib"), { recursive: true });
  mkdirSync(join(cache, "emp"), { recursive: true });
  mkdirSync(join(cache, "company"), { recursive: true });
  copyFileSync(join(SCRIPTS, "dart-etl.mjs"), join(root, "scripts", "dart-etl.mjs"));
  copyFileSync(join(SCRIPTS, "lib", "dart-rows.mjs"), join(root, "scripts", "lib", "dart-rows.mjs"));
  const fake = join(root, "fake-fetch.mjs");
  writeFileSync(
    fake,
    `import { appendFileSync } from "node:fs";
const plan = JSON.parse(process.env.FAKE_DART);
globalThis.fetch = async (url) => {
  const u = new URL(url);
  const name = u.pathname.split("/").at(-1);
  const corp = u.searchParams.get("corp_code");
  const year = u.searchParams.get("bsns_year");
  appendFileSync(process.env.FAKE_LOG, [name, corp, year ?? ""].join(" ") + "\\n");
  if (name === "company.json") return Response.json({ status: "000", induty_code: "264" });
  const status = plan[corp + ":" + year] ?? "013";
  return Response.json(status === "000"
    ? { status, list: [{ rcept_no: "R" + year, sm: "100", fyer_salary_totamt: "8,000,000,000", jan_salary_am: "80,000,000", avrg_cnwk_sdytrn: "10" }] }
    : { status, message: "가짜 응답" });
};
`
  );
  let runs = 0;
  return {
    cache,
    corps: (list) => writeFileSync(join(cache, "corpCode.json"), JSON.stringify({ entries: list.map((corpCode) => ({ corpCode, corpName: corpCode, stockCode: "000000" })), unlisted: [] })),
    run: (args, plan) => {
      const logFile = join(root, `calls-${++runs}.txt`);
      writeFileSync(logFile, "");
      const r = spawnSync(process.execPath, ["--import", pathToFileURL(fake).href, join(root, "scripts", "dart-etl.mjs"), ...args], {
        encoding: "utf8",
        env: { ...process.env, DART_API_KEY: "0".repeat(8), FAKE_DART: JSON.stringify(plan), FAKE_LOG: logFile },
      });
      return { ...r, calls: readFileSync(logFile, "utf8").trim().split("\n").filter(Boolean) };
    },
  };
}

test("dart-etl fetch --force: 지난해 응답을 이력으로 남기고, 실패한 곳만 이어서 받는다", (t) => {
  const box = dartSandbox(t);
  box.corps(["A1", "B2"]);
  const old = JSON.stringify({ year: 2025, list: [{ rcept_no: "R2025" }] });
  for (const id of ["A1", "B2"]) {
    writeFileSync(join(box.cache, "emp", `${id}.json`), old);
    writeFileSync(join(box.cache, "company", `${id}.json`), "{}");
  }

  // --force 가 없으면 한 곳도 새로 받지 않는다 — 그 사실을 알려 준다
  const plain = box.run(["fetch", "--year", "2026"], {});
  assert.equal(plain.status, 0, plain.stdout + plain.stderr);
  assert.deepEqual(plain.calls, []);
  assert.match(plain.stdout, /--force 를 붙이세요/);

  // B2 는 시스템 점검(800) — 데이터 없음으로 저장하지 않고 옛 파일을 지킨다
  const first = box.run(["fetch", "--year", "2026", "--force"], { "A1:2026": "000", "B2:2026": "800" });
  assert.equal(first.status, 3, "받지 못한 곳이 있으면 성공(0)으로 끝나지 않는다: " + first.stdout + first.stderr);
  assert.equal(json(join(box.cache, "emp", "A1.json")).year, 2026);
  assert.equal(readFileSync(join(box.cache, "emp-hist", "2025", "A1.json"), "utf8"), old);
  assert.equal(readFileSync(join(box.cache, "emp", "B2.json"), "utf8"), old);
  assert.match(first.stdout, /API 상태 800/);
  assert.match(first.stdout, /err 1/);

  // 같은 명령을 다시 — A1 은 건너뛰고 B2 만 받는다. 다 받으면 이어받기 기록을 지운다
  const second = box.run(["fetch", "--year", "2026", "--force"], { "A1:2026": "000", "B2:2026": "000" });
  assert.equal(second.status, 0, second.stdout + second.stderr);
  assert.deepEqual(second.calls, ["empSttus.json B2 2026"]);
  assert.equal(json(join(box.cache, "emp", "B2.json")).year, 2026);
  assert.equal(existsSync(join(box.cache, "force-run-emp-2026.json")), false);
});

test("dart-etl fetch --force: 쓰다가 끊겨 깨진 캐시 파일이 있어도 그 회사를 다시 받는다", (t) => {
  const box = dartSandbox(t);
  box.corps(["D4"]);
  writeFileSync(join(box.cache, "emp", "D4.json"), '{"year":2025,"li');
  writeFileSync(join(box.cache, "force-run-emp-2026.json"), "");
  const r = box.run(["fetch", "--year", "2026", "--force"], { "D4:2026": "000" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(json(join(box.cache, "emp", "D4.json")).year, 2026);
  assert.equal(existsSync(join(box.cache, "emp-hist")), false);
});

test("dart-etl emit: 이력 폴더가 늘어도 과년도는 최신 2개년만 싣는다(광고 위 추이 표의 행 수 유지)", (t) => {
  const box = dartSandbox(t);
  box.corps(["E5"]);
  const year = new Date().getFullYear() - 1;
  const body = (y) => JSON.stringify({ year: y, list: [{ rcept_no: `R${y}`, sm: "100", fyer_salary_totamt: "8,000,000,000", jan_salary_am: "80,000,000" }] });
  writeFileSync(join(box.cache, "emp", "E5.json"), body(year));
  for (const y of [year - 1, year - 2, year - 3]) {
    mkdirSync(join(box.cache, "emp-hist", String(y)), { recursive: true });
    writeFileSync(join(box.cache, "emp-hist", String(y), "E5.json"), body(y));
  }
  const r = box.run(["emit"], {});
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const out = readFileSync(join(box.cache, "..", "..", "src", "data", "dart", "dartDisclosed.ts"), "utf8");
  const [row] = JSON.parse(out.slice(out.indexOf("= [") + 2, out.lastIndexOf("];") + 1));
  assert.equal(row.fiscalYear, String(year));
  assert.deepEqual(row.history.map((h) => h.fiscalYear), [String(year - 1), String(year - 2)]);
});

test("dart-etl: 조회된 데이터 없음(013)만 빈 응답으로 저장하고, 키·IP 오류와 잘못된 연도는 멈춘다", (t) => {
  const box = dartSandbox(t);
  box.corps(["C3"]);
  const none = box.run(["fetch", "--year", "2026"], {});
  assert.equal(none.status, 0, none.stdout + none.stderr);
  assert.deepEqual(none.calls, ["company.json C3 ", "empSttus.json C3 2026", "empSttus.json C3 2025"]);
  assert.deepEqual(json(join(box.cache, "emp", "C3.json")), { year: null, list: [] });

  const ip = box.run(["fetch-hist", "--year", "2024"], { "C3:2024": "012" });
  assert.equal(ip.status, 1);
  assert.match(ip.stdout, /키·접근 오류\(012\)/);
  assert.equal(existsSync(join(box.cache, "emp-hist", "2024", "C3.json")), false);

  for (const args of [["fetch", "--year"], ["fetch", "--year", "26"], ["fetch", "--year", "--force"]]) {
    const bad = box.run(args, {});
    assert.equal(bad.status, 1, args.join(" "));
    assert.deepEqual(bad.calls, []);
  }
});

test("dart-etl: 따옴표 없는 별칭 키(hmm 등)도 매칭 후보에 쓴다", () => {
  const source = readFileSync(join(SCRIPTS, "dart-etl.mjs"), "utf8");
  const aRe = new RegExp(source.match(/const aRe = \/(.+)\/g;/)[1], "g");
  const aliases = readFileSync(join(REPO, "src", "data", "companyAliases.ts"), "utf8");
  const found = new Map([...aliases.matchAll(aRe)].map((m) => [m[1], m[2]]));
  assert.match(found.get("hmm") ?? "", /현대상선/);
  assert.match(found.get("sk-cc") ?? "", /SK씨앤씨/);
});

test("check-worker-size: 잴 파일이 없는 폴더는 통과가 아니라 실패다", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "worker-size-empty-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, "nop-build-log.json"), "{}");
  const r = spawnSync(process.execPath, [join(SCRIPTS, "check-worker-size.mjs"), dir], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /잴 파일이 없습니다/);
});

test("cf-purge: 빈 문자열 설정은 기본값(25분)으로 읽는다 — 0분으로 읽어 바로 실패하지 않는다", async (t) => {
  const lines = [];
  t.mock.method(console, "log", (line) => lines.splice(lines.length, 0, String(line)));
  t.mock.method(globalThis, "fetch", async () => Response.json({ success: false, errors: [{ code: 10000 }] }, { status: 403 }));
  const env = { CF_API_TOKEN: "t", CF_ACCOUNT_ID: "a", CF_ZONE_ID: "z", GITHUB_SHA: "abcdef1234567", CF_PURGE_TIMEOUT_MINUTES: "", CF_PURGE_POLL_SECONDS: "", CF_PURGE_SETTLE_SECONDS: "" };
  assert.equal(await purgeMain(env), 1);
  assert.ok(lines.some((l) => l.includes("최대 25분")), lines.join("\n"));
});
