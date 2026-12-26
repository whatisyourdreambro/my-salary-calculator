// src/lib/salary-data/bigCompanyRanking.ts
//
// 대기업 연봉 순위(/salary-db/ranking) — 직원 1,000명 이상 공시기업의 평균연봉 100위 (2026-12-26). ★ 서버 전용 — 공시 자료를 읽는다.
//
// 모수: 연봉 순위 모수(dartRanking 의 rankedRows — 최근 사업보고서, 두 집계의 차이 10% 이하, 종목코드 있음) 가운데 직원 1,000명 이상.
//   지주회사 본사만 있는 곳은 직원이 이보다 적어 빠진다(시험이 확인한다). 외국 회사의 지주회사(종목코드 9로 시작)도 뺀다.
// 평균연봉은 공시 값이고, 신입은 확인된 초봉이거나 '약'을 붙인 추정이다(entryPay.ts rankingEntry).
import { dartDisclosed, type DartDisclosedEntry } from "@/data/dart/dartDisclosed";
import { dartCompanyId, DART_RANKING_YEAR, rankedRows, type RankingRow } from "./dartRanking";
import { decodeDartName, passesRankingDivergence } from "./dartRankingGuards";
import { rankingEntry, rowName } from "./entryPay";
import { getIndustryMeta } from "./industryTaxonomy";
import { netMonthlyManwon } from "./listedCompanyText";
import { averageTenure, getStaffPayByCorp } from "./staffPay";

export const BIG_MIN_EMPLOYEES = 1_000;
/** 순위에 싣는 회사 수 */
export const BIG_RANK_ROWS = 100;
/** 본 쪽 표의 줄 수 — 나머지는 마지막 광고 아래 */
export const BIG_OPEN_ROWS = 30;

export interface BigCompanyRow {
  rank: number;
  name: string;
  href: string | null;
  companyId: string | null;
  /** 업종 한 마디 */
  industry: string;
  avgSalaryManwon: number;
  /** 신입 첫해 총액 — confirmed 가 아니면 추정이라 '약'을 붙여 보인다 */
  entry: { manwon: number; confirmed: boolean } | null;
  tenureYears?: number;
  /** 평균연봉의 월 실수령액(만원) */
  netManwon: number;
}

/** 업종 코드(KSIC) 앞자리 → 업종 한 마디. 긴 앞자리가 먼저다 */
const KSIC_WORD: Readonly<Record<string, string>> = {
  "11": "주류", "12": "담배", "192": "정유", "20": "화학", "211": "바이오", "212": "제약", "221": "타이어", "233": "시멘트",
  "241": "철강", "242": "비철금속", "252": "방산", "261": "반도체", "262": "전자부품", "264": "전자", "281": "전기장비", "282": "2차전지",
  "2911": "발전설비", "2916": "승강기", "2924": "건설기계", "301": "자동차", "303": "자동차부품", "311": "조선", "313": "방산·항공",
  "319": "철도·방산", "352": "가스", "41": "건설", "46": "종합상사", "50": "해운", "51": "항공", "52": "물류", "582": "소프트웨어",
  "61": "통신", "62": "IT서비스", "63": "플랫폼", "6412": "은행", "64913": "카드", "6499": "지주회사", "6511": "생명보험", "6512": "손해보험",
  "65122": "보증보험",
  "661": "증권", "713": "광고", "721": "엔지니어링",
};

/** 업종 코드가 하는 일과 다른 회사 */
const COMPANY_WORD: Readonly<Record<string, string>> = {
  "samsung-cnt": "건설·상사",
  "samsung-electronics": "반도체·전자",
  "samsung-engineering": "플랜트",
  "hanwha-systems": "방산",
  "posco-dx": "IT서비스",
  "hanon-system": "자동차부품",
  ncsoft: "게임",
  "hd-ksoe": "조선",
};

export function industryWord(row: Pick<RankingRow, "companyId" | "ksicCode" | "industryId">): string {
  const own = row.companyId ? COMPANY_WORD[row.companyId] : undefined;
  if (own) return own;
  const code = row.ksicCode ?? "";
  for (let length = code.length; length >= 2; length--) {
    const word = KSIC_WORD[code.slice(0, length)];
    if (word) return word;
  }
  return getIndustryMeta(row.industryId).ko;
}

const pool = rankedRows.filter((row) => row.employeeCount >= BIG_MIN_EMPLOYEES && !row.stockCode.startsWith("9"));

/** 직원 1,000명 이상 공시기업 수 */
export const bigCompanyCount = pool.length;

export const bigCompanyRows: readonly BigCompanyRow[] = pool.slice(0, BIG_RANK_ROWS).map((row, index) => ({
  rank: index + 1,
  name: rowName(row),
  href: row.href,
  companyId: row.companyId,
  industry: industryWord(row),
  avgSalaryManwon: row.avgSalaryManwon,
  entry: rankingEntry(row),
  tenureYears: averageTenure(row, getStaffPayByCorp(row.corpCode)),
  netManwon: netMonthlyManwon(row.avgSalaryManwon),
}));

export interface AbsentCompany {
  name: string;
  /** 평균연봉(만원) — diverged 는 회사가 적은 1인 평균 급여 */
  manwon: number;
}

const cutoff = bigCompanyRows[bigCompanyRows.length - 1].avgSalaryManwon;
const bigDisclosed = dartDisclosed.filter((d) => d.fiscalYear === DART_RANKING_YEAR && d.employeeCount >= BIG_MIN_EMPLOYEES);
const absent = (list: DartDisclosedEntry[], payOf: (d: DartDisclosedEntry) => number): AbsentCompany[] =>
  list
    .map((d) => ({ name: rowName({ companyId: dartCompanyId(d), nameKo: decodeDartName(d.corpNameKo) }), manwon: Math.round(payOf(d)) }))
    .filter((company) => company.manwon >= cutoff)
    .sort((a, b) => b.manwon - a.manwon);
const steady = (d: DartDisclosedEntry) => !d.flags?.length && passesRankingDivergence(d);

/** 100위 안의 금액이지만 두 집계가 10% 넘게 달라 뺀 공시기업 */
export const divergedBigCompanies = absent(bigDisclosed.filter((d) => d.stockCode && !steady(d)), (d) => d.reportedAvgManwonRaw ?? 0);
/** 100위 안의 금액이지만 상장사가 아니라서 뺀 회사 */
export const unlistedBigCompanies = absent(bigDisclosed.filter((d) => !d.stockCode && steady(d)), (d) => d.avgSalaryManwonRaw);
