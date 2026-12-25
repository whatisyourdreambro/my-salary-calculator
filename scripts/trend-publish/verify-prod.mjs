// scripts/trend-publish/verify-prod.mjs — 발행 후 운영 확인 (2026-09-26 R5 publisher)
//
// 사용: node scripts/trend-publish/verify-prod.mjs --slug <slug> --marker <제목> [--origin https://www.moneysalary.com]
//        [--trend-home <dir>] [--timeout-min 45] [--interval-sec 60]
//   철회 확인: node scripts/trend-publish/verify-prod.mjs --slug <slug> --retire --to <허브 경로>  (HEAD 1회 — 308 과 도착지만)
// 운영자가 'Pages · 승인 후 게시'를 실행한 뒤에 쓴다 — main 반영만으로는 운영이 바뀌지 않는다.
// 1) /guides/<slug> 를 60초마다(최대 45분) 받아 200 + 제목 표식이 보일 때까지 기다린다(게시 실행이 끝나야 보인다).
// 2) /rss.xml · /sitemap.xml 에 새 URL 이 있는지 확인.
// 3) 낡은 청크 감지: /, /calc/samsung-bonus, /guides/nurse-salary HTML 이 가리키는 /_next/static 자산을 최대 40건 HEAD —
//    404 가 하나라도 있으면 'Purge 필요'. TREND_HOME/CF_PURGE_OK(자동 Purge 설정 확인됨)가 있으면 15분 뒤 한 번 더 확인.
// QA 식별 UA 사용. 공개 문서 GET/자산 HEAD만, 실행·로그인·폼·리디렉션 추적 없음.
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import qaHttp from "../lib/qa-production-http.cjs";
const { assertProductionQaOrigin, assertProductionQaTarget, fetchProductionQaDocument, QA_USER_AGENT } = qaHttp;

