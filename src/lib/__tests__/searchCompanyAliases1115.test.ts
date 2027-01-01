// 헤더 검색: 회사 별칭·통칭(숨은 검색어) 매칭 고정 (2026-11-15 SEASONA, 감사 lib ideas[6])
// '삼전'·'하닉'·'현차'처럼 회사 이름에 없는 통칭은 종전에 0건이었다. 별칭은 CompanyRepository 가 이미 회사 객체에 넣어 같은
// 청크에 실려 있던 데이터라 새 import 가 없고, 드롭다운에는 제목·설명만 그린다(숨은 검색어는 화면에 없다).
// 검색 데이터 크기: keywords 로 늘어난 JSON 은 2026-12-25 에 영문 회사 이름과 직업·지역·업계 별칭을 더해 커졌다 — 상한 30KB 로 고정한다.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { searchEntries, searchIndex } from "@/lib/searchIndex";
import { allCalculators } from "@/lib/simpleCalculators";
import { companyAliases, companySearchAliases } from "@/data/companyAliases";

/** 2026-12-28: 이름을 새로 지은 급여 계산기 열 곳은 옛 이름과 다른 이름("시간외수당"·"일급")으로도 찾는다 — 겹치는 말 '프리랜서 세금'은 한 해 세금 도구가 갖는다 */
const renamed = new Set(["/tools/finance/freelance-tax", ...allCalculators.filter((c) => c.seo).map((c) => `/calc/${c.slug}`)]);

describe("회사 별칭 검색 (SEASONA lib ideas[6])", () => {
  it.each([
    ["삼전", "/salary-db/samsung-electronics"],
    ["하닉", "/salary-db/sk-hynix"],
    ["현차", "/salary-db/hyundai"],
    ["삼바", "/salary-db/samsung-biologics"],
    ["대우조선", "/salary-db/hanwha-ocean"],
  ])("'%s' → %s 가 첫 결과", (q, href) => {
    expect(searchEntries(q)[0]?.href).toBe(href);
  });

  it("별칭은 회사 항목의 숨은 keywords 에만 — 제목·설명은 그대로", () => {
    const companies = searchIndex.filter((e) => e.category === "회사");
    const withKeywords = companies.filter((e) => e.keywords);
    expect(withKeywords.length).toBeGreaterThan(50);
    // 2026-12-25: 직업·지역·업계(연봉)와 회사 성과급 계산기·홈 계산기도 숨은 검색어를 갖는다. 2026-12-26: 나라별 평균 연봉(/global)은 나라 이름으로 찾게
    // 2026-12-26: 회사 크기별·직급별 연봉 가이드 두 편도 — '중소기업 5년차 연봉'·'중견기업 과장 연봉'은 제목에 다 담지 못한다
    // 2026-12-27: 연말정산 결과 보는 법도 — '차감징수세액'·'토해내는 이유'·'안하면'은 제목에 다 담지 못한다
    // 2026-12-27: 메일 예시·연차수당 세금 가이드 두 편도 — 카드 제목은 광고 자리 때문에 짧게 두고 '오퍼레터 답장'·'퇴사 연차수당'은 여기로 찾는다
    // 2026-12-27: 2027년 달라지는 제도도 — '2027년 바뀌는 것'·'2027 노동법 개정'·'세법개정안'은 이름에 다 담지 못한다. 마지막 넷은 청년미래적금·청년도약계좌 글과 근로장려금 계산기·글
    const pages = new Set(["/", "/tax-reform-2026", "/global", "/guides/big-corp-vs-mid-2026", "/guides/career-change-mid-level", "/guides/industry-best-jobs-2026", "/guides/salary-negotiation-script-2026", "/guides/annual-leave-refund-2026", "/year-end-tax-settlement-2026", "/guides/youth-jump-account-2026", "/guides/youth-leap-account-2026", "/earned-income-credit", "/guides/earned-income-credit-2026",
      // 2026-12-28: 두 회사 견주기·이직 오퍼 비교·희망퇴직 계산기 — '회사 비교'·'연봉 비교'·'명예퇴직'으로 찾으면 엉뚱한 계산기만 나왔다
      "/company/compare", "/calc/offer-compare", "/calc/voluntary-retirement"]);
    for (const e of searchIndex.filter((e) => e.keywords)) {
      expect(e.category === "회사" || e.category === "연봉" || pages.has(e.href) || /^\/calc\/[a-z-]+-bonus$/.test(e.href) || renamed.has(e.href), e.href).toBe(true);
    }
    const hynix = companies.find((e) => e.href === "/salary-db/sk-hynix")!;
    expect(hynix.title).toBe("SK하이닉스");
    for (const alias of companyAliases["sk-hynix"]) expect(hynix.keywords).toContain(alias);
    const kotra = companies.find((e) => e.href === "/salary-db/kotra")!;
    expect(companySearchAliases["kotra"].length).toBeGreaterThan(0);
    for (const alias of companySearchAliases["kotra"]) expect(kotra.keywords).toContain(alias);
  });

  it("제목 매칭은 별칭 매칭보다 항상 앞이다 (기존 결과 순서 보존)", () => {
    expect(searchEntries("공무원 실수령")[0]?.href).toBe("/calc/civil-servant-net-pay");
    expect(searchEntries("삼성전자")[0]?.href).toBe("/calc/samsung-bonus");
  });

  it("드롭다운은 제목·설명만 그린다 — keywords 를 화면에 쓰지 않는다", () => {
    const src = readFileSync("src/components/header/HeaderSearch.tsx", "utf8");
    expect(src).not.toContain(".keywords");
  });

  it("검색 데이터 크기: keywords 로 늘어난 JSON 은 30KB 미만 (영문 회사 이름 포함)", () => {
    const withK = Buffer.byteLength(JSON.stringify(searchIndex));
    const without = Buffer.byteLength(JSON.stringify(searchIndex.map((e) => ({ ...e, keywords: undefined }))));
    expect(withK - without).toBeGreaterThan(0);
    expect(withK - without).toBeLessThan(30 * 1024);
  });
});
