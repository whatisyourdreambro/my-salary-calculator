// 2026-12-25 인수 검토(가이드) — 같은 사실이 글마다 달랐던 곳을 한 값으로 묶는다.
import { describe, expect, it } from "vitest";
import { BASIC_RATIO, PS_HISTORY } from "@/app/calc/sk-hynix-bonus/psData";
import { SAMSUNG_DS_OP_2026 } from "@/lib/bonusHome/opActuals";
import { koGuides } from "@/lib/guidesContent";
import { guideSupplements } from "@/lib/guides/supplements";
import { hubs } from "@/lib/hubs";

const guide = (slug: string) => koGuides.find((g) => g.slug === slug)!;
const body = (slug: string) => guide(slug).content.replace(/\s+/g, " ");

describe("반도체 학사 초봉은 보도값 하나만 쓴다", () => {
  it.each(["semiconductor-entry-salary-2026", "sk-hynix-wage-2026", "samsung-hynix-2026-deepdive", "samsung-vs-hynix-employee-comparison", "sk-hynix-employee-bonus-stock"])(
    "%s: SK하이닉스 5,406만원, 옛 추정 범위 없음",
    (slug) => {
      expect(body(slug)).toContain("5,406만원");
      expect(body(slug)).not.toMatch(/5,800|6,200만원|300~500만원|사이닝 보너스/);
    },
  );

  it("PS 를 더한 예시는 계산기 이력과 맞는다", () => {
    const c = body("semiconductor-entry-salary-2026");
    const ps = (y: number) => Math.round((5406 / BASIC_RATIO) * (PS_HISTORY.find((r) => r.year === y)!.psRatePct! / 100));
    expect([ps(2023), ps(2024), ps(2025)]).toEqual([0, 4055, 8012]);
    for (const v of ["5,406만원", "9,461만원", "1억 3,418만원", "연봉의 148%"]) expect(c).toContain(v);
    expect(c).toContain("straightnews.co.kr");
    expect(guideSupplements["semiconductor-entry-salary-2026"]).toContain("2025년분 기본급의 2,964%(연봉의 148%)");
  });
});

describe("같은 사실이 두 값이던 곳", () => {
  it("삼성 지급 조건 200조원: DS부문 1~3분기 누적이 이미 넘었다", () => {
    const ds = SAMSUNG_DS_OP_2026.q1q3.millionWon;
    expect(ds).toBeGreaterThan(200_000_000);
    const c = body("samsung-special-bonus-q3-preview-2027");
    expect(c).toContain(`DS부문만 ${Math.floor(ds / 1_000_000)}조원`);
    expect(c).not.toContain("단정할 수 없습니다. 254조원은");
  });

  it("삼일 평균 보수에 파트너 보수가 들어 있다는 설명이 두 글에서 같다", () => {
    expect(body("cpa-salary-table-2026")).toContain("파트너 보수가 들어 있어");
    expect(body("cpa-salary-table-2026")).not.toContain("명시되지 않아, 다른 법인");
    expect(body("deloitte-anjin-salary-2026")).toContain("파트너 보수가 들어 있습니다");
  });

  it("공공기관 신입 평균은 2026년 분석값(4,099만원) 하나", () => {
    for (const s of ["power-company-salary-2026", "public-company-salary-ranking-2026"]) {
      expect(body(s)).toContain("4,099만원");
      expect(body(s)).not.toMatch(/3,961만원|5,466만원/);
    }
  });

  it("절세 허브: 끝난 미리보기 대신 간소화 안내를 잇는다", () => {
    const hub = hubs.find((h) => h.id === "tax-saving")!;
    expect(hub.afterAdsLinks!.map((l) => l.href)).toContain("/guides/hometax-year-end-preview-2026");
    expect(JSON.stringify(hub)).not.toMatch(/올해|내년/);
  });
});
