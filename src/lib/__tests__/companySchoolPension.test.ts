import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CompanyBelowAdsBlocks from "@/components/CompanyBelowAdsBlocks";
import { CURRENT_INSURANCE_RATES } from "@/config/currentRates";
import { companySalaryTableRow } from "@/data/publicEntryPay";
import { schoolPensionExtra, schoolPensionNet } from "@/lib/companySchoolPension";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { calculateSalary2026 } from "@/lib/TaxLogic";

const visible = (html: string) => html.replace(/<!--.*?-->|<[^>]+>/g, "");
const below = (id: string) => visible(renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path: `/salary-db/${id}` })));

describe("사학연금에 드는 대학병원 (2027-01-02)", () => {
  it("근거를 확인한 두 곳에만, 마지막 광고 아래에 나온다", () => {
    const ids = companyRepository.getAll().filter((company) => schoolPensionExtra(company)).map((company) => company.id);
    expect(ids.sort()).toEqual(["seoul-national-university-hospital", "severance-hospital"]);
    for (const id of ids) expect(below(id), id).toContain("사학연금으로 계산한 세후 월급");
    expect(below("samsung-seoul-hospital")).not.toContain("사학연금으로 계산한");
  });

  it("금액은 그 병원의 직급별 연봉을 사학연금으로 셈한 값이고, 쪽의 세후보다 적다", () => {
    for (const id of ["seoul-national-university-hospital", "severance-hospital"]) {
      const company = companyRepository.getById(id)!;
      const text = schoolPensionExtra(company)!.text;
      for (const rank of ["entry", "junior", "senior"] as const) {
        const { total } = companySalaryTableRow(company, rank);
        const net = schoolPensionNet(total);
        expect(text, `${id} ${rank}`).toContain(`약 ${net}만원`);
        const national = Math.round(calculateSalary2026(total, 200_000, 1, 0).netPay / 10_000);
        // 본인 몫 9% 와 국민연금 몫·고용보험료의 차이만큼 적다(1만원은 반올림)
        const base = total / 12 - 200_000;
        const gap = (base * (0.09 - CURRENT_INSURANCE_RATES.NATIONAL_PENSION - CURRENT_INSURANCE_RATES.EMPLOYMENT_INSURANCE)) / 10_000;
        expect(Math.abs(national - net - gap), `${id} ${rank}`).toBeLessThanOrEqual(1);
      }
    }
  });
});
