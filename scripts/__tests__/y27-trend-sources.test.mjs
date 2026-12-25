// node --test scripts/__tests__/y27-trend-sources.test.mjs — 2026-12-25 스크립트 점검에서 고친 곳 (scripts-09)
// 오프라인: 가짜 fetch·임시 폴더만 쓴다. 운영 사이트·외부 사이트에 요청하지 않는다.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import * as scan from "../trend-publish/secret-scan.mjs";
import { hasGuideUrl, hasMarker } from "../trend-publish/verify-prod.mjs";
import { parseRss } from "../trend-radar/lib/parse.mjs";
import { evaluate, parseRobots, selectRules } from "../trend-radar/lib/robots.mjs";
import { calendarMatch, upcomingEvents } from "../trend-radar/lib/score.mjs";
import { isTargetStatute, runLawDrf } from "../trend-radar/lib/lawdrf.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const TP = join(ROOT, "scripts", "trend-publish");
const tmp = (p) => mkdtempSync(join(tmpdir(), p));
const cleanup = (...dirs) => dirs.forEach((d) => rmSync(d, { recursive: true, force: true }));
// 키 모양 문자열은 실행 중에 조립한다(이 파일 원문이 secret-scan 에 걸리지 않게)
const OC = ["O", "C="].join("");
const HEX40 = "b".repeat(40);

test("publish-approved 도 파일럿 판정의 마지막 기록만 본다", () => {
  const src = readFileSync(join(TP, "publish-approved.mjs"), "utf8");
  assert.match(src, /pilotVerdictOf\(decisions\)/);
  assert.doesNotMatch(src, /pilot-verdict/);
});

test("review-ack: 사유 없는 --halt 는 점검 기록으로 넘어가지 않는다", () => {
  const home = tmp("y27-ack-");
  try {
    const ok = ["--days", "7", "--gsc-manual-actions", "none", "--adsense-policy", "none", "--naver-notice", "none", "--clicks", "ok"];
    for (const args of [[...ok, "--trend-home", home, "--halt"], ["--halt", ...ok, "--trend-home", home]]) {
      const r = spawnSync(process.execPath, [join(TP, "review-ack.mjs"), ...args], { encoding: "utf8" });
      assert.equal(r.status, 2, r.stderr);
      assert.ok(!existsSync(join(home, "REVIEWED_UNTIL")) && !existsSync(join(home, "HALT")));
    }
  } finally {
    cleanup(home);
  }
});

test("secret-scan: '++' 로 시작하는 추가 줄과 바뀐 & 뒤의 OC 도 잡는다", () => {
  const diff = ["diff --git a/x.ts b/x.ts", "--- a/x.ts", "+++ b/x.ts", "@@ -0,0 +1,2 @@", `+++ ${HEX40}`, "+plain", "diff --git a/y.ts b/y.ts", "--- a/y.ts", "+++ b/y.ts", "@@ -1 +1 @@", "-old", "+new", ""].join("\n");
  const files = scan.addedLinesByFile(diff);
  assert.deepEqual([...files.keys()], ["x.ts", "y.ts"]);
  assert.equal(files.get("x.ts"), `++ ${HEX40}\nplain\n`);
  assert.equal(files.get("y.ts"), "new\n");
  for (const amp of ["?", "&", "&amp;", "\\u0026"]) {
    assert.equal(scan.scanText(`https://www.law.go.kr/DRF/x${amp}${OC}someone`, { file: "a.html", keyedOnly: true })[0]?.rule, "law-oc", amp);
    assert.deepEqual(scan.scanText(`x${amp}${OC}test`, { file: "scripts/__tests__/a.test.mjs" }), [], amp);
  }
});

