// 2027 확정 봉급표 데이터 가드
//
// 고정하는 것:
//  (1) 확정 전에는 PAY_FULL_2027 = null — 교사·경찰·소방 2027 쪽 수정일은 첫 공개일 상수를 쓴다
//  (2) 공포된 원문 숫자를 넣으면 이 파일이 바로 그 값을 점검한다 — 모양(호봉·계급 열·빈 칸)이 2026 원문 표와
//      같고, 100원 단위, 2026 이상, 호봉 오름차순, 근거·출처·확인일 형식
//  (3) 점검 함수 validatePayFull2027 가 흔한 입력 실수(열 밀림·빈 칸 어긋남·자릿수·감소·날짜·출처·공포 근거 없음·예상치 붙여넣기)를 잡는다
import { describe, expect, it } from "vitest";
import {
  PAY_APPROVAL_2027,
  PAY_2027_CONFIRMED,
  PAY_2027_PAGES_MODIFIED,
  PAY_FULL_2027,
  raisePct,
  raiseRange,
  ratePct,
  teacherRaiseRange,
  validatePayFull2027,
  type PayApproval2027,
  type PayFull2027,
} from "@/lib/payTablesFull2027";
import { PAY_2027_PAGES_PUBLISHED } from "@/config/siteDates";
import { forecast2027 } from "@/lib/civilServantPay";
import { readFileSync } from "node:fs";
import { GENERAL_PAY_FULL_2026, POLICE_FIRE_PAY_FULL_2026, TEACHER_PAY_FULL_2026 } from "@/lib/payTablesFull2026";
import { buildPayFull2027Fixture } from "./payFull2027.fixture";
import { APPROVAL_FIXTURE } from "./pay2027States.fixture";

describe("실제 PAY_FULL_2027 상태", () => {
  it("확정 전(null)이면 수정일 = 국무회의 의결을 적은 날, 입력 뒤면 원문 점검 통과·수정일 = 확인일", () => {
    if (PAY_FULL_2027 === null) {
      expect(PAY_2027_CONFIRMED).toBe(false);
      expect(PAY_2027_PAGES_MODIFIED).toBe("2026-12-29");
      expect(PAY_2027_PAGES_MODIFIED >= PAY_2027_PAGES_PUBLISHED).toBe(true);
      return;
    }
    expect(PAY_2027_CONFIRMED).toBe(true);
    expect(validatePayFull2027(PAY_FULL_2027)).toEqual([]);
    expect(PAY_2027_PAGES_MODIFIED).toBe(PAY_FULL_2027.checked);
    // 일반직 쪽의 수정일은 사이트맵 검토 원장과 묶여 손으로 올린다 — 빠뜨리면 여기서 걸린다(런북 5단계)
    const civil = readFileSync("src/app/civil-servant-pay-2027/page.tsx", "utf8");
    expect(civil).toContain(`const MODIFIED = "${PAY_FULL_2027.checked}";`);
  });

  it("첫 공개일 상수는 2026-12-25 이후의 YYYY-MM-DD", () => {
    expect(PAY_2027_PAGES_PUBLISHED).toMatch(/^202[67]-\d{2}-\d{2}$/);
    expect(PAY_2027_PAGES_PUBLISHED >= "2026-12-25").toBe(true);
    expect(new Date(PAY_2027_PAGES_PUBLISHED).toISOString().slice(0, 10)).toBe(PAY_2027_PAGES_PUBLISHED);
  });
});

