// 정부 조사로 만든 직업 쪽(/job/[slug] 111쪽)의 제목·설명·첫 문단·표의 값·질문답 (2026-12-26).
// 값은 모두 워크피디아 자료(src/data/occupations)와 사이트의 세후 셈법에서 나온다. 화면(OccupationPage.tsx)과 구조화 데이터가 같은 함수를 쓴다.
// 말의 규칙: '평균'과 '중위'를 섞지 않는다. 재직자 조사는 그 직업의 값, 고용보험·채용공고는 소분류 묶음의 값이라 묶음 이름을 함께 적는다.
// 모든 쪽에 똑같이 나오는 글은 셈한 법과 자료의 뜻뿐이다. 숫자만 다른 정보(보수의 변화·전망·순위)는 문장으로 되풀이하지 않고 표와 짧은 이름표로 적는다.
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
import { CIVIL_MEAL_ALLOWANCE_2026 } from "@/lib/civilServantAllowances2026";
import { jobPayMonthlyNet } from "@/lib/jobPayNet";
import { josaParticle } from "@/lib/josa";
import { MILITARY_MEAL } from "@/lib/militaryNetPay";
import { PAY_APPROVAL_2027, PAY_FULL_2027, ratePct } from "@/lib/payTablesFull2027";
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

/** 세후를 셈할 때 비과세로 빼는 급식비(월, 원) — 군 간부의 2026년 급식비는 공무원 정액급식비와 다르다(militaryNetPay.ts) */
const mealOf = (pension: "civil" | "teacher" | "military"): number => (pension === "military" ? MILITARY_MEAL[CURRENT_RATES_YEAR] : CIVIL_MEAL_ALLOWANCE_2026);

