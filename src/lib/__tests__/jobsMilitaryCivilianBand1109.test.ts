// 2026-11-18 R5 JOBS 재착지(10월 claude/fix-jobs-1109) — 운영자 결정 G5 A안: /job/military-civilian 경력별 표 밴드.
//
// 일반군무원은 일반직 봉급표(공무원보수규정 별표 3)·같은 수당 체계라 /job/civil-servant-9·7 과 같은 엔진 산식을 쓴다.
// 군무원 채용은 9급·7급이 함께 있어 두 급을 같은 비중으로 합친다(채용 인원 가중은 공식 자료가 없어 쓰지 않는다).
//   신입(0~2년) = 9급·7급 각 1·2·3호봉(1~3년 차) 6개 값, 주니어(3~5년) = 각 4·5·6호봉(4~6년 차) 6개 값.
//   min = 6개 중 최소(9급 첫해), max = 6개 중 최대(7급 마지막 해), avg = 6개 값 평균(만원 반올림).
// 종전 신입 2,900~3,500만원(평균 3,200)은 최저가 인사혁신처 9급 초임 3,428만원보다 낮아 같은 쪽 FAQ(3,428·3,697)와 어긋났다.
// 메타 설명(신입·3~5년 금액, 템플릿 입력)이 바뀌므로 T0 = 이 묶음 게시일(R5a), T0+35일 전 이 쪽 title·description 재변경 금지. title(overall) 그대로.
import { describe, expect, it } from "vitest";
import { getJobById } from "@/data/jobsData";
import { CIVIL_DEFAULT_INPUT, computeCivilNetPay } from "@/lib/civilServantNetPay";
import { formatManwonKorean } from "@/lib/manwonFormat";

const annualWon = (rank: number, y: number) =>
  computeCivilNetPay({ ...CIVIL_DEFAULT_INPUT, kind: "general", rank, hobong: 1 + y, yearsOfService: y, overtimeHours: 10 }).annual.annualGross;

// rank 0 = 9급, 2 = 7급 (엔진 일반직 급 색인)
function equalWeightBand(years: number[]) {
  const vals = [0, 2].flatMap((rank) => years.map((y) => annualWon(rank, y)));
  const sum = vals.reduce((a, b) => a + b, 0);
  return {
    min: Math.round(Math.min(...vals) / 10000),
    max: Math.round(Math.max(...vals) / 10000),
    avg: Math.round(sum / vals.length / 10000),
  };
}

describe("군무원 경력별 표 = 9급·7급 같은 비중 (G5 A안)", () => {
  it("신입 밴드가 엔진 9급·7급 1~3년 차 6개 값과 같다", () => {
    expect(equalWeightBand([0, 1, 2])).toEqual({ min: 3428, max: 3889, avg: 3624 });
    expect(getJobById("military-civilian")!.salary.entry).toEqual(equalWeightBand([0, 1, 2]));
  });

  it("주니어 밴드가 엔진 9급·7급 4~6년 차 6개 값과 같다", () => {
    expect(equalWeightBand([3, 4, 5])).toEqual({ min: 3553, max: 4292, avg: 3866 });
    expect(getJobById("military-civilian")!.salary.junior).toEqual(equalWeightBand([3, 4, 5]));
  });

  it("범위 끝이 일반직 9급 최저·7급 최고와 같다 (같은 봉급표)", () => {
    const m = getJobById("military-civilian")!.salary;
    const c9 = getJobById("civil-servant-9")!.salary;
    const c7 = getJobById("civil-servant-7")!.salary;
    expect(m.entry.min).toBe(c9.entry.min);
    expect(m.entry.max).toBe(c7.entry.max);
    expect(m.junior.min).toBe(c9.junior.min);
    expect(m.junior.max).toBe(c7.junior.max);
    expect(m.entry.avg).toBeGreaterThan(c9.entry.avg);
    expect(m.entry.avg).toBeLessThan(c7.entry.avg);
  });

  it("같은 쪽 FAQ 초임(9급 3,428·7급 3,697)이 신입 범위 안에 있고 9급 초임이 범위 최저다", () => {
    const job = getJobById("military-civilian")!;
    expect(job.faqs[0].a).toContain("초임 연봉은 약 3,428만원 수준입니다.");
    expect(job.faqs[1].a).toContain("연 3,697만원 수준이며,");
    expect(job.salary.entry.min).toBe(3428);
    expect(3697).toBeGreaterThanOrEqual(job.salary.entry.min);
    expect(3697).toBeLessThanOrEqual(job.salary.entry.max);
  });

  it("경력별 순서가 유지된다", () => {
    const s = getJobById("military-civilian")!.salary;
    for (const b of [s.entry, s.junior]) {
      expect(b.min).toBeLessThanOrEqual(b.avg);
      expect(b.avg).toBeLessThanOrEqual(b.max);
    }
    expect(s.entry.avg).toBeLessThan(s.junior.avg);
    expect(s.junior.min).toBeGreaterThan(s.entry.min);
    expect(s.junior.max).toBeGreaterThan(s.entry.max);
    expect(s.junior.max).toBeLessThan(s.senior.min);
  });

  it("메타 설명 입력(신입·3~5년)만 바뀌고 제목 입력(전체 평균)은 그대로다 — 게시일 T0 뒤 35일 재변경 금지", () => {
    const s = getJobById("military-civilian")!.salary;
    expect(formatManwonKorean(s.entry.avg)).toBe("3,624만원");
    expect(formatManwonKorean(s.junior.avg)).toBe("3,866만원");
    expect(s.overall).toBe(3900);
    expect(s.senior).toEqual({ min: 4500, max: 6200, avg: 5200 });
    // /job 허브 카드 신입 줄 표기
    expect(s.entry.avg.toLocaleString()).toBe("3,624");
  });
});
