// 회사 쪽 제목은 운영자 허락 뒤에만 바꾼다 — 허락 전에는 어느 회사 제목에도 '성과급'이 새로 들어가지 않는다(src/config/companyBonusTitles.ts)
import { describe, expect, it } from "vitest";
import { COMPANY_BONUS_TITLE_CANDIDATES, COMPANY_BONUS_TITLE_IDS, COMPANY_BONUS_TITLES_APPROVED } from "@/config/companyBonusTitles";
import { companyPageTitleAndDescription } from "@/lib/companyPageMetadata";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

describe.skipIf(COMPANY_BONUS_TITLES_APPROVED)("회사 제목의 성과급 — 허락 전", () => {
  it("후보 23곳의 제목이 종전 '{회사} 연봉 …' 그대로다", () => {
    expect(COMPANY_BONUS_TITLE_IDS.size).toBe(0);
    expect(COMPANY_BONUS_TITLE_CANDIDATES).toHaveLength(23);
    for (const id of COMPANY_BONUS_TITLE_CANDIDATES) {
      const { title } = companyPageTitleAndDescription(companyRepository.getById(id)!);
      expect(title, id).not.toContain("연봉·성과급");
    }
  });
});
