// src/lib/salary-data/dartReport.ts
//
// DART 공시 평균연봉 리포트 집계 — 단일 소스 (서버 전용).
// ★dartDisclosed(약 1.3MB)를 import 하므로 클라이언트 컴포넌트에서 절대
//   import 금지 (서버 컴포넌트·sitemap·registry 전용).
// 리포트 제목·본문이 회사 수를 공유하도록 카운트를 여기서 파생
// (entrySalaryReport.ts 패턴 — 제목 413 vs 본문 402 불일치 사고 방지).
//
// 집계 원칙:
// - 랭킹은 fiscalYear 2025(직전 사업연도) 단일 기준 — 연도 혼합 랭킹 금지.
// - 두 집계 방식 간 괴리 >10% 회사는 랭킹에서 제외 (2026-09-25 A19 — 종전 V4 플래그 >30%).
//   회사 카드 통계는 종전 모수(플래그만 제외) 유지 — dartRankingGuards.ts 참조.
// - 업종 평균은 직원 수 가중(= 급여총액 합산 ÷ 인원 합산과 동치) — 소기업
//   평균의 왜곡 방지.

import { dartDisclosed, DART_DATA_DATE, type DartDisclosedEntry } from "@/data/dart/dartDisclosed";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { mapKsicToIndustry } from "@/data/dart/ksicToIndustry";
import { getIndustryMeta } from "./industryTaxonomy";
import { companyRepository } from "./CompanyRepository";
import { listedCohortStockCodes, resolveCompanyRouteId } from "./dartLite";
import {
  DART_FISCAL_YEAR,
  DART_PREV_FISCAL_YEAR,
  decodeDartName,
  passesRankingDivergence,
  RANKING_DIVERGENCE_MAX_PCT,
  RANKING_METHOD_REVISED_DATE,
} from "./dartRankingGuards";
import { CARD_YOY_CONFLICT_CORPS, comparableHistory } from "./dartHistoryGuards";

/** corpCode → 사이트 회사 id 역매핑 (TOP 100 표의 내부 링크용) */
const companyIdByCorp = new Map<string, string>();
for (const [id, entry] of Object.entries(corpCodeMap)) {
  // 동일 corpCode 중복 id(ktg/ktng 등)는 첫 번째만
  if (!companyIdByCorp.has(entry.corpCode)) companyIdByCorp.set(entry.corpCode, id);
}

export interface DartRankRow {
  rank: number;
  corpCode: string;
  nameKo: string;
  /** /salary-db/{id} 페이지가 있으면 내부 링크 */
  companyId?: string;
  /** 종목코드 — companyId 없는 행의 /salary-db/listed/{stockCode} 링크용 (코호트 등재 시만) */
  stockCode: string;
  avgSalaryManwon: number;
  employeeCount: number;
  avgTenureYears?: number;
  industryId: string;
  industryKo: string;
  listed: boolean;
}

// 기본 모수: 2025 사업연도 + 플래그 없음 — 회사 카드 통계(dartCompanyStatsById)·밴드 표 전용.
// (카드의 순위 배지·이력 표는 광고 위 높이와 묶여 있어 종전 모수 유지 — dartRankingGuards 참조)
const eligible = dartDisclosed.filter(
  (d) => d.fiscalYear === DART_FISCAL_YEAR && !(d.flags && d.flags.length)
);

// 순위 모수: + 두 집계 방식 괴리 10% 이하 (A19, 2026-09-25 — 종전 30% 플래그만)
// TOP100 표·CSV/JSON·업종 집계·리포트 통계(회사 수)가 이 모수를 쓴다.
const rankEligible = eligible.filter(passesRankingDivergence);

function toRow(d: DartDisclosedEntry, rank: number): DartRankRow {
  const industryId = mapKsicToIndustry(d.ksicCode);
  return {
    rank,
    corpCode: d.corpCode,
    nameKo: decodeDartName(d.corpNameKo),
    // 실재 라우트로 해석 — 이 값이 /insights TOP100 표·CSV·JSON 의 링크가 된다.
    companyId: resolveCompanyRouteId(companyIdByCorp.get(d.corpCode), d.corpNameKo) ?? undefined,
    stockCode: d.stockCode,
    avgSalaryManwon: d.avgSalaryManwonRaw,
    employeeCount: d.employeeCount,
    avgTenureYears: d.avgTenureYears,
    industryId,
    industryKo: getIndustryMeta(industryId).ko,
    listed: d.stockCode !== "",
  };
}

