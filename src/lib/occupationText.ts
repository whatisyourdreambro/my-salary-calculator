// 정부 조사로 만든 직업 쪽(/job/[slug] 112쪽)의 제목·설명·첫 문단·표의 값·질문답 (2026-12-26).
// 값은 모두 워크피디아 자료(src/data/occupations)와 사이트의 세후 셈법에서 나온다. 화면(OccupationPage.tsx)과 구조화 데이터가 같은 함수를 쓴다.
// 말의 규칙: '평균'과 '중위'를 섞지 않는다. 재직자 조사는 그 직업의 값, 고용보험·채용공고는 소분류 묶음의 값이라 묶음 이름을 함께 적는다.
// 해가 바뀌어도 맞게 연도를 쓴다(올해·내년 금지). ★ 서버 전용.
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { MINIMUM_WAGE_2025, MINIMUM_WAGE_2026, MONTHLY_HOURS } from "@/config/minimumWage";
import {
  getOccupationFacts,
  OCCUPATION_PAY_GROUPS,
  occupations,
  type OccupationFacts,
  type OccupationPage,
  type OccupationPayGroup,
  type OutlookGrade,
  type YearPay,
} from "@/data/occupations";
import { jobPayMonthlyNet } from "@/lib/jobPayNet";
import { josaParticle } from "@/lib/josa";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { rankedOccupation } from "@/lib/occupationRanking";
import { netMonthlyManwon } from "@/lib/salary-data/listedCompanyText";

const won = formatManwonKorean;
const count = (n: number) => n.toLocaleString("ko-KR");

/**
 * 국민연금·고용보험이 아니라 공무원연금·사학연금·군인연금을 내는 직업 — 세후를 그 기여금으로 셈한다(종전 직업 쪽의 jobPayNet 과 같은 식).
 * 근거(국가법령정보센터, 2026-12-26 확인): 고용보험법 제10조 제1항 제3호(공무원)·제4호(사립학교교직원 연금법 적용 대상) 적용 제외,
 * 공무원연금법 제67조 제2항 9% · 사립학교교직원 연금법 제44조 제4항 1만분의 900 · 군인연금법 제42조 제2항 7%.
 */
export const OCCUPATION_PENSIONS: Readonly<Record<string, "civil" | "teacher" | "military">> = {
  "correctional-officer": "civil",
  "coast-guard": "civil",
  "tax-officer": "civil",
  "school-principal": "teacher",
  "special-education-teacher": "teacher",
  "kindergarten-director": "teacher",
  "non-commissioned-officer": "military",
  "army-officer": "military",
};
const PENSION_TEXT = {
  civil: "공무원연금 기여금 9%",
  teacher: "공무원연금이나 사학연금 기여금 9%",
  military: "군인연금 기여금 7%",
} as const;

/** 세전 연봉(만원) → 월 실수령액(만원) */
export function occupationNet(slug: string, manwon: number): number {
  const pension = OCCUPATION_PENSIONS[slug];
  return pension ? jobPayMonthlyNet(manwon, { fund: pension === "military" ? "military" : "civil", mealIncluded: true }) : netMonthlyManwon(manwon);
}

/** 세전 연봉(만원) → 시급(원). 월 209시간(주 40시간 + 주휴) */
export const occupationHourly = (manwon: number): number => Math.round((manwon * 10_000) / 12 / MONTHLY_HOURS);

export interface QuartileRow {
  label: string;
  /** 세전 연봉(만원) */
  annual: number;
  /** 세후 월급(만원) */
  net: number;
  /** 세전 시급(원) */
  hourly: number;
}

export interface OccupationView {
  page: OccupationPage;
  facts: OccupationFacts | null;
  /** 고용보험·채용공고 값이 속한 소분류 묶음 */
  group: OccupationPayGroup;
  /** 461개 가운데 순위 */
  rank: number;
  rows: readonly [QuartileRow, QuartileRow, QuartileRow];
}

export function occupationView(page: OccupationPage): OccupationView {
  const row = (label: string, annual: number): QuartileRow => ({ label, annual, net: occupationNet(page.slug, annual), hourly: occupationHourly(annual) });
  const [lower, median, upper] = page.pay;
  return {
    page,
    facts: getOccupationFacts(page.slug),
    group: OCCUPATION_PAY_GROUPS[page.payGroup],
    rank: rankedOccupation(page.code)!.rank,
    rows: [row("하위 25%", lower), row("가운데(중위)", median), row("상위 25%", upper)],
  };
}

// ── 제목·설명·첫 문단 ─────────────────────────────────────────────────
/** 사이트 이름 앞의 제목 길이 — 넘으면 '만원'의 '원'과 쉼표를 차례로 줄인다 */
export const OCCUPATION_TITLE_MAX = 40;