test("secret-scan: JSON 에서 바뀐 & 뒤의 DART·공공데이터 키도 잡고, 압축 번들의 속성 대입은 그대로 넘긴다", () => {
  const value = "Zz9".repeat(5);
  for (const [name, rule] of [["crtfc_" + "key", "keyed-param"], ["au" + "th", "keyed-param"], ["service" + "Key", "service-key"]]) {
    for (const amp of ["?", "&", "&amp;", "\\u0026"]) {
      assert.deepEqual(scan.scanText(`https://a.go.kr/x${amp}${name}=${value}`, { file: "a.json", keyedOnly: true }).map((h) => h.rule), [rule], `${amp}${name}`);
    }
  }
  assert.deepEqual(scan.scanText(`w.${"au" + "th"}=[u.username,u.password]`, { file: "a.js", keyedOnly: true }), []);
});

test("secret-scan: 한글 이름의 새 파일도 건너뛰지 않는다", () => {
  const repo = tmp("y27-scan-");
  try {
    const g = (...a) => execFileSync("git", ["-C", repo, ...a], { stdio: "ignore" });
    g("init", "-q");
    g("config", "user.email", "t@example.com");
    g("config", "user.name", "t");
    g("commit", "-q", "--allow-empty", "-m", "base");
    writeFileSync(join(repo, "메모 1.txt"), `k=${HEX40}\n`);
    const hits = () => scan.runScan({ repo, base: "HEAD", includeNext: false, env: {} });
    assert.deepEqual(hits().map((h) => [h.file, h.rule]), [["메모 1.txt", "hex40"]]);
    g("add", ".");
    assert.deepEqual(hits().map((h) => [h.file, h.rule]), [["메모 1.txt", "hex40"]]);
  } finally {
    cleanup(repo);
  }
});

test("verify-prod: 엔티티로 바뀐 제목은 찾고, 더 긴 slug 의 주소는 같은 글로 보지 않는다", () => {
  assert.equal(hasMarker("<h1>&#x27;2027&#x27; 요율 &amp; 상한</h1>", "'2027' 요율 & 상한"), true);
  assert.equal(hasMarker("<h1>다른 글</h1>", "'2027' 요율"), false);
  assert.equal(hasGuideUrl("<loc>https://www.moneysalary.com/guides/a-2027</loc>", "a-2027"), true);
  assert.equal(hasGuideUrl("<loc>https://www.moneysalary.com/guides/a-2027-plan</loc>", "a-2027"), false);
});

test("RSS: https 절대 주소가 아닌 항목 한 건이 나머지를 막지 않는다", () => {
  const item = (link) => `<item><title>최저임금 고시</title><link>${link}</link><pubDate>2026-12-24 09:00:00</pubDate></item>`;
  const xml = `<rss>${["/board/1", "http://example.com/a", "http://www.moel.go.kr/b"].map(item).join("")}</rss>`;
  assert.deepEqual(parseRss(xml).map((x) => x.link), ["https://www.moel.go.kr/b"]);
});

test("robots: 규칙에 이모지가 있어도 판정이 멈추지 않는다", () => {
  const rules = selectRules(parseRobots("User-agent: *\nDisallow: /😀\nDisallow: /x\n"));
  assert.equal(evaluate(rules, "/x").allowed, false);
  assert.equal(evaluate(rules, new URL("https://a.go.kr/😀").pathname).allowed, false);
  assert.equal(evaluate(rules, "/y").allowed, true);
});

test("공식 일정: 2027년 금통위 8회와 간소화 서비스 개통일이 점수·보고서에 잡힌다", () => {
  const { events } = JSON.parse(readFileSync(join(ROOT, "scripts/trend-radar/calendar-events.json"), "utf8"));
  assert.equal(calendarMatch("bok-base-rate", "2027-01-14", events).id, "bok-policy-rate-2027");
  assert.equal(events.find((e) => e.id === "bok-policy-rate-2027").dates.length, 8);
  assert.equal(calendarMatch("year-end-tax", "2027-01-15", events).id, "year-end-tax-simplified-2027");
  assert.deepEqual(upcomingEvents("2027-01-02", events, 14).map((e) => e.start), ["2027-01-14", "2027-01-15"]);
});

