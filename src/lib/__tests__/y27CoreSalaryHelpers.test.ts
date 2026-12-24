// 2026-12-25 core-04 — 공유 링크 모델 표기·연봉 MBTI 다음 단계 링크·참고 순위의 잘못된 입력
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { guideCards } from "@/lib/guidesMeta.generated";
import { calculateRank, salaryData } from "@/lib/salaryData";
import { getResultType, questions } from "@/lib/salaryMBTI";
import { decodeSharedSalary } from "@/lib/salarySharePayload";

const allResults = Array.from({ length: 2 ** questions.length }, (_, mask) =>
  getResultType(questions.map((question, index) => question.options[(mask >> index) & 1].type)));

describe("연봉 MBTI 다음 단계", () => {
  it("모든 응답 조합의 링크가 실제로 있는 쪽을 가리킨다", () => {
    const guideSlugs = new Set(guideCards.map((guide) => guide.slug));
    for (const { link, linkText } of allResults.flatMap((result) => result.growthPlan)) {
      const path = link.split("?")[0];
      if (path === "/") continue;
      const exists = path.startsWith("/guides/")
        ? guideSlugs.has(path.slice("/guides/".length))
        : existsSync(`src/app${path}/page.tsx`);
      expect(exists, `${linkText} → ${link}`).toBe(true);
    }
  });

  it("링크 이름과 도착 쪽의 주제가 같고 월 수입액을 약속하지 않는다", () => {
    const plans = allResults.flatMap((result) => result.growthPlan);
    expect(plans.find((plan) => plan.title === "공무원 월급 파헤치기")?.link).toBe("/calc/civil-servant-net-pay");
    expect(plans.find((plan) => plan.title === "디지털 노마드 라이프")?.link).toBe("/fire-calculator");
    expect(plans.some((plan) => `${plan.title}${plan.linkText}`.includes("100만원"))).toBe(false);
  });
});

describe("연봉 참고 순위와 공유 표기", () => {
  it("숫자가 아닌 연봉에는 순위를 만들지 않고, 모르는 조합은 전체 참고 분포를 쓴다", () => {
    for (const salary of [NaN, Infinity, 0, -1]) expect(calculateRank(salary, "all-all-all-all").rank).toBeNull();
    expect(calculateRank(50_000_000, "it_dev-3-6-all-all")).toEqual(calculateRank(50_000_000, "all-all-all-all"));
    expect(calculateRank(50_000_000, "all-all-all-all").median).toBe(salaryData["all-all-all-all"].median);
  });

  it("옛 공유 링크 결과는 홈과 같으므로 차이가 난다고 적지 않는다", () => {
    const token = btoa(JSON.stringify({ annualSalary: 50_000_000, nonTaxableAmount: 200_000, dependents: 1, children: 0 }));
    expect(decodeSharedSalary(token)?.modelLabel).toBe("기존 공유 링크 · 간이세액표 기준으로 다시 계산");
  });
});
