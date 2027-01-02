// 계급·급수별 월급의 계산(rankPay.ts·annualGradePay.ts, 2026-12-26) — 공식 단가표·공식 예시·군인보수법 별표 2 와 같고,
// 표의 숫자는 이미 있는 세후 엔진에서 그대로 온다. 아래 숫자는 2026년 규정의 값이라 2027년 봉급표가 들어와도 바뀌지 않는다(year: 2026 을 넣는다).
import { describe, expect, it } from "vitest";
import { CIVIL_DEFAULT_INPUT, civilPayOf, computeCivilNetPay, overtimePricesOf } from "@/lib/civilServantNetPay";
import { CIVIL_RULES_2026 } from "@/lib/civilServantAllowances2027";
import { MILITARY_RANKS } from "@/lib/militaryPayFull";
import { hasOvertime, officerPay } from "@/lib/militaryNetPay";
import { payCase } from "@/lib/publicPay2027";
import { annualGradePay, performancePay, promotedSalary, startingSalary, yearlyPay } from "@/lib/annualGradePay";
import {
  SERVICE_FIRST, lastStep, overtimeHour, positionPay, principalManagement, serviceFrom, stepAtService, stepPay, tablePay, yearsOfStep,
  type SteppedRank,
} from "@/lib/rankPay";

const Y26 = { year: 2026 } as const;

/** 공무원보수 등의 업무지침(인사혁신처예규 제226호) 제7장 별표 2 — 2026년 시간외근무 1시간 단가 */
const OFFICIAL_HOUR: readonly (readonly [readonly SteppedRank[], number])[] = [
  [["9급"], 10_949], [["8급"], 12_113], [["7급"], 12_368], [["6급"], 13_692], [["5급"], 16_053],
  [["순경", "소방사"], 11_175], [["경장", "소방교"], 12_584], [["경사", "소방장"], 12_934], [["경위", "소방위"], 13_779], [["경감", "소방경"], 15_082], [["경정"], 16_960],
  [["하사"], 10_883], [["중사"], 12_097], [["상사"], 12_336], [["원사"], 14_085], [["준위"], 14_824], [["소위"], 11_198], [["중위"], 12_327], [["대위"], 14_857],
  [["교감"], 16_300],
];

describe("시간외근무 단가", () => {
  it("모든 계급·급수가 공식 단가표와 1원까지 같다", () => {
    for (const [names, hour] of OFFICIAL_HOUR) for (const name of names) expect(overtimeHour(name, 2026, CIVIL_RULES_2026), name).toBe(hour);
  });

  it("1원 미만은 반올림이다 — 버리면 경사·경장·소방장·소방교가 공식 단가보다 1원 적다", () => {
    // 수당규정 제15조 제2항: 기준호봉 봉급 × 비율 ÷ 209 × 150%. 10호봉 봉급은 별표 10
    for (const [names, rate, hour] of [
      [["경장", "소방교"], 0.6, 12_584],
      [["경사", "소방장"], 0.55, 12_934],
    ] as const) {
      for (const name of names) {
        const raw = ((tablePay(name, 10, 2026) * rate) / 209) * 1.5;
        expect(Math.floor(raw), name).toBe(hour - 1);
        expect(Math.round(raw), name).toBe(hour);
        expect(overtimePricesOf(tablePay(name, 10, 2026) * rate).hour, name).toBe(hour);
      }
    }
  });

  it("4급·총경, 소령 이상, 교장에게는 단가가 없다", () => {
    for (const name of ["4급", "총경", "소령", "중령", "대령", "준장", "소장", "교장"] as const) expect(overtimeHour(name, 2026, CIVIL_RULES_2026), name).toBe(0);
    expect(MILITARY_RANKS.filter((rank) => !hasOvertime(rank)).sort()).toEqual(["대령", "소령", "소장", "준장", "중령"]);
  });
});

