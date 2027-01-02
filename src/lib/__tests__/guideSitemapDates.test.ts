// 사이트맵 전용 가이드 날짜 — 광고 아래 보강(lens-meta-F01, 운영자 승인 2026-11-13), 또는 화면 날짜를 올리지 못한 광고 위 같은 폭 정정(ads-01)
//
// 화면·OG·Article 날짜(getGuideContentDate)는 그대로 두고 사이트맵 lastmod 만 보강을 고친 날로 올린다.
// 그래야 게시 8단계 IndexNow(사이트맵 (loc, lastmod) 차이)가 보강한 글을 네이버·빙에 알린다.
// 2026-11-15 (ads-01): 이미 '수정' 칩이 있는 R1 10편도 이 표에 있다 — 칩 숫자를 바꾸면 화면 폭 440~445px 에서 광고가 24px 내려가
// (가드 스윕 실측) 화면 날짜는 운영 값 그대로 둔다. 그 10편의 두 날짜 고정은 relandR1Ledger.test.ts.
// 2026-11-18 (운영자 결정 2026-11-17 10번): 칩 없는 글의 본문 정정도 보강 없이 행을 둘 수 있다 — 화면은 그대로(칩을 만들지 않음),
// 사이트맵 날짜만 본문을 고친 날. 이름과 이유를 적은 CHIPLESS_BODY_ROWS 에 있어야 한다(아래 두 번째 검사, rl08GuideFacts.test.ts 도 같은 규칙).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";
import { guideSupplements } from "@/lib/guides/supplements";
import { getGuideContentDate } from "@/lib/guideContentRevisions";
import { GUIDE_CONTENT_REVISED_PAY_STATS, GUIDE_PAY_STATS_DAY } from "@/lib/guideContentRevisions.payStats";
import { GUIDE_CONTENT_REVISED_REVIEW_1225, GUIDE_REVIEW_1225_DAY } from "@/lib/guideContentRevisions.review1225";
import { GUIDE_CONTENT_REVISED_SEASON_2027, GUIDE_RAISE_SEASON_DAY, GUIDE_SEASON_2027_DAY, GUIDE_EITC_DAY, GUIDE_RATES_DAY, GUIDE_WORDS_DAY, GUIDE_YOUTH_DAY } from "@/lib/guideContentRevisions.season2027";
import { GUIDE_SITEMAP_ONLY_REVISED, getGuideSitemapDate } from "@/lib/guideSitemapDates";
import { GUIDE_FULL_REVIEW_DAY, GUIDE_FULL_REVIEW_SLUGS } from "@/lib/guideReview20261225";
import { GUIDE_RATE_SWITCH_DAY, GUIDE_RATE_SWITCH_SLUGS } from "@/lib/guideReview20270101";
import { GUIDE_FACTS_DAY, GUIDE_FACTS_SLUGS } from "@/lib/guideReview20270102";

