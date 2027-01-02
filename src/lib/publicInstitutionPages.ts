// 기관별 연봉 쪽(/public-institutions/[slug])의 값과 문장 — 모든 숫자는 src/data/publicInstitutions.ts(공시 원문)와 순위 자료에서 나온다.
// 추정은 없다. 공시에 없는 칸은 문장째 빠진다. 서버에서만 쓴다.
import { PUBLIC_INSTITUTIONS, type PublicInstitution } from "@/data/publicInstitutions";
import { INSTITUTION_NICKNAMES } from "@/data/publicInstitutionNicknames";
import { PUBLIC_PAY_ALL } from "@/data/publicPayAll";
import { tenureYears } from "@/data/publicPay";
import { formatManwonKorean } from "./manwonFormat";
import { josa } from "./josa";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import type { MonthlyPay } from "./payParts";
import { calculatePublicInstitutionSalary } from "./publicInstitutionSalary";
import { netMonthlyManwon } from "./publicPayRows";
import { PUBLIC_PAY_KINDS } from "./publicPayRanking";

export const PUBLIC_INSTITUTION_YEAR = 2025;
const bySlug = new Map(PUBLIC_INSTITUTIONS.map((item) => [item.slug, item]));
export const getPublicInstitution = (slug: string) => bySlug.get(slug) ?? null;
export const publicInstitutionPath = (item: PublicInstitution) => `/public-institutions/${item.slug}`;

/** 천원 → "4,335만원" */
export const money = (thousandWon: number) => formatManwonKorean(Math.round(thousandWon / 10));
const percent = (now: number, before: number) => Math.round((now / before - 1) * 1000) / 10;
const people = (count: number) => `${Math.round(count).toLocaleString("ko-KR")}명`;
/** 괄호 안의 정식 이름·약칭을 뺀 이름 */
export const plainName = (item: PublicInstitution) => item.name.replace(/\(.*\)/, "");

const shortNames = new Map(PUBLIC_PAY_ALL.map((row) => [row[1], row[8]]));
/** 검색에서 함께 찾는 이름 — 줄임말·옛 이름·괄호 속 이름. 영문 머리글자는 주소와 같아(koti → KOTI) 검색이 주소에서 읽는다(searchEngine.ts) */
export function publicInstitutionAliases(item: PublicInstitution): string[] {
  const nick = INSTITUTION_NICKNAMES[item.slug];
  const all = [nick?.called, ...(nick?.search?.split("|") ?? []), ...(/\((.+)\)/.exec(item.name)?.[1].split(",") ?? []), ...(shortNames.get(item.name)?.split(" ") ?? [])];
  const seen = new Set([plainName(item).toUpperCase(), item.slug.toUpperCase()]);
  return all.flatMap((text) => { const name = text?.trim(); if (!name || seen.has(name.toUpperCase())) return []; seen.add(name.toUpperCase()); return [name]; });
}

const byEntry = PUBLIC_PAY_ALL.filter((row) => row[4] !== null).sort((a, b) => b[4]! - a[4]!);
const byAverage = [...PUBLIC_PAY_ALL].sort((a, b) => b[5] - a[5]);

export function publicInstitutionRanks(item: PublicInstitution) {
  return {
    entry: item.entry ? byEntry.findIndex((row) => row[1] === item.name) + 1 : null,
    entryTotal: byEntry.length,
    average: byAverage.findIndex((row) => row[1] === item.name) + 1,
    averageTotal: byAverage.length,
  };
}

/**
 * 같은 유형(공기업·준정부기관·기타공공기관·지방공기업) 안의 자리 — 첫 화면의 한 줄에 찍는 점과 순위.
 * 점은 1%보다 가까운 것을 하나로 합친다(기타공공기관은 200곳이 넘는다). 금액은 만원.
 */
