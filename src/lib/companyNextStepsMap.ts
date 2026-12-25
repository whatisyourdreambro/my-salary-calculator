// src/lib/companyNextStepsMap.ts
//
// CompanyNextSteps 가 쓰는 짧은 자료를 만드는 서버 전용 절반 (REV-05·REV-12·COMPANY-07·COMPANY-21, 2026-12-25).
// CompanyBelowAdsBlocks.tsx 모듈 스코프에서 한 번만 부른다. 형식 설명은 companyNextSteps.ts 머리 주석.
// ★ 클라이언트 컴포넌트에서 import 금지 — 회사 자료 전체와 DART 집계를 읽는다.
import type { CompanyProfile } from "@/types/company";
import {
  NEXT_STEPS_FISCAL_YEAR,
  encodeNextStepsCompany,
  type NextStepsDisclosure,
  type DisclosureSource,
} from "@/lib/companyNextSteps";
import type { CompanyJobsMap } from "@/lib/companyJobsResolve";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getComparePairs } from "@/lib/salary-data/companyComparePairs";
import { getIndustryRanking } from "@/lib/salary-data/dartRanking";

const entryTotalOf = (c: CompanyProfile) => c.salary.entry.base + (c.salary.entry.incentive.avgAmount || 0);

/** 표시용 이름 — 끝의 병기 괄호('구글 (Google)')는 뺀다 */
const shortName = (c: CompanyProfile) => c.name.ko.replace(/\s*\([^()]*\)$/, "");

/** 출처 링크의 호스트로 판정 — DART·알리오 원문이 아니면 언론 보도 인용 */
function disclosureSource(sourceUrl: string | undefined): DisclosureSource {
  const host = sourceUrl ? new URL(sourceUrl).hostname : "";
  if (host === "dart.fss.or.kr") return "d";
  return host === "www.alio.go.kr" || host === "alio.go.kr" ? "a" : "p";
}

function disclosureOf(c: CompanyProfile): NextStepsDisclosure | null {
  if (c.disclosed?.fiscalYear !== NEXT_STEPS_FISCAL_YEAR) return null;
  return {
    avgSalaryManwon: c.disclosed.avgSalaryManwon,
    avgTenureYears: c.disclosed.avgTenureYears ?? null,
    source: disclosureSource(c.disclosed.sourceUrl),
  };
}

export function buildCompanyNextStepsGroups(jobs: CompanyJobsMap): string[] {
  const indexOf = new Map(jobs.flatMap((hub) => hub.companies).map((id, index) => [id, index]));
  const pairSlugs = new Set(getComparePairs().map((pair) => pair.slug));
  // 비교 쪽 표는 두 회사 모두 값이 있을 때만 보이므로, 짝이 없는 회사의 공시 값은 싣지 않는다
  const inTable = new Set<string>();
  for (const pair of getComparePairs()) {
    const [a, b] = [companyRepository.getById(pair.aId), companyRepository.getById(pair.bId)];
    if (a && b && disclosureOf(a) && disclosureOf(b)) inTable.add(a.id).add(b.id);
  }

  // 고정된 비교 목록에 나오는 순서 — 업종마다 앞 세 곳은 서로 모두, 그 뒤로는 이웃끼리 비교 쪽이 있다(comparePairSlugs.ts)
  const pairOrder = new Map<string, number>();
  for (const { aId, bId } of getComparePairs()) {
    for (const id of [aId, bId]) if (!pairOrder.has(id)) pairOrder.set(id, pairOrder.size);
  }
  const orderOf = (c: CompanyProfile) => pairOrder.get(c.id) ?? pairOrder.size;

  const byIndustry = new Map<string, CompanyProfile[]>();
  for (const company of companyRepository.getAll()) {
    if (!company.industryId || !indexOf.has(company.id)) continue;
    const list = byIndustry.get(company.industryId);
    if (list) list.push(company);
    else byIndustry.set(company.industryId, [company]);
  }

  return [...byIndustry].map(([industryId, companies]) => {
    const ranking = getIndustryRanking(industryId);
    const cells: string[] = [];
    const sorted = [...companies].sort((x, y) => orderOf(x) - orderOf(y) || entryTotalOf(y) - entryTotalOf(x));
    sorted.forEach((company, position) => {
      const previous = sorted[position - 1];
      if (previous && !pairSlugs.has(`${previous.id}-vs-${company.id}`)) cells.push("");
      cells.push(
        encodeNextStepsCompany(
          indexOf.get(company.id)!,
          shortName(company),
          inTable.has(company.id) ? disclosureOf(company) : null,
        ),
      );
    });
    return [ranking?.industryId ?? "", ranking?.industryKo ?? "", ...cells].join("|");
  });
}
