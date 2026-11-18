// R5 JOBS (2026-11-18) — /job/kindergarten-teacher 국공립 FAQ 첫 문장 (N2-data-04 2단계, 감사 data-b02-F02).
//
// 국공립 유치원 교사는 교육공무원이라 초·중등과 같은 교원 봉급표(공무원보수규정 별표 11)를 따른다. 공무원 실수령 계산기 엔진
// (교원, 담임·시간외 제외)의 첫해 연 보수는 6호봉 36,828,960원 ~ 9호봉(4년제 유아교육과, 신규 교사 기산 9호봉) 38,721,040원이라
// 종전 '공무원 봉급표를 따라 3,000~4,000만원'은 시작 금액이 낮고 경력 상한도 잘못 막았다.
// GuideMidAd 위 FAQ 라 판정 문구(교원 봉급표를 따라 신규 약 …만원입니다, 모델 +3.1px·p 폭 406~408px 에서 한 줄 늘어남) 대신
// 낱말마다 같거나 좁은 문구를 쓴다: 공무원→교원, 봉급표를→봉급표로, 따라→신규, 숫자만, 수준입니다 그대로.
import { describe, expect, it } from "vitest";
import { getJobById } from "@/data/jobsData";
import { CIVIL_DEFAULT_INPUT, computeCivilNetPay } from "@/lib/civilServantNetPay";
import { TEACHER_START_HOBONG } from "@/lib/civilServantPay";

const firstYearManwon = (hobong: number) =>
  computeCivilNetPay({
    ...CIVIL_DEFAULT_INPUT, kind: "teacher", rank: 0, hobong, yearsOfService: 0, overtimeHours: 0, homeroom: false, headTeacher: false,
  }).annual.annualGross / 10000;

describe("R5 JOBS — 국공립 유치원 교사 FAQ", () => {
  it("신규 첫해 연 보수(6~9호봉)가 약 3,700~3,900만원 범위다", () => {
    expect(TEACHER_START_HOBONG).toBe(9);
    const v = [6, 7, 8, 9].map(firstYearManwon);
    expect(v.map(Math.round)).toEqual([3683, 3766, 3849, 3872]);
    expect(Math.abs(Math.min(...v) - 3700)).toBeLessThan(50);
    expect(Math.abs(Math.max(...v) - 3900)).toBeLessThan(50);
  });

  it("FAQ 첫 문장이 교원 봉급표·신규 3,700~3,900만원이고 옛 범위가 없다", () => {
    const a = getJobById("kindergarten-teacher")!.faqs[0].a;
    expect(a).toContain("국공립 유치원 교사는 교원 봉급표로 신규 3,700~3,900만원 수준입니다.");
    expect(a).not.toContain("3,000~4,000만원");
    expect(a).not.toContain("공무원 봉급표");
  });
});