export function publicInstitutionPlace(item: PublicInstitution) {
  const same = byEntry.filter((row) => row[2] === item.kind).map((row) => row[4]!);
  const [high, low] = [same[0], same[same.length - 1]];
  const near = (value: number) => Math.round(((value - low) / (high - low)) * 100);
  const dots = [...new Map([...same, high].map((value) => [near(value), value])).values()].sort((a, b) => a - b);
  return {
    rank: same.findIndex((value) => value <= item.entry![0]) + 1,
    total: same.length,
    others: dots.map((value, i) => [i === 0 ? "가장 낮은 곳" : i === dots.length - 1 ? "가장 높은 곳" : String(i), Math.round(value / 10)] as const),
  };
}

/** 지방공기업은 하는 일이 비슷한 곳끼리 견준다 — 교통공사, 시설과 환경을 맡는 지방공단, 나머지(도시·개발·에너지) 지방공사 */
const LOCAL_GROUPS = [["교통공사", /교통공사$/], ["지방공단", /공단$/], ["교통공사를 뺀 지방공사", /공사$/]] as const;
export const localGroup = (item: PublicInstitution) => (item.kind === 3 ? LOCAL_GROUPS.find(([, pattern]) => pattern.test(plainName(item)))! : null);
/** 묶음 안의 지방공기업 전부(쪽이 없는 곳까지) 가운데 신입 초봉 순위 */
function localRank(item: PublicInstitution) {
  const group = localGroup(item);
  if (!group) return null;
  // 먼저 맞는 묶음 하나에만 든다
  const rows = byEntry.filter((row) => row[2] === 3 && LOCAL_GROUPS.find(([, pattern]) => pattern.test(row[1].replace(/\(.*\)/, "")))?.[0] === group[0]);
  return { name: group[0], rank: rows.findIndex((row) => row[1] === item.name) + 1, total: rows.length };
}

/** 신입 초봉 한 달치의 공제 — 세후 월급과 같은 셈(본인 1명, 비과세 월 20만원) */
export function entryPayslip(item: PublicInstitution): MonthlyPay & { gross: number } {
  const annualPay = item.entry![0] * 1000;
  const result = calculatePublicInstitutionSalary({ annualPay, additionalBonus: 0, nonTaxableMonthly: 200_000, dependents: 1, children: 0, pensionSystem: "national" });
  if (!result.ok) throw new Error(`[publicInstitutionPages] ${item.name}: ${result.message}`);
  const pay = result.monthlyBeforeBonus;
  return { gross: pay.netPay + pay.totalDeductions, monthlyNet: pay.netPay, pension: pay.nationalPension, health: pay.healthInsurance, longTermCare: pay.longTermCare, employment: pay.employmentInsurance, incomeTax: pay.incomeTax, localTax: pay.localIncomeTax };
}

/** 같은 부처(지방공기업은 하는 일이 같은 곳)에서 신입 초봉이 가까운 기관 */
export function publicInstitutionPeers(item: PublicInstitution, count = 6): readonly PublicInstitution[] {
  const at = item.entry?.[0] ?? item.average[0] / 2;
  const near = (list: readonly PublicInstitution[]) => [...list].sort((a, b) => Math.abs(a.entry![0] - at) - Math.abs(b.entry![0] - at));
  const others = PUBLIC_INSTITUTIONS.filter((other) => other !== item && other.entry);
  const group = localGroup(item);
  const same = near(others.filter((other) => (group ? localGroup(other) === group : other.ministry === item.ministry)));
  const rest = near(others.filter((other) => !same.includes(other) && other.kind === item.kind));
  return [...same, ...rest].slice(0, count).sort((a, b) => b.entry![0] - a.entry![0]);
}

const change = (now: number, before: number) => {
  const rate = percent(now, before);
  return rate === 0 ? "그대로입니다" : `${Math.abs(rate)}% ${rate > 0 ? "올랐습니다" : "내렸습니다"}`;
};

