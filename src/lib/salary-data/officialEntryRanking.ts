// src/lib/salary-data/officialEntryRanking.ts
//
// 신입 초봉 순위 쪽(/new-employee-salary-2026)이 쓰는 묶음과 글 (2026-12-26). 자료는 officialEntryPay.ts 한 곳이다.
// ★ 서버 전용 — 회사 쪽 주소를 고르려고 공시 자료(dartLite)를 읽는다.
//
// 묶는 법
//   1) 순위 rankedEntries: 연봉이나 월급을 금액으로 적은 곳만. ENTRY_RANK_FROM 보다 앞선 해와 생산직·공무직은 뺀다.
//      금액이 같으면 같은 순위다. '연봉 총액 순위'라고 쓰지 않는다 — 기본급인지 총액인지 적지 않은 곳이 대부분이다.
//   2) 따로 olderEntries: 금액은 적었지만 해가 지났거나(2023년 모집요강) 직군이 다른 곳
//   3) 따로 basisGroups: 최저임금 비율·시급·기본급만 적은 곳. 바꾼 금액이 실제 연봉과 다를 수 있어 순위를 매기지 않는다.
// '회사가 직접 밝힌 N곳'(statedCompanyCount)에는 보도로만 알려진 곳을 넣지 않는다.
import { officialEntryRows, type OfficialEntryRow } from "@/data/officialEntryPay";
import { getListedByStockCode } from "./dartLite";

/** 순위에 넣는 가장 이른 해 */
export const ENTRY_RANK_FROM = 2025;
/** 첫 광고 위 표에 보이는 줄 수 */
export const ENTRY_TOP_ROWS = 12;

export type RankedEntry = OfficialEntryRow & { rank: number };

const won = (manwon: number) => manwon.toLocaleString("ko-KR");
const isRanked = (row: OfficialEntryRow) => row.use === "amount" && row.year >= ENTRY_RANK_FROM && row.level !== "field";
const companiesOf = (rows: readonly OfficialEntryRow[]) => new Set(rows.map((row) => row.company));

/** 자료가 이미 금액이 높은 순서다. 금액이 같으면 앞줄과 같은 순위 */
export const rankedEntries: readonly RankedEntry[] = officialEntryRows
  .filter(isRanked)
  .map((row, _index, rows) => ({ ...row, rank: rows.findIndex((other) => other.manwon === row.manwon) + 1 }));

export const olderEntries: readonly OfficialEntryRow[] = officialEntryRows.filter((row) => row.use === "amount" && !isRanked(row));

/** 같은 그룹 보고서에 같은 표를 싣는 네 곳 — 직급마다 한 줄로 묶는다(값이 모두 같은지 시험이 본다) */
export const SAMYANG_COMPANIES: readonly string[] = ["삼양사", "삼양홀딩스", "삼양패키징", "삼양바이오팜"];

export interface BasisGroup {
  name: string;
  /** 한 회사면 한 줄, 삼양 네 곳처럼 값이 같으면 여러 줄 */
  rows: readonly OfficialEntryRow[];
}

export const basisGroups: readonly BasisGroup[] = officialEntryRows
  .filter((row) => row.use === "basis")
  .reduce<{ name: string; rows: OfficialEntryRow[] }[]>((groups, row) => {
    const samyang = SAMYANG_COMPANIES.includes(row.company);
    const same = samyang && groups.find((group) => SAMYANG_COMPANIES.includes(group.rows[0].company) && group.rows[0].unit === row.unit);
    if (same) same.rows.push(row);
    else groups.push({ name: samyang ? `삼양그룹 ${SAMYANG_COMPANIES.length}곳` : row.company, rows: [row] });
    return groups;
  }, []);

/** 회사가 보고서나 모집요강에 직접 적은 곳의 수 */
export const statedCompanyCount = companiesOf(officialEntryRows.filter((row) => row.source.type !== "press")).size;
/** 보도로만 알려진 곳 — 표에는 있지만 위 수에는 넣지 않는다 */
export const pressOnlyCompanies: readonly string[] = [...companiesOf(officialEntryRows)].filter((name) =>
  officialEntryRows.every((row) => row.company !== name || row.source.type === "press"),
);

export const rankedCompanyCount = companiesOf(rankedEntries).size;
/** 순위에 든 금액의 가운데 값(만원) — 10만원 단위 */
export const rankedMedianManwon = (() => {
  const sorted = rankedEntries.map((row) => row.manwon).sort((a, b) => a - b);
  const middle = sorted.length / 2;
  const median = Number.isInteger(middle) ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[Math.floor(middle)];
  return Math.round(median / 10) * 10;
})();
/** 순위에 든 금액의 해 — '2025~2026년' */
export const rankedYears = (() => {
  const years = rankedEntries.map((row) => row.year);
  const [from, to] = [Math.min(...years), Math.max(...years)];
  return from === to ? `${from}년` : `${from}~${to}년`;
})();

/** 회사 이름과 구분 — '교보증권(5급)' */
export const entryName = (row: OfficialEntryRow): string => (row.unit ? `${row.company}(${row.unit})` : row.company);

/** 회사 쪽 주소 — 자세한 쪽이 있으면 그 쪽, 없으면 상장사 공시 연봉 쪽, 둘 다 없으면 링크를 걸지 않는다 */
export function entryHref(row: OfficialEntryRow): string | null {
  if (row.siteId) return `/salary-db/${row.siteId}`;
  return row.stock && getListedByStockCode(row.stock) ? `/salary-db/listed/${row.stock}` : null;
}

/** 표에 적는 금액. 비율·시급에서 바꾼 금액과 어림으로 적힌 금액에는 '약'을 붙인다 */
export function entryAmount(row: OfficialEntryRow): string {
  if (row.to) return `${won(row.manwon)}~${won(row.to)}만원`;
  const amount = `${row.approx || row.kind === "ratio" || row.kind === "hourly" ? "약 " : ""}${won(row.manwon)}만원`;
  return row.atLeast ? `${amount} 이상` : amount;
}

/** 남녀 금액이 다른 곳 — '남 5,157·여 4,791만원' */
export const entryByGender = (row: OfficialEntryRow): string | null =>
  row.men !== undefined && row.women !== undefined ? `남 ${won(row.men)}·여 ${won(row.women)}만원` : null;

/** 금액으로 적은 곳의 기준 — '2025년 월급×12' */
export function entryBasis(row: OfficialEntryRow): string {
  const how = row.source.type === "press" ? "보도" : row.source.type === "recruit" ? "모집요강" : row.kind === "monthly" ? "월급×12" : "연봉";
  return `${row.year}년 ${how}`;
}

/** 출처 링크에 보이는 글과, 화면 낭독기가 읽는 이름 */
export function entrySource(row: OfficialEntryRow): { text: string; name: string } {
  const { type, title, page, date } = row.source;
  const text = type === "report" ? `보고서 ${page}쪽` : type === "recruit" ? "모집요강" : "기사";
  return { text, name: `${entryName(row)} 출처: ${text}, ${title}(${date})` };
}

/** 첫 문장과 검색 설명이 함께 쓰는 1~3위 — 'HL홀딩스 5,556만원, 교보증권(5급) 5,476만원, …' */
export const topEntriesText = (count: number): string =>
  rankedEntries.slice(0, count).map((row) => `${entryName(row)} ${entryAmount(row)}`).join(", ");
