import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CompanyNarrative from "@/components/CompanyNarrative";
import { companySalaryTableRow } from "@/data/publicEntryPay";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const companies = companyRepository.getAll();
const markup = (company: (typeof companies)[number]) => renderToStaticMarkup(createElement(CompanyNarrative, { company }));
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("회사 본문은 이 회사의 답만 짧게 적는다", () => {
  it("검색어 나열과 모든 회사에 똑같던 문단이 없다", () => {
    for (const company of companies) {
      const body = text(markup(company));
      expect(body, company.id).not.toMatch(/검색하는 분|판단할 수 있는 자료를 제공|대출 한도 시뮬레이션|3가지 자료를 준비|의사결정에 유용한/);
    }
  });

  it("월급은 위 연봉표와 같은 세후 금액이다", () => {
    for (const company of companies) {
      const body = text(markup(company));
      for (const [label, rank] of [["신입", "entry"], ["주니어", "junior"], ["시니어", "senior"], ["리드", "lead"]] as const) {
        const net = calculateSalary2026(companySalaryTableRow(company, rank).total, 200_000, 1, 0).netPay;
        expect(body, `${company.id} ${rank}`).toContain(`${label} 약 ${Math.round(net / 10000).toLocaleString("ko-KR")}만원`);
      }
      expect(body, company.id).toContain("(세후, 연봉 ÷ 12)");
    }
  });

  it("위아래 광고가 붙지 않게 소제목 다섯 개 이상을 지킨다", () => {
    for (const company of companies) expect(markup(company).match(/<h3/g)?.length ?? 0, company.id).toBeGreaterThanOrEqual(5);
  });
});