export function publicInstitutionText(item: PublicInstitution) {
  const name = plainName(item);
  // 널리 쓰는 줄임말은 첫 문장에 한 번만 — "경북대학교병원(경북대병원)의 신입 초봉은 …"
  const called = INSTITUTION_NICKNAMES[item.slug]?.called ?? null;
  const entry = item.entry?.[0] ?? null;
  const net = entry ? netMonthlyManwon(entry, item.name) : null;
  const [average] = item.average;
  const bonusInEntry = item.entryParts ? item.entryParts[4] >= 10 : false;
  const bonus = item.averageBonus?.[0] ?? 0;
  const [contract, contractTenure] = item.contract ?? [null, null];
  // 세운 지 얼마 안 된 곳은 그 전 해의 칸이 0으로 공시된다 — 값이 있는 해까지만 보인다
  const years = item.average.findLastIndex((value) => value > 0) + 1;

  // "경북대병원 연봉"처럼 줄임말로 찾는 사람이 많다 → 사이트 이름까지 60자 안이면 제목에도 적는다
  const figures = entry ? `신입 초봉 ${money(entry)}·평균 ${money(average)}` : `정규직 평균 ${money(average)}`;
  const long = `${name}(${called}) 연봉 — ${figures}`;
  const title = called && `${long} | 머니샐러리`.length <= 60 ? long : `${name} 연봉 — ${figures}`;
  const lead = [
    entry && `${name}${called ? `(${called})` : ""}의 신입 초봉은 ${money(entry)}, 세후로 월 ${net}만원쯤입니다.`,
    `정규직 평균연봉은 ${money(average)}${item.tenure ? `(평균 근속 ${tenureYears(item.tenure)}년)` : ""}${contract ? `이고 공무직은 평균 ${money(contract)}입니다.` : "입니다."}`,
  ].filter(Boolean).join(" ");
  const description = `${lead} ${item.kind === 3 ? `남녀 평균과 ${years}년 추이까지 클린아이` : years > 1 ? `성과급, 신규채용 인원, ${years}년 추이까지 알리오` : "성과급과 신규채용 인원까지 알리오"} 공시 그대로 정리했습니다.`;

  const entryNotes = [
    entry && bonusInEntry && item.entryParts && `신입 초봉에는 성과상여금 ${money(item.entryParts[4])}이 들어 있습니다.`,
    entry && !bonusInEntry && item.kind < 3 && `신입 초봉에는 성과상여금이 빠져 있습니다.${bonus >= 100 ? ` 정규직은 ${PUBLIC_INSTITUTION_YEAR}년에 1인당 평균 ${money(bonus)}을 성과상여금으로 받았습니다.` : ""}`,
    item.kind === 3 && "신입 초봉은 기본급에 수당과 급여성 복리후생비를 더한 금액이고 성과급은 빠져 있습니다.",
    item.entryBudget && entry && `${PUBLIC_INSTITUTION_YEAR + 1}년 예산으로 잡은 신입 초봉은 ${money(item.entryBudget)}입니다.`,
  ].filter((text): text is string => Boolean(text));

  const first = years - 1;
  const trend = years === 1 ? `${item.founded === PUBLIC_INSTITUTION_YEAR ? `${item.founded}년에 세워져 ` : ""}그 전 해의 값은 없습니다.` : [
    item.entry && item.entry[first] > 0 && `신입 초봉은 ${PUBLIC_INSTITUTION_YEAR - first}년 ${money(item.entry[first])}에서 ${PUBLIC_INSTITUTION_YEAR}년 ${money(item.entry[0])}으로 ${change(item.entry[0], item.entry[first])}.`,
    item.average[first] > 0 && `같은 기간 정규직 평균은 ${change(average, item.average[first])}.`,
  ].filter((text): text is string => Boolean(text)).join(" ");

  const [men, women] = [item.men, item.women];
  const gender = men?.[0] && women?.[0]
    ? `정규직 평균은 남성 ${money(men[0])}, 여성 ${money(women[0])}입니다.${men[1] && women[1] ? ` 평균 근속은 남성 ${tenureYears(men[1])}년, 여성 ${tenureYears(women[1])}년입니다.` : ""}`
    : null;

  let hiring: string | null = null;
  if (item.hires && item.hires[0][0] !== null) {
    const [total, next, youth, female, highschool] = item.hires;
    const hired = total[0]!;
    const parts = hired > 0 ? [youth && `청년 ${people(youth)}`, female && `여성 ${people(female)}`, highschool && `고졸 ${people(highschool)}`].filter(Boolean) : [];
    const now = next === null ? "" : ` ${PUBLIC_INSTITUTION_YEAR + 1}년에는 9월까지 ${next ? `${people(next)}을 뽑았습니다.` : "새로 뽑은 사람이 없습니다."}`;
    hiring = `${PUBLIC_INSTITUTION_YEAR}년에 ${hired ? `정규직 ${people(hired)}을 새로 뽑았습니다.` : "새로 뽑은 정규직은 없습니다."}${parts.length ? ` 이 가운데 ${parts.join(", ")}입니다.` : ""}${now}`;
  }

  const ranks = publicInstitutionRanks(item);
  const local = localRank(item);
  const rank = `${ranks.entry ? `신입 초봉은 값이 있는 공공기관·지방공기업 ${ranks.entryTotal}곳 가운데 ${ranks.entry}위, ` : ""}평균연봉은 ${ranks.averageTotal}곳 가운데 ${ranks.average}위입니다.${local ? ` 초봉 값이 있는 ${local.name} ${local.total}곳만 보면 ${local.rank}위입니다.` : ""}`;

  // 클린아이에는 성과급·기관장·육아휴직 칸이 없다 — 지방공기업 쪽의 질문은 초봉의 세후와 같은 일을 하는 곳과의 차이로 답한다
  const localFaq = () => {
    const pay = entryPayslip(item);
    const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;
    const [near] = publicInstitutionPeers(item, 1);
    const gap = Math.round(item.entry![0] / 10) - Math.round(near.entry![0] / 10);
    const averageGap = Math.round(average / 10) - Math.round(near.average[0] / 10);
    const than = (value: number) => (value === 0 ? "만원 단위까지 같습니다" : `${formatManwonKorean(Math.abs(value))} ${value > 0 ? "많습니다" : "적습니다"}`);
    return [
      {
        question: `${name} 신입 첫 월급은 세후로 얼마인가요?`,
        answer: `초봉 ${money(item.entry![0])}을 열두 달로 나누면 세전 ${won(pay.gross)}입니다. ${CURRENT_RATES_YEAR}년 요율로 4대보험 ${won(pay.pension + pay.health + pay.longTermCare + pay.employment)}과 세금 ${won(pay.incomeTax + pay.localTax)}을 떼면 ${won(pay.monthlyNet)}이 남습니다. 성과급은 빠진 금액입니다.`,
      },
      {
        question: `${josa(name, "과/와")} ${plainName(near)} 가운데 어디가 더 받나요?`,
        answer: `${gap === 0 ? "신입 초봉은" : `신입 초봉은 ${josa(name, "이/가")} ${plainName(near)}보다`} ${than(gap)}. 정규직 평균연봉은 ${than(averageGap)}. ${item.men?.[0] && near.men?.[0] ? `남성 평균은 ${money(item.men[0])}과 ${money(near.men[0])}입니다.` : ""}`.trim(),
      },
    ];
  };

  const faq = [
    ...(item.kind === 3 ? localFaq() : []),
    contract !== null && {
      question: `${name} 공무직(무기계약직) 연봉은 얼마인가요?`,
      answer: `${PUBLIC_INSTITUTION_YEAR}년 결산 기준 무기계약직 1인당 평균은 ${money(contract)}입니다.${contractTenure ? ` 평균 근속은 ${tenureYears(contractTenure)}년입니다.` : ""} 직무마다 임금표가 달라 채용 공고의 금액을 함께 확인하세요.`,
    },
    item.averageBonus && bonus >= 100 && {
      question: `${name} 성과급은 얼마나 되나요?`,
      answer: `정규직이 ${PUBLIC_INSTITUTION_YEAR}년에 받은 성과상여금은 1인당 평균 ${money(bonus)}으로 평균연봉의 ${Math.round((bonus / average) * 100)}%입니다.${item.averageBonus[1] >= 100 ? ` ${PUBLIC_INSTITUTION_YEAR - 1}년에는 ${money(item.averageBonus[1])}이었습니다.` : ""} 기관 평가 등급과 개인 평가에 따라 달라집니다.`,
    },
    item.head && {
      question: `${name} 기관장 연봉은 얼마인가요?`,
      answer: `${PUBLIC_INSTITUTION_YEAR}년 결산 기준 ${money(item.head)}입니다. 기본급에 성과급을 더한 합계입니다.`,
    },
    item.leave && item.leave[0] + item.leave[1] > 0 && {
      question: `${name}에서 육아휴직을 쓰는 사람이 많나요?`,
      answer: `${PUBLIC_INSTITUTION_YEAR}년에 ${people(item.leave[0] + item.leave[1])}이 육아휴직을 썼습니다. ${item.leave[0] && item.leave[1] ? `남성이 ${people(item.leave[0])}, 여성이 ${people(item.leave[1])}` : `모두 ${item.leave[0] ? "남성" : "여성"}`}입니다.`,
    },
  ].filter((entryItem): entryItem is { question: string; answer: string } => Boolean(entryItem));

  const kindText = PUBLIC_PAY_KINDS[item.kind];
  return { name, called, kindText, title, lead, description, net, entryNotes, years, trend, gender, hiring, rank, faq };
}

