// sitemap 드리프트 가드 (2026-08 대규모 점검 도입) — npm run verify:sitemap
//
// sitemap.ts 의 정적 라우트 목록은 하드코딩 배열이라 파일시스템과 자동 동기화되지
// 않는다. 이 스크립트는 실제 sitemap() 출력과 src/app 파일시스템 라우트를 대조해
// "새 페이지를 만들고 sitemap 등재를 잊는" 드리프트를 잡는다.
// (sitemap.ts 가 @/ alias require 지연 로드를 쓰므로 tsx 로 실행 — vitest CJS
//  require 는 alias 를 못 풀어 여기서만 tsx 를 쓴다.)
// 2026-09-25 B7: URL 원장 게이트 추가(아래 checkUrlLedger) — 원장 갱신은 npm run ledger:update.
import { readdirSync, statSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import sitemap, { ROUTE_OVERRIDES, staticRouteLastModified } from "@/app/sitemap";
import { appLdDateFields, assessContentReview, expectedPageRevisionDay, isFutureSitemapDate, koreanDay, pageRevisionFields } from "./lib/sitemap-freshness.mjs";
import { isRouteSlotDir } from "./lib/app-route-slots.mjs";
import {
  PAGE_ACCURACY_REVIEW_PATHS,
  PAGE_LINK_REVIEW_DATE,
  PAGE_LINK_REVIEW_PATHS,
  PAGE_VISIBLE_REVISION_DATES,
} from "@/config/pageContentRevisions";
import { webApplicationLd } from "@/lib/structuredData";
import { koGuides, enGuides } from "@/lib/guidesContent";
import { getGuideModifiedDate } from "@/lib/guideDates";
import { getGuideSitemapDate } from "@/lib/guideSitemapDates";
import { getComparePairs } from "@/lib/salary-data/companyComparePairs";
import { listedCohort } from "@/lib/salary-data/dartLite";

const APP_DIR = join(process.cwd(), "src", "app");

// Explicit editorial reviews replace recursive directory timestamps. An unrelated
// child route or a reviewed technical change does not advance lastmod. Exact
// source hashes make the decision auditable and require a fresh review on edits,
// even in a shallow CI checkout. No commit-title exemption or silent git skip.
function checkOverrideFreshness(entries: Awaited<ReturnType<typeof sitemap>>): number {
  const ledger = JSON.parse(readFileSync(join(process.cwd(), "scripts/sitemap-content-reviews.json"), "utf8"));
  if (ledger.schemaVersion !== 1 || ledger.timeZone !== "Asia/Seoul" || !ledger.routes) {
    throw new Error("Invalid sitemap content-review ledger");
  }
  let failed = 0; // 하나라도 있으면 종료 코드 1 (2026-12-25: 종전 [WARN] 표기 때문에 막지 않는 경고로 읽혔다)
  for (const [route, override] of Object.entries(ROUTE_OVERRIDES)) {
    if (!override.lastModified) continue;
    const matches = entries.filter((entry) => new URL(entry.url).pathname === route);
    const issues = assessContentReview({ root: process.cwd(), route, review: ledger.routes[route], actualLastModified: matches[0]?.lastModified });
    if (matches.length !== 1) issues.push("actual sitemap must contain exactly one route");
    if (issues.length) {
      console.error(`[FAIL] 콘텐츠 수정일 검토 필요: ${route}: ${issues.join("; ")}`);
      failed++;
    }
  }
  for (const route of Object.keys(ledger.routes)) {
    if (!ROUTE_OVERRIDES[route]?.lastModified) {
      console.error(`[FAIL] 대응 override 없는 콘텐츠 검토: ${route}`);
      failed++;
    }
  }
  return failed;
}

function checkValidDates(entries: Awaited<ReturnType<typeof sitemap>>): number {
  let failed = 0;
  const now = Date.now();
  for (const entry of entries) {
    const time = new Date(entry.lastModified ?? NaN).getTime();
    if (!Number.isFinite(time) || isFutureSitemapDate(entry.lastModified, now)) {
      // new Date('YYYY-MM-DD') 는 한국 시간 오전 9시라, 그날 새벽 빌드에서는 '미래'로 걸린다.
      const shown = Number.isFinite(time) ? new Date(time).toISOString() : "없음";
      console.error(`[FAIL] sitemap 날짜가 없거나 유효하지 않거나 미래임: ${new URL(entry.url).pathname} (${shown}) — 오늘 날짜라면 T00:00:00+09:00 형식으로 적으세요`);
      failed++;
    }
  }
  return failed;
}

// Page revision fields (OG modifiedTime, Article modifiedDate, PublishedMeta updatedDate) follow
// the sitemap day. A PAGE_VISIBLE_REVISION_DATES route keeps its last substantive revision on screen
// while the sitemap carries the link-only review day (about-page policy, owner approval 2026-11-01).
function checkPageRevisionDates(entries: Awaited<ReturnType<typeof sitemap>>): number {
  let failed = 0;
  const linkReviewDay = koreanDay(PAGE_LINK_REVIEW_DATE);
  const visibleRoutes = Object.keys(PAGE_VISIBLE_REVISION_DATES);
  const paths = new Set([...Object.keys(ROUTE_OVERRIDES), ...PAGE_LINK_REVIEW_PATHS, ...PAGE_ACCURACY_REVIEW_PATHS, ...visibleRoutes]);
  for (const route of paths) {
    const file = join(APP_DIR, route.slice(1), 'page.tsx');
    const visibleDay = visibleRoutes.includes(route) ? PAGE_VISIBLE_REVISION_DATES[route] : undefined;
    if (!existsSync(file)) {
      // Dynamic templates have their own date/guide contracts; a visible-date exception needs a static page.
      if (visibleDay !== undefined) {
        console.error(`[FAIL] 화면 수정일 예외 경로에 정적 page.tsx 없음: ${route}`);
        failed++;
      }
      continue;
    }
    const entry = entries.find(item => new URL(item.url).pathname === route);
    const expected = expectedPageRevisionDay({ sitemapLastModified: entry?.lastModified, visibleDay, linkReviewDay });
    for (const issue of expected.issues) {
      console.error(`[FAIL] 화면 수정일 예외 불일치: ${route} visible=${visibleDay} sitemap=${entry?.lastModified ? koreanDay(entry.lastModified) : '없음'} 링크 검토일=${linkReviewDay}: ${issue}`);
      failed++;
    }
    const fields = pageRevisionFields(readFileSync(file, 'utf8'), file);
    if (visibleDay !== undefined && fields.length === 0) {
      console.error(`[FAIL] 화면 수정일 예외인데 페이지 수정일 필드 없음: ${route}`);
      failed++;
    }
    for (const field of fields) {
      if (!field.value || !expected.day || koreanDay(field.value) !== expected.day) {
        console.error(`[FAIL] 페이지 수정일 불일치: ${route} ${field.name}=${field.value ?? '정적 날짜 판정 불가'} 기대=${expected.day ?? '없음'} sitemap=${entry?.lastModified ? koreanDay(entry.lastModified) : '없음'}`);
        failed++;
      }
    }
  }
  return failed;
}

// 위 게이트가 보지 않는 나머지 정적 page.tsx (lens-crawl-F05·lens-meta-F03, 2026-11-13):
// 페이지가 밝힌 수정일(OG modifiedTime·Article modifiedDate·PublishedMeta updatedDate)이 사이트맵 날짜보다 늦으면 FAIL.
// 더 이른 페이지 날짜는 허용한다(공유 엔진·링크 검토로 사이트맵만 앞선 7곳 — 같음을 요구하지 않는다). 정적 판정이
// 안 되는 값(null)은 건너뛴다.
// PAGE_DATE_ALIGN_PENDING = 이 게이트가 생긴 날 이미 어긋나 있던 4곳. 고치는 방법은 ROUTE_OVERRIDES 행 + 콘텐츠 검토 원장
// (scripts/sitemap-content-reviews.json) 항목이라 원장 담당(통합 단계)이 넣는다 — 그 전까지는 WARN, 그 라우트에
// ROUTE_OVERRIDES 키가 생기면 이 목록에서 지우라는 FAIL(목록이 스스로 비워지게).
// 2026-11-14 통합(claude/next-1117): 4곳 모두 ROUTE_OVERRIDES 행과 원장 항목이 생겨 비웠다. 새로 넣지 말 것 — 어긋난 페이지는 바로 FAIL.
const PAGE_DATE_ALIGN_PENDING: ReadonlySet<string> = new Set<string>([]);
function checkPageDatesNotAfterSitemap(entries: Awaited<ReturnType<typeof sitemap>>): { failed: number; warned: number } {
  let failed = 0;
  let warned = 0;
  const covered = new Set([...Object.keys(ROUTE_OVERRIDES), ...PAGE_LINK_REVIEW_PATHS, ...PAGE_ACCURACY_REVIEW_PATHS, ...Object.keys(PAGE_VISIBLE_REVISION_DATES)]);
  for (const route of PAGE_DATE_ALIGN_PENDING) {
    if (ROUTE_OVERRIDES[route]) {
      console.error(`[FAIL] ${route} 에 ROUTE_OVERRIDES 행이 생김 — verify-sitemap.ts PAGE_DATE_ALIGN_PENDING 에서 지우세요`);
      failed++;
    }
  }
  for (const entry of entries) {
    const route = new URL(entry.url).pathname;
    if (covered.has(route)) continue;
    const file = join(APP_DIR, route === "/" ? "" : decodeURIComponent(route.slice(1)), "page.tsx");
    if (!existsSync(file)) continue;
    const sitemapDay = koreanDay(entry.lastModified!);
    for (const field of pageRevisionFields(readFileSync(file, "utf8"), file) as Array<{ name: string; value: string | null }>) {
      if (field.value === null) continue;
      const day = koreanDay(field.value.length === 10 ? `${field.value}T00:00:00+09:00` : field.value);
      if (day <= sitemapDay) continue;
      if (PAGE_DATE_ALIGN_PENDING.has(route)) {
        console.warn(`[WARN] 페이지 수정일이 사이트맵보다 늦음(원장 정렬 대기): ${route} ${field.name}=${day} sitemap=${sitemapDay}`);
        warned++;
      } else {
        console.error(`[FAIL] 페이지 수정일이 사이트맵보다 늦음: ${route} ${field.name}=${day} sitemap=${sitemapDay} — ROUTE_OVERRIDES 행과 콘텐츠 검토 원장 항목으로 사이트맵 날짜를 올리세요`);
        failed++;
      }
    }
  }
  return { failed, warned };
}

// 페이지 JSON-LD 앱 날짜 ↔ sitemap lastmod 정합 게이트 (G3, 2026-11-01 — 종전 2026-09-05 WebApplication 게이트 대체).
// 종전 게이트는 홈 WebApplication 날짜를 STATIC_LAST_MODIFIED(7/16)와만 비교해, 홈 lastmod(ROUTE_OVERRIDES 10/19)와
// 어긋난 채 통과했다. 이제 정적 page.tsx 의 softwareApplicationLd/webApplicationLd dateModified 를 그 페이지 sitemap
// lastmod 와 비교한다: staticRouteLastModified(경로) 호출(단일 소스)은 인자가 자기 경로여야 하고, 문자열은 한국 날짜가
// 같아야 한다. 홈은 staticRouteLastModified("/") 호출이 있어야 하고 빌더 출력 순간이 홈 lastmod 와 같아야 한다.
// Dataset dateModified(데이터 기준일)는 대상이 아니다. 비차단(WARN) — exit 코드 불변(차단 가드는 vitest structuredDataTrust).
function checkAppJsonLdDates(entries: Awaited<ReturnType<typeof sitemap>>): number {
  let warned = 0;
  const unresolved: string[] = [];
  for (const entry of entries) {
    const route = new URL(entry.url).pathname;
    const file = join(APP_DIR, route === "/" ? "" : decodeURIComponent(route.slice(1)), "page.tsx");
    if (!existsSync(file)) continue;
    const sitemapDay = koreanDay(entry.lastModified!);
    const fields = appLdDateFields(readFileSync(file, "utf8"), file) as Array<{ builder: string; route: string | null; value: string | null }>;
    for (const field of fields) {
      if (field.route !== null) {
        if (field.route !== route) {
          console.warn(`[WARN] JSON-LD 앱 날짜가 다른 경로의 lastmod 를 씀: ${route} ${field.builder} staticRouteLastModified(${field.route})`);
          warned++;
        }
      } else if (field.value === null) {
        unresolved.push(route);
      } else if (koreanDay(field.value.length === 10 ? `${field.value}T00:00:00+09:00` : field.value) !== sitemapDay) {
        console.warn(`[WARN] JSON-LD 앱 날짜 ≠ sitemap: ${route} ${field.builder} dateModified=${field.value} sitemap=${sitemapDay} — staticRouteLastModified("${route}") 로 바꾸세요.`);
        warned++;
      }
    }
    if (route === "/") {
      const ld = webApplicationLd({ dateModified: staticRouteLastModified("/") }) as { dateModified?: string };
      const tied = fields.some((field) => field.builder === "webApplicationLd" && field.route === "/");
      if (!tied || new Date(ld.dateModified ?? NaN).getTime() !== new Date(entry.lastModified!).getTime()) {
        console.warn(`[WARN] 홈 WebApplication dateModified(${ld.dateModified ?? "없음"}) 가 홈 sitemap lastmod 와 다르거나 staticRouteLastModified("/") 를 쓰지 않음`);
        warned++;
      }
    }
  }
  if (unresolved.length) console.log(`[verify-sitemap] JSON-LD 앱 날짜 정적 판정 불가(가져온 상수 등, vitest 가 개별 확인): ${unresolved.join(", ")}`);
  return warned;
}

// ── URL 원장 게이트 (2026-09-25 B7, RT-07(a)) ─────────────────────────────────────────
// 한 번 공개된 URL 이 데이터 갱신으로 조용히 사라져 404 가 되는 것을 막는다.
//  - 비교 페이지(/salary-db/compare/[slug], dynamicParams=false)는 슬러그 순서가 신입 연봉
//    순위라 연봉 데이터만 고쳐도 A-vs-B ↔ B-vs-A 가 뒤집히거나 페어가 빠진다.
//  - 상장사 lite(/salary-db/listed/[stockCode])는 DART 갱신·정식 페이지 승격 때 코호트에서 빠진다.
// scripts/url-ledger.snapshot.json 에 사이트맵 URL + 비교·상장 generateStaticParams 집합을 기록해 두고,
// 원장에 있던 URL 이 현재 어느 집합에도 없는데 next.config redirects() source 중 맞는 것이
// 없으면 [FAIL] 이다. 리다이렉트로 은퇴한 URL 은 원장 갱신 때 retired 로 옮겨 계속 감시한다
// (나중에 그 리다이렉트를 지우면 다시 FAIL).
// 원장 갱신: npm run ledger:update (= tsx scripts/verify-sitemap.ts --update-ledger).
// 매칭은 Next 빌드가 routes-manifest 에 쓰는 정규식(buildCustomRoute)으로, 퍼센트 인코딩된
// 경로 그대로 한다 — 운영과 같다(한글 리터럴 source 는 운영에서도 매칭되지 않는다).
// git·네트워크 없음 — 로컬·CI 어디서나 같은 결과.
const LEDGER_PATH = join(process.cwd(), "scripts", "url-ledger.snapshot.json");
const LEDGER_FAMILIES = ["sitemap", "compare", "listed", "retired"] as const;
type LedgerFamily = (typeof LEDGER_FAMILIES)[number];
type UrlLedger = { note: string } & Record<LedgerFamily, string[]>;
const LEDGER_NOTE =
  "URL 원장 — 한 번 공개된 URL 목록(퍼센트 인코딩 경로). 원장에 있던 URL 이 사이트맵·비교·상장 집합에서 사라지면 next.config redirects() 308 이 있어야 verify:sitemap 통과. 갱신: npm run ledger:update (retired = 리다이렉트로 은퇴해 계속 감시하는 URL).";

type RedirectRule = { source: string; destination: string; has?: unknown; missing?: unknown };
type RedirectMatcher = { source: string; destination: string; re: RegExp };

async function loadRedirectMatchers(): Promise<RedirectMatcher[]> {
  const mod = (await import(pathToFileURL(join(process.cwd(), "next.config.mjs")).href)) as {
    default?: { redirects?: () => Promise<RedirectRule[]> };
  };
  const cfg = mod.default ?? {};
  const rules = cfg.redirects ? await cfg.redirects() : [];
  const req = createRequire(join(process.cwd(), "package.json"));
  const { buildCustomRoute } = req("next/dist/lib/build-custom-route") as {
    buildCustomRoute: (type: "redirect", route: RedirectRule, restricted?: string[]) => { regex: string };
  };
  // has/missing 조건부 규칙은 모든 요청을 덮지 않으므로 은퇴 커버로 치지 않는다.
  return rules
    .filter((r) => !r.has && !r.missing)
    .map((r) => ({
      source: r.source,
      destination: r.destination,
      re: new RegExp(buildCustomRoute("redirect", r, ["/_next"]).regex, "i"),
    }));
}

function currentUrlSets(sitemapPaths: string[]): Omit<UrlLedger, "note" | "retired"> {
  const uniq = (xs: string[]) => [...new Set(xs)].sort();
  return {
    sitemap: uniq(sitemapPaths),
    compare: uniq(getComparePairs().map((p) => `/salary-db/compare/${p.slug}`)),
    listed: uniq(listedCohort.map((c) => `/salary-db/listed/${c.stockCode}`)),
  };
}

function readLedger(): UrlLedger | null {
  if (!existsSync(LEDGER_PATH)) return null;
  const raw = JSON.parse(readFileSync(LEDGER_PATH, "utf8")) as Partial<UrlLedger>;
  return {
    note: raw.note ?? LEDGER_NOTE,
    sitemap: raw.sitemap ?? [],
    compare: raw.compare ?? [],
    listed: raw.listed ?? [],
    retired: raw.retired ?? [],
  };
}

/** 반환: FAIL 건수 (원장 이탈 + 사이트맵 URL 이 리다이렉트 source 에 걸리는 모순) */
async function checkUrlLedger(sitemapPaths: string[], update: boolean): Promise<number> {
  const current = currentUrlSets(sitemapPaths);
  const live = new Set([...current.sitemap, ...current.compare, ...current.listed]);
  const matchers = await loadRedirectMatchers();
  const redirectOf = (p: string) => matchers.find((m) => m.re.test(p));

  let fail = 0;
  // 사이트맵에 올린 URL 이 리다이렉트 source 에 걸리면 운영에서 페이지 대신 308 이 나간다.
  for (const p of current.sitemap) {
    const r = redirectOf(p);
    if (r) {
      console.error(`[FAIL] 사이트맵 URL 이 next.config 리다이렉트에 걸림: ${p} → ${r.destination} (source ${r.source})`);
      fail++;
    }
  }

  const ledger = readLedger();
  const recorded = new Map<string, LedgerFamily>();
  if (ledger) {
    for (const fam of LEDGER_FAMILIES) for (const p of ledger[fam]) if (!recorded.has(p)) recorded.set(p, fam);
  }
  const gone: Array<{ path: string; family: LedgerFamily }> = [];
  const retired: string[] = [];
  for (const [p, family] of recorded) {
    if (live.has(p)) continue;
    if (redirectOf(p)) retired.push(p);
    else gone.push({ path: p, family });
  }
  const unrecorded = [...live].filter((p) => !recorded.has(p));

  if (update) {
    const next: UrlLedger = { note: LEDGER_NOTE, ...current, retired: retired.sort() };
    writeFileSync(LEDGER_PATH, `${JSON.stringify(next, null, 1)}\n`);
    for (const g of gone) console.warn(`[ledger] 원장에서 제외(리다이렉트 없이 사라진 URL — 의도 확인): ${g.path} (${g.family})`);
    console.log(
      `[verify-sitemap] URL 원장 갱신: sitemap ${next.sitemap.length} / compare ${next.compare.length} / listed ${next.listed.length} / retired ${next.retired.length} (신규 기록 ${unrecorded.length}건, 제외 ${gone.length}건) → ${LEDGER_PATH}`
    );
    return fail;
  }

  if (!ledger) {
    console.error(`[FAIL] URL 원장 없음: ${LEDGER_PATH} — npm run ledger:update 로 생성`);
    return fail + 1;
  }
  for (const g of gone) {
    console.error(
      `[FAIL] URL 원장 이탈(리다이렉트 없음): ${g.path} (${g.family}) — next.config redirects() 에 308 을 추가하거나, 페이지가 살아 있고 사이트맵에서만 뺀 것이면 npm run ledger:update`
    );
  }
  console.log(
    `[verify-sitemap] URL 원장: 기록 ${recorded.size}건 / 이탈 ${gone.length}건 / 리다이렉트 은퇴 ${retired.length}건 / 원장 미기록 신규 ${unrecorded.length}건${unrecorded.length ? " (npm run ledger:update 로 기록)" : ""}`
  );
  return fail + gone.length;
}

// 의도적으로 sitemap에서 제외된 정적 라우트 — 사유와 함께 관리
const INTENTIONALLY_EXCLUDED = new Set([
  "/share", // noindex/no-follow static shell; result-token documents remain private and outside the sitemap
  "/contact", // 비공개 문의 접수 폼 — page metadata의 noindex에 따라 검색 사이트맵 제외
  "/en/contact", // English private contact counterpart
  "/en/dashboard", // English local personal results
  "/company/compare", // noindex (카니발 해소 2026-06)
  "/dashboard", // 개인화 페이지 — 검색 유입 가치 없음
  "/report", // 개인화 리포트 — 검색 유입 가치 없음
  // /company·/salary-db/submit 은 페이지 삭제(2026-09-25, ⑩ 2단계) — next.config 308 만 남아 목록에서 제거
]);

function fsStaticRoutes(dir = APP_DIR, prefix = ""): string[] {
  const out: string[] = [];
  if (existsSync(join(dir, "page.tsx"))) out.push(prefix || "/");
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    // 동적 세그먼트([slug])·라우트 그룹·병렬 라우트(@below)·api 는 정적 라우트가 아님
    if (
      isRouteSlotDir(name) ||
      name.startsWith("[") ||
      name.startsWith("(") ||
      name.startsWith("_") ||
      name === "api"
    )
      continue;
    out.push(...fsStaticRoutes(p, `${prefix}/${name}`));
  }
  return out;
}

