// src/lib/salary-data/disclosedPay.ts
//
// 지역·업계 페이지 맨 아래(마지막 광고 아래)의 '공시 평균 급여' 자료 — 새 수치를 만들지 않고 저장소의 공시 값만 모은다.
// ★dartDisclosed(약 1.3MB)를 import 하므로 서버 컴포넌트에서만 쓴다.
//
// 순위 페이지(dartRanking)와 같은 모수 규칙: 2025 사업연도·무플래그·두 집계 방식 괴리 10% 이하.
// 다만 지역은 상장 여부와 무관하게 사업보고서를 낸 회사 전부(발전 공기업·비상장 은행 등 포함)다.

import { dartDisclosed } from "@/data/dart/dartDisclosed";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { regionHeadquarters } from "@/data/dart/regionHeadquarters";
import { getPublicPay } from "@/data/publicPay";
import type { CompanyProfile } from "@/types/company";
import { companyRepository } from "./CompanyRepository";
import { listedCohortStockCodes, resolveCompanyRouteId } from "./dartLite";
import { DART_RANKING_YEAR } from "./dartRanking";
import { passesRankingDivergence } from "./dartRankingGuards";

export interface DisclosedPayRow {
  key: string;
  name: string;
  /** 회사 페이지가 있으면 그 주소, 없으면 null */
  href: string | null;
  /** 만원 — 회사 페이지가 있으면 그 페이지의 공시 평균과 같은 값 */
  avgManwon: number;
  employeeCount: number;
}

export interface RegionDisclosedPay {
  companyCount: number;
  medianManwon: number;
  /** 직원 수 내림차순 */
  largestEmployers: DisclosedPayRow[];
}

export interface DisclosedCompanies {
  count: number;
  medianManwon: number;
  /** 공시 평균 내림차순 */
  rows: { id: string; name: string; avgManwon: number }[];
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

const companyIdByCorp = new Map<string, string>();
for (const [id, { corpCode }] of Object.entries(corpCodeMap)) {
  if (!companyIdByCorp.has(corpCode)) companyIdByCorp.set(corpCode, id);
}
const profileById = new Map(companyRepository.getAll().map((c) => [c.id, c]));

/** 본사가 그 지역에 있는 회사의 공시 평균 급여 — 회사가 없으면 null */
export function getRegionDisclosedPay(regionId: string, limit = 6): RegionDisclosedPay | null {
  const corps = new Set((regionHeadquarters[regionId] ?? "").split(" "));
  const pool = dartDisclosed.filter(
    (d) => corps.has(d.corpCode) && d.fiscalYear === DART_RANKING_YEAR && !d.flags?.length && passesRankingDivergence(d)
  );
  if (pool.length === 0) return null;
  const largestEmployers = [...pool]
    .sort((a, b) => b.employeeCount - a.employeeCount)
    .slice(0, limit)
    .map((d): DisclosedPayRow => {
      const id = resolveCompanyRouteId(companyIdByCorp.get(d.corpCode), d.corpNameKo);
      const profile = id ? profileById.get(id) : undefined;
      return {
        key: d.corpCode,
        name: profile?.name.ko ?? d.corpNameKo.replace(/&amp;/g, "&"),
        href: id ? `/salary-db/${id}` : listedCohortStockCodes.has(d.stockCode) ? `/salary-db/listed/${d.stockCode}` : null,
        avgManwon: profile?.disclosed?.avgSalaryManwon ?? d.avgSalaryManwonRaw,
        employeeCount: d.employeeCount,
      };
    });
  return { companyCount: pool.length, medianManwon: median(pool.map((d) => d.avgSalaryManwonRaw)), largestEmployers };
}

/** 그 회사 페이지가 보여 주는 2025년 공시 평균(만원) — 공공기관은 알리오 정규직 평균보수, 그 밖은 사업보고서. 없으면 null */
function disclosedAverage(company: CompanyProfile): number | null {
  const latest = getPublicPay(company.id)?.years[0];
  if (latest && String(latest[0]) === String(DART_RANKING_YEAR)) return Math.round(latest[2] / 10);
  return company.disclosed?.fiscalYear === DART_RANKING_YEAR ? company.disclosed.avgSalaryManwon : null;
}

/** 공시 업종 순위 쪽이 따로 없는 업계(공기업·대기업)용 — 등록 회사 중 공시 평균이 확인된 곳. 3곳 미만이면 null */
export function getDisclosedCompanies(companies: CompanyProfile[], limit = 8): DisclosedCompanies | null {
  const rows = companies
    .flatMap((c) => {
      const avgManwon = disclosedAverage(c);
      return avgManwon === null ? [] : [{ id: c.id, name: c.name.ko, avgManwon }];
    })
    .sort((a, b) => b.avgManwon - a.avgManwon || a.id.localeCompare(b.id));
  if (rows.length < 3) return null;
  return { count: rows.length, medianManwon: median(rows.map((r) => r.avgManwon)), rows: rows.slice(0, limit) };
}