/** 세전 연봉(만원) → 월 실수령액(만원) */
export function occupationNet(slug: string, manwon: number): number {
  const pension = OCCUPATION_PENSIONS[slug];
  return pension ? jobPayMonthlyNet(manwon, { fund: pension === "military" ? "military" : "civil", mealIncluded: true }, mealOf(pension)) : netMonthlyManwon(manwon);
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

/**
 * 한가운데 값을 부르는 말. 장교 쪽에서는 '중위'가 계급으로 읽힌다("육군 장교 연봉 — 중위 4,350만원") → 거기서만 '가운데'라고 적는다.
 * short 는 금액 앞에, pay 는 이름 뒤에("… 중위 연봉은"), value 는 홀로 쓴다.
 */
export function middleWord(slug: string): { short: string; pay: string; value: string } {
  return slug === "army-officer" ? { short: "가운데", pay: "연봉의 한가운데 값", value: "한가운데 값" } : { short: "중위", pay: "중위 연봉", value: "중위 연봉" };
}

export function occupationView(page: OccupationPage): OccupationView {
  const row = (label: string, annual: number): QuartileRow => ({ label, annual, net: occupationNet(page.slug, annual), hourly: occupationHourly(annual) });
  const [lower, median, upper] = page.pay;
  return {
    page,
    facts: getOccupationFacts(page.slug),
    group: OCCUPATION_PAY_GROUPS[page.payGroup],
    rank: rankedOccupation(page.code)!.rank,
    rows: [row("하위 25%", lower), row(middleWord(page.slug).short === "중위" ? "가운데(중위)" : "가운데", median), row("상위 25%", upper)],
  };
}

// ── 제목·설명·첫 문단 ─────────────────────────────────────────────────
/** 사이트 이름 앞의 제목 길이 — 넘으면 '만원'의 '원'과 쉼표를 차례로 줄인다 */
export const OCCUPATION_TITLE_MAX = 40;
/**
 * 세후 대신 제목 끝에 적는 말. 임원은 '대기업 임원 연봉'으로 찾는 사람이 많은데 조사의 중위(1억원)는 회사 크기를 가리지 않은 값이라,
 * 대기업의 금액(쪽의 표 — 미등기임원이 100명 넘는 여덟 곳의 평균)을 함께 적는다(2027-01-02, 쪽 이름도 '대기업 임원'에서 '임원'으로 고침)
 */
const TITLE_TAILS: Readonly<Record<string, string>> = { "corporate-executive": "대기업 8곳은 4억~9억원" };
export const OCCUPATION_DESCRIPTION_MAX = 155;

export function occupationTitle({ page, rows: [, middle] }: OccupationView): string {
  const head = `${page.searchName} 연봉 ${CURRENT_RATES_YEAR} — ${middleWord(page.slug).short} `;
  const pay = won(middle.annual);
  const net = `세후 월 ${count(middle.net)}만원`;
  const tail = TITLE_TAILS[page.slug];
  if (tail) return `${head}${pay}, ${tail}`;
  const shorter = pay.replace(/원$/, "");
  const forms = [`${head}${pay}, ${net}`, `${head}${shorter}, ${net}`, `${head}${shorter}·${net}`];
  return forms.find((title) => title.length <= OCCUPATION_TITLE_MAX) ?? forms[2];
}

/** 검색 결과의 설명 — 답(중위·사분위·세후) 뒤에 이 직업의 급여를 정하는 것 한 문장. 길면 사분위를 뺀다 */
export function occupationDescription({ page, facts, rows: [low, middle, high] }: OccupationView): string {
  const survey = `${page.searchName} 연봉은 ${page.surveyYear}년 재직자 조사에서 ${middleWord(page.slug).short} ${won(middle.annual)}`;
  const net = `이고, ${middleWord(page.slug).value}의 세후 월급은 약 ${count(middle.net)}만원입니다.`;
  const full = `${survey}, 하위 25% ${won(low.annual)}, 상위 25% ${won(high.annual)}${net}`;
  const short = `${survey}${net}`;
  const own = facts?.blocks.length ? facts.lead.split(/(?<=[.?!])\s+/)[0] : "되는 길과 학력, 전망도 정리했습니다.";
  return [`${full} ${own}`, `${short} ${own}`].find((text) => text.length <= OCCUPATION_DESCRIPTION_MAX) ?? full;
}

/** 첫 두 문장 — 물음의 답 */
export function occupationLead({ page, rows: [low, middle, high] }: OccupationView): [string, string] {
  return [
    `${page.searchName} ${middleWord(page.slug).pay}은 ${won(middle.annual)}이고, 세후로는 한 달에 약 ${count(middle.net)}만원입니다.`,
    `네 명 가운데 한 명은 ${won(low.annual)} 이하, 한 명은 ${won(high.annual)} 이상을 받습니다.`,
  ];
}

/** 찾는 이름보다 조사한 직업이 넓거나 좁은 곳 — 조사 이름만 적어서는 오해하기 쉬운 직업 */
const SCOPE_NOTES: Readonly<Record<string, string>> = {
  "corporate-executive": "조사 이름은 ‘기업 대표 및 기업 고위 임원’이고 회사 크기를 가리지 않습니다. 대기업은 훨씬 많아서, 미등기임원이 100명 넘는 여덟 곳의 평균은 4억4,600만~9억200만원입니다(2025년).",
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
  const meal = pension ? mealOf(pension) : 0;
  const net = pension
    ? `세후 월급은 ${PENSION_TEXT[pension]}, ${CURRENT_RATES_YEAR}년 건강보험료와 소득세를 뺀 값입니다(본인 1명, 비과세 급식비 월 ${Math.floor(meal / 10_000)}만${meal % 10_000 ? count(meal % 10_000) : ""}원).`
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

const percent = (from: number, to: number) => Math.round(((to - from) / from) * 1000) / 10;

/** 첫 해와 마지막 해 사이의 변화 — 고용보험 줄의 이름표에 붙인다 */
function changeText(series: readonly YearPay[]): string {
  const [first, last] = [series[0], series.at(-1)];
  if (!first || !last || first[0] === last[0]) return "";
  const change = percent(first[1], last[1]);
  return `, ${last[0] - first[0]}년 새 ${change === 0 ? "그대로" : `${Math.abs(change).toFixed(1)}% ${change > 0 ? "상승" : "하락"}`}`;
}

/** 재직자 조사·고용보험·채용공고를 같은 단위(세전 월 만원)로 나란히 */
export function sourceTable({ page, group }: OccupationView): SourceTable {
  const years = [...new Set([...group.insured.map(([y]) => y), ...group.offered.map(([y]) => y), page.surveyYear])].sort((a, b) => a - b);
  const at = (series: readonly YearPay[]) => years.map((year) => series.find(([y]) => y === year)?.[1] ?? null);
  return {
    years,
    rows: [
      { label: "재직자 조사", who: `${middleWord(page.slug).value} ÷ 12`, values: years.map((year) => (year === page.surveyYear ? Math.round(page.pay[1] / 12) : null)) },
      { label: "고용보험", who: `‘${group.name}’ 월평균 보수${changeText(group.insured)}`, values: at(group.insured) },
      { label: "채용 공고", who: `‘${group.name}’ 제시임금`, values: at(group.offered) },
    ],
  };
}

/** 세 값이 왜 다른지, 무엇을 묶은 값인지 */
export function sourceNotes({ page, group }: OccupationView): string[] {
  const name = page.searchName;
  // 쪽이 있는 직업(찾는 이름)을 먼저 적는다
  const mates = occupations
    .filter((o) => o.payGroup === page.payGroup && o.code !== page.code)
    .sort((a, b) => Number(!!b.slug) - Number(!!a.slug))
    .map((o) => o.searchName ?? o.name);
  const shown = mates.slice(0, 3);
  // 쪽마다 이름만 다른 정보라 문장이 아니라 이름표로 적는다
  const same = shown.length ? `(같은 묶음: ${shown.join(", ")}${mates.length > 3 ? " 등" : ""})` : "";
  const notes = [
    "재직자 조사는 일하는 사람이 스스로 답한 값, 고용보험은 회사가 신고한 보수, 채용 공고는 새로 뽑을 사람에게 적어 낸 월급이라 서로 다릅니다.",
    `고용보험과 채용 공고 값은 ${name}만 따로 나오지 않아 ‘${group.name}’ 전체의 값을 적었습니다${same}.`,
  ];
  // 고용보험법 제10조 제1항 제3호·제4호 — 그래서 묶음의 고용보험 값은 공무원·교원·군인의 급여가 아니다
  if (page.slug in OCCUPATION_PENSIONS) notes.push("공무원과 군인, 사립학교 교직원은 고용보험 대상이 아니라서, 고용보험 값은 이 묶음에서 고용보험에 든 사람만의 보수입니다.");
  return notes;
}

// ── 되는 길과 전망 ────────────────────────────────────────────────────
const EDUCATION_LABELS = ["중졸 이하", "고졸", "전문대졸", "대졸", "석사", "박사"] as const;
const MAJOR_LABELS = ["인문계열", "사회계열", "교육계열", "공학계열", "자연계열", "의약계열", "예체능계열"] as const;

/** 학력 분포 — 0% 인 칸은 뺀다 */
export function educationRows({ page }: OccupationView): { label: string; percent: number }[] {
  return (page.education ?? []).flatMap((value, i) => (value > 0 ? [{ label: EDUCATION_LABELS[i], percent: value }] : []));
}

/** 전공 이름표 — 전문대졸 이상이 절반을 넘는 직업만. 쪽마다 숫자만 다르므로 문장으로 쓰지 않는다 */
export function majorText({ page }: OccupationView): string | null {
  const college = (page.education ?? []).slice(2).reduce((sum, n) => sum + n, 0);
  if (!page.majors || college <= 50) return null;
  const top = page.majors
    .map((value, i) => ({ label: MAJOR_LABELS[i], value }))
    .filter((m) => m.value >= 10)
    .sort((a, b) => b.value - a.value)
    .slice(0, 3)
    .map((m) => `${m.label} ${m.value}%`);
  return top.length ? `전공: ${top.join(", ")}` : null;
}

/** 워크피디아가 정한 다섯 등급의 뜻 */
const GRADE_TEXT: Readonly<Record<OutlookGrade, string>> = {
  감소: "줄어듦(한 해 2% 넘게 감소)",
  "다소 감소": "조금 줄어듦(한 해 1~2% 감소)",
  유지: "지금과 비슷함(한 해 증감 1% 안쪽)",
  "다소 증가": "조금 늘어남(한 해 1~2% 증가)",
  증가: "늘어남(한 해 2% 넘게 증가)",
};

export interface OutlookLine {
  /** 취업자 수가 어떻게 될지 */
  change: string;
  /** 어느 전망이고 누구를 잰 것인지 */
  basis: string;
}

/** 앞으로 10년 일자리 전망 — 이름표와 값. 자료가 없는 직업은 null */
export function outlookLine({ page }: OccupationView): OutlookLine | null {
  const { outlook } = page;
  if (!outlook) return null;
  if (outlook.yearlyPct !== undefined && outlook.from && outlook.to) {
    const rate = Math.abs(outlook.yearlyPct).toFixed(1);
    return {
      change: outlook.yearlyPct === 0 ? "거의 그대로" : `한 해 평균 ${rate}% ${outlook.yearlyPct > 0 ? "늘어남" : "줄어듦"}`,
      basis: `한국고용정보원 중장기 인력수급 전망, ${outlook.from}~${outlook.to}년 ${outlook.measuredFor ?? page.name}`,
    };
  }
  return { change: GRADE_TEXT[outlook.grade], basis: `워크피디아 직업전망, 앞으로 10년${outlook.writtenYear ? `(${outlook.writtenYear}년에 쓴 글)` : ""}` };
}

/** 봉급표가 경찰·소방·교원의 것인 직업은 그 표의 쪽으로 잇는다. 나머지는 일반직 */
const PAY_2027_PAGES: Readonly<Record<string, readonly [href: string, label: string]>> = {
  "coast-guard": ["/police-pay-2027", "2027년 경찰 봉급 보기"],
  paramedic: ["/firefighter-pay-2027", "2027년 소방 봉급 보기"],
  "kindergarten-director": ["/teacher-pay-2027", "2027년 교사 봉급 보기"],
  "special-education-teacher": ["/teacher-pay-2027", "2027년 교사 봉급 보기"],
};

/**
 * 급여 사실이 공무원 봉급표에서 나온 직업(교도관·학예사·특수교사 등)에 붙이는 한 줄 — 본문의 봉급이 어느 해의 표인지, 2027년 표가 어디까지 왔는지 (2027-01-02).
 * 봉급표가 공포되면(PAY_FULL_2027) 저절로 바뀐 문장이 된다. 군인 두 쪽은 국방부 발표까지 질문답에 따로 적혀 있어 붙이지 않는다. 그 밖의 직업은 null.
 */
export function payTableNote(facts: OccupationFacts): { text: string; href: string; label: string } | null {
  if (OCCUPATION_PENSIONS[facts.slug] === "military" || !facts.sources.some((source) => /공무원\s?보수규정/.test(source.label))) return null;
  const [href, label] = PAY_2027_PAGES[facts.slug] ?? ["/civil-servant-pay-2027", "2027년 공무원 봉급 보기"];
  if (PAY_FULL_2027) return { text: "위의 공무원 봉급은 2026년 금액입니다. 2027년 봉급표는 공포됐습니다.", href, label };
  if (!PAY_APPROVAL_2027) return null;
  const { date, commonRate, entryRate } = PAY_APPROVAL_2027;
  return { text: `위의 공무원 봉급은 공포된 2026년 봉급표의 금액입니다. 2027년 봉급을 ${ratePct(commonRate)}%(7~9급 1호봉은 ${ratePct(entryRate)}%) 올리는 개정안은 ${date} 국무회의에서 의결됐고, 공포되면 확정됩니다.`, href, label };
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
  if (rank <= total / 2) return `같은 조사에 든 직업 ${total}개 가운데 ${middleWord(page.slug).value}이 ${rank}번째로 높습니다. 한가운데 값은 ${won(OCCUPATION_MIDDLE)}입니다.`;
  const gap = OCCUPATION_MIDDLE - page.pay[1];
  return `같은 조사에 든 직업 ${total}개의 한가운데 값은 ${won(OCCUPATION_MIDDLE)}입니다. ${page.searchName} ${middleWord(page.slug).pay}은 ${gap === 0 ? "그와 같습니다" : `그보다 ${won(gap)} 적습니다`}.`;
}

/** 다른 직업과 견준 자리를 이름표로 — 문장으로는 rankText */
export function rankLine({ page, rank }: OccupationView): string {
  const total = occupations.length;
  return rank <= total / 2
    ? `직업 ${total}개 가운데 ${middleWord(page.slug).value} ${rank}번째, 한가운데 값 ${won(OCCUPATION_MIDDLE)}`
    : `직업 ${total}개의 한가운데 값 ${won(OCCUPATION_MIDDLE)}, 이 직업 ${won(page.pay[1])}`;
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
      answer: `${middleWord(page.slug).value} ${won(middle.annual)}이면 한 달에 약 ${count(middle.net)}만원, 상위 25%인 ${won(high.annual)}이면 약 ${count(high.net)}만원입니다. 부양가족과 비과세 항목에 따라 달라집니다.`,
    },
    {
      question: `${name} 월급은 얼마인가요?`,
      answer: `${middleWord(page.slug).value}을 열두 달로 나누면 세전 ${count(Math.round(middle.annual / 12))}만원, 세후 약 ${count(middle.net)}만원입니다.${
        offer ? ` 새로 뽑는 사람에게 적어 낸 월급은 ${offer[0]}년 고용24 채용 공고에서 ‘${group.name}’ 전체 ${count(offer[1])}만원이었습니다.` : ""
      }`,
    },
    {
      question: `${name} 연봉은 다른 직업보다 높은 편인가요?`,
      answer: rankText(view),
    },
  ];
}