export function occupationTitle({ page, rows: [, middle] }: OccupationView): string {
  const head = `${page.searchName} 연봉 ${CURRENT_RATES_YEAR} — 중위 `;
  const pay = won(middle.annual);
  const net = `세후 월 ${count(middle.net)}만원`;
  const shorter = pay.replace(/원$/, "");
  const forms = [`${head}${pay}, ${net}`, `${head}${shorter}, ${net}`, `${head}${shorter}·${net}`];
  return forms.find((title) => title.length <= OCCUPATION_TITLE_MAX) ?? forms[2];
}

export function occupationDescription({ page, facts, rows: [low, middle, high] }: OccupationView): string {
  const rest = facts?.blocks.length ? "급여가 정해지는 방식과 되는 길, 전망도 정리했습니다." : "되는 길과 학력, 전망도 정리했습니다.";
  return `${page.searchName} 연봉은 중위 ${won(middle.annual)}, 하위 25% ${won(low.annual)}, 상위 25% ${won(high.annual)}입니다(한국고용정보원 ${page.surveyYear}년 재직자 조사). 세후 월급은 약 ${count(middle.net)}만원, 시급은 ${count(middle.hourly)}원입니다. ${rest}`;
}

/** 첫 두 문장 — 물음의 답 */
export function occupationLead({ page, rows: [low, middle, high] }: OccupationView): [string, string] {
  return [
    `${page.searchName} 중위 연봉은 ${won(middle.annual)}이고, 세후로는 한 달에 약 ${count(middle.net)}만원입니다.`,
    `네 명 가운데 한 명은 ${won(low.annual)} 이하, 한 명은 ${won(high.annual)} 이상을 받습니다.`,
  ];
}

/** 찾는 이름보다 조사한 직업이 넓거나 좁은 곳 — 조사 이름만 적어서는 오해하기 쉬운 직업 */
const SCOPE_NOTES: Readonly<Record<string, string>> = {
  "corporate-executive": "조사 이름은 ‘기업 대표 및 기업 고위 임원’이고 회사 크기를 가리지 않아, 대기업 임원만의 값이 아닙니다.",
  "semiconductor-operator": "조사 이름은 ‘전자 부품 및 제품 생산기계 조작원’이라, 반도체 공장만의 값이 아닙니다.",
  "auto-assembler": "조사 이름은 ‘자동차조립원’이고 회사 크기를 가리지 않아, 완성차 대기업만의 값이 아닙니다.",
  farmer: "조사 이름은 ‘곡식작물재배원’으로 벼 같은 곡식을 기르는 사람의 값입니다. 채소와 과일 농사는 따로 조사합니다.",
  actor: "조사 이름은 ‘영화배우 및 탤런트’이고, 연극·뮤지컬 배우는 따로 조사합니다.",
};

/** 무엇을 잰 값인지 — 여러 직업을 묶어 물은 이름이면 그렇다고 적는다 */
export function surveyNote({ page }: OccupationView): string {
  const joined = / 및 |·/.test(page.name.replace(/\([^)]*\)/g, ""));
  const scope =
    SCOPE_NOTES[page.slug] ??
    (page.name === page.searchName ? "" : joined ? `조사에서는 ‘${page.name}’${josaParticle(page.name, "을/를")} 함께 물었습니다.` : `조사에서 쓰는 직업 이름은 ‘${page.name}’입니다.`);
  return `한국고용정보원이 ${page.surveyYear}년에 직업마다 평균 30명에게 물은 세전 연봉입니다.${scope && ` ${scope}`}`;
}

/** 표 아래 — 세후와 시급을 셈한 법 */
export function quartileNote({ page, rows: [low] }: OccupationView): string {
  const pension = OCCUPATION_PENSIONS[page.slug];
  const net = pension
    ? `세후 월급은 ${PENSION_TEXT[pension]}, ${CURRENT_RATES_YEAR}년 건강보험료와 소득세를 뺀 값입니다(본인 1명, 비과세 급식비 월 16만원).`
    : `세후 월급은 4대보험에 든 직장인으로 보고 ${CURRENT_RATES_YEAR}년 요율로 셈했습니다(본인 1명, 비과세 식대 월 20만원).`;
  const minimum = { 2025: MINIMUM_WAGE_2025, 2026: MINIMUM_WAGE_2026 }[page.surveyYear];
  const short =
    minimum && low.hourly < minimum.hourly
      ? ` ${minimum.year}년 최저임금 ${count(minimum.hourly)}원보다 낮은 칸은 ${MONTHLY_HOURS}시간보다 짧게 일한 사람이 섞였을 수 있습니다.`
      : "";
  return `${net} 시급은 연봉을 열두 달과 월 ${MONTHLY_HOURS}시간으로 나눈 세전 값입니다.${short}`;
}

