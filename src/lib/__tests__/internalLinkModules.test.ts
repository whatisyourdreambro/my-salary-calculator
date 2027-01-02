// 서버 컴포넌트 링크 모듈 클릭 계측 회귀 가드 (2026-09-05, 10배 계획 retention-pv-6)
//
// 배경: RelatedCompanies·CompanyIndustryRank 등 회사·직업 페이지 링크 모듈은 서버 컴포넌트라
// onClick 이 없어 guide_cta_click 이 0건이었다. 루트 레이아웃의 InternalLinkTracker 가
// document 클릭 위임으로 [data-msy-module] 안의 내부 링크를 기존 guide_cta_click(position=모듈)
// 으로 보낸다. 모듈 속성이 빠지거나 새 이벤트명이 생기면(9/7 'position' 측정기준 밖) 계측이 끊기므로
// 소스를 스캔한다 (adFillEvents.test.ts 와 같은 방식 — jsdom 없음).

import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

/** 모듈 파일 → 기대 data-msy-module id (≤70종 — GA4 position 측정기준 카디널리티, 아래 MAX_MODULE_IDS 주석) */
const MODULES: Record<string, string[]> = {
  "src/app/guides/[slug]/GuidePageClient.tsx": ["guide-primary-calculator"],
  "src/components/CompanyIndustryRank.tsx": ["industry-rank"],
  "src/components/RelatedCompanies.tsx": ["related-companies"],
  "src/components/CompanyConnections.tsx": ["company-connections"],
  "src/components/BonusClusterLinks.tsx": ["bonus-cluster"],
  "src/components/YearEndTaxClusterView.tsx": ["year-end-cluster"],
  "src/components/SiblingHubsNav.tsx": ["sibling-hubs"],
  "src/components/ListedSalaryBandTable.tsx": ["listed-band"],
  // 2026-11-15 N2-perf-02 — RelatedCalculators 서버 컴포넌트 전환: onClick 직접 계측 → section 모듈 속성 위임(같은 position 값)
  "src/components/RelatedCalculators.tsx": ["related-calc"],
  // 2026-09-11 S1-0/S1-2: 계산기 결과 핀·성과급 22쪽 결과 직하(광고 아래) 링크
  "src/components/SimpleCalculatorArticle.tsx": ["calc-next-pins"],
  "src/components/BonusNextLinks.tsx": ["bonus-next-links"],
  // 2026-09-12 S2-2: 회사 표 '연 실수령' 셀 → /salary 리포트 hop (행당 1, 높이 0)
  "src/components/CompanySalaryTable.tsx": ["company-salary-net"],
  // 2026-10-09 삼성 DS 특별성과급 세부안 보도 요약 — calc/layout 맨 끝(모든 광고 아래), 새 글 링크 1개
  "src/components/calc-after/NewsView.tsx": ["calc-news-note"],
  // 2026-12-26 계산기별 글(CalcArticle, 광고 아래)과 회사 쪽의 성과급 한 문단
  "src/components/calc-articles/ArticleBody.tsx": ["calc-article"],
  "src/components/CompanyBonusLine.tsx": ["company-bonus-line"],
  // 2026-12-27 회사 84곳의 급여 사실 — 성과급 한 줄이 있는 회사는 그 링크가 이 안에 있다
  "src/components/CompanyPayFacts.tsx": ["company-pay-facts"],
  "src/components/CompareBonusFacts.tsx": ["compare-bonus-facts"],
  // 2026-12-26 상장사 쪽의 연차별 표와 광고 아래 블록
  "src/components/CareerPayTable.tsx": ["listed-career-net"],
  "src/components/ListedCompanyMore.tsx": ["listed-more"],
  // 2026-12-26 업종 순위 28쪽과 대기업 순위의 광고 아래 블록
  "src/components/IndustryRankingMore.tsx": ["industry-entry-more"],
  "src/components/BigCompanyRankingMore.tsx": ["ranking-more"],
  // 2026-11-18 R5 AFTERADS(RL-29·RL-30, 10월 S18·CS-27 재착지) — calc/layout 의 CalcNewsNote 뒤·TopicNextSteps 앞(모든 광고 아래)
  // 페이지별 링크 줄과 같은 자리의 공식 기준표
  "src/components/calc-after/LinksView.tsx": ["calc-after-ads", "calc-after-ads-facts"],
  // 2026-11-18 R5 AFTERADS(RL-52, 10월 MI-14) — /guides 인덱스 PageFooterAds·보강·공유 뒤 주제별 허브 7곳
  "src/components/GuideIndexHubLinks.tsx": ["guides-hub-links"],
  // 2026-11-18 R5 AFTERADS(RL-52, 10월 MI-15) — 주제 허브 3곳 MultiplexAd·공유 뒤 새로 추가된 계산기·안내
  "src/app/hub/[id]/page.tsx": ["hub-after-ads"],
  // 2026-12-25 회사·비교 페이지 비교·성과급·순위 링크와 공시 평균연봉 표 — salary-db/layout 의 PageFooterAds 아래
  "src/components/CompanyNextSteps.tsx": ["company-after-ads"],
  // 2026-12-27 머리글 검색 결과(친 말이 주소에 담기는 회사 목록 링크는 뺀다)와 없는 쪽(404)의 비슷한 쪽 셋
  "src/components/header/SearchBody.tsx": ["header-search"],
  "src/components/header/MissingPageHelp.tsx": ["missing-page"],
  // 2026-11-01 G4 '만든 사람과 확인 방법' — 핵심 페이지·layout 맨 끝(모든 광고 아래), /about·/contact 링크 2개
  "src/components/EditorialTrustNote.tsx": ["editorial-trust-note"],
  // 2026-11-15 RL-12 T14f (10월 c5ef14c80 W3-I RPM-08) — 봉급표 2026 4쪽의 기존 교차 링크·전체표 각주 링크에 링크 단위로 단다.
  // 한 모듈이 4개 페이지 파일에 걸쳐 여기에는 대표 1파일만 등재(id 1종으로 셈) — 나머지 3파일은 아래 PAY_FULL_NEXT_FILES 블록이 확인.
  "src/app/civil-servant-pay-2026/page.tsx": ["pay-full-next"],
  // 2026-12-25 y27 REV-11 — 2027 봉급표 예상 쪽 마지막 광고 아래 실수령 계산기 문단
  // 2027-01 — 마지막 광고 아래 직렬별 2027 봉급표 링크. 같은 모듈이 2027 4쪽에 걸쳐 있어 나머지 3파일은 아래 PAY_2027_NEXT_FILES 가 확인.
  "src/app/civil-servant-pay-2027/page.tsx": ["pay-2027-next", "pay-net-calc"],
  "src/app/job/[slug]/page.tsx": [
    "job-related-calc",
    "job-companies",
    "job-pay-table",
    "job-siblings",
    // 2026-11-18 R5 JOBS (RL-55, 10월 MI-12 재착지) — 공무원·교원·경찰·소방 9쪽 MultiplexAd 뒤 계산기 한 줄
    "job-after-ads",
    // 2026-12-25 INDEXING-07 — 간호사·회계사·은행원 쪽 마지막 광고 아래 급여 가이드 한 줄
    "job-guide",
    // 2026-12-26 — 이 연봉은 상위 몇 % 인지 한 줄(모든 직업, 마지막 광고 아래)
    "job-pay-rank",
  ],
  // 2026-09-25 B19(e) — 리포트 P1 '삼성 계산기·성과급 모음·기업 연봉 후속 링크 계측 확인'에서
  // 추적이 없던 후속 링크 모듈(속성만 추가, 높이·마크업 무변경)
  "src/app/calc/samsung-bonus/page.tsx": ["samsung-related"],
  "src/app/calc/bonus-calculators/page.tsx": [
    "bonus-hub-calcs",
    "bonus-hub-calendar",
    "bonus-hub-news",
    "bonus-hub-tools",
  ],
  "src/components/CompanyBonusCalculatorLink.tsx": ["company-bonus-calc"],
  "src/components/CompanyDisclosedSalary.tsx": ["company-disclosed"],
  "src/components/CompanySalaryGroupNotice.tsx": ["company-group-peers"],
  "src/components/CompanyNarrative.tsx": ["company-narrative"],
  "src/components/CompanyInsights.tsx": ["company-insights"],
  "src/components/CompanyFaq.tsx": ["company-faq"],
  "src/app/salary-db/[id]/CompanyDetailClient.tsx": ["company-top-cards", "company-savings-goal"],
  // 2026-09-26 RPM-02 — 모듈 id 가 없던 내비 표면(헤더·이동 경로·푸터·허브 목록). 속성만 추가, 마크업·class·높이 무변경.
  // Header.tsx 는 이미 있던 리터럴 header-work-clock 도 함께 스캔된다(header-money-check 는 식 표기라 스캔 밖).
  // 안쪽 header-work-clock·header-money-check 링크는 closest() 로 header-nav 보다 먼저 잡힌다.
  "src/components/Header.tsx": ["header-nav", "header-work-clock"],
  "src/components/Breadcrumbs.tsx": ["breadcrumbs"],
  "src/components/Footer.tsx": ["footer"],
  "src/app/salary-db/SalaryDbClient.tsx": ["salary-db-hub"],
  // 2026-12-27 — 회사 찾기 칸 아래에 뜨는 다섯 곳
  "src/app/salary-db/CompanySearch.tsx": ["salary-db-search"],
  "src/app/salary-db/ranking/page.tsx": ["ranking-list"],
  // 2026-12-26 — 상단의 상위 10개 표도 job-hub, 마지막 광고 아래 461개 전체 순위는 job-ranking
  "src/app/job/page.tsx": ["job-hub"],
  "src/components/OccupationRanking.tsx": ["job-ranking"],
  // 2026-12-26 — 정부 조사로 만든 새 직업 쪽의 링크 셋(세후 월급 · 급여 사실 · 다른 직업)은 목적지로 갈리므로 id 하나. 종전 직업 쪽에서는 마지막 광고 아래 여섯 줄
  "src/app/job/[slug]/OccupationPage.tsx": ["occupation-links", "occupation-pay-rank"],
  "src/components/JobNearbyOccupations.tsx": ["job-nearby"],
  // 2026-11-18 R5 JOBS (RL-55, 10월 MI-13 재착지) — 공기업 업종 MultiplexAd 뒤 공기업·공공기관 연봉 계산기 링크
  "src/app/industry/[slug]/page.tsx": ["industry-list", "industry-after-ads", "industry-pay-rank", "industry-disclosed"],
  // 2027-01-02 — 기관별 연봉 쪽의 마지막 광고 아래 '이어서 보기'
  "src/app/public-institutions/[slug]/page.tsx": ["institution-more"],
  // 2026-12-26 — 계급·급수별 월급 쪽으로 가는 표(봉급표 다섯 쪽과 계급별 쪽의 맨 아래), 9·7·5급 직업 쪽의 호봉표
  "src/components/RankPayLinks.tsx": ["rank-pay-links"],
  "src/components/JobStepPay.tsx": ["job-step-pay"],
  // 2026-12-25 — 지역 쪽 마지막 광고 아래 공시 평균 급여 표
  "src/app/region/[slug]/page.tsx": ["region-disclosed"],
  // 2026-12-26 국세청 2025년 귀속 통계 — 모두 그 쪽의 마지막 광고 아래
  "src/components/FunOfficialWageStats.tsx": ["official-wage-stats"],
  "src/components/wage/AgePayDetails.tsx": ["age-pay-details"],
  "src/components/wage/BusinessPayTable.tsx": ["business-pay"],
  "src/components/wage/RegionDistrictPay.tsx": ["region-district-pay"],
  "src/components/wage/RegionRankTables.tsx": ["region-ranking"],
  "src/components/wage/SalaryPercentileBlock.tsx": ["salary-percentile"],
};

