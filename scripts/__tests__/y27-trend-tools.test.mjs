// node --test scripts/__tests__/y27-trend-tools.test.mjs — 2026-12-25 스크립트 점검에서 고친 곳 (scripts-08)
// 오프라인: 가짜 실행기와 임시 폴더만 쓴다. 네트워크·빌드·git 저장소를 건드리지 않는다.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import * as daily from "../trend-publish/daily.mjs";
import { main as heavyMain } from "../trend-publish/heavy.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const TP = join(ROOT, "scripts", "trend-publish");
const tmp = (p) => mkdtempSync(join(tmpdir(), p));
const cleanup = (...dirs) => dirs.forEach((d) => rmSync(d, { recursive: true, force: true }));
const tsx = (args, cwd = ROOT) => spawnSync(process.execPath, ["--import", "tsx", ...args], { cwd, encoding: "utf8", timeout: 60_000 });

test("파일럿 판정은 마지막 기록만 효력이 있다", () => {
  const v = (value) => ({ decision: "pilot-verdict", value });
  assert.equal(daily.pilotVerdictOf([]), false);
  assert.equal(daily.pilotVerdictOf([v("continue"), { slug: "a", decision: "keep" }]), true);
  assert.equal(daily.pilotVerdictOf([v("continue"), v("halt")]), false);
  assert.equal(daily.pilotVerdictOf([v("halt"), v("continue")]), true);
  // gate.ts 가 따로 글자를 찾지 않고 같은 함수를 쓴다 — 칸 순서가 다른 줄도 같은 판정
  assert.match(readFileSync(join(TP, "gate.ts"), "utf8"), /pilotVerdictOf\(readJsonl\(/);
});

test("없는 달·날짜는 오류로 멈추지 않고 틀린 날짜로 본다", () => {
  assert.equal(daily.isIsoDate("2026-12-31"), true);
  for (const bad of ["2026-13-45", "2026-02-30", "", null]) assert.equal(daily.isIsoDate(bad), false, String(bad));
  assert.equal(daily.reviewedUntilState("2026-10-13", "2026-13-01").valid, false);
});

test("daily finish: 같은 이름의 브랜치가 이미 있으면 커밋·카드·보관본을 만들지 않는다", async () => {
  const wt = tmp("y27-wt-");
  const home = tmp("y27-home-");
  try {
    for (const f of ["scripts/trend-publish/calendar.json", "scripts/trend-publish/config.json", "src/lib/trendBriefs/types.ts"]) {
      mkdirSync(dirname(join(wt, f)), { recursive: true });
      copyFileSync(join(ROOT, f), join(wt, f));
    }
    writeFileSync(join(wt, "scripts/trend-publish/ledger.json"), "[]");
    writeFileSync(join(home, "PUBLISH_ENABLED"), "");
    writeFileSync(join(home, "REVIEWED_UNTIL"), "2026-10-20");
    mkdirSync(join(home, "state"));
    writeFileSync(join(home, "state/2026-10-13.json"), JSON.stringify({ mode: "PROPOSE", originSha: "base1234", snapDir: join(home, "snapshots") }));
    writeFileSync(join(home, "state/2026-10-13-candidate.json"), JSON.stringify({ route: "new-brief" }));
    const draftPath = join(home, "draft.json");
    writeFileSync(draftPath, JSON.stringify({ slug: "brief-a", title: "t", sources: [] }));
    const calls = [];
    let rendered = false;
    const run = async (cmd, args) => {
      const line = [cmd, ...args].join(" ");
      calls.push(line);
      if (line.includes("render.ts")) rendered = true;
      const ok = (stdout = "") => ({ code: 0, stdout, stderr: "" });
      if (cmd !== "git") return ok();
      if (args.includes("-b")) return { code: 128, stdout: "", stderr: "already exists" };
      if (args.includes("status")) return ok(rendered ? " M src/lib/guides/trend-briefs.ts\n" : "");
      if (args.includes("--git-dir")) return ok("C:/repo/.git/worktrees/trend-wt\n");
      if (args.includes("--git-common-dir")) return ok("C:/repo/.git\n");
      return ok(args.includes("rev-parse") ? "base1234\n" : "");
    };
    const r = await daily.finish({ allowAnyWorktree: true, trendHome: home, worktree: wt, today: "2026-10-13", draft: draftPath },
      { run, now: () => new Date("2026-10-13T01:00:00Z"), log: () => {} });
    assert.equal(r.status, "error", r.reason);
    assert.match(r.reason, /trend\/2026-10-13-brief-a/);
    assert.ok(!calls.some((c) => / commit | add -- /.test(c)), calls.join("\n"));
    assert.ok(calls.some((c) => c.includes("reset --hard base1234")));
    assert.ok(!existsSync(join(home, "cards/2026-10-13-brief-a.md")) && !existsSync(join(home, "drafts/brief-a.json")));
  } finally {
    cleanup(wt, home);
  }
});

test("decide: 노출·클릭 수가 빈 값이나 글자면 기록하지 않는다", () => {
  const wt = tmp("y27-wt-");
  const home = tmp("y27-home-");
  try {
    mkdirSync(join(wt, "scripts/trend-publish"), { recursive: true });
    writeFileSync(join(wt, "scripts/trend-publish/ledger.json"), JSON.stringify([{ slug: "a", publishedDate: "2026-10-13", status: "live" }]));
    const go = (...extra) => spawnSync(process.execPath, [join(TP, "decide.mjs"), "--slug", "a", "--decision", "keep", "--at", "d28", "--trend-home", home, "--worktree", wt, ...extra], { encoding: "utf8" });
    for (const bad of ["", "abc", "-1"]) assert.equal(go("--gsc-impr", bad, "--naver-clicks", "0").status, 2, bad);
    assert.equal(go("--gsc-impr", "3", "--naver-clicks", "0", "--today", "2026-13-01").status, 2);
    assert.ok(!existsSync(join(home, "decisions.jsonl")) && !existsSync(join(home, "HALT")));
    assert.equal(go("--gsc-impr", "3", "--naver-clicks", "0").status, 0);
    assert.equal(readFileSync(join(home, "decisions.jsonl"), "utf8").trim().split("\n").length, 1);
  } finally {
    cleanup(wt, home);
  }
});

test("heavy: 숫자가 아닌 메모리·대기 값은 검사를 끄지 않고 거부한다", async () => {
  const home = tmp("y27-home-");
  try {
    for (const flag of ["--min-free-mb", "--wait-min"]) {
      for (const bad of ["abc", "", "-1"]) {
        assert.equal(await heavyMain(["node", "heavy.mjs", "echo no", "--trend-home", home, flag, bad]), 2, `${flag} "${bad}"`);
      }
    }
    assert.ok(!existsSync(join(home, "logs")), "명령을 시작하지 않는다");
  } finally {
    cleanup(home);
  }
});

test("stale-status-scan: 읽은 파일이 없으면 통과가 아니라 종료 코드 2", () => {
  const empty = tmp("y27-empty-");
  try {
    const r = tsx(["scripts/stale-status-scan.ts", "--root", empty]);
    assert.equal(r.status, 2, r.stderr);
    assert.match(r.stderr, /0개/);
    assert.ok(!r.stdout.includes("발견 없음"));
  } finally {
    cleanup(empty);
  }
});

test("season-announce: diff 의 --event 는 파일 앞에 와도 되고, 경로 없는 --registry 는 거부한다", () => {
  const dir = tmp("y27-xml-");
  try {
    const xml = (day) => `<urlset><url><loc>https://www.moneysalary.com/year-end-tax</loc><lastmod>${day}</lastmod></url></urlset>`;
    const [a, b] = ["a.xml", "b.xml"].map((f) => join(dir, f));
    writeFileSync(a, xml("2026-11-01"));
    writeFileSync(b, xml("2026-12-01"));
    const first = tsx(["scripts/season-announce.ts", "diff", "--event", "E0", a, b]);
    const last = tsx(["scripts/season-announce.ts", "diff", a, b, "--event", "E0"]);
    assert.equal(first.status, 0, first.stderr);
    assert.equal(first.stdout, last.stdout);
    assert.match(first.stdout, /변경 1/);
    assert.equal(tsx(["scripts/season-announce.ts", "check", "--registry"]).status, 2);
  } finally {
    cleanup(dir);
  }
});