describe("validatePayFull2027 — 입력 실수 잡기", () => {
  const clone = (d: PayFull2027): PayFull2027 => JSON.parse(JSON.stringify(d)) as PayFull2027;

  it("모양이 맞는 가짜 확정표는 통과", () => {
    expect(validatePayFull2027(buildPayFull2027Fixture())).toEqual([]);
  });

  it("교원 행 수가 다르면 실패", () => {
    const d = clone(buildPayFull2027Fixture());
    d.teacher = d.teacher.slice(0, 39);
    expect(validatePayFull2027(d).join("\n")).toContain("교원: 행 수 39");
  });

  it("경찰·소방 열이 한 칸 밀리면(빈 칸 위치 어긋남) 실패", () => {
    const d = clone(buildPayFull2027Fixture());
    // 32호봉 행: 순경~경위 빈 칸, 경감만 값 — 한 칸 왼쪽으로 밀어 넣은 실수
    const row32 = d.policeFire.find((r) => r[0] === 32)!;
    const shifted = [32, null, null, null, row32[5], null, null, null, null, null, null];
    d.policeFire = d.policeFire.map((r) => (r[0] === 32 ? shifted : r));
    expect(validatePayFull2027(d).join("\n")).toMatch(/경찰·소방 32호봉 \d열: 빈 칸 위치가 2026 표와 다름/);
  });

  it("100원 단위가 아니거나 2026 보다 작거나 호봉이 올라도 줄면 실패", () => {
    const d = clone(buildPayFull2027Fixture());
    const general = d.general.map((r) => [...r]);
    general[0][1] = 2133050; // 9급 1호봉 — 자릿수 실수
    general[4][1] = 1000000; // 9급 5호봉 — 2026 보다 작고 앞 호봉보다 작음
    d.general = general;
    const problems = validatePayFull2027(d).join("\n");
    expect(problems).toContain("일반직 1호봉 1열: 2133050 은 100원 단위 정수가 아님");
    expect(problems).toContain("일반직 5호봉 1열: 1000000 < 2026");
    expect(problems).toContain("일반직 5호봉 1열: 앞 호봉");
  });

  it("인상률·근거·출처·확인일 형식", () => {
    const d = clone(buildPayFull2027Fixture());
    d.commonRate = 3.9; // % 를 비율 자리에 넣은 실수
    d.basis = "";
    d.sourceUrl = "https://news.example.com/2027-pay";
    d.checked = "2026-12-32";
    const problems = validatePayFull2027(d);
    expect(problems).toHaveLength(4);
  });

  it("공포 근거가 없으면(국무회의 의결만) 실패", () => {
    const d = clone(buildPayFull2027Fixture());
    d.basis = "2026년 12월 국무회의 의결";
    expect(validatePayFull2027(d)).toEqual(["basis 에 공포 근거가 없음 — 공포 전 숫자는 넣지 않는다"]);
  });

  it("공포 예정 문구나 첫 공개일보다 빠른 확인일도 실패", () => {
    const d = clone(buildPayFull2027Fixture());
    d.basis = "대통령령 제00000호, 2027년 1월 5일 공포 예정";
    d.checked = "2026-12-24"; // 첫 공개일(2026-12-25)보다 빠른 날
    const problems = validatePayFull2027(d);
    expect(problems).toHaveLength(2);
    expect(problems.join("\n")).toContain("공포된 뒤에만 넣는다");
    expect(problems.join("\n")).toContain("첫 공개일");
  });

  it("예상치(2026년 × 1.039, 천원 반올림)를 확정표 자리에 넣으면 실패", () => {
    const d = clone(buildPayFull2027Fixture());
    const up = (rows: ReadonlyArray<ReadonlyArray<number | null>>) =>
      rows.map(([h, ...pays]) => [h, ...pays.map((v) => (typeof v === "number" ? forecast2027(v) : null))]);
    d.teacher = TEACHER_PAY_FULL_2026.map(([h, v]) => [h, forecast2027(v)] as const);
    d.policeFire = up(POLICE_FIRE_PAY_FULL_2026);
    d.general = up(GENERAL_PAY_FULL_2026);
    expect(validatePayFull2027(d).join("\n")).toContain("예상치를 넣은 것으로 보임");
  });
});

// 검색이 가장 많은 날에 손으로 넣는 숫자다. 비율을 % 로(3.9), 만원을 원으로 적으면 '390.0% 인상'처럼 나가므로 여기서 막는다
describe("국무회의 의결일 자료(PAY_APPROVAL_2027)", () => {
  const problemsOf = (d: PayApproval2027): string[] => [
    ...(/^202[67]년 \d{1,2}월 \d{1,2}일$/.test(d.date) ? [] : [`date ${d.date}`]),
    ...(d.commonRate > 0 && d.commonRate < 0.2 ? [] : [`commonRate ${d.commonRate}`]),
    ...(d.entryRate >= d.commonRate && d.entryRate < 0.2 ? [] : [`entryRate ${d.entryRate}`]),
    ...(d.entryYearly > 3428 && d.entryYearly < 4500 ? [] : [`entryYearly ${d.entryYearly}`]),
    ...(Math.abs(d.entryYearly / 12 - d.entryMonthly) <= 1 ? [] : [`entryMonthly ${d.entryMonthly}`]),
    ...(d.sourceUrl.startsWith("https://www.mpm.go.kr/") ? [] : [`sourceUrl ${d.sourceUrl}`]),
  ];

  it("채웠으면 단위와 날짜 꼴이 맞다", () => {
    if (PAY_APPROVAL_2027 !== null) expect(problemsOf(PAY_APPROVAL_2027)).toEqual([]);
  });

  it("흔한 입력 실수를 잡는다", () => {
    expect(problemsOf(APPROVAL_FIXTURE)).toEqual([]);
    expect(problemsOf({ ...APPROVAL_FIXTURE, commonRate: 3.9, entryRate: 6.6 })).toHaveLength(2);
    expect(problemsOf({ ...APPROVAL_FIXTURE, entryYearly: 36_010_000, entryMonthly: 3_000_000 })).toHaveLength(2);
    expect(problemsOf({ ...APPROVAL_FIXTURE, date: "2026-12-29", sourceUrl: "https://news.example.com/x" })).toHaveLength(2);
  });
});

describe("인상률 표기 헬퍼", () => {
  it("ratePct·raisePct 소수 첫째 자리", () => {
    expect(ratePct(0.039)).toBe("3.9");
    expect(raisePct(2133000, 2216187)).toBe("3.9");
  });

  it("raiseRange: 칸별 인상률 최소~최대, 모두 같으면 한 값", () => {
    expect(raiseRange([[1, 100, null]], [[1, 105, null]]).text).toBe("5.0%");
    expect(raiseRange([[1, 100], [2, 200]], [[1, 106], [2, 207]]).text).toBe("3.5~6.0%");
    // 가짜 확정표: 1호봉 4.5%·그 밖 3.9% (100원 반올림 오차 포함)
    const r = teacherRaiseRange(buildPayFull2027Fixture());
    expect(r.max).toBe("4.5");
    expect(Number(r.min)).toBeGreaterThanOrEqual(3.8);
  });
});
