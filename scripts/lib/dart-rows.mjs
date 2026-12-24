// OpenDART '직원 등의 현황' 줄을 읽는 순수 함수 — dart-etl.mjs 가 쓰고 scripts/__tests__/dart-rows.test.mjs 가 검증한다.

/** '1,234' → 1234. 빈 칸·'-'·숫자가 아닌 글은 null */
export function num(s) {
  if (s == null) return null;
  const t = String(s).replace(/,/g, "").trim();
  if (t === "" || t === "-") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

const TOTAL_ROW_NAME = /(합계|소계|총계|성별계)$|^(계|전체|전사)$/;

/**
 * 부문별 줄과 그 합계 줄에 모두 급여총액을 적은 회사는 합계 줄만 센다 — 둘 다 더하면 직원 수가 두 배가 된다
 * (효성중공업 3,567명이 7,134명으로 나오던 것을 비롯해 17곳, 2026-12-25).
 * 이름이 합계이고, 그 인원이 나머지 줄을 더한 값과 같을 때만 거른다. 그 밖에는 받은 줄을 그대로 돌려준다.
 */
export function withoutDoubleCount(list) {
  const isTotal = (r) => TOTAL_ROW_NAME.test(String(r.fo_bbm ?? "").replace(/\s/g, ""));
  const paid = list.filter((r) => num(r.fyer_salary_totamt) != null && num(r.sm) != null);
  const heads = (rows) => rows.reduce((sum, r) => sum + num(r.sm), 0);
  const totals = paid.filter(isTotal);
  const parts = paid.filter((r) => !isTotal(r));
  if (!totals.length || !parts.length) return list;
  return Math.abs(heads(totals) / heads(parts) - 1) < 0.02 ? list.filter(isTotal) : list;
}
