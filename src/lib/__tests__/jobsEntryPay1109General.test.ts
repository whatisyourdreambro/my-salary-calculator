// 2026-11-18 R5 JOBS 재착지(10월 claude/fix-jobs-1109, 승인 B1) — /job 일반직 9급·7급 신입 밴드를 공식 산식으로 고정.
//
// 신입(0~2년) = 1·2·3호봉(1~3년 차) 연 보수. 산식은 인사혁신처 9급 초임 발표치(연 3,428만원,
// korea.kr 148957301)를 그대로 재현하는 공무원 실수령 계산기 엔진(봉급표 별표 3 + 정액급식비·직급보조비·
// 정근수당·가산금·명절휴가비 + 시간외 정액분 10시간). min·max = 1년 차·3년 차, avg = 세 해 평균(만원 반올림).
// 메타 설명(신입 금액)이 바뀌는 쪽이라 T0 = 이 묶음 게시일(R5a), T0+35일 전에는 이 두 쪽 title·description 을 다시 바꾸지 않는다.
import { describe, expect, it } from "vitest";
import { getJobById } from "@/data/jobsData";
import { CIVIL_DEFAULT_INPUT, computeCivilNetPay, type CivilNetPayInput } from "@/lib/civilServantNetPay";
import { formatManwonKorean } from "@/lib/manwonFormat";

const annualManwon = (patch: Partial<CivilNetPayInput>) =>
  computeCivilNetPay({ ...CIVIL_DEFAULT_INPUT, ...patch }).annual.annualGross / 10000;

function entryBand(rank: number) {
  const years = [0, 1, 2].map((y) => annualManwon({ kind: "general", rank, hobong: 1 + y, yearsOfService: y, overtimeHours: 10 }));
  return { min: Math.round(years[0]), max: Math.round(years[2]), avg: Math.round((years[0] + years[1] + years[2]) / 3) };
}

describe("B1 일반직 신입 밴드 = 공식 산식(1~3호봉)", () => {
  it("9급: 1호봉 연 보수가 인사혁신처 발표 3,428만원이고 밴드가 엔진과 같다", () => {
    const job = getJobById("civil-servant-9")!;
    expect(entryBand(0)).toEqual({ min: 3428, max: 3518, avg: 3464 });
    expect(job.salary.entry).toEqual(entryBand(0));
    expect(job.salary.entry.min).toBe(job.officialStats!.medianAnnualManwon);
  });

  it("7급: 밴드와 FAQ 범위가 엔진 1년 차~3년 차와 같다", () => {
    const job = getJobById("civil-servant-7")!;
    expect(entryBand(2)).toEqual({ min: 3697, max: 3889, avg: 3784 });
    expect(job.salary.entry).toEqual(entryBand(2));
    expect(job.faqs[0].a).toContain("각종 수당 포함 연 3,697~3,889만원 수준입니다.");
    expect(job.faqs[0].a).not.toContain("3,000~3,600");
  });

  it("9급 주니어(3~5년) = 같은 산식 4·5·6호봉(4~6년 차) — 최저가 신입 최저보다 낮지 않다", () => {
    const s = getJobById("civil-servant-9")!.salary;
    const years = [3, 4, 5].map((y) => annualManwon({ kind: "general", rank: 0, hobong: 1 + y, yearsOfService: y, overtimeHours: 10 }));
    const band = { min: Math.round(years[0]), max: Math.round(years[2]), avg: Math.round((years[0] + years[1] + years[2]) / 3) };
    expect(band).toEqual({ min: 3553, max: 3696, avg: 3615 });
    expect(s.junior).toEqual(band);
    expect(s.junior.min).toBeGreaterThanOrEqual(s.entry.max);
    expect(s.junior.max).toBeLessThan(s.senior.min);
    // 메타 설명 3~5년 금액(템플릿 입력) — 신입 금액과 같은 게시일 T0, 35일 재변경 금지
    expect(formatManwonKorean(s.junior.avg)).toBe("3,615만원");
  });

  it("7급 주니어(3~5년) = 같은 산식 4·5·6호봉(4~6년 차) — 최저가 신입 최저(3,697)보다 낮지 않다", () => {
    const s = getJobById("civil-servant-7")!.salary;
    const years = [3, 4, 5].map((y) => annualManwon({ kind: "general", rank: 2, hobong: 1 + y, yearsOfService: y, overtimeHours: 10 }));
    const band = { min: Math.round(years[0]), max: Math.round(years[2]), avg: Math.round((years[0] + years[1] + years[2]) / 3) };
    expect(band).toEqual({ min: 3972, max: 4292, avg: 4116 });
    expect(s.junior).toEqual(band);
    expect(s.junior.min).toBeGreaterThanOrEqual(s.entry.max);
    expect(s.junior.max).toBeLessThan(s.senior.min);
    // 메타 설명 3~5년 금액(템플릿 입력) — 신입 금액과 같은 게시일 T0, 35일 재변경 금지
    expect(formatManwonKorean(s.junior.avg)).toBe("4,116만원");
  });

  it("신입 평균은 주니어 평균보다 낮다(경력별 순서 유지)", () => {
    for (const id of ["civil-servant-9", "civil-servant-7"]) {
      const s = getJobById(id)!.salary;
      expect(s.entry.avg, id).toBeLessThan(s.junior.avg);
      expect(s.entry.min, id).toBeLessThanOrEqual(s.entry.avg);
      expect(s.entry.avg, id).toBeLessThanOrEqual(s.entry.max);
    }
  });

  it("메타 설명 신입 금액(템플릿 입력) — 게시일 T0 뒤 35일 재변경 금지", () => {
    expect(formatManwonKorean(getJobById("civil-servant-9")!.salary.entry.avg)).toBe("3,464만원");
    expect(formatManwonKorean(getJobById("civil-servant-7")!.salary.entry.avg)).toBe("3,784만원");
  });
});
