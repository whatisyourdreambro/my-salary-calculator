// src/lib/salary-data/welfare.ts
//
// 사업보고서 '육아지원제도 사용 현황'·'유연근무제도 사용 현황'(src/data/dart/dartWelfare.ts)을 화면에 쓰기 좋게 정리한다. ★ 서버 전용.
// 숫자는 회사가 적은 그대로다. 같은 칸이라도 회사마다 세는 방법이 달라, 보고서의 말('사용자')로 적고 뜻이 다른 곳은 회사별 설명을 붙인다
// (2026-12-25 원문 각주 전수 확인 — 하루 평균·사용 횟수·접속 계정처럼 사람 수가 아닌 값은 scripts/dart-welfare.py LEAVE_OUT 이 뺀다).
import { DART_WELFARE_YEARS, dartWelfare, type WelfareEntry, type WelfareTriple } from "@/data/dart/dartWelfare";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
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
  /** 올해·작년·재작년 값. 회사가 적지 않은 값은 null */
  rateWomen: WelfareTriple | null;
  rateMen: WelfareTriple | null;
  remote: number | null;
  /** 원격근무 칸이 '쓴 사람'이 아니라 '쓸 수 있는 사람'인 회사 */
  remoteEligible: boolean;
  select: number | null;
  stagger: number | null;
  /** 같은 보고서의 직원 수 — 원격근무 비율을 말할 때만 쓴다 */
  people: number | null;
  /** 직원 수가 가리키는 곳 — 지주회사 본사처럼 쪽 이름과 범위가 다르면 이름을 붙인다 */
  scope: string | null;
  /** 숫자만으로는 뜻이 달라지는 회사의 설명 */
  note: string | null;
}

/** 원격근무 칸에 '쓸 수 있는(적용받는) 인원'을 적은 회사 — 네이버·카카오·카카오페이·한화모멘텀·야놀자 (각 보고서 각주) */
const REMOTE_ELIGIBLE: ReadonlySet<string> = new Set(["00266961", "00258801", "01244601", "01857593", "00907864"]);

/** 회사별 설명 — 모두 같은 보고서의 각주에서 옮겼다. 해마다 scripts/dart-welfare.py 를 다시 돌릴 때 함께 고친다 */
const NOTES: Readonly<Record<string, string>> = {
  "00362441": "원격근무 인원은 2025년 1~10월 값이고, 11월에 제도를 없앴습니다.",
  "00760971": "원격근무는 2025년 11월부터 하지 않습니다.",
  "01547845": "재택근무 제도는 2025년 10월에 끝났습니다.",
  "00399694": "월 1회 재택은 2024년을 끝으로 없어졌습니다.",
  "01316245": "재택근무는 2024년에 없앴습니다.",
  "00126380": "재택 등 원격근무는 평일 하루 평균 830명꼴이라고 적었습니다.",
  "00159023": "원격근무는 한 해에 한 번이라도 재택근무를 쓴 사람을 셌습니다.",
  "00190321": "원격근무는 하루라도 쓴 사람을 셌습니다.",
  "00520887": "전 직원에게 시차출퇴근과 원격근무를 적용한다고 적었습니다.",
  "00258801": "2025년 1월부터 주 1회 재택을 합니다. 2024년 원격근무 14명은 신청한 사람만 센 값입니다.",
  "01857593": "2024년 값은 회사가 나뉜 7월부터 12월까지 여섯 달입니다.",
  "01244601": "원격근무는 2025년 6월부터 한 달에 세 번까지 쓸 수 있습니다.",
};

/** 보고서를 낸 법인이 쪽 이름보다 좁은 곳 — 직원 수를 말할 때 어디의 직원인지 밝힌다 */
const SCOPE: Readonly<Record<string, string>> = {
  "kb-financial": "지주회사 본사",
  "hd-hyundai": "지주회사 본사",
  "sk-square": "지주회사 본사",
  "nice-holdings": "지주회사 본사",
  "bnk-financial": "지주회사 본사",
  "jb-financial": "지주회사 본사",
  posco: "지주회사 본사",
  ecopro: "지주회사 본사",
  cuckoo: "지주회사 본사",
  "hd-ksoe": "지주회사 본사",
  pulmuone: "지주회사",
  yanolja: "야놀자 본사",
};

const filled = (t: WelfareTriple | undefined): t is WelfareTriple => !!t && t.some((v) => v !== null);

const median = (values: number[]) => {
  const v = [...values].sort((a, b) => a - b);
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};

/** 공시 서식의 계산법(아이가 태어난 지 1년 안인 직원이 분모)으로 여성·남성 사용률을 모두 적은 회사들의 올해 중간값 */
export const WELFARE_MEDIAN = (() => {
  const list = Object.values(dartWelfare).filter((e) => e.basis === "year" && e.rateWomen?.[0] != null && e.rateMen?.[0] != null);
  return {
    companies: list.length,
    women: Math.round(median(list.map((e) => e.rateWomen![0]!))),
    men: Math.round(median(list.map((e) => e.rateMen![0]!))),
  };
})();

