// 복지 금액은 화면에 쓰지 않는다 (2026-12-25). 방문 상위 회사의 금액을 하나씩 확인했더니 출처가 있는 것이 없었다.
// 회사 쪽의 '연봉 외 복지 가치' 카드, 항목별 '연 N만원 추정', 비교 쪽의 '복지 금전가치' 칸과 그 금액으로 내린 결론을 지웠다.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CompanyUniqueStats from "@/components/CompanyUniqueStats";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const read = (p: string) => readFileSync(p, "utf8");

describe("복지 금액은 화면에 나오지 않는다", () => {
  it("회사 심층 지표에는 순위·실질 시급·누적 소득만 있다", () => {
    for (const c of companyRepository.getAll()) {
      const text = renderToStaticMarkup(createElement(CompanyUniqueStats, { company: c })).replace(/<[^>]+>/g, " ");
      expect(text, c.id).not.toMatch(/복지 가치|상당\s|환산이 가능한/);
    }
  });

  it("회사 쪽과 비교 쪽 코드가 복지 금액을 읽거나 견주지 않는다", () => {
    expect(read("src/app/salary-db/[id]/CompanyDetailClient.tsx")).not.toContain("benefit.value");
    const compare = read("src/app/salary-db/compare/[slug]/page.tsx");
    expect(compare).not.toMatch(/금전가치|환산 가능한 복지|totalAnnualValue/);
  });
});