/**
 * 리포트 P1 대상 3개 화면의 '후속 링크' 파일 전부 — 각 파일은 data-msy-module(위임 계측) 또는
 * trackGuideCTAClick(직접 계측) 중 정확히 하나로 클릭이 잡혀야 한다. 새 링크 모듈을 이 화면에
 * 추가하면 여기에도 등재할 것.
 */
const P1_FOLLOW_UP_FILES: Record<string, string[]> = {
  "/calc/samsung-bonus": [
    "src/app/calc/samsung-bonus/page.tsx",
    "src/app/calc/samsung-bonus/shared.tsx", // ResultNextLinks — onClick 직접 계측
    "src/components/calc-after/NewsView.tsx", // 2026-10-09 calc/layout 맨 끝 보도 요약(data-msy-module)
    "src/components/calc-after/LinksView.tsx", // 2026-11-18 R5 AFTERADS(RL-31·RL-32) calc/layout 보도 요약 뒤 영업이익표·링크 줄(data-msy-module)
    "src/components/RelatedCalculators.tsx",
    "src/components/EditorialTrustNote.tsx", // 2026-11-01 G4 calc/layout 맨 끝 확인 방법 상자(data-msy-module)
  ],
  "/calc/bonus-calculators": [
    "src/app/calc/bonus-calculators/page.tsx",
    "src/components/calc-after/LinksView.tsx", // 2026-11-18 R5 AFTERADS(RL-32) 마지막 광고 아래 실지급률 리포트 줄(data-msy-module)
    "src/components/RelatedCalculators.tsx",
  ],
  "/salary-db/[id]": [
    "src/app/salary-db/[id]/SamsungCompanySummaryLinks.tsx", // onClick 직접 계측(module_view 짝)
    "src/app/salary-db/[id]/CompanyDetailClient.tsx",
    "src/components/CompanySalaryTable.tsx",
    "src/components/CompanyDisclosedSalary.tsx",
    "src/components/CompanySalaryGroupNotice.tsx",
    "src/components/CompanyBonusCalculatorLink.tsx",
    "src/components/CompanyNarrative.tsx",
    "src/components/CompanyInsights.tsx",
    "src/components/CompanyIndustryRank.tsx",
    "src/components/CompanyConnections.tsx",
    "src/components/CompanyFaq.tsx",
    "src/components/RelatedCompanies.tsx",
    "src/components/RelatedCalculators.tsx",
    "src/components/CompanyNextSteps.tsx", // 2026-12-25 salary-db/layout PageFooterAds 아래(data-msy-module)
    "src/components/EditorialTrustNote.tsx", // 2026-11-01 G4 salary-db/layout 맨 끝 확인 방법 상자(data-msy-module)
  ],
};
const CHILD_LINK_WRAPPERS = new Set(["src/app/salary-db/[id]/SamsungCompanySummaryLinks.tsx"]);