/** TOP 100 — 평균연봉 내림차순 */
export const dartTop100: DartRankRow[] = [...rankEligible]
  .sort((a, b) => b.avgSalaryManwonRaw - a.avgSalaryManwonRaw)
  .slice(0, 100)
  .map((d, i) => toRow(d, i + 1));

/**
 * 회사 카드 TOP100 배지 노출 가드 (2026-09-25 — 광고 위치 변경 금지 창 9/21~10/5 대응).
 * 10% 기준 전환으로 TOP100 에 새로 든 회사(하이트진로·에이비엘바이오·LG유플러스·삼성물산 등)는
 * 카드에 배지 줄이 새로 생겨 GuideMidAd 위 높이가 늘어난다. 종전 기준(30% 플래그만)에서도
 * TOP100 이던 corp 에만 카드 배지를 단다 — 리포트 표 자체는 새 기준 그대로.
 * ★운영자 결정(2026-10-05): 10/6 가드 제거는 하지 않음 — 제거하면 신규 진입 4개사(하이트진로·에이비엘바이오·LG유플러스·삼성물산) 회사 카드에 배지 줄이 생겨 GuideMidAd 가 내려가므로, 운영자 승인과 가드된 실측 스윕 뒤에만 제거한다 (회사 page.tsx 한 곳).
 */
export const dartTop100CardBadgeCorps: ReadonlySet<string> = new Set(
  [...eligible]
    .sort((a, b) => b.avgSalaryManwonRaw - a.avgSalaryManwonRaw)
    .slice(0, 100)
    .map((d) => d.corpCode)
);

/** 업종별 집계 (회사 10곳 이상 업종, 직원 수 가중 평균) */
export interface DartIndustryRow {
  industryId: string;
  industryKo: string;
  companyCount: number;
  totalEmployees: number;
  /** 직원 수 가중 평균연봉 (만원) */
  weightedAvgManwon: number;
  /** 업종 내 최고 연봉 회사 */
  topCompany: { nameKo: string; avgSalaryManwon: number; companyId?: string };
}

export const DART_INDUSTRY_MIN_COMPANIES = 10;

export const dartIndustryRows: DartIndustryRow[] = (() => {
  const groups = new Map<string, DartDisclosedEntry[]>();
  for (const d of rankEligible) {
    const id = mapKsicToIndustry(d.ksicCode);
    if (id === "etc") continue;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id)!.push(d);
  }
  const rows: DartIndustryRow[] = [];
  for (const [industryId, list] of groups) {
    if (list.length < DART_INDUSTRY_MIN_COMPANIES) continue;
    const totalEmployees = list.reduce((s, d) => s + d.employeeCount, 0);
    const weighted =
      list.reduce((s, d) => s + d.avgSalaryManwonRaw * d.employeeCount, 0) / totalEmployees;
    const top = [...list].sort((a, b) => b.avgSalaryManwonRaw - a.avgSalaryManwonRaw)[0];
    rows.push({
      industryId,
      industryKo: getIndustryMeta(industryId).ko,
      companyCount: list.length,
      totalEmployees,
      weightedAvgManwon: Math.round(weighted),
      topCompany: {
        nameKo: decodeDartName(top.corpNameKo),
        avgSalaryManwon: top.avgSalaryManwonRaw,
        companyId:
          resolveCompanyRouteId(companyIdByCorp.get(top.corpCode), top.corpNameKo) ??
          undefined,
      },
    });
  }
  return rows.sort((a, b) => b.weightedAvgManwon - a.weightedAvgManwon);
})();

// ── DART 증강 팩 (2026-08-30, 성장 제안 ①) — 회사 페이지 배지·그리드 밴드 표 ──

