// R5 JOBS (2026-11-18) — /job/soldier 하사 신입 하한 (N2-data-04 1단계, 감사 data-b02-F01).
//
// 하사 1호봉 봉급 2,133,000원(2026 군인 봉급표, 공무원보수규정 별표 13 — mpm.go.kr 2026 봉급표 2026-11-18 확인)에
// 모든 하사가 받는 공통수당만 더해도: 봉급 x12 + 명절휴가비(월봉급 60% x2, 제18조의3) + 정액급식비 월 16만원 x12(제18조)
// + 정근수당 10% x2(근무연수 2년 미만, 별표 2) = 30,502,200원. 직급보조비·특수근무수당은 넣지 않은 하한이다.
// 종전 2,800만원은 이 법정 하한보다 낮았다. FAQ 상한 3,500, 밴드 상한 4,000·평균 3,200 은 그대로(메타·/job 카드·/salary 링크 무변경).
// 함정: '약 2,800~3,500만원이며' 토큰은 경찰관 FAQ 에도 있었다 — 이 정정은 직업군인 FAQ 만 고친다(경찰관 FAQ 는 RL-46 몫).
import { describe, expect, it } from "vitest";
import { getJobById } from "@/data/jobsData";
import {
  CIVIL_HOLIDAY_BONUS_RATE_2026,
  CIVIL_JEONGGEUN_RATE_2026,
  CIVIL_MEAL_ALLOWANCE_2026,
} from "@/lib/civilServantAllowances2026";

const HASA_1HOBONG_2026 = 2_133_000;

describe("R5 JOBS — 하사 신입 하한", () => {
  it("하사 1호봉 공통수당 하한 = 30,502,200원 → 신입 하한 3,050만원", () => {
    const pct = CIVIL_JEONGGEUN_RATE_2026[0];
    expect(pct).toEqual({ underYears: 2, pct: 10 });
    const annual =
      HASA_1HOBONG_2026 * 12 +
      Math.floor(HASA_1HOBONG_2026 * CIVIL_HOLIDAY_BONUS_RATE_2026) * 2 +
      CIVIL_MEAL_ALLOWANCE_2026 * 12 +
      Math.floor((HASA_1HOBONG_2026 * pct.pct) / 100) * 2;
    expect(annual).toBe(30_502_200);
    const s = getJobById("soldier")!.salary;
    expect(s.entry).toEqual({ min: 3050, max: 4000, avg: 3200 });
    expect(s.entry.min * 10000).toBeLessThanOrEqual(annual);
    expect(Math.floor(annual / 10000) - s.entry.min).toBeLessThan(10);
  });

  it("FAQ 하사 범위는 3,050~3,500만원이고 이 정정은 경찰관 FAQ 를 건드리지 않는다", () => {
    const a = getJobById("soldier")!.faqs[0].a;
    expect(a).toContain("하사 신임 부사관 연봉은 수당 포함 약 3,050~3,500만원이며, 원사급 고참 부사관은 5,000~7,000만원입니다.");
    expect(a).not.toContain("2,800~3,500");
    const police = getJobById("police-officer")!.faqs[0].a;
    expect(police).toContain("순경 신임 연봉은 수당 포함 약 ");
    expect(police).not.toContain("3,050~3,500");
  });
});
