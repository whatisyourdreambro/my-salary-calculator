// 회사 연봉 페이지 사실 정정 (coui-03, 2026-12-25) — COMPANY-04·05·09·15·19·22 와 /salary-db 검색·업종 이름
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));
const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: stub,
  CalcResultAd: stub,
  GuideMidAd: stub,
  InArticleAd: stub,
  Display2Ad: stub,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: stub }));

import CompanyBonusCalculatorLink from "@/components/CompanyBonusCalculatorLink";
import CompanyInsights from "@/components/CompanyInsights";
import CompanyNarrative from "@/components/CompanyNarrative";
import CompanySalaryTable from "@/components/CompanySalaryTable";
import SalaryDBPage from "@/app/salary-db/page";
import RankingBelow from "@/app/salary-db/@below/ranking/page";
import RankingPage from "@/app/salary-db/ranking/page";
import { getCompanyPayNotes } from "@/data/companyPay";
import { companySalaryTableRow, officialEntryPayById } from "@/data/publicEntryPay";
import { getPublicPay, PUBLIC_PAY_IDS } from "@/data/publicPay";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { SALARY_HREF_MAX_GAP, salaryReportHref } from "@/lib/salaryRedirect";

const companies = companyRepository.getAll();
const company = (id: string) => companyRepository.getById(id)!;
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

describe("공공기관 신입 행 — 알리오 2025년 결산 초임", () => {
  it("대상은 급여 공시를 옮긴 곳과 기업은행이고, 공시 메모나 확인한 사실에 적은 초임이 있으면 같은 값이다", () => {
    expect([...officialEntryPayById.keys()].sort()).toEqual([...PUBLIC_PAY_IDS, "ibk"].sort());
    let written = 0;
    for (const [id, pay] of officialEntryPayById) {
      const facts = `${company(id).disclosed?.note ?? ""} ${JSON.stringify(getCompanyPayNotes(id) ?? "")}`;
      const amount = formatManwonKorean(Math.round(pay.totalWon / 10000));
      // 초임을 적은 글은 모두 2025년 결산 금액을 함께 적는다
      if (/2025년 결산[^.]*초임|초임[^.]*2025년/.test(facts)) {
        written++;
        expect(facts, id).toContain(amount);
      }
      expect(pay.baseWon + pay.bonusWon, id).toBeLessThanOrEqual(pay.totalWon);
    }
    expect(written).toBeGreaterThanOrEqual(10);
  });

  it("표 신입 행·안내 문장·성장 문장이 공시 초임이고 나머지 직급은 추정 그대로다", () => {
    for (const [id, pay] of officialEntryPayById) {
      const c = company(id);
      const body = text(renderToStaticMarkup(createElement(CompanySalaryTable, { company: c })));
      expect(body, id).toContain(won(pay.totalWon));
      expect(body, id).toContain(won(pay.totalWon - pay.bonusWon)); // 기본급·수당 칸 — 성과급 칸과 더하면 총 연봉
      expect(body.replace(/\s+/g, ""), id).toContain("신입(첫해)");
      // 국책은행 두 곳은 경영평가로 정하는 성과급이 '성과상여금' 칸에 들어 있어 '제외'라고 쓰지 않는다(더 짧은 말)
      const scope = id === "ibk" ? "성과상여금 포함" : "경영평가 성과급 제외";
      expect(body, id).toContain(
        getPublicPay(id)
          ? "신입·임원은 알리오 공시 금액, 3~15년차는 공시 초임과 평균을 이은 추정입니다."
          : `신입은 알리오 공시 초임(2025년 결산, ${scope}), 나머지는 추정치입니다.`,
      );
      expect(body, id).toContain(`신입 초임 ${won(pay.totalWon)}에서`);
      expect(body, id).toContain("상승. 업종 비교는 아래에서 확인하세요.");
      expect(body, id).toContain(won(companySalaryTableRow(c, "senior").total));
      expect(body, id).not.toContain(won(c.salary.entry.base + (c.salary.entry.incentive.avgAmount || 0)));
      const href = salaryReportHref(pay.totalWon);
      expect(href, id).not.toBeNull();
      expect(Math.abs(Number(href!.slice(8)) - pay.totalWon) / pay.totalWon, id).toBeLessThanOrEqual(SALARY_HREF_MAX_GAP);
    }
  });

  it("다른 회사 표는 추정치이고 안내 문장도 추정이라고 적는다", () => {
    const samsung = company("samsung-electronics");
    const row = companySalaryTableRow(samsung, "entry");
    expect(row.official).toBeNull();
    expect(row.total).toBe(samsung.salary.entry.base + (samsung.salary.entry.incentive.avgAmount || 0));
    const body = text(renderToStaticMarkup(createElement(CompanySalaryTable, { company: samsung })));
    expect(body).toContain("신입부터 임원까지 직급별 추정 연봉");
    expect(body).toContain("삼성전자 신입 추정");
    expect(body).not.toMatch(/신입 평균|임원 평균/);
    expect(body).toContain("상승. 동일 업종 평균과 비교는 아래 인사이트 섹션에서 확인하세요.");
  });
});