const TODAY_KST = new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);
const bySlug = new Map(koGuides.map((g) => [g.slug, g]));
/** 2026-12-25 와 그 뒤(2027년 철 글, 연봉 통계 세 편)에 크게 다시 써서 화면 날짜까지 그날로 올린 글 — 아래 사이트맵 전용 규칙의 대상이 아니다 */
const SCREEN_RAISED = { ...GUIDE_CONTENT_REVISED_REVIEW_1225, ...GUIDE_CONTENT_REVISED_SEASON_2027, ...GUIDE_CONTENT_REVISED_PAY_STATS };
const screenRaised = (slug: string) => slug in SCREEN_RAISED;
/** 2026-12-25 전체 점검에서 고친 글은 사이트맵 날짜가 그날보다 이르지 않다 */
const withReview = (slug: string, day: string) => (GUIDE_FACTS_SLUGS.has(slug) ? GUIDE_FACTS_DAY : GUIDE_RATE_SWITCH_SLUGS.has(slug) ? GUIDE_RATE_SWITCH_DAY : GUIDE_FULL_REVIEW_SLUGS.has(slug) && day < GUIDE_FULL_REVIEW_DAY ? GUIDE_FULL_REVIEW_DAY : day);
// 링크 한 줄만 받은 보강 — 날짜를 올리지 않는다(lens-meta-F01 검증).
const LINK_ONLY = new Set([
  "etf-beginner", "basic-pension-65-2026", "health-insurance-2026-guide", "retirement-planning", "public-company-salary-ranking-2026",
  "bonus-tax-rate", // 2026-12-26 성과급 퇴직연금(DC) 계산기 한 줄
]);
// 광고 아래 보강이 없는 행 — 이름과 이유를 적은 예외만 허용한다 (2026-11-15, ads-01).
// 이 표의 행은 원래 '마지막 광고 아래 보강을 고친 날'이다. 보강 없이 행을 둘 수 있는 경우는 하나뿐이다: 광고 위 같은 폭 사실 정정을
// 받았지만 이미 떠 있는 '수정' 칩의 숫자를 바꾸면 광고가 내려가서 화면 날짜를 올리지 못한 글. 그 밖의 행은 모두 보강이 있어야 한다.
const NO_SUPPLEMENT_ROWS: Readonly<Record<string, string>> = {
  // R1 RL-02: TL;DR·카드·Article 설명 '금리 인하 시기' → '금리 변동 시기'(같은 폭). 광고 아래 보강은 받지 않았다.
  "us-treasury-bond":
    "R1 RL-02 광고 위 같은 폭 정정만 받았다. 칩을 2026.11.03 으로 바꾸면 화면 폭 440~441px 에서 제목 아래 광고가 24px 내려가 화면 날짜는 2026.10.03 그대로 둔다",
  "chip-rsu-stock-tax-2026": "광고 위 같은 폭 이하 정정만 받았다(b13-F04 (c)(d) ISA 문장·표 칸, 보강 없음). 칩 2026.10.03 숫자는 바꾸지 않는다(R4 GUIDES 2026-11-18)",
  "semiconductor-performance-bonus-tax": "광고 위 같은 폭 이하 정정만 받았다(b13-F04 (b) ISA 문장, 보강 없음). 칩 2026.10.03 숫자는 바꾸지 않는다(R4 GUIDES 2026-11-18)",
};
// 칩 없는 글의 본문(광고 위) 정정 — 운영자 결정 2026-11-17 10번(DEFER 질문: 화면은 그대로 두고 검색엔진용 날짜만 고친 날로).
// 칩 없는 글은 본문을 고쳐도 화면 날짜가 발행일이라 IndexNow 가 알리지 않는다. 칩을 새로 만들면 GuideMidAd 위 UI 가 늘어나므로(금지)
// 칩 없이 사이트맵 전용 행만 둔다. 값은 그 본문을 실제로 고친 날(KST, git 기록) — 아직 알리지 않은 정정에만, 오늘·게시일·미래 날짜 금지.
const CHIPLESS_BODY_ROWS: Readonly<Record<string, string>> = {
  "minimum-wage-2026": "RL-08 재착지 3406a00b1(2026-11-15) 광고 위 월급제 유급 시간 정정 — 칩 없는 글, 보강 없음",
  "samsung-ds-special-bonus-details-oct-2026": "R4 GUIDES b12-F01(2026-11-18) 광고 위 3분기 문단 같은 글자 수 정정 — 칩 없는 글, 보강 없음, R4 수리 2026-11-20 두 문단을 N 보다 짧게, 같은 날 2회차 출처 표시 '1~3분기 누적 실적'(순수 삭제)",
  "sk-hynix-bonus-renegotiation-sept-2026": "R4 GUIDES b12-F03(2026-11-18) 광고 위 계산기 시나리오 값 같은 글자 수 정정 — 칩 없는 글, 보강 없음",
  "samsung-electronics-stock-2026": "R4 GUIDES b13-F04 (a)(2026-11-18) 광고 위 ISA 문장 더 좁게 정정 — 칩 없는 글, 보강 없음",
  "chip-stock-tax-guide": "R4 GUIDES b13-M01(2026-11-18) 광고 위 연금계좌 ETF 문장 더 좁게 정정 — 칩 없는 글, 보강 없음",
  "car-tax-annual-payment": "2026-12-26 정리 문장에 2027년 연납 마감(2월 1일)을 더함 — 칩 없는 글, 보강 없음",
};