/** 이미 onClick 으로 guide_cta_click 을 직접 보내는 모듈 — 속성을 주면 2중 집계 */
const SELF_TRACKED = [
  "src/components/NextActions.tsx",
  "src/components/RelatedGuides.tsx",
  "src/app/calc/samsung-bonus/shared.tsx",
];

// 2026-09-25: 15 → 30. GA4 이벤트 범위 맞춤 측정기준의 절삭 기준은 일 고유값 500개라
// position(모듈 id + 광고 슬롯 id + CTA 위치 + 제휴 배치 2종)이 수십 종이어도 (other) 로 묶이지 않는다.
// 2026-09-26 RPM-02: 30 → 40. 26 + 7(header-nav·breadcrumbs·footer·salary-db-hub·ranking-list·job-hub·industry-list) = 33,
// 여기에 Header.tsx 등재로 함께 스캔되는 기존 header-work-clock 1종을 더해 34. 근거는 15 → 30 때와 같다 —
// GA4 이벤트 범위 맞춤 측정기준의 절삭은 일 고유값 500개에서 일어나므로 수십 종은 (other) 로 묶이지 않는다.
// 목적지는 href 대신 17값 dest_tpl(analytics.ts destTemplate)로 본다.
// 2026-11-18 R5 AFTERADS: 40 → 50 (10월 0987bf4a4 와 같은 근거). 지금 39종(pay-full-next 포함)에 R5 의 마지막 광고 아래
// 모듈 — AFTERADS 4종(calc-after-ads·calc-after-ads-facts·guides-hub-links·hub-after-ads)과 JOBS 2종(job-after-ads·
// industry-after-ads) — 을 더하면 45종이다. GA4 이벤트 범위 맞춤 측정기준의 절삭은 일 고유값 500개에서 일어나므로
// 수십 종은 (other) 로 묶이지 않는다. 운영 중인 id 를 합치면 클릭 집계가 끊기므로 상한만 올린다.
// 2026-12-25: 50 → 60. 마지막 광고 아래 새 표·링크(회사·지역·업종·직업 가이드·2027 봉급표)로 51종 — 근거는 위와 같다.
// 2026-12-26: 60 → 70. 국세청 통계 표 여섯과 직업·업계의 한 줄(모두 마지막 광고 아래) — 근거는 위와 같다.
// 2026-12-27: 70 → 75. 회사 84곳의 급여 사실(마지막 광고 아래)과 회사 찾기 칸 아래의 다섯 곳(salary-db-search — 카드 목록 salary-db-hub 와
// 목적지가 같아 id 로만 갈린다). 근거는 위와 같다.
// 새 주소 묶음(기관·계급·직업 쪽)의 서로 이동 링크까지 80.
const MAX_MODULE_IDS = 80;
const ATTR_RE = /data-msy-module="([a-z0-9-]+)"/g;

