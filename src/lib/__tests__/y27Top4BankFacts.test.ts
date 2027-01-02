// 방문이 많은 쪽(하나·기업·농협·우리·신한·국민은행, 현대해상, NH투자증권)의 문장별 사실 재확인 — 2026-12-25.
// 값을 바꿀 때는 데이터 옆 주석의 출처를 다시 열어 본다. 직급별 평균은 은행연합회 지배구조공시(2025년), 평균·근속·임원 보수는 사업보고서 직원·임원 현황이다.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: stub, CalcResultAd: stub, GuideMidAd: stub, SidebarAd: stub, InArticleAd: stub, MultiplexAd: stub, Display2Ad: stub, ResultAd: stub,
}));
vi.mock("next/dynamic", () => ({ default: () => stub }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/salary-db",
  useRouter: () => ({ push() {}, replace() {}, prefetch() {} }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import CompanyDetailClient from "@/app/salary-db/[id]/CompanyDetailClient";
import { bodyNumbers } from "@/app/salary-db/[id]/companyBody";
import PublicInstitutionsPage from "@/app/public-institutions/page";
import CompanyBelowAdsBlocks from "@/components/CompanyBelowAdsBlocks";
import CompanyCareerLevels from "@/components/CompanyCareerLevels";
import CompanySalaryTable from "@/components/CompanySalaryTable";
import { companyPayNotes } from "@/data/companyPay";
import { getIndustryById } from "@/data/industriesData";
import { getJobById } from "@/data/jobsData";
import { getOfficialEntryPay } from "@/data/publicEntryPay";
import { displayTierBadge } from "@/lib/companyDisplayTier";
import { buildCompanyFaq } from "@/lib/companyFaqItems";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { dartCompanyStatsById } from "@/lib/salary-data/dartReport";
import { getWelfareByCompany } from "@/lib/salary-data/welfare";

const EIGHT = ["hana-bank", "ibk", "nh-bank", "woori-bank", "shinhan-bank", "kb-bank", "hyundai-marine", "nh-securities"];
const get = (id: string) => companyRepository.getById(id)!;
const all = (id: string) => JSON.stringify([get(id).description, get(id).benefits, get(id).culture, get(id).workLife, get(id).careerLevels ?? [], get(id).incentiveCard ?? null]);
const notes = (id: string) => companyPayNotes.get(id)!.points.map((p) => `${p.title} ${p.text}`).join(" ");
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("공시 평균·근속·임원 보수 (2025 사업보고서)", () => {
  // [1인평균(만원), 근속(년), 접수번호]
  it.each([
    ["hana-bank", 12300, 15.6, "20260316000962"],
    ["shinhan-bank", 12300, 15.4, "20260318001285"],
    ["kb-bank", 12300, 17.3, "20260814002787"],
    ["woori-bank", 12200, 16.4, "20260313000815"],
    ["nh-securities", 18400, 13.8, "20260313000771"],
  ] as const)("%s: 카드 값이 합계 행과 같고 원문을 연다", (id, average, tenure, rcept) => {
    const d = get(id).disclosed!;
    expect([d.avgSalaryManwon, d.avgTenureYears, d.fiscalYear]).toEqual([average, tenure, "2025"]);
    expect(d.sourceUrl).toBe(`https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${rcept}`);
  });

  it("기업은행 근속은 평균과 같은 전 직원 기준(15년 6개월)이다 — 일반정규직만의 16.3년이 아니다", () => {
    expect(get("ibk").disclosed!.avgTenureYears).toBe(15.5);
  });

  it("임원 행은 공시된 임원 1인평균이다 (만원)", () => {
    const executive = (id: string) => (get(id).salary.executive.base + (get(id).salary.executive.incentive.avgAmount ?? 0)) / 10_000;
    expect(Object.fromEntries(EIGHT.map((id) => [id, executive(id)]))).toEqual({
      "hana-bank": 41500, ibk: 29100, "nh-bank": 22300, "woori-bank": 38600, "shinhan-bank": 45800, "kb-bank": 61800, "hyundai-marine": 34600, "nh-securities": 53000,
    });
  });
});

describe("직급별 평균 (은행연합회 지배구조공시, 2025년)", () => {
  const steps = (id: string) => get(id).careerLevels!.flatMap((g) => g.steps.map((s) => s.totalManwon));

  it("네 은행의 표는 공시된 전체 평균 세 줄이고 본문의 직급별 평균과 같다", () => {
    expect(steps("hana-bank")).toEqual([8900, 14500, 20400]);
    expect(steps("shinhan-bank")).toEqual([6800, 13500, 18000]);
    expect(steps("kb-bank")).toEqual([9400, 14200, 18900]);
    expect(steps("woori-bank")).toEqual([8400, 13500, 18600]);
    const written = (manwon: number) => `${Math.floor(manwon / 10_000) ? `${Math.floor(manwon / 10_000)}억` : ""}${manwon % 10_000 ? `${(manwon % 10_000).toLocaleString("ko-KR")}만` : ""}원`;
    for (const id of ["hana-bank", "shinhan-bank", "kb-bank", "woori-bank"])
      for (const manwon of steps(id)) expect(notes(id), `${id} ${manwon}`).toContain(written(manwon!));
  });

  it("안내문은 '추정치'가 아니라 은행이 낸 공시라고 적고 원문을 연다", () => {
    const html = renderToStaticMarkup(createElement(CompanyCareerLevels, { company: get("kb-bank") }));
    expect(text(html)).toContain("KB국민은행이 은행연합회에 공시한 2025년 직급별 평균 보수입니다.");
    expect(html).toContain('href="https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6155"');
    expect(html).not.toMatch(/추정치|공식 발표 수치가 아님|중간값/);
    // 공시가 없는 회사의 안내문은 그대로다
    expect(renderToStaticMarkup(createElement(CompanyCareerLevels, { company: get("skt") }))).toContain("추정치");
  });

  it("표가 없는 기업은행·농협은행은 본문에 직급별 평균을 적는다", () => {
    expect(notes("ibk")).toContain("부점장급 이상 1억7,400만원, 4급~팀장 1억1,700만원, 행원 등 6,900만원");
    expect(notes("nh-bank")).toContain("관리자 1억9,200만원, 책임자 1억5,200만원, 비정규직을 포함한 행원 7,700만원");
  });
});

describe("기업은행 — 국책은행이고, 신입은 알리오 공시 초임이다", () => {
  it("분류는 대기업·공기업이 아니라 공공기관(기타공공기관)이고, 표의 신입 행은 5,820만원이다", () => {
    expect(displayTierBadge(get("ibk"))).toBe(displayTierBadge(get("exim-bank"))); // 산업은행·수출입은행과 같은 분류
    const pay = getOfficialEntryPay({ id: "ibk" })!;
    // 기본급 31,722 + 고정수당 15,861 + 실적수당 4,916 + 급여성 복리후생비 402 + 성과상여금 5,291 + 기타 10 (천원)
    expect(pay.totalWon).toBe((31_722 + 15_861 + 4_916 + 402 + 5_291 + 10) * 1000);
    expect([pay.baseWon, pay.bonusWon, pay.budgetWon]).toEqual([31_722_000, 5_291_000, 60_224_000]);
    // 업적성과급은 S등급이라도 월 기본급의 200% — 초임의 성과상여금이 그 금액이다
    expect(Math.round((pay.baseWon / 12) * 2 / 10_000)).toBe(Math.round(pay.bonusWon / 10_000));
    const table = text(renderToStaticMarkup(createElement(CompanySalaryTable, { company: get("ibk") })));
    expect(table).toContain("58,202,000원");
    expect(table).toContain("성과상여금 포함");
    expect(buildCompanyFaq(get("ibk")).find((q) => q.question.includes("신입 초봉"))!.answer).toContain("529만원과 수당 포함, 알리오");
  });

  it("신입 추정은 공시 초임 두 값 사이이고, 비교 쪽에서 시중은행보다 높다고 나오지 않는다", () => {
    const total = (id: string) => (get(id).salary.entry.base + (get(id).salary.entry.incentive.avgAmount ?? 0)) / 10_000;
    const pay = getOfficialEntryPay({ id: "ibk" })!;
    expect(total("ibk")).toBeGreaterThan(pay.totalWon / 10_000);
    expect(total("ibk")).toBeLessThan(pay.budgetWon / 10_000);
    for (const id of ["hana-bank", "shinhan-bank", "kb-bank", "woori-bank", "nh-bank"]) expect(total(id), id).toBeGreaterThan(total("ibk"));
  });

  it("공공기관 순위에서 회사 쪽으로 잇지 않는다 — 회사 쪽 카드의 평균은 정규직 1인당 값이 아니다", () => {
    const html = renderToStaticMarkup(createElement(PublicInstitutionsPage));
    expect(html).not.toContain("/salary-db/ibk");
    // 순위의 평균은 알리오 정규직 평균보수다
    expect(html).toContain("1억 1,544만원");
  });
});

describe("회사 자료 문구", () => {
  it.each<[string, string[], string[]]>([
    ["hana-bank", ["우리사주 취득 지원금", "첫째 500만원~넷째 2,000만원", "인천 청라"], ["전액 지원", "크레딧잡", "계약직 포함 집계", "사상 최대", "4,520"]],
    ["ibk", ["대학 등록금 무이자 대출", "5년 뒤 상환", "S등급 지급 기준"], ["정시 퇴근", "워라밸", "정년 보장", "대학 학자금까지 지원"]],
    ["nh-bank", ["첫째 500만원, 둘째 800만원, 셋째 1,000만원", "전북 이전 대상에서 제외"], ["연수원", "휴양"]],
    ["woori-bank", ["복지카드 월 50만원", "시차출퇴근 12,557명"], ["1등 은행", "보수적인 편", "공채 기수", "단순평균", "전액"]],
    ["shinhan-bank", ["첫째 1,000만원, 둘째 2,000만원, 셋째부터 3,000만원", "시차출퇴근 9,722명"], ["리딩뱅크", "전액", "저금리", "1억7,000"]],
    ["kb-bank", ["첫째 1,000만원, 둘째 1,500만원, 셋째 2,000만원", "평균 1,087만원"], ["1등은행", "전액", "배우자 검진", "8,914"]],
    ["hyundai-marine", ["직장 어린이집", "시차출퇴근 486명", "2022년분 지급 기준"], ["워라밸", "전액", "제휴 콘도"]],
    ["nh-securities", ["육아휴직 2년", "2026년 3월 IMA 사업자 지정", "원격근무 526명"], ["전액", "배우자 검진"]],
  ])("%s: 확인한 사실이 있고 근거 없던 문구는 없다", (id, now, before) => {
    for (const s of now) expect(all(id), s).toContain(s);
    for (const s of before) expect(all(id), s).not.toContain(s);
  });

  it("복지에 근거 없는 금액을 붙이지 않고, 연차는 법정 15일이다", () => {
    for (const id of EIGHT) {
      expect(get(id).benefits.every((b) => !b.value), id).toBe(true);
      expect(get(id).workLife.vacation.days, id).toBe(15);
      expect(get(id).lastUpdated >= "2026-12-25", id).toBe(true);
    }
  });

  it("근무 형태 칸의 시차출퇴근·원격근무 인원은 광고 아래의 사업보고서 표와 같은 수다", () => {
    for (const [id, key, label] of [
      ["woori-bank", "stagger", "시차출퇴근"], ["shinhan-bank", "stagger", "시차출퇴근"], ["kb-bank", "stagger", "시차출퇴근"],
      ["hyundai-marine", "stagger", "시차출퇴근"], ["nh-securities", "remote", "원격근무"],
    ] as const)
      expect(get(id).workLife.remoteWork.description, id).toContain(`${label} ${getWelfareByCompany(id)![key]!.toLocaleString("ko-KR")}명(2025년)`);
  });

  it("인센티브 칸: 공시된 등급표와 보도된 지급률은 기준을, 환산한 은행은 '추정'을 적는다", () => {
    const card = (id: string) => renderToStaticMarkup(createElement(CompanyDetailClient, { company: get(id), numbers: bodyNumbers(get(id)) })).replace(/<[^>]+>/g, "|");
    expect(card("ibk")).toMatch(/인센티브 범위\|+최대 10%\|+S등급 지급 기준/);
    expect(card("hyundai-marine")).toMatch(/최근 성과급\|+0원\|+2026년 초/); // 제목에 '성과급'이 든 회사(2027-01-01) — y27CompanyBonusTitles.test.ts
    for (const id of ["hana-bank", "shinhan-bank", "kb-bank", "woori-bank", "nh-bank", "nh-securities"])
      expect(card(id), id).toMatch(/인센티브 범위\|+최대 \d+%\|+연봉 대비 추정/);
  });

  it("국민은행 2024년 실적 몫은 250%와 200만원, 현대해상은 2024년과 2025년에 17%씩이다", () => {
    expect(notes("kb-bank")).toContain("기준임금의 250%와 특별격려금 200만원");
    expect(notes("kb-bank")).not.toContain("우리사주 50%");
    expect(notes("hyundai-marine")).toContain("2024년과 2025년 초에는 연봉의 17%씩");
  });

  it("신입 초봉 답은 자체 추정 뒤에 보도된 금액과 출처를 붙인다", () => {
    const entry = (id: string) => buildCompanyFaq(get(id)).find((q) => q.question.includes("신입 초봉"))!.answer;
    for (const id of ["hana-bank", "shinhan-bank", "kb-bank", "woori-bank", "nh-bank"]) {
      expect(entry(id), id).toContain("6,500만~7,000만원 안팎(머니투데이 2026-05-05)");
      const e = get(id).salary.entry;
      const total = (e.base + (e.incentive.avgAmount ?? 0)) / 10_000;
      expect(total, id).toBeGreaterThanOrEqual(6000);
      expect(total, id).toBeLessThanOrEqual(7000);
    }
    expect(entry("hyundai-marine")).toContain("(머니투데이 2026-03-24)");
    expect(entry("nh-securities")).toContain("(머니투데이 2025-09-02)");
  });
});

describe("마지막 광고 아래의 채용 인원·임금 협약 (CompanyPayExtra)", () => {
  const BANKS = ["hana-bank", "ibk", "nh-bank", "woori-bank", "shinhan-bank", "kb-bank"];
  const below = (path: string) => renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path }));

  it("은행 여섯 곳에만 있고, 본문에는 넣지 않는다", () => {
    expect([...companyPayNotes].filter(([, n]) => n.below).map(([id]) => id).sort()).toEqual([...BANKS].sort());
    for (const id of BANKS) {
      const extra = companyPayNotes.get(id)!.below!;
      const html = below(`/salary-db/${id}`);
      expect(html, id).toContain('data-msy-module="company-pay-extra"');
      expect(text(html), id).toContain(extra.text);
      expect(html, id).not.toMatch(/adsbygoogle|data-ad-/);
      expect(notes(id), id).not.toContain("신입행원을");
      // 본문 사실과 같은 규칙 — 새해에 틀려지는 말을 쓰지 않고 직접 연 원문을 https 로 적는다
      expect(extra.text, id).not.toMatch(/올해|내년|작년|지난해|추정|최고의/);
      expect(extra.sources.length, id).toBeGreaterThanOrEqual(2);
      for (const s of extra.sources) {
        expect(s.url, id).toMatch(/^https:\/\//);
        expect(html, id).toContain(`href="${s.url}"`);
      }
    }
    for (const path of ["/salary-db/nh-securities", "/salary-db/compare/hana-bank-vs-kb-bank", "/salary-db/ranking"]) expect(below(path), path).not.toContain("company-pay-extra");
  });

  it("임금 협약 문장은 시중은행 다섯 곳에만 — 기업은행은 공공기관 총인건비 인상률을 따른다", () => {
    for (const id of BANKS) expect(companyPayNotes.get(id)!.below!.text.includes("총액 기준 3.0%"), id).toBe(id !== "ibk");
    expect(companyPayNotes.get("ibk")!.below!.text).toContain("2026년 인상률은 3.5%");
  });
});

it("직업·업계 쪽의 은행원 답도 회사 쪽과 같은 값이다", () => {
  const banker = JSON.stringify(getJobById("banker")!.faqs);
  expect(banker).toContain("6,500만~7,000만원 안팎입니다(머니투데이 2026-05-05)");
  expect(banker).toContain("시차출퇴근을 9,722명, 원격근무를 6명이 썼습니다");
  expect(banker).not.toMatch(/4,000~5,500만원|도입이 확대 중/);
  const staff = ["hana-bank", "shinhan-bank", "kb-bank", "woori-bank"].map((id) => get(id).careerLevels![0].steps[0].totalManwon!);
  const range = [Math.min(...staff), Math.max(...staff)].map((n) => `${n.toLocaleString("ko-KR")}만`).join("~");
  expect(JSON.stringify(getIndustryById("finance-banking")!.faqs)).toContain(`4대 은행 행원급은 ${range}원입니다`);
});

it("DART 산정치는 카드의 공시 평균과 5% 안에서 맞는다", () => {
  for (const id of EIGHT.filter((x) => x !== "nh-bank")) {
    const stats = dartCompanyStatsById.get(id)!;
    expect(Math.abs(stats.dartSalaryManwon / get(id).disclosed!.avgSalaryManwon - 1), id).toBeLessThan(0.05);
  }
});
