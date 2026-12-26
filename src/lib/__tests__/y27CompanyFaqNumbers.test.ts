// 회사 상세 FAQ — 모든 회사에서 똑같던 답을 없애고, 남은 답의 첫 문장에 그 회사 숫자를 적는다 (2026-12-25 coui-04).
// 답은 닫힌 <details> 안이고 질문은 줄거나 짧아졌다. 화면 FAQ 와 FAQPage JSON-LD 는 같은 배열을 쓴다.
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import CompanyFaq from "@/components/CompanyFaq";
import { officialEntryPayById, companySalaryTableRow } from "@/data/publicEntryPay";
import { getPublicPay, PUBLIC_PAY_IDS } from "@/data/publicPay";
import { industriesData } from "@/data/industriesData";
import { getRegionById, regionsData } from "@/data/regionsData";
import { getIndustryBenchmark, getIndustryRanking } from "@/lib/companyContentBuilder";
import { buildCompanyFaq } from "@/lib/companyFaqItems";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { faqLd } from "@/lib/structuredData";
import { calculateSalary2026 } from "@/lib/TaxLogic";

const companies = companyRepository.getAll();
const label = (won: number) => formatManwonKorean(Math.round(won / 10000));
const answer = (id: string, part: string) =>
  buildCompanyFaq(companyRepository.getById(id)!).find((i) => i.question.includes(part))!.answer;

