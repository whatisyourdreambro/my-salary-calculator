// src/lib/salary-data/entryPay.ts
//
// 순위 쪽(업종 28쪽·대기업 순위)이 쓰는 신입 연봉과 회사 이름 (2026-12-26). ★ 서버 전용 — 회사 자료와 공시 자료를 읽는다.
//
// 신입 연봉은 세 갈래다. 모두 성과급을 더한 첫해 총액(만원)이다.
//   1) 확인된 초봉: 보도·지속가능경영보고서·모집요강(entryPayReported) 또는 공공기관의 알리오 공시 초임(publicEntryPay).
//      ★ entryPayReported 의 금액은 자료에 적힌 초봉 그대로가 아니다 — 자료에 성과급이 없으면 더한 첫해 총액이다(44곳 가운데 22곳이 자료보다 크다.
//      현대글로비스는 자료로 약 3,950만원, 총액 7,200만원). 그래서 화면에는 '초봉을 확인한 곳의 첫해 금액'이라고 적고, 자료에 그 금액이 있다고 하지 않는다.
//   2) 회사 쪽의 추정: 자세한 회사 쪽(/salary-db/[id])의 제목과 연봉표에 적힌 신입 금액
//   3) 어림: 상장사 쪽과 같은 식 careerEstimate — 공시 평균연봉으로 셈한다
// 업종 순위의 표는 모두 3) 하나로 셈해 같은 잣대로 견주고, 1)은 마지막 광고 아래에 출처와 함께 따로 싣는다.
// 대기업 순위는 행을 누르면 회사 쪽으로 가므로 1) → 2) → 3) 차례로 써서 두 쪽의 금액이 어긋나지 않게 한다(rankingEntry).
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { dartDisclosed } from "@/data/dart/dartDisclosed";
import { mapKsicToIndustry } from "@/data/dart/ksicToIndustry";
import { entryPayReported } from "@/data/entryPayReported";
import { officialEntryPayById } from "@/data/publicEntryPay";
import { getCompanySalaryBasis } from "@/lib/companySalaryBasis";
import { careerEstimate } from "./careerEstimate";
import { companyRepository } from "./CompanyRepository";
import type { RankingRow } from "./dartRanking";
import { DART_FISCAL_YEAR } from "./dartRankingGuards";

/** 회사 쪽 이름에서 끝의 병기 괄호('삼성E&A (삼성엔지니어링)')를 뺀다 — 비교 쪽·광고 아래 블록과 같은 표기 */
const shortName = (name: string) => name.replace(/\s*\([^()]*\)$/, "");

/** 화면에 쓰는 회사 이름 — 자세한 회사 쪽이 있으면 그 쪽의 이름, 없으면 공시 이름. 그 쪽이 바뀐 이름을 괄호에 둔 곳('아프리카TV (SOOP)')은 공시 이름 */
export function rowName(row: Pick<RankingRow, "companyId" | "nameKo">): string {
  const company = row.companyId ? companyRepository.getById(row.companyId) : undefined;
  return !company || company.name.ko.endsWith(`(${row.nameKo})`) ? row.nameKo : shortName(company.name.ko);
}

/** 신입 연봉 어림(만원) — 상장사 쪽과 같은 식. 어림할 수 없는 회사(직원 50명 미만, 직원이 적은 지주회사, 외국 회사)는 null */
export const entryEstimate = (row: RankingRow): number | null => careerEstimate(row)?.entry ?? null;

/** 자세한 회사 쪽의 제목·연봉표에 적힌 신입 추정(만원) — 기본급과 평균 성과급 */
export function companyPageEntry(companyId: string): number | null {
  const company = companyRepository.getById(companyId);
  return company ? Math.round(getCompanySalaryBasis(company).entryTotalWon / 10_000) : null;
}

export interface ConfirmedEntry {
  companyId: string;
  name: string;
  /** 첫해 금액(만원) — 자료의 초봉에 성과급이 없으면 더한 값이라 자료에 적힌 금액보다 클 수 있다 */
  manwon: number;
  url: string;
  publisher: string;
  /** 금액의 해 — 보도·보고서·모집요강은 낸 해, 알리오는 결산 사업연도 */
  year: string;
  /** 공공기관의 알리오 공시 초임이면 true — 경영평가 성과급이 빠진 곳이 많다 */
  official: boolean;
}

/** 초봉이 확인된 회사 — 회사 id 로 찾는다 */
export const confirmedEntries: ReadonlyMap<string, ConfirmedEntry> = (() => {
  const out = new Map<string, ConfirmedEntry>();
  const nameOf = (id: string) => {
    const company = companyRepository.getById(id);
    return company ? shortName(company.name.ko) : null;
  };
  for (const [companyId, manwon, , url, publisher, date] of entryPayReported) {
    const name = nameOf(companyId);
    if (name) out.set(companyId, { companyId, name, manwon, url, publisher, year: date.slice(0, 4), official: false });
  }
  for (const [companyId, pay] of officialEntryPayById) {
    const name = nameOf(companyId);
    if (!name) continue;
    out.set(companyId, {
      companyId,
      name,
      manwon: Math.round(pay.totalWon / 10_000),
      url: `https://www.alio.go.kr/item/itemReportTerm.do?apbaId=${pay.apbaId}&reportFormRootNo=2060`,
      publisher: "알리오 공시",
      year: pay.fiscalYear,
      official: true,
    });
  }
  return out;
})();

/** 업종 id → 초봉이 확인된 회사(금액이 높은 순서). 사업보고서를 내는 회사만 업종을 안다 — 비상장 회사도 들어간다 */
export const confirmedByIndustry: ReadonlyMap<string, readonly ConfirmedEntry[]> = (() => {
  const industryByCorp = new Map(
    dartDisclosed.filter((d) => d.fiscalYear === DART_FISCAL_YEAR).map((d) => [d.corpCode, mapKsicToIndustry(d.ksicCode)]),
  );
  const out = new Map<string, ConfirmedEntry[]>();
  for (const entry of confirmedEntries.values()) {
    const industryId = industryByCorp.get(corpCodeMap[entry.companyId]?.corpCode ?? "");
    if (industryId) out.set(industryId, [...(out.get(industryId) ?? []), entry]);
  }
  for (const list of out.values()) list.sort((a, b) => b.manwon - a.manwon);
  return out;
})();

/** 대기업 순위의 신입 칸 — 확인된 초봉은 그대로(confirmed), 그 밖은 '약'을 붙여 보일 추정 */
export function rankingEntry(row: RankingRow): { manwon: number; confirmed: boolean } | null {
  const confirmed = row.companyId ? confirmedEntries.get(row.companyId) : undefined;
  if (confirmed) return { manwon: confirmed.manwon, confirmed: true };
  const manwon = (row.companyId ? companyPageEntry(row.companyId) : null) ?? entryEstimate(row);
  return manwon === null ? null : { manwon, confirmed: false };
}