// 종목코드가 있는 공시기업 전수 (FY2025·무플래그) — 순위 컨텍스트·밴드 표 모수.
// 상장사만은 아니다: OpenDART 의 법인구분이 '기타'인 비상장 제출사 107곳(은행·증권 자회사 등)이 옛 종목코드로 들어 있어 화면에는 '공시 N곳'이라고 쓴다(2026-12-25).
const listedEligible = eligible.filter((d) => d.stockCode !== "");
const listedBySalaryDesc = [...listedEligible].sort(
  (a, b) => b.avgSalaryManwonRaw - a.avgSalaryManwonRaw
);
const listedRankByCorp = new Map<string, number>();
listedBySalaryDesc.forEach((d, i) => listedRankByCorp.set(d.corpCode, i + 1));

/** 인상률 배지 제외 가드 — 직원 수 ±30% 초과 변동(합병·분할 왜곡) */
const YOY_EMPLOYEE_CHANGE_MAX = 0.3;

export interface DartCompanyStats {
  /** DART 공시 평균연봉 (만원, FY2025) — 수기 disclosed 와 괴리 검사용 */
  dartSalaryManwon: number;
  /** dartSalaryManwon 의 사업연도·직원 수 — 공시 1인평균 기준(reported) 카드는 이 산정치를
   *  이력 표 첫 행으로 올려 전년 대비 배지의 두 값을 모두 보여 준다 (A19 리뷰 정정, 2026-09-25) */
  fiscalYear: string;
  employeeCount: number;
  /** 전년(FY2024) 대비 인상률 % (소수 1자리) — 직원 수 급변·전년 집계 괴리로 비교할 수 없으면 null */
  yoyPct: number | null;
  prevSalaryManwon: number | null;
  /** 종목코드가 있는 공시기업 중 평균연봉 순위 — 종목코드가 없으면 null */
  listedRank: number | null;
  listedTotal: number;
  /** 과년도 공시 이력 (최신 우선 — 현행 값과 비교할 수 있는 연도만) */
  history?: { fiscalYear: string; avgSalaryManwonRaw: number; employeeCount: number }[];
}

/** /salary-db/[id] 회사 id → DART 파생 통계. 클라 번들 반입 금지 (서버 전용) */
export const dartCompanyStatsById: Map<string, DartCompanyStats> = (() => {
  const map = new Map<string, DartCompanyStats>();
  for (const d of eligible) {
    // 생존 id 로 승계 — 미해석 시 해당 회사 상세 페이지가 DART 통계 블록을
    // 통째로 잃는다(중복 한글명으로 dedupe 된 15곳).
    const companyId = resolveCompanyRouteId(companyIdByCorp.get(d.corpCode), d.corpNameKo);
    if (!companyId || map.has(companyId)) continue;
    const history = CARD_YOY_CONFLICT_CORPS.has(d.corpCode) ? [] : comparableHistory(d);
    const prev = history.find((h) => h.fiscalYear === DART_PREV_FISCAL_YEAR);
    let yoyPct: number | null = null;
    let prevSalaryManwon: number | null = null;
    if (prev && prev.avgSalaryManwonRaw > 0 && prev.employeeCount > 0) {
      const empChange = Math.abs(d.employeeCount - prev.employeeCount) / prev.employeeCount;
      if (empChange <= YOY_EMPLOYEE_CHANGE_MAX) {
        yoyPct =
          Math.round(
            ((d.avgSalaryManwonRaw - prev.avgSalaryManwonRaw) / prev.avgSalaryManwonRaw) * 1000
          ) / 10;
        prevSalaryManwon = prev.avgSalaryManwonRaw;
      }
    }
    // 1인평균 기준(reported) 카드는 표 첫 행에 현행 연도를 올리고 이력 수만큼만 그려 이력의 마지막 해가
    // 보이지 않는다(disclosedHistoryRows). 그 마지막 해만 어긋난 회사는 이력을 그대로 넘긴다 — 자르면
    // 어긋난 해가 아니라 전년 행이 표에서 사라진다 (하이브·에코프로 등).
    const keepsLastRow =
      history.length > 0 &&
      history.length + 1 === d.history?.length &&
      companyRepository.getById(companyId)?.disclosed?.basis === "reported";
    const cardHistory = keepsLastRow ? d.history! : history;
    map.set(companyId, {
      dartSalaryManwon: d.avgSalaryManwonRaw,
      fiscalYear: d.fiscalYear,
      employeeCount: d.employeeCount,
      yoyPct,
      prevSalaryManwon,
      listedRank: listedRankByCorp.get(d.corpCode) ?? null,
      listedTotal: listedEligible.length,
      ...(cardHistory.length ? { history: cardHistory } : {}),
    });
  }
  return map;
})();

