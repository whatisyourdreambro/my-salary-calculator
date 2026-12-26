// src/lib/salary-data/industryRankingText.ts
//
// 업종 순위 쪽(/salary-db/listed/industry/[industryId])의 제목·설명·첫 문단·질문답 문구 (2026-12-26). 본 쪽과 광고 아래 블록이 함께 쓴다.
// 평균연봉은 사업보고서 값이고, 신입은 그 값으로 어림한 것(careerEstimate)이다. 어림한 값에는 늘 '약'이나 '어림'을 붙이고 두 가지를 한 숫자처럼 말하지 않는다.
// ★ 서버 전용 — 공시 자료를 읽는다.
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { dartDisclosed, type DartDisclosedEntry } from "@/data/dart/dartDisclosed";
import { josa, josaParticle } from "@/lib/josa";
import { formatManwonKorean, formatManwonRange } from "@/lib/manwonFormat";
import { ENTRY_FIT, isHoldingCompany } from "./careerEstimate";
import {
  dartCompanyId,
  DART_RANKING_YEAR,
  industryRankings,
  RANK_ROWS_CAP,
  type IndustryRanking,
  type RankingRow,
} from "./dartRanking";
import {
  DART_FISCAL_YEAR,
  decodeDartName,
  passesRankingDivergence,
  RANKING_DIVERGENCE_MAX_PCT,
  RANKING_METHOD_REVISED_DATE,
} from "./dartRankingGuards";
import { companyPageEntry, confirmedByIndustry, confirmedEntries, entryEstimate, rowName } from "./entryPay";
import { INDUSTRY_WORDS, type IndustryWord } from "./industryWords";

const won = formatManwonKorean;
const count = (n: number) => n.toLocaleString("ko-KR");

/** 1위 회사의 직원이 이보다 적으면 큰 회사 가운데 1위를 따로 답한다 — 몇십 명인 회사는 몇 사람의 스톡옵션으로도 평균이 크게 오른다 */
const BIG_EMPLOYEES = 500;
/** 회사 쪽의 신입 금액이 어림과 이만큼(비율) 넘게 다르면 광고 아래에서 알린다 */
const PAGE_ENTRY_GAP = 0.15;

export interface EntryRow {
  row: RankingRow;
  /** 신입 어림(만원) */
  manwon: number;
}

export interface IndustryView {
  ranking: IndustryRanking;
  info: IndustryWord;
  path: string;
  /** 표의 1위 */
  top: RankingRow;
  /** 첫 문장에서 1위라고 답할 회사 — 표의 1위. 치는 말이 focus 의 회사만 뜻하면(자동차 부품사) 그 1위 */
  first: RankingRow;
  /** 첫 문장에 이어 적는 또 하나의 1위 — 완성차까지 넣은 1위(자동차 부품사), 지주회사를 뺀 1위(철강회사) */
  also: { phrase: string; row: RankingRow } | null;
  /** 1위가 본사만 있는 지주회사인데 업종 이름에는 지주회사가 없다 — 이름 앞에 '지주회사'라고 적는다 */
  holdingFirst: boolean;
  /** 1위와 따로 답할 회사 — 치는 말에 맞는 회사(focus) 또는 직원 500명 이상 가운데 1위. 1위와 같거나 also 가 있으면 null */
  second: { label: string; row: RankingRow } | null;
  /** 신입을 어림할 수 있는 모든 회사 — 어림이 높은 순서 */
  entries: readonly EntryRow[];
  entryMedian: number;
}

export function industryView(ranking: IndustryRanking): IndustryView {
  const info = INDUSTRY_WORDS[ranking.industryId];
  const [top] = ranking.allRows;
  const focusRow = info.focus && ranking.allRows.find((row) => row.ksicCode?.startsWith(info.focus!.ksic));
  const holdingTop = isHoldingCompany(top) && !info.word.includes("지주회사");
  const operating = holdingTop ? ranking.allRows.find((row) => !isHoldingCompany(row)) : undefined;
  let first = top;
  let also: IndustryView["also"] = null;
  if (info.focusFirst && focusRow && focusRow !== top) {
    first = focusRow;
    also = { phrase: info.focusFirst, row: top };
  } else if (operating && operating.employeeCount >= BIG_EMPLOYEES) {
    also = { phrase: "지주회사를 빼면", row: operating };
  }
  const secondRow = info.focus ? focusRow : ranking.allRows.find((row) => row.employeeCount >= BIG_EMPLOYEES);
  const entries = ranking.allRows.flatMap((row) => {
    const manwon = entryEstimate(row);
    return manwon === null ? [] : [{ row, manwon }];
  });
  const mid = Math.floor(entries.length / 2);
  const median = entries.length % 2 ? entries[mid].manwon : (entries[mid - 1].manwon + entries[mid].manwon) / 2;
  return {
    ranking,
    info,
    path: `/salary-db/listed/industry/${ranking.industryId}`,
    top,
    first,
    also,
    holdingFirst: holdingTop && !also,
    second:
      !also && secondRow && secondRow !== top
        ? { label: info.focus ? josa(info.focus.label, "은/는") : `직원 ${BIG_EMPLOYEES}명 이상은`, row: secondRow }
        : null,
    entries,
    entryMedian: Math.round(median / 100) * 100,
  };
}