describe("guideSitemapDates — 사이트맵 전용 날짜(광고 아래 보강, 또는 화면 날짜를 올리지 못한 광고 위 정정)", () => {
  it("모든 행은 실제 가이드 슬러그·광고 아래 보강이 있는 글(이름 붙인 예외 제외)·YYYY-MM-DD·오늘(KST) 이전", () => {
    for (const [slug, day] of Object.entries(GUIDE_SITEMAP_ONLY_REVISED)) {
      expect(bySlug.has(slug), slug).toBe(true);
      if (slug in NO_SUPPLEMENT_ROWS || slug in CHIPLESS_BODY_ROWS) {
        expect(guideSupplements[slug], `${slug}: 보강이 생겼으면 예외 목록에서 뺀다`).toBeFalsy();
      } else {
        expect(guideSupplements[slug], slug).toBeTruthy();
      }
      expect(day, slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(`${day}T00:00:00Z`).toISOString().slice(0, 10), slug).toBe(day);
      expect(day <= TODAY_KST, slug).toBe(true);
      expect(LINK_ONLY.has(slug), slug).toBe(false);
    }
  });

  it("보강 없는 행의 예외: 칩 있는 글(①)은 3편, 칩 없는 글의 본문 정정(③, 운영자 결정 2026-11-17)은 6편(2026-12-25 짧은 글 보강으로 12편, 12-26 다시 쓴 연말정산 간소화 글이 빠짐) — 모두 이유가 있고 표에 실제로 있다", () => {
    expect(Object.keys(NO_SUPPLEMENT_ROWS)).toEqual(["us-treasury-bond", "chip-rsu-stock-tax-2026", "semiconductor-performance-bonus-tax"]);
    for (const [slug, reason] of Object.entries(NO_SUPPLEMENT_ROWS)) {
      expect(slug in GUIDE_SITEMAP_ONLY_REVISED, `${slug}: 표에 없는 예외`).toBe(true);
      expect(reason.length, slug).toBeGreaterThanOrEqual(20);
      // ① 은 칩 있는 글만 — 칩 없는 글은 아래 ③ 목록에 따로 이유를 적는다
      const guide = bySlug.get(slug)!;
      expect(guide.modifiedDate, slug).toBeDefined();
      expect(getGuideContentDate(guide), slug).not.toBe(guide.publishedDate);
    }
    // ③ 칩 없는 글의 본문 정정 — 목록을 고정한다(새 행은 이유와 함께 여기에 더한다)
    expect(Object.keys(CHIPLESS_BODY_ROWS).sort()).toEqual([
      "car-tax-annual-payment", "chip-stock-tax-guide", "minimum-wage-2026", "samsung-ds-special-bonus-details-oct-2026",
      "samsung-electronics-stock-2026", "sk-hynix-bonus-renegotiation-sept-2026",
    ]);
    for (const [slug, reason] of Object.entries(CHIPLESS_BODY_ROWS)) {
      expect(slug in GUIDE_SITEMAP_ONLY_REVISED, `${slug}: 표에 없는 예외`).toBe(true);
      expect(slug in NO_SUPPLEMENT_ROWS, `${slug}: 두 목록에 함께 있으면 안 된다`).toBe(false);
      expect(reason.length, slug).toBeGreaterThanOrEqual(20);
      const guide = bySlug.get(slug)!;
      // 칩이 없는 글이고(화면 날짜 = 발행일), 행은 그 화면을 바꾸지 않는다 — 사이트맵 날짜만 발행일보다 늦다
      expect(guide.modifiedDate, slug).toBeUndefined();
      expect(GUIDE_SITEMAP_ONLY_REVISED[slug] > guide.publishedDate, slug).toBe(true);
      if (!screenRaised(slug)) expect(getGuideContentDate(guide), slug).toBe(guide.publishedDate);
    }
  });

  it("행은 사이트맵 날짜만 올린다 — 화면·OG·Article 날짜(getGuideContentDate)보다 늦고, 칩 없는 글은 칩이 생기지 않는다", () => {
    for (const slug of Object.keys(GUIDE_SITEMAP_ONLY_REVISED).filter((slug) => !screenRaised(slug))) {
      const guide = bySlug.get(slug)!;
      const content = getGuideContentDate(guide);
      expect(getGuideSitemapDate(guide), slug).toBe(withReview(slug, GUIDE_SITEMAP_ONLY_REVISED[slug]));
      expect(GUIDE_SITEMAP_ONLY_REVISED[slug] > content, `${slug}: 효과 없는 행`).toBe(true);
      // 칩은 내용 수정일 ≠ 발행일일 때만 붙는다(GuidePageClient). modifiedDate 가 없는 글은 계속 칩이 없다.
      if (!guide.modifiedDate) expect(content, slug).toBe(guide.publishedDate);
    }
    // 표에 없는 글은 종전과 같다(전체 점검에서 고친 글만 그날로)
    for (const guide of koGuides.filter((g) => !(g.slug in GUIDE_SITEMAP_ONLY_REVISED))) {
      expect(getGuideSitemapDate(guide), guide.slug).toBe(withReview(guide.slug, getGuideContentDate(guide)));
    }
  });

  it("화면 날짜까지 올린 글 — 실제 글이고, 화면·사이트맵 날짜가 모두 그날이다", () => {
    expect(Object.keys(GUIDE_CONTENT_REVISED_REVIEW_1225).length).toBeGreaterThan(5);
    expect(GUIDE_REVIEW_1225_DAY < GUIDE_SEASON_2027_DAY && GUIDE_SEASON_2027_DAY <= TODAY_KST).toBe(true);
    for (const [slug, day] of Object.entries(SCREEN_RAISED)) {
      const guide = bySlug.get(slug);
      expect(guide, slug).toBeDefined();
      expect(getGuideContentDate(guide!), slug).toBe(day);
      expect(getGuideSitemapDate(guide!), slug).toBe(withReview(slug, day));
    }
  });

  it("전체 점검 목록 — 실제 글이고, 겹치지 않으며, 화면 날짜는 바꾸지 않고, 날짜는 오늘(KST) 이전이다", () => {
    expect(GUIDE_FULL_REVIEW_DAY).toBe("2026-12-25");
    expect(GUIDE_FULL_REVIEW_DAY <= TODAY_KST).toBe(true);
    expect(GUIDE_FULL_REVIEW_SLUGS.size).toBeGreaterThan(150);
    for (const slug of GUIDE_FULL_REVIEW_SLUGS) {
      const guide = bySlug.get(slug);
      expect(guide, slug).toBeDefined();
      expect(screenRaised(slug) || getGuideContentDate(guide!) < GUIDE_FULL_REVIEW_DAY, slug).toBe(true);
      expect([GUIDE_FULL_REVIEW_DAY, GUIDE_SEASON_2027_DAY, GUIDE_RAISE_SEASON_DAY, GUIDE_PAY_STATS_DAY, GUIDE_WORDS_DAY, GUIDE_YOUTH_DAY, GUIDE_EITC_DAY, GUIDE_RATES_DAY].map((day) => withReview(slug, day)), slug).toContain(getGuideSitemapDate(guide!));
    }
    // 기준 글(자동 광고 확인용)은 이번에도 손대지 않았다
    expect(GUIDE_FULL_REVIEW_SLUGS.has("nurse-salary")).toBe(false);
  });

  it("2027-01-01 요율 전환 목록 — 실제 글이고, 화면 날짜는 바꾸지 않고, 사이트맵 날짜만 그날이다", () => {
    expect(GUIDE_RATE_SWITCH_DAY).toBe("2027-01-01");
    expect(GUIDE_RATE_SWITCH_DAY <= TODAY_KST).toBe(true);
    expect(GUIDE_RATE_SWITCH_SLUGS.size).toBeGreaterThan(20);
    for (const slug of GUIDE_RATE_SWITCH_SLUGS) {
      const guide = bySlug.get(slug);
      expect(guide, slug).toBeDefined();
      expect(getGuideContentDate(guide!) < GUIDE_RATE_SWITCH_DAY, slug).toBe(true);
      expect(getGuideSitemapDate(guide!), slug).toBe(GUIDE_RATE_SWITCH_DAY);
    }
    // 2026년 요율이라고 밝힌 기준 글은 전환 대상이 아니다
    expect(GUIDE_RATE_SWITCH_SLUGS.has("nurse-salary")).toBe(false);
  });

  it("2027-01-02 공포·고시 반영 목록 — 실제 글이고, 1월 1일 목록과 겹치지 않으며, 사이트맵 날짜만 그날이다", () => {
    expect(GUIDE_FACTS_DAY).toBe("2027-01-02");
    expect(GUIDE_FACTS_DAY <= TODAY_KST).toBe(true);
    expect(GUIDE_FACTS_SLUGS.size).toBe(20);
    for (const slug of GUIDE_FACTS_SLUGS) {
      const guide = bySlug.get(slug);
      expect(guide, slug).toBeDefined();
      expect(GUIDE_RATE_SWITCH_SLUGS.has(slug), slug).toBe(false);
      expect(getGuideContentDate(guide!) < GUIDE_FACTS_DAY, slug).toBe(true);
      expect(getGuideSitemapDate(guide!), slug).toBe(GUIDE_FACTS_DAY);
    }
  });

  it("보강이 있는 칩 없는 글은 모두 행이 있거나 링크 한 줄 보강이다 — 보강을 더하고 날짜를 잊지 않게", () => {
    const missing = Object.keys(guideSupplements).filter((slug) => {
      const guide = bySlug.get(slug);
      if (!guide) return false;
      return getGuideContentDate(guide) === guide.publishedDate && !(slug in GUIDE_SITEMAP_ONLY_REVISED) && !GUIDE_FULL_REVIEW_SLUGS.has(slug) && !LINK_ONLY.has(slug);
    });
    expect(missing).toEqual([]);
  });

  it("실제 sitemap() 이 행의 날짜를 lastmod 로 낸다", () => {
    const source = `globalThis.fetch = () => { throw new Error('Network forbidden in sitemap fixture'); };
      const sitemap = require('./src/app/sitemap.ts').default;
      const { GUIDE_SITEMAP_ONLY_REVISED: rows } = require('./src/lib/guideSitemapDates.ts');
      const paths = new Set(Object.keys(rows).map(slug => 'https://www.moneysalary.com/guides/' + slug));
      console.log(JSON.stringify(sitemap().filter(item => paths.has(item.url)).map(item => ({ url: item.url, date: item.lastModified }))));`;
    const rows = JSON.parse(execFileSync(process.execPath, ["--import", "tsx", "-e", source], {
      cwd: process.cwd(), encoding: "utf8", timeout: 30_000, maxBuffer: 1024 * 1024,
    })) as Array<{ url: string; date: string }>;
    expect(rows).toHaveLength(Object.keys(GUIDE_SITEMAP_ONLY_REVISED).length);
    for (const { url, date } of rows) {
      const slug = url.slice("https://www.moneysalary.com/guides/".length);
      // 화면 날짜까지 올린 글도 그 뒤(2027-01-02)에 다시 고쳤으면 사이트맵은 늦은 날이다 — 위 '화면 날짜까지 올린 글' 시험과 같은 식
      expect(date, slug).toBe(withReview(slug, SCREEN_RAISED[slug] ?? GUIDE_SITEMAP_ONLY_REVISED[slug]));
    }
  }, 35_000);
});

