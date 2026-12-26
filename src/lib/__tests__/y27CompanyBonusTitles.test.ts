// 회사 쪽 제목의 '연봉·성과급'(src/config/companyBonusTitles.ts, 2026-12-27) — 쪽에 성과급 사실이 있는 회사만, 금액과 h1 은 그대로
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { COMPANY_AVERAGE_CORRECTED_IDS } from "@/config/companyAverageCorrected";
import { COMPANY_BONUS_TITLE_IDS, COMPANY_BONUS_TITLE_MAX_CHARS } from "@/config/companyBonusTitles";
import { COMPANY_PAY_FACTS_DATE, TAX_TABLE_EFFECTIVE_DATE } from "@/config/siteDates";
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { companyPayBelowNotes } from "@/data/companyPay/below";
import { companyMetadataInput, companyPageTitleAndDescription } from "@/lib/companyPageMetadata";
import { companyPageModified } from "@/lib/pageModified";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { formatSalaryKorean } from "@/lib/seo";

// 운영자 허락 전이라 문(COMPANY_BONUS_TITLES_APPROVED)은 닫혀 있다 — 이 파일은 문을 연 상태를 시험하고, 닫힌 상태는 맨 아래와 y27CompanyBonusTitlesClosed.test.ts 가 본다
vi.mock("@/config/companyBonusTitles", async (original) => {
  const actual = await original<typeof import("@/config/companyBonusTitles")>();
  return { ...actual, COMPANY_BONUS_TITLES_APPROVED: true, COMPANY_BONUS_TITLE_IDS: new Set(actual.COMPANY_BONUS_TITLE_CANDIDATES) };
});

const companies = companyRepository.getAll();
const BONUS = /성과급|성과금|격려금|OPI|TAI|\(PI\)/;

describe("제목에 성과급이 들어가는 회사", () => {
  it("23곳이고, 쪽에 성과급의 비율이나 금액을 연도와 함께 적은 회사뿐이다", () => {
    expect(COMPANY_BONUS_TITLE_IDS.size).toBe(23);
    for (const id of COMPANY_BONUS_TITLE_IDS) {
      expect(companyRepository.getById(id), id).toBeDefined();
      const line = COMPANY_BONUS_LINES[id];
      const notes = companyPayBelowNotes.get(id);
      expect(Boolean(line || notes?.meta), id).toBe(true);
      if (line) continue;
      const point = notes!.points.find(({ title, text }) => BONUS.test(title + text) && /20\d\d년/.test(title + text) && /[\d.]+%|\d[\d,]*(?:만원|억원)/.test(title + text));
      expect(point, id).toBeDefined();
    }
    // 직원 지급률이 공개된 적 없는 곳과 성과급 사실이 없는 곳은 넣지 않는다
    for (const id of ["coupang", "toss", "hyundai-autoever"]) expect(COMPANY_BONUS_TITLE_IDS.has(id), id).toBe(false);
  });

  it("'{회사} 연봉·성과급 2026 — 신입 …~시니어 …' 꼴이고 사이트 이름까지 60자를 넘지 않는다", () => {
    for (const company of companies) {
      const { title } = companyPageTitleAndDescription(company);
      if (!COMPANY_BONUS_TITLE_IDS.has(company.id)) {
        expect(title, company.id).not.toContain("성과급");
        continue;
      }
      const input = companyMetadataInput(company);
      const head = `${company.name.ko} 연봉·성과급 2026 — 신입 ${formatSalaryKorean(input.averageSalary!)}~시니어 ${formatSalaryKorean(input.seniorSalary!)}`;
      expect([`${head} 직급별 연봉표 | 머니샐러리`, `${head} 연봉표 | 머니샐러리`], company.id).toContain(title);
      expect(title.length, title).toBeLessThanOrEqual(COMPANY_BONUS_TITLE_MAX_CHARS);
      // 줄이는 것은 넘칠 때뿐이다
      if (!title.includes("직급별")) expect(title.length + 4, title).toBeGreaterThan(COMPANY_BONUS_TITLE_MAX_CHARS);
    }
  });

  it("검색 설명은 그 성과급 사실로 끝나고(공시 평균이 있으면 그 앞) 150자를 넘지 않는다", () => {
    for (const id of COMPANY_BONUS_TITLE_IDS) {
      const fact = COMPANY_BONUS_LINES[id]?.meta ?? companyPayBelowNotes.get(id)!.meta!;
      const { description } = companyPageTitleAndDescription(companyRepository.getById(id)!);
      expect(description, id).toContain(fact);
      expect(description.length, id).toBeLessThanOrEqual(150);
      expect(fact, id).toMatch(/\d/);
      expect(fact, id).not.toMatch(/올해|내년|작년|지난해|추정/);
    }
    // 설명 문장만 있고 제목이 그대로인 회사는 없다
    for (const [id, notes] of companyPayBelowNotes) if (notes.meta) expect(COMPANY_BONUS_TITLE_IDS.has(id), id).toBe(true);
  });

  it("h1 은 종전 그대로 '{회사} 연봉 2026'이다", () => {
    expect(readFileSync("src/app/salary-db/[id]/CompanyDetailClient.tsx", "utf8")).not.toMatch(/companyBonusTitles|연봉·성과급/);
  });
});

describe("바뀐 회사 쪽의 수정일", () => {
  // 새해 판에서는 모든 회사 쪽의 세후 금액이 2027년 요율로 바뀌어 전부 그날(TAX_TABLE_EFFECTIVE_DATE)로 오른다
  it.skipIf(new Date(TAX_TABLE_EFFECTIVE_DATE).getTime() > COMPANY_PAY_FACTS_DATE.getTime())("광고 아래 급여 사실이 생겼거나, 제목이나 공시 평균이 바뀐 곳만 그날로 오른다", () => {
    const moved = companies.filter((company) => companyPageModified(company).getTime() === COMPANY_PAY_FACTS_DATE.getTime()).map(({ id }) => id);
    expect(moved.sort()).toEqual([...new Set([...companyPayBelowNotes.keys(), ...COMPANY_BONUS_TITLE_IDS, ...COMPANY_AVERAGE_CORRECTED_IDS])].sort());
    expect(moved.length).toBeGreaterThan(130);
    expect(moved.length).toBeLessThan(180); // 회사 430곳 가운데 실제로 바뀐 곳만
    expect(COMPANY_PAY_FACTS_DATE.toISOString()).toBe("2026-12-26T15:00:00.000Z"); // 한국 시각 2026-12-27 0시
  });
});