const entryRange = ({ entries }: IndustryView) => formatManwonRange(entries[entries.length - 1].manwon, entries[0].manwon);

const priced = (row: RankingRow) => `${rowName(row)}(${won(row.avgSalaryManwon)})`;
/** '현대모비스(1억 3,312만원), 완성차까지 넣으면 기아(1억 3,372만원)' — 첫 문장과 인용문이 함께 쓴다 */
export const firstPlace = ({ first, also, holdingFirst }: IndustryView) =>
  `${holdingFirst ? "지주회사 " : ""}${priced(first)}${also ? `, ${also.phrase} ${priced(also.row)}` : ""}`;
/** 목록을 부르는 말 — 인용문에서 '자동차 부품사 105곳의 1위는 기아'처럼 틀린 말이 되지 않게 한다 */
export const listName = ({ info, ranking }: IndustryView) =>
  `${info.subject ?? info.word} ${ranking.companyCount}곳${info.without ? `(${info.without} 제외)` : ""}`;

export const industryTitle = ({ info, ranking }: IndustryView) =>
  `${info.word} 연봉 순위 ${CURRENT_RATES_YEAR} — ${ranking.companyCount}곳 평균연봉과 신입 어림`;

export function industryDescription(view: IndustryView): string {
  const { info, ranking, first, also } = view;
  const place = [
    info.subject && `${info.subject} `,
    `1위 ${rowName(first)} ${won(first.avgSalaryManwon)}`,
    also && `(${also.phrase} ${rowName(also.row)} ${won(also.row.avgSalaryManwon)})`,
    info.without && `(${info.without} 제외)`,
  ]
    .filter(Boolean)
    .join("");
  // 검색어 '상장사'는 검색 설명 전용 — 화면 글은 '공시기업'과 상장 여부 단서를 쓴다 (591d437de/SEO-04)
  return `${DART_RANKING_YEAR}년 사업보고서로 본 ${info.word} 연봉 순위입니다. ${place}, 중간값 ${won(ranking.medianManwon)}, 신입은 약 ${entryRange(view)}으로 어림됩니다. 상장사 ${ranking.companyCount}곳의 평균연봉과 ${also ? "신입 어림을" : "신입 초봉 어림, 직원 수, 평균 근속을"} 견줬습니다.`;
}

/** 첫 문단 — 첫 광고 위라 종전 문단보다 줄이 늘면 안 된다(320~1442px 에서 재어 확인) */
export function industryLead(view: IndustryView): string {
  const { info, ranking, also, second } = view;
  return [
    `${DART_RANKING_YEAR}년 ${info.subject ?? info.word} 평균연봉 1위는 ${firstPlace(view)}${also ? "입니다." : "이고"} ${ranking.companyCount}곳의 중간값은 ${won(ranking.medianManwon)}, 신입 어림은 약 ${entryRange(view)}입니다.`,
    second && `${second.label} ${priced(second.row)}${josaParticle(rowName(second.row), "이/가")} 1위입니다.`,
    info.scope,
  ]
    .filter(Boolean)
    .join(" ");
}

export interface Faq {
  question: string;
  answer: string;
}

const dartByName = new Map<string, DartDisclosedEntry>();
for (const d of dartDisclosed) if (d.fiscalYear === DART_FISCAL_YEAR) dartByName.set(decodeDartName(d.corpNameKo), d);

const industryIdByCorp = new Map(industryRankings.flatMap((r) => r.allRows.map((row) => [row.corpCode, r.industryId] as const)));

/** 순위에 없는 회사가 어디에 있는지 — ranked 다른 업종 순위 · diverged 두 집계가 달라 뺌 · unlisted 상장사가 아님 · none 업종 순위를 만들지 않은 업종 */
export interface Elsewhere {
  kind: "ranked" | "diverged" | "unlisted" | "none";
  name: string;
  /** 2025년 평균연봉(만원). diverged 와 두 집계가 다른 비상장 회사는 회사가 적은 1인 평균 급여 */
  manwon: number;
  industryId?: string;
}

export function elsewhereOf(name: string): Elsewhere | null {
  const d = dartByName.get(name);
  if (!d) return null;
  const shown = rowName({ companyId: dartCompanyId(d), nameKo: name });
  const steady = !d.flags?.length && passesRankingDivergence(d);
  const manwon = steady ? d.avgSalaryManwonRaw : Math.round(d.reportedAvgManwonRaw ?? d.avgSalaryManwonRaw);
  if (!d.stockCode) return { kind: "unlisted", name: shown, manwon };
  if (!steady) return { kind: "diverged", name: shown, manwon };
  const industryId = industryIdByCorp.get(d.corpCode);
  return industryId ? { kind: "ranked", name: shown, manwon, industryId } : { kind: "none", name: shown, manwon };
}

