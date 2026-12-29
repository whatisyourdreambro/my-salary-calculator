// src/lib/payForecast2027.ts
//
// 2027 교사·경찰·소방 봉급 '대표 호봉' 비교 행 — /teacher-pay-2027·/police-pay-2027·/firefighter-pay-2027 공용.
// 기준 봉급은 payTablesFull2026.ts(원문 파싱)다.
//   - 확정 전(PAY_FULL_2027 = null): forecast2027() = 2026 봉급 × 1.039, 천원 단위 반올림. 수당은 넣지 않는다.
//   - 확정 후: 공포된 봉급표의 같은 칸. 행(호봉·계급)은 그대로다.
// 교원·경찰·소방의 전 호봉 '예상표'는 만들지 않는다. 총보수 인상률과 호봉별 인상률이 다를 수 있어 확정표처럼 읽힐 수 있다.

import { TEACHER_START_HOBONG, forecast2027 } from "@/lib/civilServantPay";
import {
  POLICE_FIRE_PAY_FULL_2026,
  POLICE_FIRE_RANKS_FULL,
  TEACHER_PAY_FULL_2026,
  payAt,
} from "@/lib/payTablesFull2026";
import { PAY_APPROVAL_2027, PAY_FULL_2027, type PayFull2027 } from "@/lib/payTablesFull2027";

/** 기준 봉급 출처 — 인사혁신처 2026년 공무원 봉급표 */
export const MPM_PAY_2026_URL = "https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/";
const MPM_NOTICE_BASE =
  "https://www.mpm.go.kr/mpm/lawStat/infoLaw/lawMaking/?boardId=bbs_0000000000000040&mode=view&cntId=";
/** 공무원보수규정 개정안 — 인사혁신처 공고 제2026-670호 (2026-12-22 예고, 총보수 1000분의 39 인상) */
export const PAY_DRAFT_NOTICE_URL = `${MPM_NOTICE_BASE}1317`;
/** 공무원수당 등에 관한 규정 개정안 — 인사혁신처 공고 제2026-671호 (2026-12-22 예고) */
export const ALLOWANCE_DRAFT_NOTICE_URL = `${MPM_NOTICE_BASE}1318`;

export type PayForecastRow = {
  /** 행 이름 — 교원 'N호봉', 경찰·소방 '계급 N호봉' */
  label: string;
  /** 참고 문구(연차 가정 등) — 없으면 빈 문자열 */
  note: string;
  base2026: number;
  /** 2027 월 봉급 — 확정 전에는 예상치(천원 반올림), 확정 후에는 공포된 봉급표 금액 */
  pay2027: number;
  /** 월 봉급 증가액 (확정 전에는 예상) */
  monthlyIncrease: number;
};

/**
 * 순경·소방사 1호봉의 예상 봉급 — 의결일부터 공포일까지만. 보도자료의 1호봉 인상률을 넣고 백원에서 반올림한다.
 * 확정표가 들어왔거나 보도자료가 경찰·소방을 말하지 않았으면 null(공통 인상률 예상을 쓴다).
 */
export function approvedPoliceFireEntry(base2026: number): number | null {
  const approval = PAY_FULL_2027 ? null : PAY_APPROVAL_2027;
  return approval?.entryRateCoversPoliceFire ? Math.round((base2026 * (1 + approval.entryRate)) / 100) * 100 : null;
}

function compareRow(label: string, note: string, base2026: number, confirmed2027: number | null): PayForecastRow {
  const pay2027 = confirmed2027 ?? forecast2027(base2026);
  return { label, note, base2026, pay2027, monthlyIncrease: pay2027 - base2026 };
}

/** 신규 교사 통상 시작 호봉(4년제 교대·사범대, 2급 정교사) — teacher-pay-2026 과 같은 기준 */
const TEACHER_START = TEACHER_START_HOBONG;

/** 교원 대표 호봉 — 시작(9)·약 5년 단위·최고(40) */
export const TEACHER_FORECAST_STEPS: ReadonlyArray<number> = [9, 14, 18, 23, 28, 33, 40];

export function teacherForecastRows(confirmed: PayFull2027 | null = null): PayForecastRow[] {
  return TEACHER_FORECAST_STEPS.map((hobong) => {
    const row = TEACHER_PAY_FULL_2026.find(([h]) => h === hobong);
    if (!row) throw new Error(`[payForecast2027] 교원 ${hobong}호봉 기준 봉급이 없습니다`);
    const note =
      hobong === TEACHER_START
        ? "신규 교사 통상 시작"
        : hobong === 40
          ? "최고 호봉"
          : `약 ${hobong - TEACHER_START + 1}년 차`;
    let confirmed2027: number | null = null;
    if (confirmed) {
      const next = confirmed.teacher.find(([h]) => h === hobong);
      if (!next) throw new Error(`[payForecast2027] 2027 확정 교원 ${hobong}호봉 봉급이 없습니다`);
      confirmed2027 = next[1];
    }
    return compareRow(`${hobong}호봉`, note, row[1], confirmed2027);
  });
}

/**
 * 경찰·소방 대표 지점 — [계급 인덱스(0 = 순경·소방사), 호봉]. 신임 → 승진 경로 예시.
 * 연차·승진 시점은 개인마다 달라 '예시'로만 쓴다.
 */
export const POLICE_FIRE_FORECAST_POINTS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [0, 5],
  [1, 5],
  [2, 10],
  [3, 15],
  [4, 20],
  [5, 25],
];

export function policeFireForecastRows(
  variant: "police" | "fire",
  confirmed: PayFull2027 | null = null
): PayForecastRow[] {
  return POLICE_FIRE_FORECAST_POINTS.map(([rank, hobong], i) => {
    const labels = POLICE_FIRE_RANKS_FULL[rank];
    if (!labels) throw new Error(`[payForecast2027] 계급 인덱스 ${rank} 가 없습니다`);
    const name = variant === "police" ? labels.police : labels.fire;
    const base2026 = payAt(POLICE_FIRE_PAY_FULL_2026, hobong, rank + 1);
    // 순경·소방사 1호봉은 의결된 1호봉 인상률로(2026-12-29), 나머지는 공통 인상률 예상
    const confirmed2027 = confirmed ? payAt(confirmed.policeFire, hobong, rank + 1) : rank === 0 && hobong === 1 ? approvedPoliceFireEntry(base2026) : null;
    return compareRow(`${name} ${hobong}호봉`, i === 0 ? "신임(경력 가산 전)" : "", base2026, confirmed2027);
  });
}
