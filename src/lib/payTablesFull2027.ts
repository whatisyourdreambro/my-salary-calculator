// src/lib/payTablesFull2027.ts
//
// 2027 확정 봉급표를 넣는 자리. 개정 공무원보수규정이 공포되면 PAY_FULL_2027 에 원문 숫자만 넣는다.
//
// 지금 값: PAY_FULL_2027 = null → 2027 봉급표 4쪽은 '2026년 봉급 × 1.039' 예상 문구와 예상표를 보인다.
// 값을 넣으면(데이터만, 코드 수정 없음):
//   - /civil-servant-pay-2027·/teacher-pay-2027·/police-pay-2027·/firefighter-pay-2027 의 title·description·배지·첫 문장·
//     출처·표·일정·FAQ·공유 문구가 확정 문구와 확정 금액으로 바뀌고, Dataset JSON-LD 와 전 호봉 표가 나온다.
//   - /calc/civil-servant-net-pay 의 첫 화면과 맨 아래 글이 2027년 봉급과 보험료율로 셈한다.
//   - 2026 봉급표 4쪽의 '2027 … 예상' 링크 문구가 '2027 …'로 바뀐다.
//   - 광고의 위치·개수·순서는 두 상태에서 같고, 마지막 광고 위의 글은 확정 쪽이 더 짧다(pay2027ConfirmedSlot.test.ts).
//   /civil-servant-pay-2027 의 수정일만 손으로 올린다(사이트맵 검토 원장과 묶여 있다 — 런북 5단계).
//
// ★ 입력 절차: docs/pay-2027-dday-runbook.md
//   1) 공포된 규정의 별표 3·10·11(국가법령정보센터) 또는 인사혁신처 2027 봉급표 페이지를 scripts/pay-official-parse.mjs 로 읽어
//      teacher·policeFire·general 조각을 붙인다. 숫자를 손으로 고쳐 쓰지 않는다. 모양·열 순서는 payTablesFull2026.ts 와 같다.
//   2) commonRate(총보수 인상률), basis(공포 근거 한 줄, 40자 이내, '○년 ○월 ○일 공포' 포함), sourceUrl(원문), checked(원문 대조일)를 채운다.
//      쪽의 '공포일'은 basis 에서 읽는다(pay2027Date). 근속가봉(제30조의2)은 있으면 longServiceAdd 에 적는다.
//   3) npx vitest run payTablesFull2027 pay2027ConfirmedSlot pay2027Rehearsal
// 국무회의 의결 기사나 보도 수치로는 넣지 않는다. 공포 전 숫자는 확정이 아니다.
// 의결일(공포 며칠 전)에는 이 표 대신 PAY_APPROVAL_2027 에 인사혁신처 보도자료의 숫자를 넣는다(런북 0-b).

import { PAY_2027_PAGES_PUBLISHED } from "@/config/siteDates";
import {
  GENERAL_PAY_FULL_2026,
  POLICE_FIRE_PAY_FULL_2026,
  TEACHER_PAY_FULL_2026,
} from "@/lib/payTablesFull2026";

export type PayFull2027 = {
  /** 2027 공무원 총보수 인상률(인사혁신처 발표) — 예: 0.039 */
  commonRate: number;
  /** 공포 근거 한 줄(40자 이내, 공포일 포함) — 출처 상자·일정·FAQ 에 그대로 들어간다. 예: '대통령령 제○○호, 2027년 1월 ○일 공포' */
  basis: string;
  /** 원문 URL — 국가법령정보센터 공무원보수규정 또는 인사혁신처 2027 봉급표 */
  sourceUrl: string;
  /** 원문 대조일(YYYY-MM-DD) — 2027 페이지 수정일·sitemap lastModified·Dataset dateModified */
  checked: string;
  /** 교육공무원 1~40호봉 — [호봉, 월 봉급액(원)]. 별표 11, TEACHER_PAY_FULL_2026 과 같은 모양 */
  teacher: ReadonlyArray<readonly [number, number]>;
  /** 경찰·소방 — [호봉, 순경…치안정감], 없는 호봉 null. 별표 10, POLICE_FIRE_PAY_FULL_2026 과 같은 모양 */
  policeFire: ReadonlyArray<ReadonlyArray<number | null>>;
  /** 일반직 — [호봉, 9급…1급], 없는 호봉 null. 별표 3, GENERAL_PAY_FULL_2026 과 같은 모양 */
  general: ReadonlyArray<ReadonlyArray<number | null>>;
  /** 교원 40호봉 뒤에 붙는 근속가봉 1회 금액(제30조의2, 원) — 원문에서 확인했을 때만 적는다 */
  longServiceAdd?: number;
};

/**
 * 2027 확정 봉급표 — 공포 전까지 null (위 입력 절차 참고).
 * `as` 로 선언 타입을 유지한다(리터럴 null 로 좁혀지면 이 파일 안의 확정 분기가 never 가 된다).
 */