function elsewhereSentences(info: IndustryWord): string[] {
  const places = info.elsewhere.map(elsewhereOf).filter((place): place is Elsewhere => place !== null);
  const of = (kind: Elsewhere["kind"]) => places.filter((place) => place.kind === kind);
  const named = (list: Elsewhere[]) => josa(list.map((place) => place.name).join("·"), "은/는");
  const pricedList = (list: Elsewhere[]) =>
    `${list.map((place) => `${place.name}(${won(place.manwon)})`).join("·")}${josaParticle(list[list.length - 1].name, "은/는")}`;
  const groups = [...new Set(of("ranked").map((place) => place.industryId!))].map(
    (id) => `${named(of("ranked").filter((place) => place.industryId === id))} ${INDUSTRY_WORDS[id].word}`,
  );
  return [
    ...(info.missing ? [info.missing] : []),
    ...(groups.length ? [`${groups.join(", ")} 순위에 있습니다.`] : []),
    ...(of("none").length ? [`${pricedList(of("none"))} 순위를 따로 만들지 않은 업종에 있습니다.`] : []),
    ...(of("diverged").length
      ? [`${pricedList(of("diverged"))} 회사가 적은 1인 평균 급여(괄호 안)와 급여총액을 직원 수로 나눈 값이 ${RANKING_DIVERGENCE_MAX_PCT}% 넘게 달라 뺐습니다.`]
      : []),
    ...(of("unlisted").length ? [`${pricedList(of("unlisted"))} 상장사가 아니라서 뺐습니다(괄호 안은 ${DART_RANKING_YEAR}년 평균 급여).`] : []),
  ];
}

export function industryFaq(view: IndustryView): Faq[] {
  const { info, ranking } = view;
  const confirmed = confirmedByIndustry.get(ranking.industryId) ?? [];
  return [
    {
      question: `${info.word} 신입 초봉은 얼마인가요?`,
      answer: [
        `공시 평균연봉으로 어림하면 첫해 약 ${entryRange(view)}이고 중간값은 약 ${won(view.entryMedian)}입니다(성과급 포함, ${DART_RANKING_YEAR}년 사업보고서).`,
        `사업보고서에는 신입 초봉이 없어 어림한 값이고, 평균 ${ENTRY_FIT.meanErrorPct}% 빗나갑니다.`,
        confirmed.length > 0 &&
          `초봉이 확인된 곳의 첫해 금액은 ${confirmed.slice(0, 5).map((entry) => `${entry.name} ${won(entry.manwon)}(${entry.year}년)`).join(", ")}입니다.`,
        "실제 금액은 채용 공고와 근로계약서로 확인하세요.",
      ]
        .filter(Boolean)
        .join(" "),
    },
    {
      question: `${info.word} 연봉 순위는 어떻게 정했나요?`,
      answer: `금융감독원 전자공시(DART)에 올라온 ${DART_RANKING_YEAR} 사업연도 사업보고서의 「직원 등의 현황」에서 연간 급여총액을 직원 수로 나눴습니다(등기임원 제외). 신입 초봉이 아니라 모든 직원의 평균입니다. 직원 ${count(ranking.totalEmployees)}명의 1인 평균은 ${won(ranking.weightedAvgManwon)}, 회사 ${ranking.companyCount}곳의 중간값은 ${won(ranking.medianManwon)}입니다. 회사가 적은 1인 평균 급여와 ${RANKING_DIVERGENCE_MAX_PCT}% 넘게 다른 회사는 뺐습니다(${RANKING_METHOD_REVISED_DATE} 정정, 종전 30%).`,
    },
    {
      question: `우리 회사가 ${info.word} 순위에 없는 까닭은 무엇인가요?`,
      answer: [
        "업종은 사업보고서의 업종 코드로 나눴습니다.",
        ...elsewhereSentences(info),
        ranking.companyCount > RANK_ROWS_CAP && `표에는 ${ranking.companyCount}곳 가운데 평균연봉이 높은 ${RANK_ROWS_CAP}곳만 실었습니다.`,
        "사업보고서를 내지 않는 회사도 빠져 있습니다.",
      ]
        .filter(Boolean)
        .join(" "),
    },
  ];
}

/** 자세한 회사 쪽의 신입 금액이 이 어림과 크게 다른 회사 — 평균연봉이 높은 다섯 곳까지. 초봉이 확인된 회사는 따로 싣는다 */
export function pageEntryGaps(view: IndustryView): { name: string; manwon: number }[] {
  return view.entries
    .flatMap(({ row, manwon }) => {
      const page = row.companyId && !confirmedEntries.has(row.companyId) ? companyPageEntry(row.companyId) : null;
      return page && Math.abs(page / manwon - 1) >= PAGE_ENTRY_GAP ? [{ name: rowName(row), manwon: page }] : [];
    })
    .slice(0, 5);
}
