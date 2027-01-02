// src/lib/__tests__/yearEndBelowLastAdBlocks.test.ts
//
// B30 (SEO-07-b, 운영자 승인 2026-11-01 8번) — 연말정산 시즌 블록은 모두 페이지의 마지막 광고보다 아래에만 붙는다.
//   1) /year-end-tax-preview: 최근 개통일 표·메뉴 경로·활용 가이드 링크(TS-06)가 모든 광고 표시보다 아래이고,
//      표의 날짜는 광고 위 FAQ 문장과 같다(국세청 발표, 대한민국 정책브리핑 기사로 2026-11-01 확인).
//   2) /year-end-tax-2027: 개정 세법 블록·시즌 도구 더 보기·질문형 FAQ 가 모든 광고 표시보다 아래이고,
//      광고 위 뉴스 목록(YEAR_END_NEWS)은 3행 그대로이고 문구는 늘지 않는다(2026-11-02 T2 '출산·' 삭제만).
//      개정 세법 블록은 국회 통과일·공포일·조문 확인일을 날짜로 보여 준다(2026-12-25 정부안 → 공포본).
//   3) 행 문구는 공포된 소득세법(법률 제22151호)·조세특례제한법(제22152호) 조문·부칙과 같다.
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props),
}));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: () => createElement("div", { "data-test-ad": "home-top" }),
  GuideMidAd: () => createElement("div", { "data-test-ad": "guide" }),
  InArticleAd: () => createElement("div", { "data-test-ad": "in-article" }),
  CalcResultAd: () => createElement("div", { "data-test-ad": "result" }),
  MultiplexAd: () => createElement("div", { "data-test-ad": "multiplex" }),
}));
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/affiliate/AffiliateSlot", () => ({
  OfferSlot: () => createElement("div", { "data-test-ad": "offer" }),
  default: () => null,
}));
vi.mock("@/components/ShareSection", () => ({ default: () => createElement("div", { "data-test": "share" }) }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => createElement("div", { "data-test": "related" }) }));
vi.mock("@/components/YearEndTaxCluster", () => ({ default: () => null }));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));

import PreviewPage from "@/app/year-end-tax-preview/page";
import HubPage from "@/app/year-end-tax-2027/page";
import { YEAR_END_NEWS, YEAR_END_REFORM_2027 } from "@/data/yearEndTaxHub";
import { YEAR_END_HUB_DATED_FAQS } from "@/lib/yearEndDatedFaqs";

const lastAdIndex = (html: string) => {
  const at = [...html.matchAll(/data-test-ad="[^"]+"/g)].map((m) => m.index ?? -1);
  expect(at.length).toBeGreaterThanOrEqual(5); // 두 쪽 모두 광고 4 + 제휴 1
  return Math.max(...at);
};
const visible = (html: string) => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
const jsonLd = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const parsed = JSON.parse(m[1]) as unknown;
    return (Array.isArray(parsed) ? parsed : [parsed]) as Record<string, unknown>[];
  });

