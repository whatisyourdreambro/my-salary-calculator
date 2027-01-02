// 회사 제목의 '성과급'은 한 낱말(COMPANY_BONUS_TITLES_APPROVED)로 되돌아간다 (src/config/companyBonusTitles.ts)
// 운영자 허락(2027-01-01) 전에는 닫힌 설정을 그대로 시험했다. 이제는 문이 열려 있어 닫은 설정을 흉내 내어, 되돌리면 23곳의 제목과
// 수정일이 종전과 같아지는지 본다 — 검색에서 손해가 나면 이 길로 되돌린다.
import { describe, expect, it, vi } from "vitest";

vi.mock("@/config/companyBonusTitles", async (original) => {
  const actual = await original<typeof import("@/config/companyBonusTitles")>();
  return { ...actual, COMPANY_BONUS_TITLES_APPROVED: false, COMPANY_BONUS_TITLE_IDS: new Set<string>() };
});

import { COMPANY_BONUS_TITLE_CANDIDATES, COMPANY_BONUS_TITLE_IDS } from "@/config/companyBonusTitles";
import { COMPANY_BONUS_TITLE_DATE } from "@/config/siteDates";
import { companyMetadataInput, companyPageTitleAndDescription } from "@/lib/companyPageMetadata";
import { companyPageModified } from "@/lib/pageModified";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { formatSalaryKorean } from "@/lib/seo";

describe("회사 제목의 성과급 — 되돌린 상태", () => {
  it("23곳의 제목이 종전 '{회사} 연봉 2026 — … 직급별 연봉표' 그대로다", () => {
    expect(COMPANY_BONUS_TITLE_IDS.size).toBe(0);
    expect(COMPANY_BONUS_TITLE_CANDIDATES).toHaveLength(23);
    for (const id of COMPANY_BONUS_TITLE_CANDIDATES) {
      const company = companyRepository.getById(id)!;
      const input = companyMetadataInput(company);
      expect(companyPageTitleAndDescription(company).title, id).toBe(
        `${company.name.ko} 연봉 2026 — 신입 ${formatSalaryKorean(input.averageSalary!)}~시니어 ${formatSalaryKorean(input.seniorSalary!)} 직급별 연봉표 | 머니샐러리`,
      );
    }
  });

  it("제목 때문에 오른 수정일도 함께 내려간다", () => {
    for (const company of companyRepository.getAll()) {
      // 연봉 자료 자체를 그날 고친 회사(HD현대중공업, 2026년분 763%)는 제 자료의 날짜를 그대로 갖는다
      const modified = companyPageModified(company).getTime();
      if (modified === new Date(company.lastUpdated).getTime()) continue;
      expect(modified, company.id).toBeLessThan(COMPANY_BONUS_TITLE_DATE.getTime());
    }
  });
});