// ── 세 가지 자료 ──────────────────────────────────────────────────────
export interface SourceTable {
  years: readonly number[];
  rows: readonly { label: string; who: string; values: readonly (number | null)[] }[];
}

/** 재직자 조사·고용보험·채용공고를 같은 단위(세전 월 만원)로 나란히 */
export function sourceTable({ page, group }: OccupationView): SourceTable {
  const years = [...new Set([...group.insured.map(([y]) => y), ...group.offered.map(([y]) => y), page.surveyYear])].sort((a, b) => a - b);
  const at = (series: readonly YearPay[]) => years.map((year) => series.find(([y]) => y === year)?.[1] ?? null);
  return {
    years,
    rows: [
      { label: "재직자 조사", who: "중위 연봉 ÷ 12", values: years.map((year) => (year === page.surveyYear ? Math.round(page.pay[1] / 12) : null)) },
      { label: "고용보험", who: `‘${group.name}’ 월평균 보수`, values: at(group.insured) },
      { label: "채용 공고", who: `‘${group.name}’ 제시임금`, values: at(group.offered) },
    ],
  };
}

const percent = (from: number, to: number) => Math.round(((to - from) / from) * 1000) / 10;

/** 세 값이 왜 다른지, 무엇을 묶은 값인지, 얼마나 바뀌었는지 */
export function sourceNotes({ page, group }: OccupationView): string[] {
  const name = page.searchName;
  // 쪽이 있는 직업(찾는 이름)을 먼저 적는다
  const mates = occupations
    .filter((o) => o.payGroup === page.payGroup && o.code !== page.code)
    .sort((a, b) => Number(!!b.slug) - Number(!!a.slug))
    .map((o) => o.searchName ?? o.name);
  const shown = mates.slice(0, 3);
  const same = shown.length ? ` ${shown.join(", ")}${mates.length > 3 ? " 등이" : josaParticle(shown.at(-1)!, "이/가")} 같은 묶음입니다.` : "";
  const notes = [
    "재직자 조사는 일하는 사람이 스스로 답한 값, 고용보험은 회사가 신고한 보수, 채용 공고는 새로 뽑을 사람에게 적어 낸 월급이라 서로 다릅니다.",
    `고용보험과 채용 공고 값은 ${name}만 따로 나오지 않아 ‘${group.name}’ 전체의 값을 적었습니다.${same}`,
  ];
  // 고용보험법 제10조 제1항 제3호·제4호 — 그래서 묶음의 고용보험 값은 공무원·교원·군인의 급여가 아니다
  if (page.slug in OCCUPATION_PENSIONS) notes.push("공무원과 군인, 사립학교 교직원은 고용보험 대상이 아니라서, 고용보험 값은 이 묶음에서 고용보험에 든 사람만의 보수입니다.");
  const [first, last] = [group.insured[0], group.insured.at(-1)];
  if (first && last && first[0] !== last[0]) {
    const change = percent(first[1], last[1]);
    const moved = change === 0 ? "그대로입니다" : `${Math.abs(change).toFixed(1)}% ${change > 0 ? "올랐습니다" : "내렸습니다"}`;
    notes.push(`이 묶음의 고용보험 보수는 ${first[0]}년 ${count(first[1])}만원에서 ${last[0]}년 ${count(last[1])}만원으로 ${moved}.`);
  }
  return notes;
}

// ── 되는 길과 전망 ────────────────────────────────────────────────────
const EDUCATION_LABELS = ["중졸 이하", "고졸", "전문대졸", "대졸", "석사", "박사"] as const;
const MAJOR_LABELS = ["인문계열", "사회계열", "교육계열", "공학계열", "자연계열", "의약계열", "예체능계열"] as const;

/** 학력 분포 — 0% 인 칸은 뺀다 */
export function educationRows({ page }: OccupationView): { label: string; percent: number }[] {
  return (page.education ?? []).flatMap((value, i) => (value > 0 ? [{ label: EDUCATION_LABELS[i], percent: value }] : []));
}

/** 전공 한 문장 — 전문대졸 이상이 절반을 넘는 직업만 */
export function majorText({ page }: OccupationView): string | null {
  const college = (page.education ?? []).slice(2).reduce((sum, n) => sum + n, 0);
  if (!page.majors || college <= 50) return null;
  const top = page.majors
    .map((value, i) => ({ label: MAJOR_LABELS[i], value }))
    .filter((m) => m.value >= 10)
    .sort((a, b) => b.value - a.value)
    .slice(0, 3)
    .map((m) => `${m.label} ${m.value}%`);
  return top.length ? `전공은 ${top.join(", ")}${top.length > 1 ? " 순으로 많습니다" : "입니다"}.` : null;
}

