// 방문 많은 쪽 문장별 사실 확인(2026-12-25, 묶음 T3) — 고친 문장이 되돌아오지 않게 지킨다.
// 공무원 봉급 2027 · 연말정산 2026 귀속 글 · 회계사 연봉 글 · 4대 회계법인과 전략 컨설팅 3곳의 회사·비교 쪽.
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: stub, CalcResultAd: stub, GuideMidAd: stub, SidebarAd: stub, InArticleAd: stub, MultiplexAd: stub, Display2Ad: stub, ResultAd: stub,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: stub }));
vi.mock("@/components/CompareViewTracker", () => ({ default: stub }));
vi.mock("@/components/RelatedCalculators", () => ({ default: stub }));
vi.mock("@/components/ShareButtons", () => ({ default: stub }));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import ComparePage from "@/app/salary-db/compare/[slug]/page";
import CompanyBelowAdsBlocks from "@/components/CompanyBelowAdsBlocks";
import { getCompanyPayNotes } from "@/data/companyPay";
import { getCompanyPayBelowNotes } from "@/data/companyPay/below";
import { getJobById } from "@/data/jobsData";
import { displayTierBadge } from "@/lib/companyDisplayTier";
import { buildCompanyFaq } from "@/lib/companyFaqItems";
import { NEXT_STEPS_FISCAL_YEAR } from "@/lib/companyNextSteps";
import { koGuides } from "@/lib/guidesContent";
import { guideSupplements } from "@/lib/guides/supplements";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getComparePairs } from "@/lib/salary-data/companyComparePairs";
import { getCompaniesForIndustry } from "@/lib/salary-data/industryAggregates";
import { guideSegments } from "@/lib/trendBriefs/text";

const BIG4 = ["pwc-korea", "kpmg-korea", "ey-hanyoung", "deloitte-anjin"];
const MBB = ["mckinsey-korea", "bcg-korea", "bain-korea"];
const guide = (slug: string) => koGuides.find((g) => g.slug === slug)!;
const company = (id: string) => companyRepository.getById(id)!;
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");

describe("공무원 봉급 2027", () => {
  it("보수위 권고: 확인되지 않은 '표결 없는 첫'은 쓰지 않고, 초과근무수당 대상은 5~7급이다", () => {
    const page = readFileSync("src/app/civil-servant-pay-2027/page.tsx", "utf8");
    const sections = readFileSync("src/app/civil-servant-pay-2027/PaySections.tsx", "utf8");
    expect(page + sections).not.toMatch(/표결 없는|첫 합의 권고|① 5급 이하/);
    expect(page.match(/① 5~7급/g)).toHaveLength(1);
    // 페이지 끝의 옛 문단은 시간외 단가 글(#overtime)로 옮겼다(2026-12-26)
    expect(sections).toContain("5~7급은");
    expect(sections).toContain("8·9급은 이미 60%");
  });
});

describe("연말정산 2026 귀속 글", () => {
  const body = () => guide("year-end-tax-2026").content;
  it("월세(최대 170만원)보다 작은 연금 공제를 '단일 항목 최대'라고 하지 않고, 월세 서류에 계약서를 넣는다", () => {
    expect(body()).not.toMatch(/단일 항목 최대 환급|환급 큰 순서대로|소득 무관하게/);
    expect(body()).toContain("<strong>월세</strong>: 임대차계약서 사본, 주민등록등본, 이체 내역.");
  });

  it("제목이 약속한 한도표는 본문 맨 앞에, 나머지 항목과 달라진 점은 광고 아래에 있고, 놓친 공제의 기한은 본문과 같다", () => {
    const below = guideSupplements["year-end-tax-2026"];
    expect(guideSegments(body())[0]).toContain("<h2>💰 2026년 귀속 공제 한도 한눈에</h2>");
    for (const v of ["<td>900만원</td>", "<td>1,000만원</td>", "1명 25만원, 2명 55만원"]) expect(guideSegments(body())[0]).toContain(v);
    expect(below).toContain("<h2>표에 없는 항목의 한도</h2>");
    expect(below).toContain("<h2>2026년 귀속부터 달라진 점</h2>");
    for (const v of ["9세 이상", "3월 10일부터 5년"]) expect(below).toContain(v);
    expect(below).not.toContain("법정 신고기한으로부터 5년");
    expect(text(body())).toContain("3월 10일부터 5년 이내");
  });
});

describe("회계사 연봉 글", () => {
  it("출처 없는 연차별 금액 대신 보도와 조사로 확인한 금액만 적는다", () => {
    const g = guide("cpa-salary-table-2026");
    const t = text(g.content);
    expect(t).not.toMatch(/5억원 이상으로|7배|2억원|6년차|통상 알려진|인베스트조선/);
    for (const v of ["6,000만~7,000만원대", "8억3,000만원", "4대 법인 140명", "153명", "128명", "63.6%", "약 653만원"]) expect(t).toContain(v);
    expect(g.title).not.toContain("연차별");
    expect(guideSupplements[g.slug]).toContain("53.2%");
    // 안진 글과 직업 쪽도 같은 값
    expect(text(guide("deloitte-anjin-salary-2026").content)).not.toMatch(/5년차: |6년차 이상|10년차 이상: /);
    expect(getJobById("cpa")!.faqs[0].a).toContain("중간값은 1억1,000만원");
  });

  it("본문 세 토막이 광고 앞뒤에서 같은 소제목으로 갈린다", () => {
    const heads = (slug: string) => guideSegments(guide(slug).content).slice(1).map((part) => /<h2[^>]*>(.*?)<\/h2>/.exec(part)![1]);
    expect(heads("cpa-salary-table-2026")).toEqual(["📊 빅4 평균 보수 — 금감원 공시 기반 확정 수치", "🏢 빅4 vs 로컬 — 어디서 시작할 것인가"]);
    expect(heads("year-end-tax-2026")).toEqual(["📌 한도마다 붙는 조건", '👫 맞벌이 부부: "몰아주기"의 기술']);
    expect(heads("deloitte-anjin-salary-2026")).toEqual(["💼 신입(수습 회계사) 연봉 — 6~7천만원대, 그런데", "⚠️ 평균 보수를 읽을 때 조심할 3가지"]);
  });
});