// ── 보강 고정 핀 (rf-04, 2026-11-15) ─────────────────────────────────────────────────────────────
// 위 '보강이 있는 칩 없는 글' 검사는 행이 있는지만 본다. 그래서 (가) '수정' 칩이 있는 글에 보강을 더하거나 고칠 때,
// (나) 이미 행이 있는 글의 보강을 다시 고칠 때 사이트맵 날짜를 잊어도 실패하지 않았다(머리 주석 ★ ①: 칩이 있든 없든 행).
// 그래서 모든 광고 아래 보강(guideSupplements, 링크 한 줄 보강 포함)의 내용을 해시로 고정한다. 보강이 바뀌어 아래 검사가 실패하면:
//   ① 그 글의 사이트맵 전용 행(src/lib/guideSitemapDates.ts)을 보강을 실제로 고친 날(KST, 게시일·미래 날짜 금지)로 올리고
//      (링크 한 줄만 바뀐 보강은 날짜를 올리지 않는다 — LINK_ONLY),
//   ② 다시 돌려 실패 메시지가 찍은 줄(새 해시와 지금 사이트맵 날짜)을 아래 핀에 그대로 넣는다.
// 핀의 날짜 = 그 내용의 보강이 사이트맵에 알려진 날. getGuideSitemapDate 가 그보다 이르면 실패한다(행을 지우거나 되돌린 경우).
// 보강 HTML 이 읽는 데이터 상수(최저임금·실업급여·PS 이력·DART 평균 등)가 바뀌어도 화면 보강이 바뀐 것이라 같은 절차다.
// 해시 = sha256(보강 HTML, utf8) 앞 16자. 템플릿 리터럴은 줄바꿈을 LF 로 읽으므로 체크아웃 줄바꿈과 무관하다.
// 연봉 통계 세 편(guideContentRevisions.payStats.ts)은 표의 칸과 요율 연도를 뺀 글로 센다 — 세후 월급이 현행 요율을 따라 1월 1일에 저절로 바뀌고,
//   표의 숫자는 y27PayStats.test.ts 가 지킨다. 글이나 표의 제목을 고치면 다른 글과 똑같이 여기서 걸린다.
const SUPPLEMENT_PINS: Readonly<Record<string, readonly [hash: string, day: string]>> = {
  "basic-pension-65-2026": ["806dc8c96575dc39", "2026-12-25"],
  "bonus-tax-rate": ["324bbc5ba3e8915a", "2026-12-25"],
  "career-break-financial-plan": ["10b01da9f9811251", "2026-11-03"],
  "child-support-100-2026": ["8ad998e58c6724ee", "2027-01-02"],
  "comprehensive-income-tax-2026": ["1dda248c2f5e156b", "2027-01-01"],
  "coupang-fulfillment-night-pay-2026": ["c5a0167288538c1c", "2026-11-03"],
  "crypto-tax-2026": ["f37f0fcbde4e25eb", "2026-11-03"],
  "earned-income-credit-2026": ["d72d927ed361c2fa", "2026-12-27"],
  "energy-voucher-2026": ["54ba662cc842dafe", "2026-12-25"],
  "etf-beginner": ["02d83e22676c9dea", "2026-05-16"],
  "financial-income-tax": ["32039d2a96d709b7", "2026-12-25"], // 2026-12-27 링크 이름만 바뀜 — 날짜는 그대로
  "first-home-2026-strategy": ["30fac7642e3eae7b", "2026-12-25"],
  "four-major-insurance-complete": ["dc9f27a510e0fb2c", "2027-01-01"],
  "gap-investment-risk": ["d65abbf98c3a3bfc", "2026-11-03"],
  "health-insurance-2026-guide": ["4e29f8373682e474", "2026-12-25"],
  "hl-mando-salary-2026": ["9b6fc0e1fe90c437", "2026-12-25"],
  "isa-account-guide": ["bb3720983a7b33c3", "2027-01-02"],
  "kai-salary-2026": ["691e4ded995b694d", "2026-11-03"],
  "minimum-wage-impact-2026": ["a1f526db18643197", "2027-01-01"],
  "n-job-tax-2026": ["2546c08b4dc0201d", "2026-11-03"],
  "national-pension-strategy-2026": ["1cd901d5acebd066", "2026-12-25"],
  "newlywed-tax-benefits-2026": ["16bb6961a12c90ec", "2026-11-03"],
  "nurse-salary": ["1851d4e7104374c5", "2026-09-25"],
  "one-home-capital-gains-12eok-2026": ["5a35e5d313cce9db", "2026-10-06"],
  "p2p-investment-risk": ["9dfe06cd777e4a0f", "2026-12-25"],
  "parental-leave-6plus6-2026": ["3634f1989e290ab8", "2026-12-25"],
  "parental-leave-complete-guide": ["1c361d977b0676be", "2027-01-02"],
  "performance-pay-complete-2026": ["23180f7860fc6d5a", "2026-11-03"],
  "property-downsizing-1home-2026": ["89219683d0a9c50a", "2026-12-25"],
  "public-company-salary-ranking-2026": ["b1f052703c1893b4", "2026-10-03"],
  "real-estate-capital-gains-2026": ["fea204940f3a8fad", "2026-11-01"],
  "rent-deposit-protection": ["1d74d14153527769", "2026-11-03"],
  "retirement-planning": ["191dc78d852ef6fb", "2026-10-03"],
  "retirement-planning-30s": ["c8f0117f1e097b74", "2026-11-03"],
  "samsung-bonus-treasury-stock-15-trillion-2026": ["6eb9160a28aca510", "2026-11-20"],
  "samsung-medison-salary-2026": ["ecd2a15f74d1abae", "2026-11-03"],
  "samsung-opi-forecast-2027": ["55d0bea0831882f9", "2027-01-02"],
  "samsung-opi-tai-complete-2026": ["995857fcfc051ca8", "2026-10-08"],
  "samsung-special-bonus-q3-preview-2027": ["7e7096d32bb41c17", "2026-11-20"],
  "samsung-vs-sk-hynix-stock-bonus-2026": ["8ee92a1823af7b1f", "2026-11-18"],
  "samsung-wage-negotiation-2026": ["0e7889dd4e680ff5", "2026-12-25"],
  "semiconductor-entry-salary-2026": ["a1fcadedf198dcb7", "2026-12-25"],
  "side-hustle-tax-2026": ["a5f033007286c39d", "2026-12-25"],
  "sk-hynix-ps-cash-vs-stock-scenarios-2026": ["ea8424f216eae7f4", "2026-11-18"],
  "sk-hynix-ps-forecast-2027": ["a785d39bc522e068", "2026-12-25"],
  "sk-hynix-stock-2026": ["e11ce6ebce990a3b", "2026-11-03"],
  "sk-hynix-wage-2026": ["3e51f53451ee918c", "2026-12-25"],
  "social-insurance-reduction": ["9ce77d844bd5c044", "2027-01-01"],
  "tax-refund-mistakes-2026": ["eb2599545c0354ed", "2026-12-27"],
  "temp-two-home-3year-rule-2026": ["a9bf9822802e740a", "2026-11-01"],
  "unemployment-benefits-complete": ["a363cff1123666d0", "2027-01-02"],
  "unemployment-insurance-2026": ["ad126c66e88d49e9", "2027-01-02"],
  "vat-filing-2026": ["b88455d06fb69eff", "2026-11-03"],
  "year-end-tax-2026": ["d9312d4904ce1fcc", "2026-12-26"],
  "multi-home-heavy-tax-2026": ["39f17af8a50dba60", "2026-12-25"],
  "jeonse-scam-prevention": ["5583f195a13db3d9", "2026-12-25"],
  "marriage-tax-benefits-2026": ["edba0d1d2eaef8fa", "2026-12-25"],
  "real-estate-tax-comprehensive": ["e0636e3413da9af5", "2026-12-25"],
  "subscription-account-tips": ["af3d7fc4ee3759a0", "2026-12-25"],
  "bond-fund-distribution-tax-2026": ["9c7820771c2c4769", "2026-12-25"],
  "bond-investment-tax-2026": ["2eec3d866e68a23d", "2026-12-25"],
  "comprehensive-financial-income-2000-2026": ["f5f7df4e8e69a47b", "2026-12-25"],
  "crypto-tax-deferred-2027-2026": ["80fb00c1d2da27b8", "2026-12-25"],
  "dividend-vs-growth-tax-2026": ["bab6b95a63e16191", "2026-12-25"],
  "domestic-vs-overseas-etf-tax-2026": ["077200232b67d036", "2026-12-25"],
  "fund-sell-timing-tax-2026": ["7350f0e47a4caeb6", "2026-12-25"],
  "fx-gain-tax-2026": ["e9618abc7e1e2e0e", "2026-12-25"],
  "isa-maturity-tax-saving-2026": ["d7f695c6c4901110", "2027-01-02"],
  "p2p-investment-tax-2026": ["b41f3c0e750e9858", "2026-12-25"],
  "reits-tax-vs-direct-real-estate-2026": ["cdf0f6197afe439d", "2026-12-25"],
  "us-dividend-withholding-15-2026": ["faccc97eb5dd4f02", "2026-12-25"],
  "us-stock-tax-saving-5strategies-2026": ["79de894cad9d92dc", "2026-12-25"],
  "bonus-property-sell-same-year-2026": ["dc0f9347012bbf67", "2026-12-25"],
  "commercial-office-capital-gains-2026": ["1a26318536c83428", "2026-12-25"],
  "farmland-forest-capital-gains-2026": ["7e53edc5b6ed5022", "2026-12-25"],
  "gangnam-vs-gangbuk-prop-tax-2026": ["ad465e7e3df6e3e0", "2026-12-25"],
  "lease-right-transfer-tax-2026": ["c5bd99002e95296d", "2026-12-25"],
  "newlywed-joint-ownership-2026": ["6b744fe1ffe2ba8a", "2026-12-25"],
  "one-home-prop-tax-12eok-2026": ["0bcae326f48c0a67", "2026-12-25"],
  "parcel-vs-occupancy-right-tax-2026": ["91f86464186bfaf0", "2026-12-25"],
  "redevelopment-tax-3-step-2026": ["1a3206fb8b704511", "2026-12-25"],
  "rental-business-prop-tax-exclusion-2026": ["061541f82f623dba", "2026-12-25"],
  "rental-dispute-protection-2026": ["ee1583f9d36c48a3", "2026-12-25"],
  "rental-income-2000man-tax-2026": ["210b65de91c9136d", "2026-12-25"],
  "rental-report-obligation-2026": ["34f9dc193ebc028a", "2026-12-25"],
  "burdened-gift-strategy-2026": ["80f80d74a8a6f679", "2026-12-25"],
  "child-fund-gift-strategy-2026": ["b26ad7397c6e1866", "2026-12-25"],
  "child-gift-10year-rule-2026": ["095a752dbe97b1d8", "2026-12-25"],
  "child-lifecycle-savings-2026": ["2f811eecbd55c35e", "2026-12-27"],
  "family-trust-2026": ["973eb1fb69aba5d7", "2026-12-25"],
  "gift-children-with-bonus-2026": ["989cda6d3ba89315", "2026-12-25"],
  "gift-vs-transfer-asset-2026": ["f5197144ea6625b5", "2026-12-25"],
  "inheritance-tax-2026": ["c57b8ab89e787d0a", "2026-12-25"],
  "annuity-retirement-order-2026": ["1eb506091232c23c", "2026-12-25"],
  "dependent-check-before-bonus-2026": ["dd08b2d43e160a2f", "2026-12-25"],
  "health-insurance-continue-after-retire-2026": ["0b3870322fbed731", "2026-12-25"],
  "irp-pension-payout-tax-2026": ["b5f0fdaabf6d78a4", "2026-12-25"],
  "life-expectancy-asset-2026": ["d15ff5c9ca800960", "2026-12-25"],
  "optional-continue-after-bonus-2026": ["5de144af7a32621f", "2026-12-25"],
  "out-of-pocket-limit-2026": ["e2d092439888390e", "2026-12-25"],
  "retirement-home-strategy-2026": ["41aeddc23d878f24", "2026-12-25"],
  "reverse-mortgage-2026": ["3060b0981d81d9f9", "2026-12-25"],
  "severance-lump-vs-irp-2026": ["43a853008aab0c94", "2026-12-25"],
  "cancer-checkup-5-2026": ["bb11cdaf74dabbdd", "2026-12-25"],
  "childcare-support-comprehensive-2026": ["a3b40655f6eb81b9", "2027-01-02"],
  "dementia-insurance-2026": ["791ff4b9d95c5c82", "2026-12-25"],
  "elder-care-insurance-2026": ["3b833a1f700467cf", "2026-12-25"],
  "industrial-accident-benefit-2026": ["0daa6e3d9e8459b2", "2026-12-25"],
  "low-income-support-4benefits-2026": ["7763e7c346826719", "2026-12-25"],
  "newlywed-child-birth-benefit-2026": ["f969cbcaa0fadbf2", "2027-01-02"],
  "real-life-insurance-combo-2026": ["660f64a10f0bfc29", "2026-12-25"],
  "tax-reduction-disabled-2026": ["610640184a3191e2", "2026-12-25"],
  "veteran-benefit-2026": ["029f71e99acc2bc7", "2026-12-25"],
  "youth-k-pass-mass-transit-2026": ["c5be237906e48863", "2026-12-25"],
  "annual-leave-refund-2026": ["4962eb2bc431485a", "2027-01-02"],
  "business-trip-expense-tax-2026": ["95ed9086e9ba1c34", "2026-12-25"],
  "career-gap-rehire-benefit-2026": ["c8802e5fede4def2", "2027-01-02"],
  "child-tuition-tax-free-2026": ["662d309e29c49a2d", "2026-12-25"],
  "december-vs-january-bonus-2026": ["ce830f06d1c4b27d", "2026-12-29"],
  "dismissal-procedure-2026": ["aee882ea99e3a074", "2026-12-25"],
  "employer-blacklist-check-2026": ["c62507290e12ad34", "2026-12-25"],
  "overtime-night-holiday-pay-2026": ["18415456fd7a9f2c", "2026-12-25"],
  "overtime-proof-claim-2026": ["049dd526d1d65a66", "2026-12-25"],
  "sexual-harassment-protection-2026": ["ca30b029cf779ad3", "2026-12-25"],
  "tax-free-meal-commute-2026": ["574d29a9d40452c6", "2026-12-25"],
  "voluntary-vs-recommended-resignation-2026": ["f8ca401d3674744d", "2026-12-25"],
  "work-contract-check-7-2026": ["2fe03f6cfa7134cc", "2026-12-26"],
  "carryover-loss-15year-2026": ["81f6e5a6422a2497", "2026-12-25"],
  "consumption-tax-simple-vs-general-2026": ["b92aa0c0c4072f0c", "2026-12-25"],
  "digital-nomad-visa-korea-2026": ["602f7c6730fe8b15", "2026-12-25"],
  "executive-bonus-corporate-limit-2026": ["ac0b0bad4fa21c11", "2026-12-25"],
  "foreign-flat-tax-19-2026": ["26b26ab351e138d4", "2026-12-25"],
  "other-income-tax-strategy-2026": ["004c897b5d13d76b", "2026-12-25"],
  "overseas-resident-tax-2026": ["620b00ba0b6c2f30", "2026-12-25"],
  "personal-vs-corporation-tax-2026": ["6f4f210f0108ecba", "2026-12-25"],
  "tax-amnesty-self-report-2026": ["750be70b2d51f811", "2026-12-25"],
  "vat-refund-2026": ["7b0d7228dfee9538", "2026-12-25"],
  "bonus-split-payout-1000-saving-2026": ["ed6ea10df265a321", "2026-12-25"],
  "employee-stock-ownership-2026": ["4b65f6b9e9cc1a34", "2026-12-25"],
  "foreign-bonus-structure-2026": ["190e94cfdebd7edd", "2026-12-25"],
  "kakao-rsu-tax-saving-2026": ["3492e20465db2811", "2026-12-25"],
  "moving-company-bonus-2026": ["483847f66a909663", "2026-12-25"],
  "naver-rsu-tax-strategy-2026": ["4d66c3defb38f55e", "2026-12-25"],
  "retention-bonus-3year-split-2026": ["b965ad577ae74993", "2026-12-25"],
  "sign-on-bonus-tax-2026": ["3ce695b960a11a99", "2026-12-25"],
  "stock-option-exercise-timing-2026": ["398e561843d40a97", "2026-12-25"],
  "stock-option-with-bonus-2026": ["28821896a4552829", "2026-12-25"],
  "toss-rsu-ipo-tax-2026": ["340e92462539518f", "2026-12-25"],
  "total-income-adjustment-bonus-2026": ["3c79ca45f3b11b64", "2026-12-25"],
  "credit-score-850-strategy-2026": ["06288494de8f1a8d", "2026-12-25"],
  "internet-bank-savings-5percent-2026": ["07fa6cf1898db819", "2026-12-25"],
  "newlywed-asset-tax-saving-2026": ["bcaab5697d4254f8", "2026-12-25"],
  "newlywed-didimdol-bomgijari-2026": ["72b8533564823ff1", "2026-12-25"],
  "newlywed-loan-limit-2x-2026": ["56194ee4dac9db8e", "2026-12-25"],
  "youth-3account-combination-2026": ["5cb64c30bacab522", "2027-01-02"],
  "youth-housing-dream-1eok-2026": ["0fb126974cfb611b", "2026-12-25"],
  "youth-housing-dream-account-detail-2026": ["842c868d597e73f4", "2026-12-25"],
  "youth-investment-savings-tax-free-2026": ["a0d2da83cbdc697e", "2026-12-25"],
  "youth-leap-account-2026": ["30e89656275b4440", "2026-12-27"],
  "youth-monthly-rent-support-2026": ["e50999d8bb169bc3", "2026-12-25"],
  "youth-subscription-60points-2026": ["7e7a1f0acf1c7741", "2026-12-25"],
  "cpa-salary-table-2026": ["ee44d499c5a3174d", "2026-12-25"],
  "lg-hyundai-posco-bonus-2026": ["4f1a51f0dae04a57", "2026-12-26"],
  "hometax-year-end-preview-2026": ["181fb4deb580cba0", "2026-12-26"],
  "big-corp-vs-mid-2026": ["7a6c4084a819fef6", "2026-12-26"],
  "career-change-mid-level": ["38321672df93b6f7", "2026-12-26"],
  "industry-best-jobs-2026": ["1aec5af5383ffdfa", "2026-12-26"],
  "bonus-1eok-net-payment-2026": ["6a1de1afeb661742", "2027-01-02"],
  "job-change-salary-jump-2026": ["fcc8a491b28fb118", "2026-12-26"],
  "salary-negotiation-real-scripts-2026": ["a10fd9b0d4260d24", "2026-12-26"],
  "salary-negotiation-script-2026": ["6ff81b8788e98bb3", "2026-12-27"],
  "salary-negotiation-secret": ["34e90b10005192b5", "2026-12-26"],
  "youth-jump-account-2026": ["9840a019cbf352a1", "2026-12-27"],
  "four-insurance-ceiling-summary-2026": ["9699ffd867e7941b", "2027-01-02"],
  // 2027-01-02 — 표가 2026년 요율인 성과급 글의 "2027년에 받으면"(supplements-bonus-2027.ts)
  "bonus-5000-net-payment-2026": ["1d29ee0e972b0800", "2027-01-02"],
  "bonus-health-4-percent-2026": ["f12aa11e4b11a1a7", "2027-01-02"],
  "income-tax-8-step-bracket-2026": ["4af32647c08906b6", "2027-01-02"],
};

