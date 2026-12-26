// 테스트 전용 — 2027 봉급·수당 자료의 네 스위치를 원하는 상태로 놓는다. 숫자는 공표된 값이 아닌 가짜다. 쪽·자료 모듈에서 import 금지.
//   pay        공무원보수규정 별표 3·10·11 공포 — payTablesFull2027.ts PAY_FULL_2027
//   military   별표 13(군인 봉급표) — militaryPayFull.ts MILITARY_PAY_FULL[2027]. enlisted 면 병 봉급까지 오른 표
//   allowance  개정 수당규정 공포 — civilServantAllowances2027.ts ALLOWANCE_DECREE_2027
//   approval   국무회의 의결일 보도자료 — payTablesFull2027.ts PAY_APPROVAL_2027
import { vi } from "vitest";
import { PAY_2027_PAGES_PUBLISHED } from "@/config/siteDates";
import { MILITARY_PAY_FULL, MILITARY_RANKS } from "@/lib/militaryPayFull";
import type { PayApproval2027, PayFull2027 } from "@/lib/payTablesFull2027";
import { buildPayFull2027Fixture } from "./payFull2027.fixture";

export interface PayState {
  pay?: boolean;
  military?: boolean | "enlisted";
  allowance?: boolean;
  approval?: boolean;
}

export const PAY_FIXTURE: PayFull2027 = { ...buildPayFull2027Fixture(), basis: "대통령령 제37000호, 2027년 1월 5일 공포" };
export const ALLOWANCE_FIXTURE = { basis: "대통령령 제37001호, 2027년 1월 5일 공포", checked: "2027-01-05" };
export const APPROVAL_FIXTURE: PayApproval2027 = {
  date: "2026년 12월 29일",
  commonRate: 0.039,
  entryRate: 0.066,
  entryRateCoversPoliceFire: true,
  entryYearly: 3601,
  entryMonthly: 300,
  sourceUrl: "https://www.mpm.go.kr/x",
};
export const ENLISTED_RAISED = { 이등병: 800_000, 일등병: 950_000, 상등병: 1_250_000, 병장: 1_558_500 } as const;

/** 하사·중사·소위·중위는 1호봉 5.9%, 그 밖의 호봉 5.2%, 나머지 계급은 3.9% 오른 별표 13 */
export function buildMilitary2027Fixture(enlisted = false): NonNullable<(typeof MILITARY_PAY_FULL)[number]> {
  const y26 = MILITARY_PAY_FULL[2026]!;
  const up = (pay: number, rank: string, hobong: number) => {
    const rate = !["하사", "중사", "소위", "중위"].includes(rank) ? 1.039 : hobong === 1 ? 1.059 : 1.052;
    return Math.round((pay * rate) / 100) * 100;
  };
  return {
    amended: "2027-01-05",
    extra: { ...y26.extra, 대장: 9_993_900, 중장: 9_815_700, ...(enlisted ? ENLISTED_RAISED : {}) },
    grid: y26.grid.map((row, i) => row.map((pay, column) => (pay === null ? null : up(pay, MILITARY_RANKS[column], i + 1)))),
  };
}

/**
 * 모듈을 비우고 네 자료를 이 상태로 바꾼다 — 부른 뒤에 import() 한 모듈부터 적용된다.
 * 다른 봉급표로 시험하려면 table 로 넘긴다. 부른 뒤에 같은 모듈을 vi.doMock 으로 한 번 더 바꾸면 어느 쪽이 먼저 적용되는지가 기계마다 달라진다(2026-12-26 CI 실패).
 */
export function mockPayState(state: PayState, table: PayFull2027 = PAY_FIXTURE): void {
  vi.resetModules();
  vi.doMock("@/lib/payTablesFull2027", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/lib/payTablesFull2027")>()),
    PAY_FULL_2027: state.pay ? table : null,
    PAY_2027_CONFIRMED: Boolean(state.pay),
    PAY_2027_PAGES_MODIFIED: state.pay ? table.checked : PAY_2027_PAGES_PUBLISHED,
    PAY_APPROVAL_2027: state.approval ? APPROVAL_FIXTURE : null,
  }));
  vi.doMock("@/lib/militaryPayFull", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/lib/militaryPayFull")>()),
    MILITARY_PAY_FULL: {
      2026: MILITARY_PAY_FULL[2026],
      ...(state.military ? { 2027: buildMilitary2027Fixture(state.military === "enlisted") } : {}),
    },
  }));
  vi.doMock("@/lib/civilServantAllowances2027", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/lib/civilServantAllowances2027")>()),
    ALLOWANCE_DECREE_2027: state.allowance ? ALLOWANCE_FIXTURE : null,
  }));
}