export function getWelfareByCorp(corpCode: string | undefined, companyId?: string): Welfare | null {
  const e = corpCode ? dartWelfare[corpCode] : undefined;
  if (!corpCode || !e) return null;
  const rateWomen = filled(e.rateWomen) ? e.rateWomen : null;
  const rateMen = filled(e.rateMen) ? e.rateMen : null;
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
    remoteEligible: REMOTE_ELIGIBLE.has(corpCode),
    select: e.select?.[0] ?? null,
    stagger: e.stagger?.[0] ?? null,
    people: getStaffPayByCorp(corpCode)?.people ?? null,
    scope: (companyId && SCOPE[companyId]) || null,
    note: NOTES[corpCode] ?? null,
  };
}

export const getWelfareByCompany = (companyId: string): Welfare | null => getWelfareByCorp(corpCodeMap[companyId]?.corpCode, companyId);

const pct = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)}%`;
const people = (n: number) => `${n.toLocaleString("ko-KR")}명`;

/** 표의 제목 — 표에 있는 것만 말한다 */
export function welfareHeading(companyName: string, w: Welfare): string {
  const has = (...labels: string[]) => w.rows.some((row) => labels.includes(row.label));
  const leave = has("육아휴직 사용률(여)", "육아휴직 사용률(남)", "육아휴직 사용자", "육아기 단축근무", "배우자 출산휴가");
  const work = has("재택 등 원격근무") ? "재택근무" : has("선택근무", "시차출퇴근") ? "유연근무" : "";
  return `${companyName} ${[leave ? "육아휴직" : "", work].filter(Boolean).join("·")} 사용 현황`;
}

/** 회사마다 달라지는 사실만 문장으로. 첫 문장에 회사·연도·출처가 들어간다. 말할 것이 없으면 빈 배열 */
export function welfareSentences(companyName: string, w: Welfare): string[] {
  const rates: string[] = [];
  const women = w.rateWomen?.[0] ?? null;
  const men = w.rateMen?.[0] ?? null;
  // 여성 0%는 쓴 사람이 없는 것인지 대상자가 없던 것인지 알 수 없어 표에만 둔다
  if (women && men !== null) {
    rates.push(`${companyName} 사업보고서의 ${w.years[0]}년 육아휴직 사용률은 여성 ${pct(women)}, 남성 ${pct(men)}입니다.`);
    if (w.basis === "year") {
      rates.push(`같은 방법으로 센 ${WELFARE_MEDIAN.companies}개사의 중간값은 여성 ${WELFARE_MEDIAN.women}%, 남성 ${WELFARE_MEDIAN.men}%입니다.`);
    } else if (w.basis === "wide") {
      rates.push("이 회사는 육아휴직을 쓸 수 있는 직원 전체를 분모로 세어 다른 회사와 바로 견줄 수 없습니다.");
    } else if (w.basis === "other") {
      rates.push("회사가 따로 정한 방법으로 센 비율이라 다른 회사와 바로 견주기 어렵습니다.");
    }
    const before = w.rateMen?.[2] ?? null;
    if (before !== null && Math.abs(men - before) >= 5) {
      rates.push(`남성 사용률은 ${w.years[2]}년 ${pct(before)}에서 ${men > before ? "올랐습니다" : "내렸습니다"}.`);
    }
  }
  const use: string[] = [];
  if (w.remote) {
    const share = w.people && w.remote <= w.people ? Math.round((w.remote / w.people) * 100) : null;
    const of = w.scope && w.people ? `${w.scope} ${people(w.people)}` : "직원";
    use.push(`원격근무(재택 포함)${w.remoteEligible ? "를 쓸 수 있는 직원은" : " 사용자는"} ${people(w.remote)}${share ? `(${of}의 약 ${share}%)` : ""}입니다.`);
  } else if (w.remote === 0 && (w.select || w.stagger)) {
    use.push("원격근무(재택 포함) 사용자는 없습니다.");
  }
  const other = [w.select ? `선택근무 사용자는 ${people(w.select)}` : "", w.stagger ? `시차출퇴근 사용자는 ${people(w.stagger)}` : ""].filter(Boolean);
  if (other.length) use.push(`${other.join(", ")}입니다.`);
  if (w.note) use.push(w.note);
  if (!rates.length && use.length) use[0] = `${companyName} 사업보고서의 ${w.years[0]}년 값을 보면 ${use[0]}`;
  return [...rates, ...use];
}

/** 표 아래 작은 글씨 — 사용률의 뜻과 빈칸의 뜻. 해당하는 것만 */
export function welfareFootnotes(w: Welfare): string[] {
  const out: string[] = [];
  if (w.rateWomen || w.rateMen) {
    out.push(
      w.basis === "year"
        ? "사용률은 아이가 태어난 지 1년이 안 된 직원 가운데 육아휴직을 쓴 비율입니다."
        : "사용률을 세는 방법은 회사마다 다릅니다.",
    );
  }
  if (w.rows.some((row) => row.values.some((v) => v === null))) out.push("—는 해당이 없거나 싣지 않은 값입니다.");
  return out;
}

export function formatWelfareValue(value: number | null, unit: WelfareRow["unit"]): string {
  if (value === null) return "—";
  return unit === "%" ? pct(value) : people(value);
}