describe("4대 회계법인·전략 컨설팅 회사 자료", () => {
  it("출처 없는 복지 금액·순위·특화 표현이 없다", () => {
    for (const id of [...BIG4, ...MBB]) {
      const c = company(id);
      expect(c.benefits.some((b) => b.value), id).toBe(false);
      const all = JSON.stringify([c.description, c.workLife.remoteWork.description, c.benefits, c.culture.keywords, c.culture.pros, c.culture.cons]);
      expect(all, id).not.toMatch(/파트너사|최다|1위|최고|극도|극한|특화|선두|가장|주 \d|연 \d+만원/);
    }
    for (const id of BIG4) expect(company(id).description, id).toContain("한국 회원사");
  });

  it("신입 초봉 답에 보도된 수습 연봉을 출처와 함께 붙인다", () => {
    for (const id of BIG4) {
      const answer = buildCompanyFaq(company(id)).find((item) => item.question.includes("신입 초봉"))!.answer;
      expect(answer, id).toMatch(/자체 추정치라 .+ 6,000만~7,000만원대로 보도됐습니다\(택스워치 2026-10-28\)\.$/);
    }
  });
});

describe("4대 회계법인은 외국계가 아니다", () => {
  it("외국계 업계 쪽과 신입 초봉 외국계 표에서 빠지고, 회사 목록 카드도 회사 쪽과 같은 배지를 쓴다", () => {
    const foreign = getCompaniesForIndustry({ aggregateTier: "foreign" }).map((c) => c.id);
    expect(foreign).toContain("mckinsey-korea");
    expect(foreign.filter((id) => BIG4.includes(id))).toEqual([]);
    const entry = readFileSync("src/app/new-employee-salary-2026/page.tsx", "utf8");
    expect(entry).toContain('!c.isGlobal && companyDisplayTier(c) === null');
    expect(entry).toContain("외국계 신입 초봉 TOP ${foreignTop.length}");
    expect(displayTierBadge(company("pwc-korea"))).toBe("빅4");
    expect(readFileSync("src/app/salary-db/page.tsx", "utf8")).toContain("...(displayTierBadge(c) ? { badge: displayTierBadge(c)! } : {})");
    expect(readFileSync("src/app/salary-db/SalaryDbClient.tsx", "utf8")).toContain("{company.badge ?? TIER_LABEL[company.tier]}");
  });

  it("업계 쪽도 출처 없는 근무시간과 연봉을 추정이라고 적는다", () => {
    const page = readFileSync("src/app/industry/[slug]/page.tsx", "utf8");
    expect(page).toContain("추정 주당 근무시간은 약");
    expect(page).toContain("자체 추정치이며");
    expect(page).not.toMatch(/평균 주당 근무시간|공개 자료 기반/);
  });
});

describe("비교 쪽", () => {
  it("출처 없는 근무시간·연차 사용률·직급 연봉을 추정이라고 적는다", async () => {
    for (const slug of ["kpmg-korea-vs-deloitte-anjin", "mckinsey-korea-vs-bain-korea"]) {
      const t = text(renderToStaticMarkup(await ComparePage({ params: Promise.resolve({ slug }) })));
      expect(t, slug).toContain("직급별 추정 연봉");
      expect(t, slug).toContain("추정 연차 사용률은");
      expect(t, slug).toContain("자체 추정치이며");
      expect(t, slug).not.toMatch(/공개 자료 기반|실제 사용률|평균 주당|책정되어 있습니다|복지 금전가치/);
    }
  });

  it("공시 평균 표가 없고 두 회사 모두 확인한 자료가 있으면 그 앞 두 항목을 마지막 광고 아래에 보인다", () => {
    let shown = 0;
    for (const pair of getComparePairs()) {
      const [a, b] = [company(pair.aId), company(pair.bId)];
      // 본문용 자료가 없으면 마지막 광고 아래용(84곳, 2026-12-27)
      const notes = [a, b].map((c) => getCompanyPayNotes(c.id) ?? getCompanyPayBelowNotes(c.id));
      const hasTable = [a, b].every((c) => c.disclosed?.fiscalYear === NEXT_STEPS_FISCAL_YEAR);
      const html = renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path: `/salary-db/compare/${pair.slug}` }));
      const expected = !hasTable && notes.every(Boolean);
      expect(html.includes('data-msy-module="compare-pay-facts"'), pair.slug).toBe(expected);
      if (!expected) continue;
      shown += 1;
      const t = text(html);
      for (const note of notes) for (const point of note!.points.slice(0, 2)) expect(t, pair.slug).toContain(text(point.text));
      expect(html, pair.slug).toContain(`href="/salary-db/${a.id}"`);
      expect(html, pair.slug).not.toMatch(/adsbygoogle|data-ad-/);
    }
    expect(shown).toBeGreaterThanOrEqual(40);
  });

  it("회사 쪽에는 이 블록이 없다", () => {
    for (const id of BIG4) {
      const html = renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path: `/salary-db/${id}` }));
      expect(html, id).not.toContain("compare-pay-facts");
    }
  });
});
