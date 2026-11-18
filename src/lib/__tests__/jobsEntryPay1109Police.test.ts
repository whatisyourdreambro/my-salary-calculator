// 2026-11-18 R5 JOBS 재착지(10월 claude/fix-jobs-1109, 승인 B1) — /job/police-officer 신입 밴드·FAQ 를 공식 산식으로 고정.
//
// 신입(0~2년) = 순경 1·2·3호봉(1~3년 차) 연 보수. 인사혁신처 9급 초임(연 3,428만원)과 같은 산식 —
// 봉급표 별표 10 + 정액급식비·직급보조비·정근수당·가산금·명절휴가비 + 시간외 정액분 10시간(기준호봉 순경 9호봉).
// 위험근무·야간·교대 수당은 FAQ 문장대로 별도(추가). min·max = 1년 차·3년 차, avg = 세 해 평균(만원 반올림).
// 메타 설명 신입 금액이 바뀌므로 T0 = 이 묶음 게시일(R5a), T0+35일 전 title·description 재변경 금지.
import { describe, expect, it } from "vitest";
import { getJobById } from "@/data/jobsData";
import { CIVIL_DEFAULT_INPUT, computeCivilNetPay } from "@/lib/civilServantNetPay";

const years = [0, 1, 2].map(
  (y) =>
    computeCivilNetPay({ ...CIVIL_DEFAULT_INPUT, kind: "police", rank: 0, hobong: 1 + y, yearsOfService: y, overtimeHours: 10, hazard: "none" })
      .annual.annualGross / 10000,
);

describe("B1 경찰관 신입 밴드 = 공식 산식(순경 1~3호봉)", () => {
  it("밴드가 엔진 1년 차·3년 차·세 해 평균과 같다", () => {
    const band = { min: Math.round(years[0]), max: Math.round(years[2]), avg: Math.round((years[0] + years[1] + years[2]) / 3) };
    expect(band).toEqual({ min: 3430, max: 3547, avg: 3479 });
    expect(getJobById("police-officer")!.salary.entry).toEqual(band);
  });

  it("순경 초임은 일반직 9급 초임(3,428만원)보다 높다 — /police-pay-2026 본문과 같은 방향", () => {
    expect(getJobById("police-officer")!.salary.entry.min).toBeGreaterThan(getJobById("civil-servant-9")!.officialStats!.medianAnnualManwon);
  });

  it("FAQ 범위가 밴드와 같고 야간·교대 수당은 추가로 남는다", () => {
    const a = getJobById("police-officer")!.faqs[0].a;
    expect(a).toContain("순경 신임 연봉은 수당 포함 약 3,430~3,547만원이며 야간·교대수당이 추가됩니다.");
    expect(a).not.toContain("2,800~3,500");
    const s = getJobById("police-officer")!.salary;
    expect(s.entry.avg).toBeLessThan(s.junior.avg);
  });
});