async function main() {
  const entries = await sitemap();
  const sitePaths = new Set(
    entries.map((e) => new URL(e.url).pathname.replace(/\/$/, "") || "/")
  );
  const routes = fsStaticRoutes();

  let fail = 0;
  for (const r of routes) {
    if (!sitePaths.has(r) && !INTENTIONALLY_EXCLUDED.has(r)) {
      console.error(`[FAIL] sitemap 미등재 정적 라우트: ${r}`);
      fail++;
    }
  }
  for (const excluded of INTENTIONALLY_EXCLUDED) {
    if (sitePaths.has(excluded)) {
      console.error(`[FAIL] 제외하기로 한 라우트가 sitemap 에 있음: ${excluded}`);
      fail++;
    }
    if (!routes.includes(excluded)) {
      console.warn(`[WARN] 제외 목록의 라우트가 사라짐 (목록 정리 가능): ${excluded}`);
    }
  }

  const staleOverrides = checkOverrideFreshness(entries);
  const invalidDates = checkValidDates(entries);
  const pageDateAhead = checkPageDatesNotAfterSitemap(entries);
  const pageDateMismatch = checkPageRevisionDates(entries) + pageDateAhead.failed;
  const appLdDateMismatch = checkAppJsonLdDates(entries);

  // 실제 동적 URL 출력도 확인한다. 수정일만 바뀐 글이 발행일로 되돌아가거나
  // 중복/누락되는 회귀를 정적 라우트 목록 검사와 별개로 차단한다.
  let guideDateMismatch = 0;
  for (const [prefix, guides] of [["/guides", koGuides], ["/en/guides", enGuides]] as const) {
    for (const guide of guides) {
      // 한국어 가이드는 본문 정정일(guideContentRevisions)과 사이트맵 전용 날짜(guideSitemapDates — 광고 아래 보강을 고친 날,
      // 또는 화면 날짜를 올리지 못한 광고 위 같은 폭 정정을 한 날, lens-meta-F01·ads-01)까지 max — sitemap.ts guideUrls 와 같은 규칙
      const expected = prefix === "/guides" ? getGuideSitemapDate(guide) : getGuideModifiedDate(guide);
      const dates = [guide.publishedDate, expected];
      const validDates = dates.every((date) => /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date);
      const path = `${prefix}/${guide.slug}`;
      const matches = entries.filter((entry) => new URL(entry.url).pathname === path);
      const actualDate = matches[0]?.lastModified;
      const parsedActual = actualDate ? new Date(actualDate) : null;
      const actual = parsedActual && Number.isFinite(parsedActual.getTime())
        ? parsedActual.toISOString().slice(0, 10) : undefined;
      if (!validDates || expected < guide.publishedDate || matches.length !== 1 || actual !== expected) {
        console.error(`[FAIL] 가이드 날짜/등재 불일치: ${path} published=${guide.publishedDate} modified=${expected} sitemap=${actual ?? "없음"} count=${matches.length}`);
        guideDateMismatch++;
      }
    }
  }

  const ledgerFail = await checkUrlLedger(
    entries.map((e) => new URL(e.url).pathname),
    process.argv.includes("--update-ledger")
  );

  console.log(
    `[verify-sitemap] 정적 라우트 ${routes.length}곳 / sitemap URL ${sitePaths.size}건 / 등재 오류 ${fail}곳 / 가이드 날짜·등재 불일치 ${guideDateMismatch}건 / URL 원장 FAIL ${ledgerFail}건 / 유효하지 않은 날짜 ${invalidDates}건 / 페이지 수정일 불일치 ${pageDateMismatch}건(원장 정렬 대기 경고 ${pageDateAhead.warned}건) / 콘텐츠 검토 원장 FAIL ${staleOverrides}건 / JSON-LD 앱 날짜 불일치 ${appLdDateMismatch}건(막지 않음)`
  );
  if (fail || guideDateMismatch) {
    console.error(
      "→ sitemap.ts 에 등재하거나, 의도적 제외라면 이 스크립트의 목록에 사유와 함께 추가하세요."
    );
  }
  if (staleOverrides || pageDateMismatch) {
    console.error(
      "→ 바뀐 내용을 읽고 src/app/sitemap.ts 의 ROUTE_OVERRIDES 날짜와 scripts/sitemap-content-reviews.json 항목(contentDate·reason·files·sha256)을 손으로 맞추세요. npm run ledger:update 는 URL 목록만 갱신하므로 이 실패를 풀지 못합니다."
    );
  }
  if (fail || guideDateMismatch || ledgerFail || invalidDates || staleOverrides || pageDateMismatch) process.exit(1);
}

main();