/** [어떻게 될지, 한 해에 얼마나] — 워크피디아가 정한 다섯 등급의 뜻 */
const GRADE_TEXT: Readonly<Record<OutlookGrade, readonly [string, string]>> = {
  감소: ["줄어들", "한 해 2% 넘게 감소"],
  "다소 감소": ["조금 줄어들", "한 해 1~2% 감소"],
  유지: ["지금과 비슷할", "한 해 증감 1% 안쪽"],
  "다소 증가": ["조금 늘어날", "한 해 1~2% 증가"],
  증가: ["늘어날", "한 해 2% 넘게 증가"],
};

/** 앞으로 10년 일자리 전망. 자료가 없는 직업은 null */
export function outlookText({ page }: OccupationView): string | null {
  const { outlook } = page;
  if (!outlook) return null;
  if (outlook.yearlyPct !== undefined && outlook.from && outlook.to) {
    const rate = Math.abs(outlook.yearlyPct).toFixed(1);
    const moves = outlook.yearlyPct === 0 ? "거의 그대로일" : `한 해 평균 ${rate}% ${outlook.yearlyPct > 0 ? "늘어날" : "줄어들"}`;
    return `한국고용정보원 중장기 인력수급 전망은 ${outlook.measuredFor ?? page.name} 취업자가 ${outlook.from}년부터 ${outlook.to}년까지 ${moves} 것으로 내다봤습니다.`;
  }
  const [change, band] = GRADE_TEXT[outlook.grade];
  return `${outlook.writtenYear ? `${outlook.writtenYear}년에 쓴 ` : ""}워크피디아 직업전망은 10년 동안 일자리가 ${change} 것으로 봅니다(${band}).`;
}

// ── 질문답 ────────────────────────────────────────────────────────────
export interface Faq {
  question: string;
  answer: string;
}

/** 461개 직업 중위 연봉의 한가운데 값(만원) */
export const OCCUPATION_MIDDLE: number = (() => {
  const sorted = occupations.map((o) => o.pay[1]).sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
})();

/** 다른 직업과 견준 자리 — 위쪽 절반은 몇 번째인지, 나머지는 한가운데 값과의 차이로 말한다 */
export function rankText({ page, rank }: OccupationView): string {
  const total = occupations.length;
  if (rank <= total / 2) return `같은 조사에 든 직업 ${total}개 가운데 중위 연봉이 ${rank}번째로 높습니다. 한가운데 값은 ${won(OCCUPATION_MIDDLE)}입니다.`;
  const gap = OCCUPATION_MIDDLE - page.pay[1];
  return `같은 조사에 든 직업 ${total}개의 한가운데 값은 ${won(OCCUPATION_MIDDLE)}입니다. ${page.searchName} 중위 연봉은 ${gap === 0 ? "그와 같습니다" : `그보다 ${won(gap)} 적습니다`}.`;
}

/** 접힌 질문 셋 — 공식 자료에서 찾은 답이 있으면 그것, 없으면 조사 값으로 답한다 */
export function occupationFaq(view: OccupationView): Faq[] {
  const { page, facts, group, rows } = view;
  if (facts?.faq.length) return facts.faq.map(({ q, a }) => ({ question: q, answer: a }));
  const name = page.searchName;
  const [, middle, high] = rows;
  const offer = group.offered.at(-1);
  return [
    {
      question: `${name} 연봉 실수령액은 얼마인가요?`,
      answer: `중위 연봉 ${won(middle.annual)}이면 한 달에 약 ${count(middle.net)}만원, 상위 25%인 ${won(high.annual)}이면 약 ${count(high.net)}만원입니다. 부양가족과 비과세 항목에 따라 달라집니다.`,
    },
    {
      question: `${name} 월급은 얼마인가요?`,
      answer: `중위 연봉을 열두 달로 나누면 세전 ${count(Math.round(middle.annual / 12))}만원, 세후 약 ${count(middle.net)}만원입니다.${
        offer ? ` 새로 뽑는 사람에게 적어 낸 월급은 ${offer[0]}년 고용24 채용 공고에서 ‘${group.name}’ 전체 ${count(offer[1])}만원이었습니다.` : ""
      }`,
    },
    {
      question: `${name} 연봉은 다른 직업보다 높은 편인가요?`,
      answer: rankText(view),
    },
  ];
}