describe("/year-end-tax-preview — 최근 개통일 표는 마지막 광고 아래", () => {
  const html = visible(renderToStaticMarkup(createElement(PreviewPage)));
  const lastAd = lastAdIndex(html);

  it("표·메뉴 경로·가이드 링크가 모든 광고 표시와 공유 블록보다 아래다", () => {
    const section = html.indexOf('id="open-history-heading"');
    expect(section).toBeGreaterThan(lastAd);
    expect(html.indexOf('data-test="share"')).toBeLessThan(section);
    const guideLink = html.indexOf('href="/guides/hometax-year-end-preview-2026"');
    expect(guideLink).toBeGreaterThan(lastAd);
    // 2026-11-13: 광고 위 절차 2단계도 2026 경로(편리한 연말정산)로 바뀌었으므로 마지막 등장만 본다(F02)
    expect(html.lastIndexOf("편리한 연말정산")).toBeGreaterThan(lastAd);
    // 광고 위에는 이 표·링크가 없다
    expect(html.slice(0, lastAd)).not.toContain("open-history");
    expect(html.slice(0, lastAd)).not.toContain("/guides/hometax-year-end-preview-2026");
  });

  it("행은 국세청 발표 개통일 4개(정책브리핑 확인)이고 제목의 연수는 행 수와 같다", () => {
    const rows = [...html.matchAll(/<tr class="border-b border-canvas-200\/60[^"]*"><td[^>]*>([^<]+)<\/td><td[^>]*>([^<]+)<\/td><td[^>]*>([^<]+)<\/td><\/tr>/g)].map(
      (m) => [m[1], m[2], m[3]],
    );
    // 2026년 귀속: 국세청 정책뉴스 2026-10-23(정책브리핑 newsId=148974171) — 이용 기간 2026.10.28.(수)~12.18.(금)
    expect(rows).toEqual([
      ["2023년 귀속", "2023년 10월 31일", "국세청 발표(대한민국 정책브리핑)"],
      ["2024년 귀속", "2024년 11월 15일", "국세청 발표(대한민국 정책브리핑)"],
      ["2025년 귀속", "2025년 11월 5일", "국세청 발표(대한민국 정책브리핑)"],
      ["2026년 귀속", "2026년 10월 28일", "국세청 발표(대한민국 정책브리핑)"],
    ]);
    expect(html).toContain(`최근 ${rows.length}년 연말정산 미리보기 개통일`);
  });

  it("표의 날짜는 광고 위 FAQ 문장(2026년 귀속 운영 시작일과 국세청 발표 최근 3년)과 같다", () => {
    const above = html.slice(0, lastAd);
    for (const d of ["2023년 10월 31일", "2024년 11월 15일", "2025년 11월 5일", "2026년 10월 28일"]) expect(above).toContain(d);
  });

  it("2026년 귀속 운영 기간 10월 28일~12월 18일과 종료일·지출 마감 구분은 마지막 광고 아래 문단에 있다", () => {
    const below = html.slice(lastAd);
    expect(below).toContain("2026년 10월 28일(수)~12월 18일(금)");
    expect(below).toContain("12월 18일은 서비스 종료일이고");
  });
});