export const PAY_FULL_2027 = null as PayFull2027 | null;

/** 2027 확정표가 들어왔는지 — 2026 봉급표 쪽의 '2027 … 예상' 링크 문구 전환용 */
export const PAY_2027_CONFIRMED = PAY_FULL_2027 !== null;

/**
 * 교사·경찰·소방 2027 쪽 수정일(메타·Article·화면·sitemap) — 확정 전에는 첫 공개일, 확정표 입력 뒤에는 원문 대조일.
 */
export const PAY_2027_PAGES_MODIFIED = PAY_FULL_2027?.checked ?? PAY_2027_PAGES_PUBLISHED;

const PROMULGATION_DATE = /(\d{4}년 \d{1,2}월 \d{1,2}일)\s*공포/;

/** 공포일 — basis 의 '2027년 1월 ○일 공포'에서 읽는다. 날짜가 없으면 빈칸이 나가지 않게 빌드를 멈춘다 */
export function pay2027Date(basis: string): string {
  const date = PROMULGATION_DATE.exec(basis)?.[1];
  if (!date) throw new Error(`[payTablesFull2027] basis 에 공포일이 없습니다: ${basis}`);
  return date;
}

/**
 * 국무회의 의결일에 인사혁신처가 낸 보도자료의 숫자. 의결 전에는 null.
 * 봉급표가 공포되기 전 며칠 동안 2027 봉급 네 쪽의 일정·첫 질문과 일반직 쪽의 제목·초임 보수 문단이 이 값으로 바뀐다.
 * 봉급표가 공포되면 확정 글이 앞서고, 초임 보수(연·월)만 계속 쓴다.
 */
export type PayApproval2027 = {
  /** 의결일 — '2026년 12월 ○일' */
  date: string;
  /** 공통(총보수) 인상률 — 예: 0.039 */
  commonRate: number;
  /** 7~9급 1호봉 봉급 인상률 — 2026년분은 0.066 */
  entryRate: number;
  /** 보도자료가 순경·소방사 1호봉도 같은 비율이라고 밝혔을 때만 true */
  entryRateCoversPoliceFire?: boolean;
  /** 9급 초임 보수(봉급+수당) 연·월평균, 만원 — 2026년분은 3428 과 286 */
  entryYearly: number;
  entryMonthly: number;
  /** 인사혁신처 보도자료 주소 */
  sourceUrl: string;
};
// 인사혁신처 2026-12-29 보도자료 「내년도 9급 공무원 월평균 300만 원 받는다」(원문 확인 2026-12-29). '7~9급(상당)'은 순경·소방사를 포함한다 —
// 같은 말로 발표한 2026년분도 순경·소방사 1호봉이 9급 1호봉과 같은 금액이었다.
export const PAY_APPROVAL_2027 = {
  date: "2026년 12월 29일",
  commonRate: 0.039,
  entryRate: 0.059,
  entryRateCoversPoliceFire: true,
  entryYearly: 3601,
  entryMonthly: 300,
  sourceUrl: "https://www.mpm.go.kr/mpm/comm/newsPress/newsPressRelease/?boardId=bbs_0000000000000029&mode=view&cntId=4396",
} as PayApproval2027 | null;

/** 확정 원문의 이름 — 화면 출처·Dataset citation 공용 */
export function pay2027SourceLabel(sourceUrl: string): string {
  return sourceUrl.includes("law.go.kr") ? "국가법령정보센터 공무원보수규정" : "인사혁신처 2027년 봉급표";
}

/** 인상률 표기(소수 첫째 자리) — 예: 3.9 */
export function ratePct(rate: number): string {
  return (rate * 100).toFixed(1);
}

/** 2026 → 2027 인상률(%) 소수 첫째 자리 문자열 */
export function raisePct(before: number, after: number): string {
  return ((after / before - 1) * 100).toFixed(1);
}

type Grid = ReadonlyArray<ReadonlyArray<number | null>>;

const teacherGrid = (rows: ReadonlyArray<readonly [number, number]>): Grid => rows.map(([h, v]) => [h, v]);

/**
 * 같은 모양의 두 표에서 칸별 인상률의 최소·최대(%) — FAQ·본문 요약용.
 * text = 'a~b%' (모든 칸이 같으면 'a%')
 */
export function raiseRange(before: Grid, after: Grid): { min: string; max: string; text: string } {
  const rates: number[] = [];
  before.forEach((row, r) => {
    row.slice(1).forEach((prev, c) => {
      const next = after[r]?.[c + 1];
      if (typeof prev === "number" && typeof next === "number") rates.push(next / prev - 1);
    });
  });
  if (rates.length === 0) throw new Error("[payTablesFull2027] 인상률을 계산할 칸이 없습니다");
  const pctOf = (x: number) => (x * 100).toFixed(1);
  const min = pctOf(Math.min(...rates));
  const max = pctOf(Math.max(...rates));
  return { min, max, text: min === max ? `${min}%` : `${min}~${max}%` };
}