export interface ListedBandRow {
  nameKo: string;
  stockCode: string;
  /** 상세 프로필 > lite(코호트 등재 시만 — 밖은 404) > null */
  href: string | null;
  avgSalaryManwon: number;
  employeeCount: number;
  industryKo: string;
}

/**
 * 해당 연봉(원) ±5%(3곳 미만 시 ±8% 폴백) 구간의 공시 평균연봉 상장사.
 * /salary/[amount]·/monthly/[amount] 그리드의 준중복 해소 + lite 내부링크용.
 * 3곳 미만이면 빈 배열 — 소비처는 섹션 자체를 미렌더 (thin 방지).
 */
export function getListedBySalaryBand(annualWon: number, limit = 10): ListedBandRow[] {
  const manwon = annualWon / 10000;
  if (manwon <= 0) return [];
  const pick = (pct: number) =>
    listedEligible.filter(
      (d) => Math.abs(d.avgSalaryManwonRaw - manwon) / manwon <= pct
    );
  let pool = pick(0.05);
  if (pool.length < 3) pool = pick(0.08);
  if (pool.length < 3) return [];
  return pool
    .sort(
      (a, b) =>
        Math.abs(a.avgSalaryManwonRaw - manwon) - Math.abs(b.avgSalaryManwonRaw - manwon)
    )
    .slice(0, limit)
    .map((d) => {
      // 실재 라우트로 해석 — corpCodeMap id 중 15곳은 dedupe 로 페이지가 없다.
      const companyId = resolveCompanyRouteId(
        companyIdByCorp.get(d.corpCode),
        d.corpNameKo
      );
      const industryId = mapKsicToIndustry(d.ksicCode);
      return {
        nameKo: decodeDartName(d.corpNameKo),
        stockCode: d.stockCode,
        href: companyId
          ? `/salary-db/${companyId}`
          : listedCohortStockCodes.has(d.stockCode)
            ? `/salary-db/listed/${d.stockCode}`
            : null,
        avgSalaryManwon: d.avgSalaryManwonRaw,
        employeeCount: d.employeeCount,
        industryKo: getIndustryMeta(industryId).ko,
      };
    });
}

/** 전체 통계 */
export const dartReportStats = (() => {
  const totalEmployees = rankEligible.reduce((s, d) => s + d.employeeCount, 0);
  const weightedAvg =
    rankEligible.reduce((s, d) => s + d.avgSalaryManwonRaw * d.employeeCount, 0) /
    Math.max(1, totalEmployees);
  const sorted = [...rankEligible].sort((a, b) => a.avgSalaryManwonRaw - b.avgSalaryManwonRaw);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1
      ? sorted[mid].avgSalaryManwonRaw
      : Math.round((sorted[mid - 1].avgSalaryManwonRaw + sorted[mid].avgSalaryManwonRaw) / 2);
  return {
    companyCount: rankEligible.length,
    /** 괴리 10% 초과로 순위에서 뺀 회사 수 — 방법론·정정 메모 표기용 (A19) */
    divergenceExcludedCount: eligible.length - rankEligible.length,
    divergenceMaxPct: RANKING_DIVERGENCE_MAX_PCT,
    methodRevisedDate: RANKING_METHOD_REVISED_DATE,
    totalEmployees,
    weightedAvgManwon: Math.round(weightedAvg),
    medianManwon: median,
    rankYear: DART_FISCAL_YEAR,
    dataDate: DART_DATA_DATE,
    /** 검증 통과 전체(연도 무관) — 방법론 표기용 */
    allValidCount: dartDisclosed.length,
  };
})();