const supplementHash = (html: string) => createHash("sha256").update(html, "utf8").digest("hex").slice(0, 16);
/** 핀으로 세는 글 — 현행 요율을 따라 바뀌는 표를 가진 글은 칸과 요율 연도를 뺀다 */
const pinned = (slug: string) => {
  const html = guideSupplements[slug] ?? "";
  return slug in GUIDE_CONTENT_REVISED_PAY_STATS ? html.replace(/<td>[\s\S]*?<\/td>/g, "<td></td>").replace(/\d{4}년 요율/g, "현행 요율") : html;
};
const pinLine = (slug: string) => {
  const guide = bySlug.get(slug);
  const day = guide ? getGuideSitemapDate(guide) : "가이드 없음";
  return `"${slug}": ["${supplementHash(pinned(slug))}", "${day}"],`;
};

describe("guideSitemapDates — 보강 고정 핀: 보강이 바뀌면 사이트맵 날짜를 잊지 않게 (rf-04, 칩 있는 글 포함)", () => {
  it("모든 광고 아래 보강에 핀이 있고, 없는 보강의 핀은 남기지 않는다 — 새 보강은 행과 핀을 함께 넣는다", () => {
    const missing = Object.keys(guideSupplements).filter((slug) => !(slug in SUPPLEMENT_PINS));
    expect(missing.map(pinLine), "새 보강: 사이트맵 전용 행을 고친 날로 넣고 이 줄을 SUPPLEMENT_PINS 에").toEqual([]);
    expect(Object.keys(SUPPLEMENT_PINS).filter((slug) => !(slug in guideSupplements))).toEqual([]);
  });

  it("보강 내용이 핀과 같다 — 바뀌었으면 행을 고친 날(KST)로 올린 뒤 찍힌 줄로 핀을 바꾼다", () => {
    const changed = Object.entries(SUPPLEMENT_PINS)
      .filter(([slug, [hash]]) => slug in guideSupplements && supplementHash(pinned(slug)) !== hash)
      .map(([slug]) => pinLine(slug));
    expect(changed, "보강이 바뀐 글: 행 날짜를 먼저 올리고 다시 돌린 뒤 이 줄로 핀 교체").toEqual([]);
  });

  it("사이트맵 날짜는 핀의 날짜보다 이르지 않고, 핀 날짜는 오늘(KST) 이전이다", () => {
    for (const [slug, [, day]] of Object.entries(SUPPLEMENT_PINS)) {
      const guide = bySlug.get(slug);
      expect(guide, slug).toBeDefined();
      expect(day, slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(day <= TODAY_KST, slug).toBe(true);
      expect(getGuideSitemapDate(guide!) >= day, `${slug}: 사이트맵 ${getGuideSitemapDate(guide!)} < 핀 ${day}`).toBe(true);
    }
  });

  it("해시는 보강 한 글자 변화에도 바뀐다(검사 자체의 민감도)", () => {
    const [slug] = Object.keys(SUPPLEMENT_PINS);
    const html = guideSupplements[slug];
    expect(supplementHash(html)).toBe(SUPPLEMENT_PINS[slug][0]);
    expect(supplementHash(`${html} `)).not.toBe(SUPPLEMENT_PINS[slug][0]);
    expect(supplementHash(html.replace(/\d/, (d) => String((Number(d) + 1) % 10)))).not.toBe(SUPPLEMENT_PINS[slug][0]);
  });
});
