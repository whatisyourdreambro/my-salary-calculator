// /calc/samsung-bonus 계산기 — 화면낭독기 이름·연도 표기·공제 설명 (y27 bonus-06, 2026-12-25)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeDivisionPool, DIVISIONS, defaultDivisionCounts, defaultDivisionRatios } from "@/app/calc/samsung-bonus/model";
import { computePersonalBonus } from "@/app/calc/samsung-bonus/personalBonus";

const flat = readFileSync(resolve(process.cwd(), "src/app/calc/samsung-bonus/Client.tsx"), "utf8").replace(/\s*\r?\n\s*/g, " ");

describe("삼성 성과급 계산기 화면", () => {
  it("사업부별 인원·가중치 칸은 이름표와 이어지고 사업부 이름으로 구분된다", () => {
    expect(flat.split("<label htmlFor={inputId}")).toHaveLength(3);
    expect(flat.split("aria-label={`${division} ${label} (${unit})`}")).toHaveLength(3);
    expect(flat.split("division={d.label}")).toHaveLength(3);
  });
  it("공유 제목은 고른 적용 연도를, 요율표 링크는 계산에 쓰는 요율 연도를 쓴다", () => {
    expect(flat).toContain("(${scenarioInputs.y}년 추정)`}");
    expect(flat).not.toContain("(2026 추정)");
    expect(flat).toContain("href={`/social-insurance-rates-${CURRENT_RATES_YEAR}`}");
  });
  it("공제 설명은 근로자 부담 요율만 계산했다고 밝힌다", () => {
    expect(flat).toContain("4대보험은 회사 부담분을 뺀 근로자 부담 요율로 계산했으며");
    expect(flat).not.toContain("회사가 일부 분담하므로");
  });
  it("3개 사업부 비교는 결과 카드와 같은 계산 함수를 쓴다", () => {
    expect(flat).toContain("const bonus = computePersonalBonus(salary, d, opi1Rate, creditRate, applyInsurance);");
    const pool = computeDivisionPool(350, defaultDivisionCounts(), defaultDivisionRatios());
    expect(pool.perDivision.map((d) => d.id)).toEqual(DIVISIONS.map((d) => d.id));
    // 연봉이 비어 있으면(0) 세전·세후·공제율이 모두 0 — NaN 이 화면에 나오지 않는다
    for (const d of pool.perDivision) {
      const zero = computePersonalBonus(0, d, 50, 0, true);
      expect([zero.totalGrossWon, zero.netWon, zero.effRate, zero.grossPct, zero.opi2Multiplier]).toEqual([0, 0, 0, 0, 0]);
    }
  });
});
