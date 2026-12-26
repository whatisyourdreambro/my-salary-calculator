// 회사 쪽의 성과급 한 줄(2026-12-26) — 검색 설명문, 마지막 광고 아래 문단, 접힌 질문이 같은 자료(companyBonusLines.ts)에서 나온다.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CompanyBonusLine from "@/components/CompanyBonusLine";
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { buildCompanyFaq } from "@/lib/companyFaqItems";
import { companyPageTitleAndDescription } from "@/lib/companyPageMetadata";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

const LINES = Object.entries(COMPANY_BONUS_LINES);

describe("회사 쪽의 성과급 한 줄", () => {
  it("모두 실재하는 회사이고, 게시하면 안 되는 빈칸이 없다", () => {
    expect(LINES.length).toBeGreaterThanOrEqual(60);
    for (const [id, line] of LINES) {
      expect(companyRepository.getById(id), id).toBeDefined();
      expect(JSON.stringify(line), id).not.toMatch(/⟦|⟧|undefined|NaN/);
      expect(line.sources.length, id).toBeGreaterThan(0);
      expect(line.sources.every(({ url, label }) => /^https?:\/\//.test(url) && (/\d{4}/.test(label) || /alio\.go\.kr|law\.go\.kr/.test(url))), id).toBe(true);
    }
  });

  it("검색 설명문의 끝 문장이 되고 150자를 넘지 않는다", () => {
    for (const [id, line] of LINES) {
      const { description } = companyPageTitleAndDescription(companyRepository.getById(id)!);
      expect(description, id).toContain(line.meta);
      expect(description.length, id).toBeLessThanOrEqual(150);
    }
    const metas = LINES.map(([, line]) => line.meta);
    expect(new Set(metas).size).toBe(metas.length);
  });

  it("본문의 세후 금액은 지금의 2027년 요율로 다시 셈한 값과 같다", () => {
    for (const [id, line] of LINES) {
      for (const [annual, gross] of line.examples) {
        const net = calcBonusNet(annual, gross, 0, true, INSURANCE_RATES_2027).net;
        expect(line.text + line.answer, `${id} ${annual} ${gross}`).toContain(`${Math.round(net / 10_000).toLocaleString("ko-KR")}만원`);
      }
    }
  });

  it("질문 하나만 바꾸고, 질문은 종전보다 길지 않다", () => {
    for (const [id, line] of LINES) {
      const company = companyRepository.getById(id)!;
      const faq = buildCompanyFaq(company);
      const question = `${company.name.ko} 2027년 성과급은 언제 나오나요?`;
      const item = faq.find((entry) => entry.question === question);
      expect(item?.answer, id).toBe(line.answer);
      expect(faq.some((entry) => entry.question.includes("신입 대비 얼마나")), id).toBe(false);
      expect(question.length).toBeLessThanOrEqual(`${company.name.ko} 시니어 연봉은 신입 대비 얼마나 오르나요?`.length);
    }
  });

  it("출처가 있는 문단으로 그린다", () => {
    const html = renderToStaticMarkup(createElement(CompanyBonusLine, { name: "삼성전자", line: COMPANY_BONUS_LINES["samsung-electronics"] }));
    expect(html).toContain("삼성전자 OPI 세후 금액");
    expect(html).toContain('rel="nofollow noopener noreferrer"');
  });
});