/** 교원 2026 → 2027 인상률 범위 */
export function teacherRaiseRange(data: PayFull2027) {
  return raiseRange(teacherGrid(TEACHER_PAY_FULL_2026), teacherGrid(data.teacher));
}

/** 경찰·소방 2026 → 2027 인상률 범위 */
export function policeFireRaiseRange(data: PayFull2027) {
  return raiseRange(POLICE_FIRE_PAY_FULL_2026, data.policeFire);
}

/** 일반직 2026 → 2027 인상률 범위 */
export function generalRaiseRange(data: PayFull2027) {
  return raiseRange(GENERAL_PAY_FULL_2026, data.general);
}

function checkGrid(name: string, base: Grid, next: Grid, problems: string[]) {
  if (next.length !== base.length) {
    problems.push(`${name}: 행 수 ${next.length} ≠ 2026 표 ${base.length}`);
    return;
  }
  next.forEach((row, r) => {
    const baseRow = base[r];
    if (row.length !== baseRow.length) problems.push(`${name} ${r + 1}행: 열 수 ${row.length} ≠ ${baseRow.length}`);
    if (row[0] !== baseRow[0]) problems.push(`${name} ${r + 1}행: 호봉 ${row[0]} ≠ 2026 표 ${baseRow[0]}`);
    row.slice(1).forEach((value, c) => {
      const prev = baseRow[c + 1];
      const where = `${name} ${row[0]}호봉 ${c + 1}열`;
      if ((prev === null) !== (value === null)) {
        problems.push(`${where}: 빈 칸 위치가 2026 표와 다름`);
        return;
      }
      if (typeof value !== "number" || typeof prev !== "number") return;
      if (!Number.isInteger(value) || value % 100 !== 0) problems.push(`${where}: ${value} 은 100원 단위 정수가 아님`);
      if (value < prev) problems.push(`${where}: ${value} < 2026 ${prev}`);
      const above = r > 0 ? next[r - 1][c + 1] : null;
      if (typeof above === "number" && value <= above) problems.push(`${where}: 앞 호봉 ${above} 보다 크지 않음`);
    });
  });
}

/**
 * 입력한 2027 확정표 점검 — 문제 목록(빈 배열이면 통과). 값을 넣으면 테스트가 부른다.
 * 모양은 2026 원문 표와 같아야 한다(호봉 수·계급 열·빈 칸 위치), 금액은 100원 단위·2026 이상·호봉 오름차순.
 */
export function validatePayFull2027(data: PayFull2027): string[] {
  const problems: string[] = [];
  if (!(data.commonRate > 0 && data.commonRate < 0.2)) problems.push(`commonRate ${data.commonRate} 가 0~20% 밖`);
  if (data.basis.trim().length === 0 || [...data.basis].length > 40) problems.push("basis 는 1~40자");
  else if (!data.basis.includes("공포")) problems.push("basis 에 공포 근거가 없음 — 공포 전 숫자는 넣지 않는다");
  else if (/예정|공포 전|미공포/.test(data.basis)) problems.push("basis 가 공포 예정·공포 전을 말함 — 공포된 뒤에만 넣는다");
  else if (!PROMULGATION_DATE.test(data.basis)) problems.push("basis 에 '2027년 1월 ○일 공포' 꼴의 공포일이 없음");
  if (!/^https:\/\/www\.(mpm|law)\.go\.kr\//.test(data.sourceUrl)) problems.push("sourceUrl 은 인사혁신처·법제처 원문");
  const checkedAt = Date.parse(data.checked);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(data.checked) ||
    !Number.isFinite(checkedAt) ||
    new Date(checkedAt).toISOString().slice(0, 10) !== data.checked
  ) {
    problems.push(`checked ${data.checked} 는 YYYY-MM-DD 날짜여야 함`);
  } else if (data.checked < PAY_2027_PAGES_PUBLISHED) {
    // 새 3쪽의 수정일이 발행일보다 앞서게 된다
    problems.push(`checked ${data.checked} 가 첫 공개일 ${PAY_2027_PAGES_PUBLISHED} 보다 빠름`);
  }
  checkGrid("교원", teacherGrid(TEACHER_PAY_FULL_2026), teacherGrid(data.teacher), problems);
  checkGrid("경찰·소방", POLICE_FIRE_PAY_FULL_2026, data.policeFire, problems);
  checkGrid("일반직", GENERAL_PAY_FULL_2026, data.general, problems);
  // 예상치는 천원 단위 반올림이라 모든 칸이 1,000의 배수다. 원문 표는 100원 단위라 그럴 수 없다.
  const cells = [...teacherGrid(data.teacher), ...data.policeFire, ...data.general].flatMap((row) => row.slice(1));
  if (cells.every((value) => value === null || value % 1000 === 0)) problems.push("모든 칸이 천원 단위 — 예상치를 넣은 것으로 보임");
  return problems;
}
