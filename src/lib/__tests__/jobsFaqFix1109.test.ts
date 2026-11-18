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