// ── 이 기관만의 숫자 (2027-01-02) ─────────────────────────────────────
// 기관마다 눈에 띄는 것이 다르다: 공무직이 정규직만큼 받는 곳, 초봉이 많이 오른 곳, 성과급 비중이 큰 곳. 여러 비율을 모두 셈해 놓고
// 다른 곳과 견줘 끝에 가까운 것부터 셋을 고른다 → 쪽마다 다른 사실과 다른 순위가 나온다. 모두 공시 값의 나눗셈이고 추정은 없다.
// 자동으로 만드는 문장이라 드문 값(내린 초봉, 여성이 더 받는 곳, 남성 0명, 공무직 1명)에서 말이 틀리기 쉽다 — y27PublicInstitutionPages.test.ts 가 164곳을 모두 본다.
interface Measure {
  id: string;
  value: (item: PublicInstitution) => number | null;
  /** 큰 글씨로 적는 숫자 */
  figure: (value: number, item: PublicInstitution) => string;
  text: (value: number, item: PublicInstitution) => string;
  /** 값이 큰 쪽·작은 쪽을 부르는 말 — "비중이 큽니다"·"많이 올랐습니다". 앞에 '130곳 가운데 3번째로'가 붙는다 */
  most: string;
  least: string;
  /** 순위로 말하면 틀리는 값의 문장 — 오르지 않은 곳을 '적게 올랐습니다'라고 하지 않게 한다 */
  place?: (value: number, all: readonly number[], rank: number) => string | null;
}
const ratio = (a: number | null | undefined, b: number | null | undefined) => (a && b ? a / b : null);
const pct = (value: number) => `${Math.round(value * 100)}%`;
const pct1 = (value: number) => `${Math.abs(Math.round(value * 1000) / 10)}%`;
/** 오름폭 — 소수 첫째 자리까지 반올림한 값으로 오름·그대로·내림을 가른다 */
const moved = (value: number) => Math.sign(Math.round(value * 1000));
const growthFigure = (value: number) => `${moved(value) < 0 ? "−" : ""}${pct1(value)}`;
const growthText = (what: string, before: string, value: number) =>
  moved(value) === 0 ? `${what} ${five}년과 같은 ${before}입니다.` : `${what} ${five}년 ${before}에서 ${pct1(value)} ${moved(value) > 0 ? "올랐습니다" : "내렸습니다"}.`;
