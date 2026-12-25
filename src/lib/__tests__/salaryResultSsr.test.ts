// src/lib/__tests__/salaryResultSsr.test.ts
//
// /salary/*·/monthly/* SSR 수치 회귀 앵커 (TASK-4).
// 서버 HTML 에 노출되는 결과 카드 수치는 calculateSalary2026 의 값을
// toLocaleString("ko-KR") 로 포맷한 문자열과 정확히 일치해야 한다 —
// qa-crawl(TASK-6)의 (b) 검증과 동일한 산식·포맷을 공유한다.
import { describe, expect, it } from "vitest";

import { calculateSalary2026 } from "@/lib/TaxLogic";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";

const fmt = (n: number) => n.toLocaleString("ko-KR");

describe("calculateSalary2026 — SSR 노출 수치 앵커", () => {
  it("연봉 5,000만원 기준 필드가 전부 양수이고 합계가 정합", () => {
    const r = calculateSalary2026(50_000_000);
    expect(r.netPay).toBeGreaterThan(0);
    expect(r.nationalPension).toBeGreaterThan(0);
    expect(r.healthInsurance).toBeGreaterThan(0);
    expect(r.employmentInsurance).toBeGreaterThan(0);
    expect(r.incomeTax).toBeGreaterThanOrEqual(0);
    // 총공제 = 항목 합
    expect(r.totalDeductions).toBe(
      r.nationalPension +
        r.healthInsurance +
        r.longTermCare +
        r.employmentInsurance +
        r.incomeTax +
        r.localIncomeTax,
    );
    // 실수령 = 월급(floor) - 총공제 — TaxLogic 의 실제 라운딩 규칙
    expect(r.netPay).toBe(Math.floor(50_000_000 / 12) - r.totalDeductions);
  });

  it("ko-KR 포맷 문자열이 안정적이다 (SSR/클라 동일 렌더 전제)", () => {
    // 2026 요율로 손 계산: 월급 4,166,666.67원, 과세 월급 3,966,666.67원(식대 20만원 제외), 항목마다 10원 미만 절사
    const r = calculateSalary2026(50_000_000, 200_000, 1, 0, INSURANCE_RATES_2026);
    expect(fmt(r.nationalPension)).toBe("188,410"); // 4.75%
    expect(fmt(r.healthInsurance)).toBe("142,600"); // 3.595%
    expect(fmt(r.longTermCare)).toBe("18,730"); // 건강보험료의 13.14%
    expect(fmt(r.employmentInsurance)).toBe("35,700"); // 0.9%
    // 결과 카드의 소득세 행은 합산 표기 — 간이세액표 3,960~3,980천원 1인 190,620원 + 지방소득세 19,060원
    expect(fmt(r.incomeTax + r.localIncomeTax)).toBe("209,680");
    expect(fmt(r.netPay)).toBe("3,571,546"); // 4,166,666 − 595,120
  });
});