/** 광고·쿠팡 컴포넌트 — 모듈 속성을 단 요소 안에 있으면 안 된다(광고 클릭은 ad_unit_click 몫, 속성은 링크 목록만 감싼다) */
const AD_COMPONENT_RE = /<(?:[A-Z][A-Za-z0-9]*Ad|PageFooterAds|AdPlacement|CoupangBanner|AffiliateSlot|OfferSlot)\b/;

/**
 * 소스에서 data-msy-module 리터럴을 단 JSX 요소의 원문(여는 태그 ~ 짝 닫는 태그)을 뽑는다.
 * 주석은 먼저 지운다. 같은 이름 태그의 중첩만 세는 가벼운 파서라 자기 닫힘 요소는 여는 태그만 돌려준다.
 */
function taggedElementSources(source: string): string[] {
  const src = source
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  const out: string[] = [];
  for (const m of src.matchAll(ATTR_RE)) {
    const open = src.lastIndexOf("<", m.index);
    const tag = /^<([A-Za-z][A-Za-z0-9.]*)/.exec(src.slice(open))?.[1];
    expect(tag, `data-msy-module="${m[1]}" 의 여는 태그를 찾지 못함`).toBeTruthy();
    const openEnd = src.indexOf(">", m.index);
    if (src[openEnd - 1] === "/") {
      out.push(src.slice(open, openEnd + 1));
      continue;
    }
    const re = new RegExp(`<${tag}[\\s>]|</${tag}>`, "g");
    re.lastIndex = open;
    let depth = 0;
    let end = -1;
    for (let t = re.exec(src); t; t = re.exec(src)) {
      depth += t[0].startsWith("</") ? -1 : 1;
      if (depth === 0) {
        end = t.index + t[0].length;
        break;
      }
    }
    expect(end, `data-msy-module="${m[1]}" <${tag}> 의 닫는 태그를 찾지 못함`).toBeGreaterThan(open);
    out.push(src.slice(open, end));
  }
  return out;
}