const growthPlace: Measure["place"] = (value, all, rank) =>
  moved(value) > 0 ? null : moved(value) === 0 ? `${all.length}곳 가운데 ${all.filter((other) => moved(other) > 0).length}곳은 올랐습니다.` : `${all.length}곳 가운데 ${rank === 1 ? "가장" : `${rank}번째로`} 많이 내렸습니다.`;
const five = PUBLIC_INSTITUTION_YEAR - 4;

const MEASURES: readonly Measure[] = [
  {
    id: "growth",
    value: (item) => (item.entry && item.entry[4] > 0 ? item.entry[0] / item.entry[4] - 1 : null),
    figure: growthFigure,
    text: (v, item) => growthText("신입 초봉이", money(item.entry![4]), v),
    most: "많이 올랐습니다", least: "적게 올랐습니다", place: growthPlace,
  },
  {
    id: "contract",
    value: (item) => ratio(item.contract?.[0], item.average[0]),
    figure: pct,
    text: (v, item) => `공무직 평균연봉 ${money(item.contract![0])}은 정규직 평균의 ${pct(v)}입니다.`,
    most: "정규직에 가깝습니다", least: "정규직과 차이가 큽니다",
  },
  {
    id: "bonus",
    value: (item) => (item.averageBonus && item.averageBonus[0] >= 100 ? item.averageBonus[0] / item.average[0] : null),
    figure: pct,
    text: (v, item) => `정규직 평균연봉에서 성과상여금 ${money(item.averageBonus![0])}이 ${pct(v)}를 차지합니다.`,
    most: "비중이 큽니다", least: "비중이 작습니다",
  },
  {
    id: "ladder",
    value: (item) => ratio(item.average[0], item.entry?.[0]),
    figure: (v) => `${v.toFixed(1)}배`,
    text: (v) => `정규직 평균연봉은 신입 초봉의 ${v.toFixed(1)}배입니다.`,
    most: "차이가 큽니다", least: "차이가 작습니다",
  },
  {
    id: "tenure",
    value: (item) => item.tenure,
    figure: (v) => `${tenureYears(v)}년`,
    text: (v) => `정규직은 평균 ${tenureYears(v)}년을 근무했습니다.`,
    most: "오래 다닙니다", least: "근속이 짧습니다",
  },
  {
    id: "women",
    value: (item) => ratio(item.women?.[0], item.men?.[0]),
    figure: pct,
    text: (v, item) => `여성 정규직의 평균연봉은 남성의 ${pct(v)}입니다(여성 ${money(item.women![0]!)}).`,
    // 여성이 더 받는 곳(108%)도 있어 위쪽을 '차이가 작다'고 부르지 않는다
    most: "높은 비율입니다", least: "남녀 차이가 큽니다",
  },
  {
    id: "hiring",
    value: (item) => ratio(item.hires?.[0][0], item.staff?.[0]),
    figure: pct,
    text: (v, item) => `${PUBLIC_INSTITUTION_YEAR}년에 뽑은 정규직 ${people(item.hires![0][0]!)}은 지금 인원의 ${pct(v)}입니다.`,
    most: "높은 비율입니다", least: "낮은 비율입니다",
  },
  {
    id: "fathers",
    value: (item) => (item.leave && item.leave[0] + item.leave[1] >= 10 ? item.leave[0] / (item.leave[0] + item.leave[1]) : null),
    figure: (v) => (v === 0 ? "없음" : pct(v)),
    text: (v, item) => `${PUBLIC_INSTITUTION_YEAR}년에 육아휴직을 쓴 ${people(item.leave![0] + item.leave![1])} 가운데 ${v === 0 ? "남성은 없습니다" : `남성이 ${pct(v)}입니다`}.`,
    most: "남성의 비율이 높습니다", least: "남성의 비율이 낮습니다",
  },
  {
    id: "mix",
    value: (item) => (item.staff?.[1] ? item.staff[1] / (item.staff[0] + item.staff[1]) : null),
    // 수천 명 가운데 몇 명뿐이면 0%로 반올림된다 — 사람 수로 말한다
    figure: (v, item) => (Math.round(v * 100) ? pct(v) : people(item.staff![1]!)),
    text: (v, item) => (Math.round(v * 100) ? `직원의 ${pct(v)}가 공무직입니다(${people(item.staff![1]!)}).` : `공무직은 ${people(item.staff![1]!)}이고 정규직은 ${people(item.staff![0])}입니다.`),
    most: "공무직 비율이 높습니다", least: "공무직 비율이 낮습니다",
  },
  {
    id: "size",
    // 지방공기업은 항목이 적어 정원과 평균의 오름폭도 함께 본다
    value: (item) => (item.kind === 3 ? item.staff?.[0] ?? null : null),
    figure: (v) => people(v),
    text: (v) => `정원은 ${people(v)}입니다.`,
    most: "큽니다", least: "작습니다",
  },
  {
    id: "average-growth",
    value: (item) => (item.kind === 3 && item.average[4] > 0 ? item.average[0] / item.average[4] - 1 : null),
    figure: growthFigure,
    text: (v, item) => growthText("정규직 평균연봉이", money(item.average[4]), v),
    most: "많이 올랐습니다", least: "적게 올랐습니다", place: growthPlace,
  },
];

