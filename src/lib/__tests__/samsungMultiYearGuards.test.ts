// 삼성 성과급 다년 시뮬레이터 회귀 가드 (2026-10-05 감사 code5-03·code5-04) — 계산·광고 무변경, 입력 가드·표시 문구만
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const src = readFileSync(resolve(process.cwd(), "src/app/calc/samsung-bonus/MultiYearBonusSimulator.tsx"), "utf8");

describe("연도 칸 직접 입력 중복 방지 (code5-03)", () => {
  it("다른 행이 쓰는 연도면 원래 연도로 되돌린다", () => {
    expect(src).toContain("takenYears={rows.filter((o) => o.id !== r.id).map((o) => o.year)}");
    expect(src).toContain("const next = takenYears.includes(clamped) ? row.year : clamped;");
  });
});

describe("나이대 비교 뷰", () => {
  it("출처 없는 자체 참고표 대신 국세청·국가데이터처 통계로 견준다", () => {
    expect(src).not.toMatch(/SALARY_PERCENTILES|salaryRankData|참고표<|myTopPct/);
    expect(src).toContain("const pct = COMPARE_TOPS.map(salaryAtTop);");
    expect(src).toContain("{`상위 ${topPercentLabel(salaryTopPercent(myComp))}`}");
    expect(src).toContain("막대도 전체 기준으로 셈했습니다(국세청 ${OFFICIAL_WAGE_STATS.year}년 귀속)");
    // 월 1,000만원부터는 발표된 칸이 하나라 '5% 안' — 전체 상위 0.04% 인 사람을 또래 상위 5% 라고 잘라 말하지 않는다
    expect(src).toContain('{`${peerTopPercent(peer[6], peerMonthly)}%${peerMonthly >= TOP_BRACKET_FROM ? " 안" : ""}`}');
  });
});