describe("내부 링크 모듈 계측", () => {
  it("각 링크 모듈 파일이 기대한 data-msy-module id 를 가진다", () => {
    for (const [file, ids] of Object.entries(MODULES)) {
      const src = read(file);
      for (const id of ids) {
        expect(src, `${file} 에 data-msy-module="${id}" 가 없음`).toContain(
          `data-msy-module="${id}"`,
        );
      }
    }
  });

  it(`등재한 파일의 모듈 id 종류가 ${MAX_MODULE_IDS}개 이하이고 파일 간에 겹치지 않는다`, () => {
    const fileOf = new Map<string, string>();
    for (const file of Object.keys(MODULES)) {
      for (const m of read(file).matchAll(ATTR_RE)) {
        // 같은 id 가 두 파일에 있으면 모듈 귀속이 섞인다. 한 파일의 분기별 반복
        // (CompanyBonusCalculatorLink 의 두 렌더 분기 등)은 같은 모듈이라 허용.
        expect(fileOf.get(m[1]) ?? file, `${m[1]} 가 ${fileOf.get(m[1])} 와 ${file} 에 중복`).toBe(file);
        fileOf.set(m[1], file);
      }
    }
    expect(fileOf.size).toBeLessThanOrEqual(MAX_MODULE_IDS);
    // 선언된 기대값과 실제 스캔값이 일치 (누락·초과 없음)
    expect([...fileOf.keys()].sort()).toEqual(Object.values(MODULES).flat().sort());
  });

  it("src 전체에서도 한 모듈 id 는 한 파일에만 있다 — 여러 쪽이 함께 쓰는 봉급표 두 모듈만 예외", () => {
    // 위 검사는 MODULES 에 적은 파일만 읽는다. 등재하지 않은 파일이 같은 id 를 쓰면 클릭 집계가 섞여도 몰랐다.
    const filesOf = new Map<string, Set<string>>();
    for (const entry of readdirSync(resolve(process.cwd(), "src"), { recursive: true }) as string[]) {
      const file = `src/${entry.replace(/\\/g, "/")}`;
      if (!file.endsWith(".tsx") || file.includes("/__tests__/")) continue;
      for (const m of read(file).matchAll(ATTR_RE)) filesOf.set(m[1], (filesOf.get(m[1]) ?? new Set()).add(file));
    }
    expect(filesOf.size).toBeGreaterThanOrEqual(Object.values(MODULES).flat().length);
    const shared = Object.fromEntries([...filesOf].filter(([, files]) => files.size > 1).map(([id, files]) => [id, [...files].sort()]));
    expect(shared).toEqual({
      "pay-full-next": Object.keys(PAY_FULL_NEXT_FILES).sort(),
      "pay-2027-next": Object.keys(PAY_2027_NEXT_FILES).sort(),
    });
  }, 20_000);

  it("리포트 P1 3개 화면의 후속 링크 파일은 위임 또는 직접 계측 중 정확히 하나로 잡힌다", () => {
    for (const [route, files] of Object.entries(P1_FOLLOW_UP_FILES)) {
      for (const file of files) {
        const src = read(file);
        // 링크를 children 으로 받아 감싸기만 하는 계측 래퍼는 href 가 파일에 없다
        if (!CHILD_LINK_WRAPPERS.has(file)) {
          expect(src, `${route}: ${file} 에 내부 링크가 없음 — 목록 정리 필요`).toMatch(/href=/);
        }
        const delegated = src.includes("data-msy-module=");
        const direct = src.includes("trackGuideCTAClick(");
        expect(delegated !== direct, `${route}: ${file} delegated=${delegated} direct=${direct}`).toBe(true);
      }
    }
  });

  it("data-msy-module 을 단 요소 안에는 광고·쿠팡 컴포넌트가 없다 (속성은 링크 목록만 감싼다)", () => {
    let scanned = 0;
    for (const file of Object.keys(MODULES)) {
      for (const element of taggedElementSources(read(file))) {
        scanned += 1;
        expect(element, `${file}: 모듈 속성을 단 요소 안에 광고 컴포넌트가 있음`).not.toMatch(AD_COMPONENT_RE);
      }
    }
    expect(scanned).toBeGreaterThanOrEqual(Object.values(MODULES).flat().length);
  });

  it("RPM-02 허브 파일은 광고를 품은 목록 컨테이너 대신 광고 밖 요소에 속성을 단다", () => {
    // /salary-db 회사 카드 그리드는 안에 CalcResultAd·Display2Ad 가 있어 카드 링크마다 속성을 단다
    const hub = read("src/app/salary-db/SalaryDbClient.tsx");
    expect(hub).toContain('<Link href={`/salary-db/${company.id}`} data-msy-module="salary-db-hub"');
    expect(hub).not.toMatch(/data-msy-module="[^"]+"\s+className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"/);
    // 헤더 데스크톱 메뉴와 모바일 메뉴 두 곳
    expect(read("src/components/Header.tsx").match(/data-msy-module="header-nav"/g)).toHaveLength(2);
  });

  it("이미 onClick 계측 중인 모듈에는 data-msy-module 이 없다 (2중 집계 방지)", () => {
    for (const file of SELF_TRACKED) {
      const src = read(file);
      expect(src).toContain("trackGuideCTAClick(");
      expect(src, `${file} 은 data-msy-module 을 가지면 안 됨`).not.toContain(
        "data-msy-module",
      );
    }
  });

  it("InternalLinkTracker 는 루트 레이아웃에 마운트되고 기존 guide_cta_click 만 재사용한다", () => {
    const layout = read("src/app/layout.tsx");
    expect(layout).toContain('import InternalLinkTracker from "@/components/InternalLinkTracker";');
    expect(layout).toContain("<InternalLinkTracker />");

    const tracker = read("src/components/InternalLinkTracker.tsx");
    expect(tracker.startsWith('"use client";')).toBe(true);
    expect(tracker).toContain('document.addEventListener("click", onClick)');
    expect(tracker).toContain('document.removeEventListener("click", onClick)');
    expect(tracker).toContain('href.startsWith("/")');
    expect(tracker).toContain("trackInternalLinkClick(");
    // 새 이벤트명 금지 — position 측정기준(9/7 등록)으로 분해되도록 guide_cta_click 유지
    expect(tracker).not.toContain("trackEvent(");
    expect(tracker).not.toContain("internal_link_click");

    const analytics = read("src/lib/analytics.ts");
    const fnIdx = analytics.indexOf("export function trackInternalLinkClick(");
    expect(fnIdx).toBeGreaterThan(-1);
    expect(analytics.slice(fnIdx, fnIdx + 200)).toContain("trackGuideCTAClick(href, moduleId, undefined, destTemplate(href))");
    expect(analytics).not.toContain("internal_link_click");
  });
});