test("법령 감시: 보험료징수법·종부세법도 보고, 100건을 넘으면 못 본 것이 있다고 알린다", async () => {
  for (const n of ["고용보험 및 산업재해보상보험의 보험료징수 등에 관한 법률 시행령", "종합부동산세법 시행령", "노인장기요양보험법 시행령", "공무원수당 등에 관한 규정"]) assert.ok(isTargetStatute(n), n);
  const run = (total) =>
    runLawDrf({ http: { get: async () => ({ status: 200, text: `<LawSearch><totalCnt>${total}</totalCnt></LawSearch>`, ms: 1 }) }, env: { LAW_OC: "test" }, today: "2026-12-25", siteIndex: null });
  assert.match((await run(260)).note, /전체 260건 중 최근 100건만 확인/);
  assert.doesNotMatch((await run(100)).note, /전체/);
});

test("출처 스냅숏: RSS 도 다른 호스트나 robots 가 막은 곳으로 옮겨지면 쓰지 않는다", () => {
  const code = `
    import * as mod from "./scripts/trend-publish/source-snapshot.ts";
    const { snapshotSource } = mod.default ?? mod;
    import { mkdtempSync, rmSync } from "node:fs";
    import { tmpdir } from "node:os";
    import { join } from "node:path";
    const home = mkdtempSync(join(tmpdir(), "y27-rss-"));
    const url = "https://www.mohw.go.kr/board.es?mid=a10503000000&bid=0027&act=view&list_no=1";
    const fromRss = "https://www.mohw.go.kr/rss/board.es?mid=a10503000000&bid=0027";
    const body = "<rss><item><title>가</title><link>" + url + "</link><description>나</description></item></rss>";
    const go = (finalUrl) => snapshotSource({ url, fromRss, outDir: join(home, "s"), trendHome: home },
      { robotsAllowed: async (u) => !u.includes("/blocked"), fetchText: async () => ({ status: 200, finalUrl, body }) }).then((r) => r.text, (e) => e.constructor.name + " " + e.message);
    const out = [await go(fromRss), await go("https://example.com/rss"), await go("https://www.mohw.go.kr/blocked/rss")];
    rmSync(home, { recursive: true, force: true });
    console.log(JSON.stringify(out));`;
  const r = spawnSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", code], { cwd: ROOT, encoding: "utf8", timeout: 60_000 });
  assert.equal(r.status, 0, r.stderr);
  const [ok, other, blocked] = JSON.parse(r.stdout);
  assert.equal(ok, "가\n나");
  assert.match(other, /^PolicyError .*다른 호스트/);
  assert.match(blocked, /^PolicyError .*robots/);
});

test("출처 스냅숏: 리디렉트 도착지도 robots 를 지키고, 잘못된 문자 번호로 멈추지 않는다", () => {
  const code = `
    import * as mod from "./scripts/trend-publish/source-snapshot.ts";
    const { snapshotSource, decodeEntities } = mod.default ?? mod;
    import { mkdtempSync, rmSync } from "node:fs";
    import { tmpdir } from "node:os";
    import { join } from "node:path";
    const home = mkdtempSync(join(tmpdir(), "y27-snap-"));
    const net = (finalUrl) => ({ robotsAllowed: async (u) => !u.includes("/blocked"), fetchText: async () => ({ status: 200, finalUrl, body: "<p>3.6&ndash;3.9% &#x110000;</p>" }) });
    const url = "https://www.moel.go.kr/a";
    const go = (f) => snapshotSource({ url, outDir: join(home, "s"), trendHome: home }, net(f)).then((r) => r.text, (e) => e.constructor.name + " " + e.message);
    const out = [await go(url), await go("https://www.moel.go.kr/blocked/b"), decodeEntities("&#44032;")];
    rmSync(home, { recursive: true, force: true });
    console.log(JSON.stringify(out));`;
  const r = spawnSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", code], { cwd: ROOT, encoding: "utf8", timeout: 60_000 });
  assert.equal(r.status, 0, r.stderr);
  const [ok, blocked, ga] = JSON.parse(r.stdout);
  assert.equal(ok, "3.6–3.9% &#x110000;");
  assert.match(blocked, /^PolicyError .*리디렉트 도착지/);
  assert.equal(ga, "가");
});