describe("회사 본문", () => {
  it("입력값을 외부 보고처럼 쓰지 않고, 0% 차이를 높다·낮다로 쓰지 않는다 (전 회사)", () => {
    for (const c of companies) {
      const body = text(renderToStaticMarkup(createElement(CompanyNarrative, { company: c })));
      expect(body, c.id).not.toMatch(/보고됩니다|1차 자료/);
      expect(body, c.id).not.toMatch(/ [+]?0% (?:높은|낮은)/);
    }
  });

  it("본문의 신입 금액은 추정이라고 적고, 급여 공시를 옮긴 공공기관은 표 첫 줄과 같은 공시 초임을 적는다", () => {
    for (const c of companies) {
      const body = text(renderToStaticMarkup(createElement(CompanyNarrative, { company: c })));
      const official = officialEntryPayById.has(c.id);
      const publicPay = getPublicPay(c.id);
      expect(body, c.id).toContain(
        publicPay ? `신입 초임은 ${formatManwonKorean(Math.round(publicPay.years[0][1] / 10))}(알리오 공시)이며` : "신입 영끌 추정 연봉은",
      );
      expect(body, c.id).not.toContain("신입 영끌 평균 연봉은");
      expect(body, c.id).toContain("다음과 같이 추정합니다.");
      // 산업은행·기업은행은 제목이 자체 추정이라 '추정', 급여 공시를 옮긴 곳은 '공시'
      expect(body.includes("신입(추정)은"), c.id).toBe(official && !publicPay);
      expect(body.includes("신입(공시)은"), c.id).toBe(publicPay !== null);
    }
  });

  it("분류 말은 배지와 같은 보정을 쓴다", () => {
    const narrative = (id: string) => text(renderToStaticMarkup(createElement(CompanyNarrative, { company: company(id) })));
    expect(narrative("severance-hospital")).toContain("대학 부속 의료기관 분류의");
    expect(narrative("kepco")).toContain("공기업 계열 분류의");
    expect(narrative("samsung-electronics")).toContain("대기업 계열 분류의");
  });

  it("업종 내 순위는 신입 기준임을 밝힌다", () => {
    const body = text(renderToStaticMarkup(createElement(CompanyInsights, { company: company("samsung-electronics") })));
    expect(body).toMatch(/신입 기준 업종 내 \d+위/);
    expect(body).not.toContain("백분위");
  });
});

describe("성과급 계산기 카드 문구", () => {
  const desc = (companyId: string) => text(renderToStaticMarkup(createElement(CompanyBonusCalculatorLink, { companyId })));
  it.each([
    ["sk-hynix", "PS 현금 50%+자사주 50% · PI 최대 150%"],
    ["hd-hyundai-heavy", "2025년 638% · 2026 타결 200%+1,150만"],
    ["kakao", "격려금 300만"],
    ["hyundai-rotem", "2025 타결 450% + 1,620만원"],
    ["posco", "2026 타결 620만"],
    ["samsung-sdi", "2026 하반기 TAI 75~100%"],
  ])("%s", (id, expected) => {
    expect(desc(id)).toContain(expected);
    expect(desc(id)).not.toMatch(/노조 영업이익 30%|격려금 100만/);
  });
});

describe("회사 목록·순위의 업종 이름", () => {
  it("영문 원문 대신 한국어로 보인다", () => {
    const hub = renderToStaticMarkup(createElement(SalaryDBPage));
    const labels = [...hub.matchAll(/line-clamp-1">([^<]*)</g)].map((m) => m[1]);
    expect(labels).toHaveLength(companies.length);
    for (const label of labels) {
      expect(label).toMatch(/[가-힣]/);
      expect(label).not.toBe("기타");
    }
    expect(labels.filter((label) => label === "지주회사").length).toBeGreaterThan(0);
    // 2026-12-26 순위 표가 공시 평균연봉으로 바뀌어 이름 아래는 업종 한 마디다. '업종 · 분류' 꼴은 광고 아래에 접힌 종전 시니어 추정 표에 남았다
    const ranking = renderToStaticMarkup(createElement(RankingPage));
    const rankLabels = [...ranking.matchAll(/text-\[11px\] font-medium leading-4 text-faint-blue">([^<]*)</g)].map((m) => m[1]);
    expect(rankLabels).toHaveLength(30);
    for (const label of rankLabels) expect(label).toMatch(/^(?:IT|2차)?[가-힣·]+$/);
    const below = renderToStaticMarkup(createElement(RankingBelow));
    const seniorLabels = [...below.matchAll(/text-\[11px\] font-medium text-faint-blue">([^<]*)</g)].map((m) => m[1]);
    expect(seniorLabels).toHaveLength(30);
    for (const label of seniorLabels) expect(label).toMatch(/^(?:AI |AI·|IT )?[가-힣·\s]+ · [가-힣]+$/);
  });

  it("검색은 한국어 업종 이름과 띄어쓰기를 무시한 회사 이름도 찾는다 (소스)", () => {
    const source = readFileSync("src/app/salary-db/SalaryDbClient.tsx", "utf8");
    expect(source).toContain('c.nameKo.toLowerCase().replace(/\\s+/g, "").includes(compactQuery)');
    expect(source).toContain("industryKo[c.industry]?.toLowerCase().includes(lowerQuery)");
    // 찾기 칸은 따로 있다(2026-12-27) — 결과 수를 화면 읽기 도구에 알린다
    expect(source).toContain("<CompanySearch value={searchTerm}");
    expect(readFileSync("src/app/salary-db/CompanySearch.tsx", "utf8")).toContain('role="status"');
  });
});