// 2026-11-15 RL-12 T14f — 여러 파일에 걸친 모듈 pay-full-next (봉급표 2026 4쪽). 위 MODULES 에는 대표 1파일만 두고
// 여기서 4파일 전부를 확인한다: 이 id 는 이 4파일에만, 각 파일은 이 id 만, 속성은 있는 내부 라우트로 가는 링크(<Link>)에만.
const PAY_FULL_NEXT_FILES: Record<string, number> = {
  "src/app/civil-servant-pay-2026/page.tsx": 8,
  "src/app/police-pay-2026/page.tsx": 5,
  "src/app/firefighter-pay-2026/page.tsx": 5,
  "src/app/teacher-pay-2026/page.tsx": 5,
};
// 2027-01 — 2027 봉급표 4쪽의 봉급표끼리 링크(pay-2027-next). 값은 그 파일의 링크 수(확정 전용 링크 포함).
const PAY_2027_NEXT_FILES: Record<string, number> = {
  "src/app/civil-servant-pay-2027/page.tsx": 4,
  "src/app/teacher-pay-2027/page.tsx": 12,
  "src/app/police-pay-2027/page.tsx": 7,
  "src/app/firefighter-pay-2027/page.tsx": 7,
};
const pageExists = (route: string) => {
  try {
    read(`src/app${route}/page.tsx`);
    return true;
  } catch {
    return false;
  }
};