describe("군인의 호봉과 복무기간 (군인보수법 별표 2)", () => {
  /** [계급, 1호봉이 끝나는 해, 마지막 호봉, 마지막 호봉이 시작되는 해] */
  const TABLE = [
    ["하사", 1, 10, 9], ["중사", 3, 22, 23], ["상사", 6, 19, 23], ["원사", 14, 15, 27], ["준위", 1, 27, 26],
    ["소위", 1, 3, 2], ["중위", 2, 7, 7], ["대위", 4, 12, 14], ["소령", 7, 14, 19], ["중령", 10, 15, 23], ["대령", 13, 15, 26], ["준장", 19, 13, 30], ["소장", 21, 13, 32],
  ] as const;

  it("근무연수는 '호봉 − 1'이 아니라 별표 2 의 복무기간이다", () => {
    expect(TABLE.map(([name]) => name).sort()).toEqual([...MILITARY_RANKS].sort());
    for (const [name, first, last, from] of TABLE) {
      expect(SERVICE_FIRST[name], name).toBe(first);
      expect(lastStep(name), name).toBe(last);
      expect(serviceFrom(name, last), name).toBe(from);
      expect(yearsOfStep(name, last), name).toBe(from);
      expect(yearsOfStep(name, 1), name).toBe(first - 1);
      // 복무기간 → 호봉 → 복무기간
      for (let step = 2; step <= last; step += 1) expect(stepAtService(name, serviceFrom(name, step)), `${name} ${step}`).toBe(step);
      expect(stepAtService(name, first - 1), name).toBe(1);
      expect(stepAtService(name, 60), name).toBe(last);
    }
  });

  it("최저 기간에 진급한 때의 호봉이 글에 쓴 호봉과 같다", () => {
    // [계급, 복무 연수, 호봉] — 군인사법 제26조의 최저 기간
    for (const [name, years, step] of [["중사", 2, 1], ["상사", 7, 3], ["원사", 14, 2], ["중위", 1, 1], ["대위", 3, 1], ["소령", 11, 6], ["중령", 17, 9], ["대령", 22, 11], ["준장", 26, 9], ["소장", 28, 9]] as const)
      expect(stepAtService(name, years), name).toBe(step);
    // 링크 표(RankPayLinks)의 '상사·원사와 소령 이상은 1호봉보다 높은 호봉에서 시작한다'
    for (const [name, years] of [["상사", 7], ["원사", 14], ["소령", 11], ["중령", 17], ["대령", 22], ["준장", 26], ["소장", 28]] as const) expect(stepAtService(name, years), name).toBeGreaterThan(1);
  });
});

describe("연봉제 (업무지침 제4장)", () => {
  it("공식 예시 세 가지와 끝자리까지 같다", () => {
    // 181쪽: 2026년 7월 신규 5급 3호봉, 다음 승급까지의 승급액 94,700원을 더함
    const salary = startingSalary("5급", 3, 2026, 94_700, 8);
    expect(salary).toBe(45_816_000);
    expect(annualGradePay("5급", salary, 2026).monthly).toBe(3_818_000);
    // 184쪽: 2025년 8월 승진 5급 10호봉의 2025년 급여연액(봉급 4,022,400원, 근무연수 13년)
    expect(yearlyPay("5급", 4_022_400, 13)).toBe(57_838_080);
    // 5급 기본연봉 55,000,000원이 4급으로 승진
    expect(promotedSalary(55_000_000, "4급")).toBe(68_741_000);
  });

  it("성과연봉은 천원 단위로 올리고, 낮은 호봉의 연봉은 하한액이다", () => {
    expect([0.08, 0.06, 0.04].map((rate) => performancePay("5급", rate))).toEqual([8_208_000, 6_156_000, 4_104_000]);
    expect([0.08, 0.06, 0.04].map((rate) => performancePay("4급", rate))).toEqual([9_732_000, 7_299_000, 4_866_000]);
    expect([startingSalary("5급", 1, 2026), startingSalary("4급", 1, 2026), startingSalary("총경", 1, 2026)]).toEqual([42_099_000, 60_991_000, 63_274_000]);
    expect(startingSalary("경정", 1, 2026)).toBeGreaterThan(43_492_000);
    // 2027년 별표 33 을 아직 넣지 않았어도 낮은 호봉이 2026년 하한액 아래로 내려가지 않는다
    expect(startingSalary("총경", 1, 2027)).toBeGreaterThanOrEqual(63_274_000);
    expect(startingSalary("4급", 1, 2027)).toBeGreaterThanOrEqual(60_991_000);
  });

  it("월 세전은 연봉 ÷ 12 에 연봉 밖 급여를 더한 값이고, 한 해는 그 열두 배와 이어진다", () => {
    for (const name of ["5급", "4급", "경정", "총경"] as const) {
      const r = stepPay(name, 15, Y26);
      expect(r.gross, name).toBe(Math.floor(r.salary! / 120) * 10 + positionPay(name, 2026) + 160_000 + overtimeHour(name, 2026, CIVIL_RULES_2026) * 10);
      expect(r.net, name).toBe(r.gross - r.contribution - r.health - r.tax);
      expect(r.annual, name).toBeGreaterThan(r.salary!);
    }
  });
});

