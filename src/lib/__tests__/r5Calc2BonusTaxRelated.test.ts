// R5 CALC2 (2026-11-18) RL-27 T09c (10월 769045393542 SE-05 재착지) — 시즌 성과급 세금 계산기 4쪽의 '이런 계산기도 함께 보세요' 카드.
// 종전 salary 폴백(홈·삼성 성과급·주휴수당·통상임금) 대신 같은 주제 순환. 카드 문구는 폴백 4장과 행마다 줄 수가 같게 맞춘 10월
// 문구를 고정한다(10월 nextLinkDedup·seasonBonusRelated 단언은 R5 규칙 1대로 이 새 파일로 옮김). 이 커밋만 되돌리면 이 파일도 빠진다.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORY_RECOMMENDATIONS, getRelatedCalculators } from "@/lib/relatedCalculators";

const SEASON = ["/calc/holiday-bonus", "/calc/year-end-bonus", "/calc/year-end-bonus-tax", "/calc/incentive-tax"];
const YEAR_END_FALLBACK = ["/calc/january-bonus", "/year-end-tax-checklist", "/year-end-tax-mid-resign"];
const paths = (p: string) => getRelatedCalculators(p, 4).map((x) => x.path);

describe("시즌 성과급 세금 4쪽 관련 카드 (bonusTax)", () => {
  it("카드 문구·순서 고정(폭을 폴백과 맞춘 문자열)", () => {
    expect(CATEGORY_RECOMMENDATIONS.bonusTax.map((x) => `${x.path}|${x.title}|${x.description}`)).toEqual([
      "/calc/bonus-calculators|대기업별 성과급 계산기|OPI·TAI 등 회사별 실수령",
      "/calc/year-end-bonus-tax|연말보너스 세금 계산기|12월·1월 수령 세후 비교",
      "/calc/year-end-bonus|성과급 세금 계산기|연봉·성과급 세후 비교",
      "/calc/incentive-tax|인센티브 분리과세|인센티브 — 벤처 스톡옵션 특례 비교",
      "/calc/holiday-bonus|명절 상여금 계산기|설과 추석 상여금 — 세금과 실수령액",
      "/tools/finance/bonus|성과급 세금 계산기|회사 무관 일반 성과급 세후",
    ]);
  });
  it("4쪽은 4장·자기 제외·중복 0, 모두 bonusTax 카드", () => {
    const bonusTax = new Set(CATEGORY_RECOMMENDATIONS.bonusTax.map((x) => x.path));
    for (const p of SEASON) {
      const got = paths(p);
      expect(got, p).toHaveLength(4);
      expect(new Set(got).size, p).toBe(4);
      expect(got, p).not.toContain(p);
      for (const g of got) expect(bonusTax.has(g), `${p} -> ${g}`).toBe(true);
    }
    expect(paths("/calc/holiday-bonus")).toEqual(["/calc/bonus-calculators", "/calc/year-end-bonus-tax", "/calc/year-end-bonus", "/calc/incentive-tax"]);
  });
  it("연말정산 3쪽은 종전 salary 폴백 그대로(이 커밋은 손대지 않음)", () => {
    for (const p of YEAR_END_FALLBACK) expect(paths(p), p).toEqual(["/", "/calc/samsung-bonus", "/weekly-holiday-allowance-2026", "/calc/ordinary-wage"]);
  });
  it("결과 보는 법(2026-12-27 새로 씀)은 연말정산 계산기 넷을 권한다", () => {
    expect(paths("/year-end-tax-settlement-2026")).toEqual(["/year-end-tax", "/credit-card-deduction-2026", "/rent-tax-credit-2026", "/medical-tax-credit-2026"]);
  });
  it("카드 대상 페이지가 실재하고 문구에 투표 전 정부안 표현이 없다", () => {
    for (const x of CATEGORY_RECOMMENDATIONS.bonusTax) {
      expect(existsSync(`src/app${x.path}/page.tsx`), x.path).toBe(true);
      for (const w of ["정부안", "국회 통과", "올해가 마지막"]) expect(`${x.title} ${x.description}`).not.toContain(w);
    }
  });
});