describe("봉급표 공유 모듈 pay-full-next (RL-12 T14f)", () => {
  it("4파일에만 있고, 각 파일의 모듈 id 는 pay-full-next 하나, 링크 수는 선언값", () => {
    for (const [file, count] of Object.entries(PAY_FULL_NEXT_FILES)) {
      const ids = [...read(file).matchAll(ATTR_RE)].map((m) => m[1]);
      expect(ids, file).toEqual(Array.from({ length: count }, () => "pay-full-next"));
    }
    for (const file of Object.keys(MODULES)) {
      if (file in PAY_FULL_NEXT_FILES) continue;
      expect(read(file), `${file} 에 pay-full-next`).not.toContain('data-msy-module="pay-full-next"');
    }
  });

  it("2027 봉급표 4쪽의 pay-2027-next 링크 수가 선언값과 같고 다른 파일에는 없다", () => {
    for (const [file, count] of Object.entries(PAY_2027_NEXT_FILES)) {
      const ids = [...read(file).matchAll(ATTR_RE)].map((m) => m[1]);
      expect(ids.filter((id) => id === "pay-2027-next"), file).toHaveLength(count);
      expect(ids, file).not.toContain("pay-full-next");
    }
    for (const file of Object.keys(PAY_FULL_NEXT_FILES)) expect(read(file), file).not.toContain("pay-2027-next");
  });

  it("속성은 있는 내부 라우트로 가는 <Link> 에만 붙고, 그 안에 광고·쿠팡 컴포넌트가 없다", () => {
    for (const [file, count] of [...Object.entries(PAY_FULL_NEXT_FILES), ...Object.entries(PAY_2027_NEXT_FILES)]) {
      // 문단에 단 pay-net-calc(2027 일반직 쪽) 하나만 뺀다 — 이 8쪽에 다른 id 가 새로 붙어도 링크인지 본다
      const links = taggedElementSources(read(file)).filter((element) => !/^<p\b[^>]*data-msy-module="pay-net-calc"/.test(element));
      expect(links, file).toHaveLength(count);
      for (const element of links) {
        expect(element.startsWith("<Link"), `${file}: ${element.slice(0, 60)}`).toBe(true);
        expect(element, file).not.toMatch(AD_COMPONENT_RE);
        const href = /href=(?:"|\{[^"}]*")(\/[^"#]*)/.exec(element)?.[1];
        expect(href, `${file}: 내부 href`).toBeTruthy();
        expect(pageExists(href!) || pageExists(href!.replace(/\/[^/]+$/, "/[slug]")), href).toBe(true);
      }
    }
  });
});
