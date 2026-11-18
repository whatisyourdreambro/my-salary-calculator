// 2026-11-18 R5 JOBS 재착지(10월 claude/fix-jobs-1109) — /job FAQ 사실 정정 가드.
//
// 군무원: 일반군무원은 공무원보수규정 별표 3(일반직 봉급표)을 적용받는다(같은 규정 부칙의 '일반군무원 … 별표 3' 조항,
// 사이트 /civil-servant-pay-2026 본문과 같은 근거). 그래서 9급 초임은 인사혁신처 9급 초임(1호봉) 보수 연 3,428만원
// (korea.kr 148957301)과 같은 산식, 7급 초임은 같은 산식의 7급 1호봉 1년 차 값이다(공무원 실수령 계산기 엔진).
// 종전 2,900~3,500만원·3,300~3,700만원은 하한이 봉급+공통수당만으로도 넘는 값보다 낮았다.
// FAQ 는 GuideMidAd 위에 보이는 문장이라 바꾼 구절은 글자 종류별로 같거나 짧다(실브라우저 스윕으로 최종 판정).
import { describe, expect, it } from "vitest";
import { getJobById } from "@/data/jobsData";
import { CIVIL_DEFAULT_INPUT, computeCivilNetPay } from "@/lib/civilServantNetPay";

const firstYearManwon = (rank: number) =>
  Math.round(
    computeCivilNetPay({ ...CIVIL_DEFAULT_INPUT, kind: "general", rank, hobong: 1, yearsOfService: 0, overtimeHours: 10 }).annual.annualGross / 10000,
  );

describe("군무원 FAQ 초임 = 일반직 같은 봉급표·같은 산식", () => {
  it("9급 초임 연봉이 인사처 9급 초임 3,428만원과 같다", () => {
    const job = getJobById("military-civilian")!;
    expect(firstYearManwon(0)).toBe(3428);
    expect(firstYearManwon(0)).toBe(getJobById("civil-servant-9")!.officialStats!.medianAnnualManwon);
    expect(job.faqs[0].a).toContain("수당을 포함하면 초임 연봉은 약 3,428만원 수준입니다.");
    expect(job.faqs[0].a).not.toContain("2,900~3,500");
  });

  it("7급 초임 연봉이 같은 산식 7급 1호봉 1년 차 값이다", () => {
    const job = getJobById("military-civilian")!;
    expect(firstYearManwon(2)).toBe(3697);
    expect(job.faqs[1].a).toContain("수당을 포함하면 연 3,697만원 수준이며,");
    expect(job.faqs[1].a).not.toContain("3,300~3,700");
    // /job/civil-servant-7 신입 밴드 최저(1년 차)와 같은 값
    expect(getJobById("civil-servant-7")!.salary.entry.min).toBe(3697);
  });
});

// 공무원연금법 제67조제2항: 기여금은 기준소득월액의 9퍼센트(입직 시기 구분 없음, 현행 2026-10-02 시행 법률 제21857호).
// 2015 개정 뒤 8%(2016)에서 단계 인상돼 2020년부터 재직자 모두 9% — 2015년 이후 입직자만의 비율이 아니다.
// 엔진 기여금 상수(CIVIL_PENSION_2026)도 같은 9% 하나다.
describe("9급 공무원 연금 FAQ 기여율", () => {
  it("기여율 9% 를 입직 시기와 묶지 않는다", async () => {
    const { CIVIL_PENSION_2026 } = await import("@/lib/civilServantAllowances2026");
    const a = getJobById("civil-servant-9")!.faqs.find((f) => f.q === "공무원 연금은 얼마나 받나요?")!.a;
    expect(a).toContain("입직 시기 무관 기여율 9%, 퇴직 후 10년 이상 재직 시 수령 가능합니다.");
    expect(a).not.toMatch(/2015년 이후 입직자/);
    expect(CIVIL_PENSION_2026.rate).toBe(0.09);
  });

  // 공무원연금법 제43조제4항: 퇴직연금 = 재직기간 1년당 평균기준소득월액의 1.7퍼센트(36년 상한) → 30년 = 51%.
  // (2016~2034년 재직분은 법률 제13387호 부칙 제13조 경과 지급률 1.704~1.878% 라 '약' 을 붙인다.)
  it("30년 재직 연금 비율이 제43조제4항 1.7% x 30년 = 51% 다", () => {
    const a = getJobById("civil-servant-9")!.faqs.find((f) => f.q === "공무원 연금은 얼마나 받나요?")!.a;
    expect(Math.round(1.7 * 30)).toBe(51);
    expect(a).toContain("30년 재직 시 퇴직 전 평균 기준소득의 약 51%를 연금으로 수령합니다.");
    expect(a).not.toContain("40~50%");
  });
});