describe("회사 FAQ", () => {
  it("모든 회사에서 답이 같던 문항이 없고, 질문은 겹치지 않는다", () => {
    for (const c of companies) {
      const questions = buildCompanyFaq(c).map((i) => i.question);
      expect(questions.join("\n"), c.id).not.toMatch(/대출 상환|연봉 협상|퇴직금|최신 기준/);
      expect(new Set(questions).size, c.id).toBe(questions.length);
      expect(questions.length, c.id).toBe(c.isGlobal ? 6 : 7);
    }
  });

  it("공시 없음 답을 뺀 모든 답의 첫 문장에 숫자가 있다", () => {
    for (const c of companies) {
      buildCompanyFaq(c).forEach((item, i) => {
        if (i === 0 && !c.disclosed) return expect(item.answer, c.id).toMatch(/3~5년차 약 [\d억, ]+만?원/);
        expect(item.answer.split(/(?:니다|습니다)[.(]/)[0], `${c.id} ${item.question}`).toMatch(item.question.includes("성과급은 언제") ? /\d/ : /\d+(만|억|시간|%|명)|\d만원/);
      });
    }
  });

  it("신입·시니어 월 실수령액은 직급별 연봉표와 같은 금액에서 같은 계산으로 나온다", () => {
    for (const c of companies) {
      const net = (rank: "entry" | "junior" | "senior") =>
        label(calculateSalary2026(companySalaryTableRow(c, rank).total, 200_000, 1, 0).netPay);
      expect(answer(c.id, "월급 실수령액"), c.id).toContain(`월 실수령액은 약 ${net("entry")}입니다.`);
      expect(answer(c.id, "대리·과장"), c.id).toContain(`각각 약 ${net("junior")}, 약 ${net("senior")}입니다.`);
    }
  });

  it("업종 순위와 평균은 화면의 업종 비교와 같은 함수 값이다", () => {
    let checked = 0;
    for (const c of companies) {
      const ranking = getIndustryRanking(c);
      if (!ranking) continue;
      checked++;
      const text = answer(c.id, "같은 업종 내");
      expect(text, c.id).toContain(`${ranking.total}개사 중 ${ranking.myRank}위`);
      expect(text, c.id).toContain(`나머지 ${ranking.total - 1}개사 평균은 약 ${label(getIndustryBenchmark(c)!.averageEntry)}입니다.`);
    }
    expect(checked).toBe(companies.filter((c) => !c.isGlobal).length);
  });

  it("공공기관의 신입 답은 알리오 공시 초임이고, 자체 추정이 따로 있으면 무엇인지 적는다", () => {
    expect([...officialEntryPayById.keys()].filter((id) => !getPublicPay(id)).sort()).toEqual(["ibk"]);
    expect(officialEntryPayById.size).toBe(PUBLIC_PAY_IDS.length + 1);
    for (const [id, official] of officialEntryPayById) {
      const entry = answer(id, "신입 초봉");
      expect(entry, id).toContain(`${official.fiscalYear}년 결산 공시 기준 ${label(official.totalWon)}입니다`);
      expect(entry, id).toContain(getPublicPay(id) ? "성과급까지 받는 2년차는 약 " : "자체 추정치로 기준이 다릅니다");
      expect(answer(id, "월급 실수령액"), id).toContain(`알리오 공시 신입 초임 ${label(official.totalWon)}`);
      if (!COMPANY_BONUS_LINES[id]) expect(answer(id, "시니어 연봉은 신입 대비"), id).toContain(`알리오 공시 신입 초임 ${label(official.totalWon)}보다`);
      expect(answer(id, "같은 업종 내"), id).toContain("공시 초임이 아닌 1~2년차 자체 추정");
    }
    expect(answer("samsung-electronics", "신입 초봉")).not.toContain("알리오");
  });

  it("화면과 JSON-LD 의 질문·답이 같고, 답은 닫힌 details 안이며 계산기 이름만 링크다", () => {
    const company = companyRepository.getById("samsung-electronics")!;
    const items = buildCompanyFaq(company);
    const html = renderToStaticMarkup(createElement(CompanyFaq, { companyName: company.name.ko, items }));
    expect(html).not.toMatch(/<details[^>]*\sopen/);
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>연봉 실수령액 계산기<\/a>/);
    expect(faqLd(items).mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(items.map((i) => [i.question, i.answer]));
    for (const item of items) expect(html).toContain(item.question);
  });
});

describe("지역·업계 자료의 회사 이름", () => {
  it("사라졌거나 다른 지역에 있는 회사 이름이 대표 기업에 없다", () => {
    const chips = (id: string) => getRegionById(id)!.majorCompanies;
    const all = regionsData.flatMap((r) => r.majorCompanies).join(",");
    expect(all).not.toMatch(/한진해운|한국감정원|기아자동차|대우조선해양|기획재정부|대구은행/);
    expect(chips("ulsan")).not.toContain("한국가스공사");
    expect(chips("gwangju")).not.toContain("한국전력공사");
    expect(chips("busan")).toEqual(["부산은행(BNK)", "HMM", "롯데백화점 부산점", "부산도시공사"]);
    expect(chips("jeonbuk")).not.toContain("두산에너빌리티");
    expect(chips("chungbuk")).toEqual(["SK하이닉스(청주)", "LG화학(청주)", "에코프로비엠", "충북도청"]);
    expect(chips("yeouido")).toEqual(["키움증권", "한국투자증권", "KB증권", "한화생명", "NH투자증권"]);
  });

  it("업계 설명에 합병으로 없어진 아시아나 이름이 없다", () => {
    expect(JSON.stringify(industriesData)).not.toContain("아시아나");
  });

  it("지역 답에 적은 자체 추정 숫자는 자료와 같다", () => {
    const provinces = regionsData.filter((r) => r.id !== "pangyo" && r.id !== "yeouido");
    expect(provinces).toHaveLength(17);
    const mean = provinces.reduce((sum, r) => sum + r.salary.overall, 0) / provinces.length;
    expect(Math.round(mean / 100) * 100).toBe(3700);
    expect(Math.round((4800 / mean - 1) * 10)).toBe(3);
    expect(getRegionById("seoul")!.salary.overall).toBe(4800);
    const { entry } = companyRepository.getById("sk-hynix")!.salary;
    expect(label(entry.base + entry.incentive.avgAmount!)).toBe("1억원");
    expect(label(entry.base)).toBe("5,400만원");
    expect(JSON.stringify(getRegionById("chungbuk"))).toContain("약 1억원(기본급 약 5,400만원)");
  });
});