describe("/year-end-tax-2027 — 개정 세법 블록·시즌 도구·질문형 FAQ 는 마지막 광고 아래", () => {
  const raw = renderToStaticMarkup(createElement(HubPage));
  const html = visible(raw);
  const lastAd = lastAdIndex(html);

  it("세 블록 모두 마지막 광고(멀티플렉스)보다 아래이고 순서는 개정 세법 → 관련 계산기 → 도구 → FAQ", () => {
    expect(html.slice(lastAd, lastAd + 40)).toContain('data-test-ad="multiplex"');
    const reform = html.indexOf('id="reform-2027-heading"');
    const related = html.indexOf('data-test="related"');
    const tools = html.indexOf('id="more-tools-heading"');
    const faq = html.indexOf('id="hub-dated-faq"');
    for (const at of [reform, related, tools, faq]) expect(at).toBeGreaterThan(lastAd);
    expect(reform).toBeLessThan(related);
    expect(related).toBeLessThan(tools);
    expect(tools).toBeLessThan(faq);
  });

  it("광고 위 뉴스 목록은 3행 그대로이고 문구는 늘지 않는다", () => {
    // 2026-11-02 OF1 T2: 출산지원금은 2025년부터 전액 비과세(소득세법 §12(3)머목 1)이고 월 20만원 한도는 보육수당(머목 2)에만
    // 걸려 둘째 행의 '출산·'만 지웠다(더 짧게 — 광고 위 높이 증가 없음).
    // 2026-11-18 R5 CALC2 RL-27: 1행·3행을 2026년 귀속 확정 개정(카드 자녀 한도, 교육비·예체능·배우자 월세)으로 — 정부안 행을 빼고
    // 세 행 합계 줄 수가 어느 글 폭에서도 늘지 않는 문구(yearEndTaxHub.ts 주석·r5Calc2YearEndHubNews.test.ts).
    expect(YEAR_END_NEWS).toEqual([
      { date: "2026-01", text: "카드 공제 한도 자녀 1명 +50만·2명 이상 +100만원(7천만원 초과 절반)" },
      { date: "2026-01", text: "보육수당 비과세 한도 자녀 1인당 월 20만원 적용" },
      { date: "2026-01", text: "대학생 교육비 소득요건 폐지·초1~2 예체능 학원비·별거 배우자 월세 공제" },
    ]);
    const above = html.slice(0, lastAd);
    for (const n of YEAR_END_NEWS) expect(above).toContain(n.text);
    expect(above).not.toContain("reform-2027-heading");
    expect(above).not.toContain("more-tools-heading");
    expect(above).not.toContain("hub-dated-faq");
  });

  it("개정 세법 블록은 국회 통과일·공포일·조문 확인일을 날짜로 보여 주고, 2026년 귀속은 종전 기준이라고 적는다", () => {
    expect(YEAR_END_REFORM_2027.passed).toBe("2026-12-02");
    expect(YEAR_END_REFORM_2027.promulgated).toBe("2026-12-22");
    const block = html.slice(html.indexOf('id="reform-2027-heading"'), html.indexOf('data-test="related"'));
    expect(block).toContain('<time dateTime="2026-12-02">2026년 12월 2일</time>');
    expect(block).toContain('<time dateTime="2026-12-22">12월 22일</time>');
    expect(block).toContain('<time dateTime="2027-01-02">2027년 1월 2일</time> 확인');
    expect(block).toContain("2026년 귀속 연말정산(2027년 1~2월)은 종전 기준입니다.");
    for (const s of YEAR_END_REFORM_2027.sources) expect(s.href, s.label).toMatch(/^https:\/\/www\.law\.go\.kr\/(?:법령|행정규칙)\//); // 지방우대 권역은 행정안전부 고시
    expect(block).not.toMatch(/정부안|국회 통과 시|올해|내년|재정지원/);
  });

  it("개정 행은 공포된 조문과 같다 (10행)", () => {
    const rows = Object.fromEntries(YEAR_END_REFORM_2027.rows.map((r) => [r.item, r]));
    expect(Object.keys(rows)).toEqual([
      "월세 세액공제",
      "부양가족 기본공제 소득요건",
      "신용카드 대중교통 사용분",
      "신용카드 추가공제 한도",
      "출산·입양 세액공제",
      "혼인세액공제",
      "취학 전 아동 학원비",
      "주택담보대출 이자 소득공제",
      "청년 퇴직연금(IRP) 세액공제율",
      "고향사랑기부금 10만원 초과 20만원 이하",
    ]);
    expect(rows["월세 세액공제"].now).toBe("월세 연 1,000만원 한도, 15%(총급여 5,500만원 이하 17%)");
    expect(rows["월세 세액공제"].after).toContain("연 1,400만원 한도");
    expect(rows["부양가족 기본공제 소득요건"].after).toBe("300만원(근로소득만 있으면 총급여 750만원) 이하");
    expect(rows["신용카드 대중교통 사용분"].after).toContain("신용 15%·체크 30%");
    expect(rows["신용카드 추가공제 한도"].now).toBe("총급여 7천만원 이하 300만원·초과 200만원");
    expect(rows["신용카드 추가공제 한도"].after).toContain("200만원·100만원");
    expect(rows["출산·입양 세액공제"].after).toContain("2026년 출산·입양은 2026년 귀속 정산에서 그대로 공제");
    // 청년 나이는 시행령 몫 — 숫자로 단정하지 않는다
    expect(JSON.stringify(YEAR_END_REFORM_2027.rows)).not.toMatch(/34세|1,200만원/);
    const block = html.slice(html.indexOf('id="reform-2027-heading"'), html.indexOf('data-test="related"'));
    for (const r of YEAR_END_REFORM_2027.rows) expect(block).toContain(r.after);
  });

  it("FAQPage 는 하나이고 맨 끝 질문형 FAQ 3문항을 포함한다", () => {
    const faqPages = jsonLd(raw).filter((d) => d["@type"] === "FAQPage");
    expect(faqPages).toHaveLength(1);
    const names = (faqPages[0].mainEntity as { name: string }[]).map((e) => e.name);
    for (const f of YEAR_END_HUB_DATED_FAQS) expect(names).toContain(f.question);
  });
});
