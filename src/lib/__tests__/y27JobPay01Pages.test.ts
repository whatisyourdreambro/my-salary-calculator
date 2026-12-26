// 2026-12-25 job-01 — 직업·커리어 단계·신입 초봉·연봉 인상 쪽 정정 고정.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ permanentRedirect: () => { throw new Error("redirect"); }, usePathname: () => "/" }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => {
    const MockAd = () => createElement("div", { "data-test-ad": name });
    MockAd.displayName = `MockAd(${name})`;
    return MockAd;
  };
  return { CalcResultAd: ad("calc-result"), InArticleAd: ad("in-article"), HomeTopAd: ad("home-top"), GuideMidAd: ad("guide-mid"), MultiplexAd: ad("multiplex") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));
vi.mock("@/components/ShareButtons", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));

import CareerStagesPage from "@/app/career-stages-2026/page";
import JobPage from "@/app/job/[slug]/page";
import NewEmployeeSalaryPage from "@/app/new-employee-salary-2026/page";
import SalaryRaisePage from "@/app/salary-raise-2026/page";
import { guideCards } from "@/lib/guidesMeta.generated";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { getMonthlyNetEstimateManwon } from "@/lib/salaryMetadataEstimate";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
const renderJob = async (slug: string) => renderToStaticMarkup(await JobPage({ params: Promise.resolve({ slug }) }));
const afterLastAd = (html: string) => html.slice(html.lastIndexOf("data-test-ad="));

describe("/job/[slug]", () => {
  it.each([
    ["nurse", "nurse-salary"],
    ["cpa", "cpa-salary-table-2026"],
    ["banker", "banker-starting-salary-2026"],
  ])("%s 는 마지막 광고 아래에서 실재하는 가이드 %s 로 이어진다", async (job, guide) => {
    const tail = afterLastAd(await renderJob(job));
    expect(tail).toContain('data-msy-module="job-guide"');
    expect(tail).toContain(`href="/guides/${guide}"`);
    expect(guideCards.some((card) => card.slug === guide)).toBe(true);
  });

  it("다른 직업에는 가이드 줄이 없고, 모든 직업에 똑같던 문장이 없다", async () => {
    const html = await renderJob("lawyer");
    expect(html).not.toContain('data-msy-module="job-guide"');
    expect(html).toContain("* 2026년 기준 자체 참고값.");
    expect(html).not.toContain("국내 평균 데이터");
    expect(html).not.toContain("공제 후 정확한 금액을 확인하세요");
    expect(html).not.toContain("DB 평균");
  });
});

describe("/career-stages-2026", () => {
  const html = renderToStaticMarkup(createElement(CareerStagesPage));
  const ads = [...html.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => m[1]);

  it("첫 광고 위에서 나이별 평균과 세후 월급을 먼저 답하고, 광고 순서는 종전과 같다", () => {
    const first = html.slice(0, html.indexOf("data-test-ad=")).replace(/<[^>]+>/g, " ");
    for (const { label, mean } of [{ label: "30대", mean: 4617 }, { label: "40대", mean: 5877 }, { label: "50대", mean: 5804 }, { label: "60대", mean: 3615 }]) {
      expect(first).toContain(label);
      expect(first).toContain(`${mean.toLocaleString("ko-KR")}만원`);
      expect(first).toContain(`약 ${getMonthlyNetEstimateManwon(mean)}만원`);
    }
    expect(ads).toEqual(["guide-mid", "calc-result", "home-top", "in-article", "coupang"]);
  });

  it("출처 없는 단계별 목표 금액과 옛 평균이 없다", () => {
    expect(html).not.toMatch(/마일스톤|자산 12~15억|종잣돈 1억|4,764만|신용점수 850/);
  });

  it("회사 크기·근속·순자산 표는 마지막 광고 아래에 있다", () => {
    const tail = afterLastAd(html);
    expect(tail).toContain('data-msy-module="age-pay-details"');
    for (const text of ["대기업·중소기업 나이별 월급", "근속 연차별 평균 월급", "나이별 가구 평균 순자산"]) expect(tail).toContain(text);
  });
});

describe("/new-employee-salary-2026", () => {
  const html = renderToStaticMarkup(createElement(NewEmployeeSalaryPage));

  it("공기업 표에 방송사(MBC·YTN)가 없고 10곳이다", () => {
    const start = html.indexOf('<section id="public"');
    const section = html.slice(start, html.indexOf("</section>", start));
    expect(section).not.toMatch(/\/salary-db\/(mbc|ytn)"/);
    expect(section.match(/href="\/salary-db\//g)).toHaveLength(10);
  });

  // 2026-12-26: 본 표가 추정 TOP 50 카드에서 회사가 밝힌 초봉 표로 바뀌었다 — 표의 줄 머리(<th scope="row">)와 새 질문의 답을 견준다
  it("초봉이 가장 높은 회사 답은 표의 1~3위와 같다", () => {
    const names = [...html.matchAll(/<th scope="row">([\s\S]*?)<\/th>/g)].slice(0, 3).map((m) => m[1].replace(/<small>[\s\S]*/, "").replace(/<[^>]+>/g, "").trim());
    const answer = html.slice(html.lastIndexOf("초봉이 가장 높은 회사는 어디인가요?"));
    expect(names).toHaveLength(3);
    const positions = names.map((name) => answer.indexOf(name));
    expect(positions.every((p) => p >= 0 && p < 200)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });
});

describe("/new-employee-2026", () => {
  it("speakable 선택자(.faq-answer)가 실제 답에 있다", () => {
    const src = read("src/app/new-employee-2026/page.tsx");
    expect(src).toContain('cssSelectors: [".faq-answer"]');
    expect(src).toContain('className="faq-answer ');
  });
});

describe("/salary-raise-2026 — 2027년 비교 인상률", () => {
  const html = renderToStaticMarkup(createElement(SalaryRaisePage));
  const tail = afterLastAd(html);

  it("표는 마지막 광고 아래에 있고 세후 월급은 엔진 값과 같다", () => {
    expect(tail.startsWith('data-test-ad="multiplex"')).toBe(true);
    const net = (salary: number) => calculateSalary2026(salary, 200_000, 1, 0, INSURANCE_RATES_2026).netPay;
    for (const pct of [3.7, 3.9, 3.6, 3.0]) {
      const gain = Math.round((net(50_000_000 * (1 + pct / 100)) - net(50_000_000)) / 1000) * 1000;
      expect(tail).toContain(`${pct.toFixed(1)}%`);
      expect(tail).toContain(`+${gain.toLocaleString("ko-KR")}원`);
    }
    const text = tail.replace(/<[^>]+>/g, "");
    expect(text).toContain("2027년 시급 10,700원");
    expect(text).toContain("요율이 4.75%에서 5.0%로 올라");
  });

  it("FAQ 의 이직·내부 승진 5년 합계 차이(약 1,150만원)가 산식과 맞는다", () => {
    const total = (first: number, later: number) => {
      let salary = 5000 * (1 + first);
      let sum = salary;
      for (let i = 0; i < 4; i++) sum += salary *= 1 + later;
      return sum;
    };
    const gap = Math.round((total(0.08, 0.08) - total(0.15, 0.03)) / 10) * 10;
    expect(gap).toBe(1150);
    expect(html).toContain("약 1,150만원 더 많습니다");
  });
});