export const UA = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 ${QA_USER_AGENT}`;

export function assertRetirementTarget(slug, target) {
  if (!/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(target ?? "") || target.replace(/\/$/, "") === `/guides/${slug}`)
    throw new Error("Retirement requires a distinct local target path.");
  return target;
}

/** 문서에 제목 표식이 있는가 — 따옴표·& 는 HTML 에서 엔티티로 바뀌어 나온다 */
export function hasMarker(html, marker) {
  const escaped = marker.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
  return html.includes(marker) || html.includes(escaped);
}

/** 피드·사이트맵에 그 글 주소가 있는가 — /guides/a 가 /guides/a-2026 에 걸리지 않게 끝까지 본다(slug 는 [a-z0-9-] 만) */
export const hasGuideUrl = (text, slug) => new RegExp(`/guides/${slug}(?![a-z0-9-])`).test(text);

/** HTML 이 가리키는 /_next/static 자산 경로 (중복 제거, 문서 순서) */
export function extractAssets(html) {
  const out = [];
  for (const m of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"?#]+)"/g)) if (!out.includes(m[1])) out.splice(out.length, 0, m[1]);
  return out;
}

async function get(fetchFn, url, method = "GET") {
  // Configuration errors must stop immediately, not become a 45-minute poll.
  assertProductionQaTarget(url, method);
  try {
    const res = await fetchProductionQaDocument(url, { fetchFn, method, headers: { "user-agent": UA, "cache-control": "no-cache" } });
    const text = method === "HEAD" ? "" : await res.text();
    return { status: res.status, text };
  } catch (e) {
    return { status: 0, text: String(e?.message ?? e) };
  }
}

/** 페이지가 200 + 표식을 보일 때까지 폴링 */
export async function pollPage({ fetchFn, sleep, url, marker, timeoutMs, intervalMs, now = () => Date.now() }) {
  assertProductionQaTarget(url);
  if (!Number.isFinite(timeoutMs) || timeoutMs < 0 || timeoutMs > 120 * 60_000
      || !Number.isFinite(intervalMs) || intervalMs < 1000) {
    throw new Error("[verify-prod] Use a finite timeout of 0–120 minutes and polling interval of at least one second.");
  }
  const start = now();
  let tries = 0;
  let last = { status: 0, text: "" };
  for (;;) {
    tries++;
    last = await get(fetchFn, url);
    if (last.status === 200 && hasMarker(last.text, marker)) return { ok: true, tries, status: 200 };
    if (now() - start + intervalMs > timeoutMs) return { ok: false, tries, status: last.status };
    await sleep(intervalMs);
  }
}

/** 낡은 청크 감지 — 자산 HEAD 최대 maxGets 건, 비정상 응답 목록 */
export async function staleChunkCheck({ fetchFn, origin, pages, maxGets = 40 }) {
  origin = assertProductionQaOrigin(origin);
  if (!Number.isInteger(maxGets) || maxGets < 0 || maxGets > 40) throw new Error("[verify-prod] maxGets must be an integer from 0 to 40.");
  const missing = [];
  let gets = 0;
  for (const page of pages) {
    const res = await get(fetchFn, `${origin}${page}`);
    if (res.status !== 200) {
      missing.splice(missing.length, 0, `${page} (페이지 HTTP ${res.status})`);
      continue;
    }
    for (const asset of extractAssets(res.text)) {
      if (gets >= maxGets) break;
      gets++;
      const a = await get(fetchFn, `${origin}${asset}`, "HEAD");
      if (a.status === 404) missing.splice(missing.length, 0, asset);
      else if (a.status !== 200) missing.splice(missing.length, 0, `${asset} (HTTP ${a.status})`);
    }
  }
  return { gets, missing };
}

export async function run(opts, deps = {}) {
  const fetchFn = deps.fetchFn ?? globalThis.fetch;
  const sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const log = deps.log ?? console.log;
  const origin = assertProductionQaOrigin(opts.origin);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(opts.slug ?? "")) throw new Error("[verify-prod] A single lowercase guide slug is required.");
  if (opts.retire) {
    assertRetirementTarget(opts.slug, opts.to);
    const url = `${origin}/guides/${opts.slug}`;
    const response = await fetchProductionQaDocument(url, { fetchFn, method: "HEAD", headers: { "user-agent": UA } });
    const location = response.headers.get("location");
    const ok = response.status === 308 && [opts.to, `${origin}${opts.to}`].includes(location);
    const summary = `[verify-prod] ${opts.slug}: 철회 ${ok ? "308 + 승인된 Location 확인" : "응답 확인 실패"} (HEAD 1회, 리디렉션 추적 없음)`;
    log(summary);
    return { ok, summary, status: response.status };
  }
  const lines = [];
  const url = `${origin}/guides/${opts.slug}`;
  const page = await pollPage({ fetchFn, sleep, url, marker: opts.marker, timeoutMs: (opts.timeoutMin ?? 45) * 60_000, intervalMs: (opts.intervalSec ?? 60) * 1000, now: deps.now });
  lines.splice(lines.length, 0, page.ok ? `✔ 새 글 응답 200 + 제목 확인 (${page.tries}회째)` : `✖ ${opts.timeoutMin ?? 45}분 안에 새 글이 보이지 않음 (마지막 HTTP ${page.status}) — 'Pages · 승인 후 게시' 실행 결과 확인`);
  let ok = page.ok;
  for (const feed of ["/rss.xml", "/sitemap.xml"]) {
    const r = await get(fetchFn, `${origin}${feed}`);
    const has = r.status === 200 && hasGuideUrl(r.text, opts.slug);
    lines.splice(lines.length, 0, has ? `✔ ${feed} 에 새 URL 있음` : `✖ ${feed} 에 새 URL 없음 (HTTP ${r.status}) — 캐시 만료(최대 1시간) 뒤 다시 확인`);
    ok = ok && has;
  }
  const pages = opts.pages ?? ["/", "/calc/samsung-bonus", "/guides/nurse-salary"];
  let stale = await staleChunkCheck({ fetchFn, origin, pages, maxGets: opts.maxGets ?? 40 });
  if (stale.missing.length && opts.purgeAuto) {
    lines.splice(lines.length, 0, `… 자산 응답 이상 ${stale.missing.length}건 — 자동 Purge(A35) 설정 확인됨, ${opts.purgeRecheckMin ?? 15}분 뒤 재확인`);
    await sleep((opts.purgeRecheckMin ?? 15) * 60_000);
    stale = await staleChunkCheck({ fetchFn, origin, pages, maxGets: opts.maxGets ?? 40 });
  }
  if (stale.missing.length) {
    ok = false;
    lines.splice(lines.length, 0, `✖ Purge 필요 — 낡은 HTML 이 없는 청크를 가리킴 (${stale.missing.slice(0, 5).join(", ")}${stale.missing.length > 5 ? " …" : ""}). CF 대시보드 > 캐싱 > 구성 > Purge Everything`);
  } else lines.splice(lines.length, 0, `✔ 낡은 청크 없음 (자산 ${stale.gets}건 확인)`);
  const summary = [`[verify-prod] ${opts.slug}`, ...lines, ok ? "결과: 정상 반영" : "결과: 확인 필요 — 위 ✖ 항목"].join("\n");
  log(summary);
  return { ok, summary, stale };
}

function arg(argv, name) {
  const i = argv.indexOf(name);
  return i > -1 ? argv[i + 1] : undefined;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const argv = process.argv;
  const slug = arg(argv, "--slug");
  const marker = arg(argv, "--marker");
  if (!slug || (!marker && !argv.includes("--retire"))) {
    console.error("사용: verify-prod.mjs --slug <slug> --marker <제목> [--origin …] [--trend-home …]  |  --slug <slug> --retire --to <허브 경로>");
    process.exit(2);
  }
  const trendHome = arg(argv, "--trend-home") ?? process.env.TREND_HOME;
  run({
    slug,
    marker,
    retire: argv.includes("--retire"),
    to: arg(argv, "--to"),
    origin: arg(argv, "--origin"),
    timeoutMin: Number(arg(argv, "--timeout-min") ?? 45),
    intervalSec: Number(arg(argv, "--interval-sec") ?? 60),
    purgeAuto: Boolean(trendHome && existsSync(join(trendHome, "CF_PURGE_OK"))),
  }).then((r) => process.exit(r.ok ? 0 : 1));
}
