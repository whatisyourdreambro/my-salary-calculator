// src/lib/salary-data/seniorRanking.ts
//
// 시니어(과장·차장급) 총보상 추정 순위 30곳 — 2026-12-26 까지 /salary-db/ranking 의 본 표였고, 지금은 그 쪽 마지막 광고 아래에 접어 둔다.
// 공시가 아니라 회사 자료(companies)의 직급별 추정이다: 기본급 + 평균 인센티브(avgAmount, 없거나 0이면 0 — target% 추정을 더하지 않는다).
// 국내 기업만 — 글로벌 기업(isGlobal)은 뺀다. ★ 서버 전용.
import { displayTierBadge } from "@/lib/companyDisplayTier";
import { companyRepository } from "./CompanyRepository";
import { industryLabelKo } from "./industryTaxonomy";

const TOP_N = 30;

const TIER_LABEL: Record<string, string> = {
  conglomerate: "대기업",
  unicorn: "유니콘",
  startup: "스타트업",
  foreign: "외국계",
  public: "공기업",
};

// 회사 이름 아래 업종 — 데이터의 영문 원문 대신 한국어로 보인다
const INDUSTRY_LABEL: Record<string, string> = {
  "Management Consulting": "컨설팅",
  "Asset Management": "자산운용",
  Securities: "증권",
  "Insurance (Non-Life)": "손해보험",
  "AI / Robotics / AR": "AI·로봇",
  "AI Research / Consumer Electronics": "AI 연구",
  "AI Research / LLM": "AI 연구",
  "IT Consulting": "IT 컨설팅",
  Semiconductor: "반도체",
  "Battery Materials": "배터리 소재",
  AdTech: "광고기술",
  Energy: "에너지",
  "Energy / Chemical": "에너지·화학",
};

export interface SeniorRankingRow {
  id: string;
  name: string;
  /** '컨설팅 · 외국계' */
  label: string;
  baseManwon: number;
  totalManwon: number;
}

export const seniorRankingRows: readonly SeniorRankingRow[] = companyRepository
  .getAll()
  .filter((c) => !c.isGlobal)
  .map((c) => {
    const { base, incentive } = c.salary.senior;
    return {
      id: c.id,
      name: c.name.ko,
      label: `${INDUSTRY_LABEL[c.industry] ?? industryLabelKo(c.industry)} · ${displayTierBadge(c) ?? TIER_LABEL[c.tier] ?? c.tier}`,
      baseManwon: Math.round(base / 10_000),
      totalManwon: Math.round((base + (incentive.avgAmount || 0)) / 10_000),
    };
  })
  .sort((a, b) => b.totalManwon - a.totalManwon)
  .slice(0, TOP_N);
