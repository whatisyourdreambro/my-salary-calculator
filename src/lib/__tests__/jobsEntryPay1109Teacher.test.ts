// 2026-11-18 R5 JOBS 재착지(10월 claude/fix-jobs-1109, 승인 B1) — /job 초등·중고등교사 신입 밴드·FAQ 를 공식 기준(신규 교사 9호봉)으로 고정.
//
// 신규 교사 초임호봉 = 별표 25 기산호봉(정교사 2급 8) + 별표 23 총수학연수 가감((16−16) + 사범계 가산 1) = 9호봉
// (공무원보수규정 제8조·별표 15 제5호). 신입(0~2년) = 9·10·11호봉(1~3년 차) 연 보수: 봉급표 별표 11 + 교직수당 25만원 +
// 정근수당·가산금 + 정액급식비 + 명절휴가비. 담임수당(월 20만원)·시간외는 넣지 않는다(맡을 때 추가).
// min·max = 1년 차·3년 차, avg = 세 해 평균(만원 반올림). 메타 설명 신입 금액이 바뀌므로 T0 = 이 묶음 게시일(R5a), T0+35일 전 재변경 금지.
import { describe, expect, it } from "vitest";
import { getJobById } from "@/data/jobsData";
import { CIVIL_DEFAULT_INPUT, computeCivilNetPay } from "@/lib/civilServantNetPay";
import { TEACHER_START_HOBONG } from "@/lib/civilServantPay";
import { formatManwonKorean } from "@/lib/manwonFormat";

const years = [0, 1, 2].map(
  (y) =>
    computeCivilNetPay({
      ...CIVIL_DEFAULT_INPUT, kind: "teacher", rank: 0, hobong: 9 + y, yearsOfService: y, overtimeHours: 0, homeroom: false, headTeacher: false,
    }).annual.annualGross / 10000,
);
const band = { min: Math.round(years[0]), max: Math.round(years[2]), avg: Math.round((years[0] + years[1] + years[2]) / 3) };

describe("B1 교사 신입 밴드 = 공식 기준(신규 9호봉)", () => {
  it("사이트 교사 시작 호봉 상수가 9호봉이고 밴드가 엔진 9~11호봉과 같다", () => {
    expect(TEACHER_START_HOBONG).toBe(9);
    expect(band).toEqual({ min: 3872, max: 3980, avg: 3918 });
    expect(getJobById("elementary-teacher")!.salary.entry).toEqual(band);
    expect(getJobById("secondary-teacher")!.salary.entry).toEqual(band);
  });

  it("초등 FAQ 는 1호봉이 아니라 9호봉, 범위는 밴드와 같다", () => {
    const a = getJobById("elementary-teacher")!.faqs[0].a;
    expect(a).toContain("신임 초등교사(9호봉) 연봉은 수당 포함 약 3,872~3,980만원이며,");
    expect(a).not.toMatch(/1호봉|3,000~3,600/);
  });

  it("중고등 FAQ 범위가 밴드와 같다", () => {
    const a = getJobById("secondary-teacher")!.faqs[0].a;
    expect(a).toContain("신임 기준 3,872~3,980만원이며,");
    expect(a).not.toContain("3,000~3,600");
  });

  it("주니어(3~5년) = 같은 산식 12·13·14호봉(4~6년 차) — 최저가 신입 최저(3,872)보다 낮지 않다", () => {
    const jy = [3, 4, 5].map(
      (y) =>
        computeCivilNetPay({
          ...CIVIL_DEFAULT_INPUT, kind: "teacher", rank: 0, hobong: 9 + y, yearsOfService: y, overtimeHours: 0, homeroom: false, headTeacher: false,
        }).annual.annualGross / 10000,
    );
    const junior = { min: Math.round(jy[0]), max: Math.round(jy[2]), avg: Math.round((jy[0] + jy[1] + jy[2]) / 3) };
    expect(junior).toEqual({ min: 4045, max: 4352, avg: 4180 });
    for (const id of ["elementary-teacher", "secondary-teacher"]) {
      const s = getJobById(id)!.salary;
      expect(s.junior, id).toEqual(junior);
      expect(s.junior.min, id).toBeGreaterThanOrEqual(s.entry.max);
      expect(s.junior.max, id).toBeLessThan(s.senior.min);
      // 메타 설명 3~5년 금액(템플릿 입력) — 신입 금액과 같은 게시일 T0, 35일 재변경 금지
      expect(formatManwonKorean(s.junior.avg), id).toBe("4,180만원");
    }
  });

  it("신입 평균은 주니어 평균보다 낮다", () => {
    for (const id of ["elementary-teacher", "secondary-teacher"]) {
      const s = getJobById(id)!.salary;
      expect(s.entry.avg, id).toBeLessThan(s.junior.avg);
    }
  });
});