/** 알리오 130곳과 클린아이 34곳은 공시하는 항목이 달라 따로 견준다 */
const measured = new Map(
  MEASURES.flatMap((measure) =>
    [false, true].map((local) => [
      `${measure.id}:${local}`,
      PUBLIC_INSTITUTIONS.filter((item) => (item.kind === 3) === local).flatMap((item) => { const v = measure.value(item); return v === null ? [] : [v]; }).sort((a, b) => b - a),
    ] as const),
  ),
);

export interface NotableFact { id: string; figure: string; text: string; rank: string }
/** 순위를 셀 때 견준 곳 — 이 사이트가 자세한 공시를 옮겨 둔 기관(그 밖의 기관도 알리오에는 공시가 있다) */
export const notableGroup = (item: PublicInstitution) => (item.kind === 3 ? `지방공기업 ${PUBLIC_INSTITUTIONS.filter((other) => other.kind === 3).length}곳` : `공공기관 ${PUBLIC_INSTITUTIONS.filter((other) => other.kind !== 3).length}곳`);
/** 이보다 가운데에 가까운 순위는 적지 않고 가운데 값과 견준다 */
const EDGE = 0.3;

/** 이 기관이 다른 곳과 가장 다른 점 셋 — 순위가 끝에 가까운 것부터 */
export function publicInstitutionNotable(item: PublicInstitution, count = 3): NotableFact[] {
  const local = item.kind === 3;
  return MEASURES.flatMap((measure, order) => {
    const value = measure.value(item);
    const all = measured.get(`${measure.id}:${local}`)!;
    if (value === null || all.length < 20) return [];
    const top = all.indexOf(value) + 1;
    const bottom = all.length - all.lastIndexOf(value);
    const high = top <= bottom;
    const rank = high ? top : bottom;
    const edge = rank / all.length;
    const place = edge <= EDGE
      ? measure.place?.(value, all, rank) ?? `${all.length}곳 가운데 ${rank === 1 ? "가장" : `${rank}번째로`} ${high ? measure.most : measure.least}.`
      : `${all.length}곳의 가운데 값은 ${measure.figure(all[Math.floor(all.length / 2)], item)}입니다.`;
    return [{ id: measure.id, order, edge, figure: measure.figure(value, item), text: measure.text(value, item), rank: place }];
  })
    .sort((a, b) => a.edge - b.edge || a.order - b.order)
    .slice(0, count)
    .map(({ id, figure, text, rank }) => ({ id, figure, text, rank }));
}
