// 연봉표의 임원 금액 — 사업보고서 '미등기임원 보수 현황'의 1인 평균 하나로 맞춘다 (2026-12-25)
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({ default: (props: Record<string, unknown>) => createElement("a", props) }));

import CompanyNarrative from "@/components/CompanyNarrative";
import CompanySalaryTable from "@/components/CompanySalaryTable";
import { dartExecPay, DART_EXEC_PAY_FISCAL_YEAR } from "@/data/dart/dartExecPay";
import { DART_STAFF_FISCAL_YEAR } from "@/data/dart/dartStaff";
import { getPublicPay } from "@/data/publicPay";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const get = (id: string) => companyRepository.getById(id)!;

describe("공시된 임원 보수", () => {
  it("직원 자료와 같은 사업연도이고, 세 명 이상인 회사만 있으며, 공공기관은 없다", () => {
    expect(DART_EXEC_PAY_FISCAL_YEAR).toBe(DART_STAFF_FISCAL_YEAR);
    expect(Object.keys(dartExecPay).length).toBeGreaterThan(250);
    for (const [id, [people, avg]] of Object.entries(dartExecPay)) {
      expect(people, id).toBeGreaterThanOrEqual(3);
      expect(avg, id).toBeGreaterThan(5_000);
      expect(avg, id).toBeLessThan(500_000);
      expect(getPublicPay(id), id).toBeNull();
    }
  });

  it("회사 자료의 임원 금액은 공시 합계 그대로다 — 원문으로 확인한 값", () => {
    for (const [id, manwon, people] of [["samsung-electronics", 74_400, 989], ["sk-hynix", 90_200, 203], ["skt", 62_900, 96], ["kt", 42_800, 94], ["lgelectronics", 51_000, 298], ["lgensol", 46_200, 114], ["dl-enc", 32_500, 35], ["hd-hyundai-heavy", 42_341, 148]] as const) {
      const { base, incentive, filedPeople } = get(id).salary.executive;
      expect([base / 10_000, incentive.avgAmount, filedPeople], id).toEqual([manwon, 0, people]);
    }
  });

  it("공시 평균이 리드 추정보다 낮아 아직 바꾸지 못한 회사 — 리드 추정을 고치면 이 목록에서 뺀다", () => {
    const left = Object.keys(dartExecPay).filter((id) => companyRepository.getById(id) && !get(id).salary.executive.filedPeople).sort();
    expect(left).toEqual(["hanon-system", "jwpharm", "nexon-games", "snt-motiv"]);
  });

  it("표는 합계만 보이고, 공시에 없는 기본급·성과급 나눔을 적지 않는다", () => {
    const html = renderToStaticMarkup(createElement(CompanySalaryTable, { company: get("samsung-electronics") })).replace(/<!-- -->/g, "");
    expect(html).toContain("744,000,000원");
    expect(html).toContain("합계만 공시");
    expect(html).toContain("989명 평균");
    expect(html).toContain("(미등기)");
    expect(html).toContain("에서 임원 <");
    expect(html).not.toContain("594,000,000원");
    // 공시가 없는 회사는 종전 표 그대로
    const other = companyRepository.getAll().find((c) => !dartExecPay[c.id] && !getPublicPay(c.id) && !c.isGlobal)!;
    expect(renderToStaticMarkup(createElement(CompanySalaryTable, { company: other }))).not.toContain("합계만 공시");
    // 자료를 읽는 스크립트와 화면이 같은 규칙을 쓴다: 공시가 있는 회사 가운데 위 네 곳만 빼고 모두 바뀌었다
    expect(companyRepository.getAll().filter((c) => c.salary.executive.filedPeople).length).toBeGreaterThan(240);
  });

  it("금액과 글 사이의 띄어쓰기가 사라지지 않는다 — JSX 줄바꿈이 '까지약 4.4배', ',임원급은'을 만들었다(2026-12-26)", () => {
    const plain = (component: typeof CompanySalaryTable | typeof CompanyNarrative, id: string) =>
      renderToStaticMarkup(createElement(component, { company: get(id) })).replace(/<!-- -->|<\/?(?:strong|span)[^>]*>/g, "");
    const other = companyRepository.getAll().find((c) => !dartExecPay[c.id] && !getPublicPay(c.id) && !c.isGlobal)!.id;
    expect(plain(CompanySalaryTable, "samsung-electronics")).toMatch(/에서 임원 [\d,]+원까지 [\d.]+배 상승/);
    expect(plain(CompanySalaryTable, other)).toMatch(/에서 임원 추정 [\d,]+원까지 약 [\d.]+배 상승/);
    for (const id of ["samsung-electronics", other]) {
      const text = plain(CompanyNarrative, id);
      expect(text, id).toMatch(/원, (임원은 [\d억,만 ]+원입니다|임원급은 [\d억,만 ]+원 수준에)/);
      expect(text.replace(/<[^>]+>/g, " "), id).not.toMatch(/[가-힣)][,.][가-힣]/);
    }
  });
});
