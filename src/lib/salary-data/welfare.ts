// src/lib/salary-data/welfare.ts
//
// 사업보고서 '육아지원제도 사용 현황'·'유연근무제도 사용 현황'(src/data/dart/dartWelfare.ts)을 화면에 쓰기 좋게 정리한다. ★ 서버 전용.
// 숫자는 회사가 적은 그대로다. 사용률이 100%를 넘게 적힌 회사는 세는 방법이 달라 사용률을 싣지 않고 인원만 싣는다.
import { DART_WELFARE_YEARS, dartWelfare, type WelfareEntry, type WelfareTriple } from "@/data/dart/dartWelfare";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { josa } from "@/lib/josa";
import { getStaffPayByCorp } from "@/lib/salary-data/staffPay";

export interface WelfareRow {
  label: string;
  unit: "%" | "명";
  values: WelfareTriple;
}

export interface Welfare {
  years: readonly [string, string, string];
  dartUrl: string;
  rows: WelfareRow[];
  /** 사용률의 분모 — 같은 방식끼리만 견준다 */
  basis: WelfareEntry["basis"] | null;
  /** 올해 값 — 문장에 쓴다. 회사가 적지 않은 값은 null */
  rateWomen: WelfareTriple | null;
  rateMen: WelfareTriple | null;
  remote: number | null;
  select: number | null;
  stagger: number | null;
  /** 같은 보고서의 직원 수 — 원격근무 비율을 말할 때만 쓴다 */
  people: number | null;
}

const filled = (t: WelfareTriple | undefined): t is WelfareTriple => !!t && t.some((v) => v !== null);
/** 사용률은 0~100%일 때만 쓴다. 넘는 값이 하나라도 있으면 그 회사는 다른 방법으로 센 것이다 */
const rateOk = (e: WelfareEntry) => [e.rateWomen, e.rateMen].every((t) => !t || t.every((v) => v === null || (v >= 0 && v <= 100)));

const median = (values: number[]) => {
  const v = [...values].sort((a, b) => a - b);
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};

/** 공시 서식의 계산법(아이가 태어난 지 1년 안인 직원이 분모)으로 여성·남성 사용률을 모두 적은 회사들의 올해 중간값 */
export const WELFARE_MEDIAN = (() => {
  const list = Object.values(dartWelfare).filter((e) => e.basis === "year" && rateOk(e) && e.rateWomen?.[0] != null && e.rateMen?.[0] != null);
  return {
    companies: list.length,
    women: Math.round(median(list.map((e) => e.rateWomen![0]!))),
    men: Math.round(median(list.map((e) => e.rateMen![0]!))),
  };
})();

export function getWelfareByCorp(corpCode: string | undefined): Welfare | null {
  const e = corpCode ? dartWelfare[corpCode] : undefined;
  if (!e) return null;
  const rates = rateOk(e);
  const rateWomen = rates && filled(e.rateWomen) ? e.rateWomen : null;
  const rateMen = rates && filled(e.rateMen) ? e.rateMen : null;
  const rows: WelfareRow[] = [];
  const add = (label: string, unit: WelfareRow["unit"], values: WelfareTriple | null | undefined) => {
    if (values && filled(values)) rows.push({ label, unit, values });
  };
  add("육아휴직 사용률(여)", "%", rateWomen);
  add("육아휴직 사용률(남)", "%", rateMen);
  add("육아휴직 사용자", "명", e.leave);
  add("육아기 단축근무", "명", e.shorter);
  add("배우자 출산휴가", "명", e.paternity);
  add("재택 등 원격근무", "명", e.remote);
  add("선택근무", "명", e.select);
  add("시차출퇴근", "명", e.stagger);
  if (rows.length < 2) return null;
  return {
    years: DART_WELFARE_YEARS,
    dartUrl: `https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${e.rcept}`,
    rows,
    basis: rateWomen || rateMen ? (e.basis ?? null) : null,
    rateWomen,
    rateMen,
    remote: e.remote?.[0] ?? null,
    select: e.select?.[0] ?? null,
    stagger: e.stagger?.[0] ?? null,
    people: getStaffPayByCorp(corpCode)?.people ?? null,
  };
}

export const getWelfareByCompany = (companyId: string): Welfare | null => getWelfareByCorp(corpCodeMap[companyId]?.corpCode);

const pct = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)}%`;
const people = (n: number) => `${n.toLocaleString("ko-KR")}명`;

/** 회사마다 달라지는 사실만 문장으로 — 육아휴직 사용률과 다른 회사의 중간값, 남성 사용률의 변화, 원격·선택·시차 근무 인원 */
export function welfareSentences(companyName: string, w: Welfare): string[] {
  const out: string[] = [];
  const women = w.rateWomen?.[0] ?? null;
  const men = w.rateMen?.[0] ?? null;
  if (women !== null && men !== null) {
    out.push(`${josa(companyName, "이/가")} 사업보고서에 적은 ${w.years[0]}년 육아휴직 사용률은 여성 ${pct(women)}, 남성 ${pct(men)}입니다.`);
    if (w.basis === "year") {
      out.push(`같은 방법으로 센 회사 ${WELFARE_MEDIAN.companies}곳의 중간값은 여성 ${WELFARE_MEDIAN.women}%, 남성 ${WELFARE_MEDIAN.men}%입니다.`);
    } else if (w.basis === "wide") {
      out.push("이 회사는 육아휴직을 쓸 수 있는 직원 전체를 분모로 세어, 아이가 막 태어난 직원만 세는 회사보다 비율이 낮게 나옵니다.");
    }
    const before = w.rateMen?.[2] ?? null;
    if (before !== null && Math.abs(men - before) >= 5) {
      out.push(`남성 사용률은 ${w.years[2]}년 ${pct(before)}에서 ${men > before ? "올랐습니다" : "내렸습니다"}.`);
    }
  }
  if (w.remote) {
    const share = w.people && w.remote <= w.people ? Math.round((w.remote / w.people) * 100) : null;
    out.push(`재택을 포함한 원격근무를 쓴 직원은 ${people(w.remote)}${share !== null && share >= 1 ? `(전체 직원의 약 ${share}%)` : ""}입니다.`);
  } else if (w.remote === 0 && (w.select || w.stagger)) {
    out.push("원격근무를 쓴 직원은 없다고 적었습니다.");
  }
  const other = [w.select ? `선택근무는 ${people(w.select)}` : "", w.stagger ? `시차출퇴근은 ${people(w.stagger)}` : ""].filter(Boolean);
  if (other.length) out.push(`${other.join(", ")}이 썼습니다.`);
  return out;
}

export function formatWelfareValue(value: number | null, unit: WelfareRow["unit"]): string {
  if (value === null) return "—";
  return unit === "%" ? pct(value) : people(value);
}