describe("표의 숫자는 이미 있는 엔진과 같다", () => {
  it("군 간부 — militaryNetPay", () => {
    for (const [name, step] of [["하사", 1], ["상사", 10], ["소위", 3], ["대위", 1], ["대위", 12], ["대령", 11]] as const) {
      const engine = officerPay({ rank: name, hobong: step, years: yearsOfStep(name, step), hours: 10 }, { year: 2026, rules: CIVIL_RULES_2026 });
      const row = stepPay(name, step, Y26);
      expect([row.pay, row.gross, row.net, row.annual], `${name} ${step}`).toEqual([engine.pay, engine.gross, engine.net, engine.annualGross]);
      expect(row.net, `${name} ${step}`).toBe(row.gross - row.contribution - row.health - row.tax);
    }
  });

  it("의무복무가 3년을 넘는 소위(사관학교 졸업자)는 정근수당 가산금 30,000원을 더 받는다 — 별표 2 비고", () => {
    const [short, long] = [stepPay("소위", 3, Y26), stepPay("소위", 3, { ...Y26, longTerm: true })];
    expect(long.gross - short.gross).toBe(30_000);
    expect([short.net, long.net]).toEqual([2_385_740, 2_409_590]);
    // 다른 계급은 이미 가산금이 들어 있어 달라지지 않는다
    expect(stepPay("대위", 3, { ...Y26, longTerm: true })).toEqual(stepPay("대위", 3, Y26));
  });

  it("경찰·소방·일반직 — publicPay2027·civilServantNetPay", () => {
    for (const [name, step] of [["순경", 3], ["소방위", 13], ["경감", 32], ["9급", 1], ["6급", 21]] as const) {
      const engine = payCase({ name, hobong: step, years: step - 1, hours: 10 }, { year: 2026 });
      const row = stepPay(name, step, Y26);
      expect([row.pay, row.gross, row.net, row.annual], `${name} ${step}`).toEqual([engine.pay, engine.grossMonthly, engine.net, engine.annual.annualGross]);
    }
    const eight = computeCivilNetPay({ ...CIVIL_DEFAULT_INPUT, rank: 1, hobong: 5, yearsOfService: 4, overtimeHours: 10 }, { year: 2026, rules: CIVIL_RULES_2026 });
    expect([stepPay("8급", 5, Y26).pay, stepPay("8급", 5, Y26).net]).toEqual([eight.pay, eight.net]);
  });

  it("같은 별표를 쓰는 경찰과 소방은 금액이 같다", () => {
    for (const [police, fire] of [["순경", "소방사"], ["경장", "소방교"], ["경사", "소방장"], ["경위", "소방위"], ["경감", "소방경"]] as const)
      for (const step of [1, 10, lastStep(police)]) expect(stepPay(police, step, Y26), `${police} ${step}`).toEqual(stepPay(fire, step, Y26));
  });

  it("교장은 봉급의 7.8%, 교감은 시간외근무 10시간 — 한 해 1억원은 37호봉부터", () => {
    expect(principalManagement(40, 2026)).toBe(484_040);
    // 5,699,100원의 7.8%는 444,529.8원 — 원으로 올린 뒤 버리면 444,530원이 되어 버린다
    expect(principalManagement(36, 2026)).toBe(444_520);
    expect(stepPay("교장", 40, Y26).pay).toBe(civilPayOf("teacher", 0, 40, 2026));
    expect([40, 35, 37, 36].map((step) => stepPay("교장", step, Y26).annual)).toEqual([106_649_420, 96_779_280, 100_897_740, 98_981_460]);
    expect(stepPay("교감", 40, Y26).pay).toBe(stepPay("교장", 40, Y26).pay);
    expect(stepPay("교감", 40, Y26).net).toBeLessThan(stepPay("교장", 40, Y26).net);
  });

  it("대령 15호봉의 한 해는 급식비를 빼고 106,922,520원이다", () => {
    expect(stepPay("대령", 15, Y26).annual - 137_000 * 12).toBe(106_922_520);
  });
});
