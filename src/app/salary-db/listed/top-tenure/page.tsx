// src/app/salary-db/listed/top-tenure/page.tsx
//
// 평균 근속연수 TOP 100 — DART 공시 기반 (2026-08-30 승인 배치).
// 광고는 salary-db/layout.tsx 상속 — 광고 코드 없음.

import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import MetricRankingView from "../MetricRankingView";
import {
  topTenureRows,
  tenureEligibleCount,
  DART_RANKING_YEAR,
} from "@/lib/salary-data/dartRanking";
import { formatManwonKorean } from "@/lib/manwonFormat";

export const dynamic = "force-static";

const PATH = "/salary-db/listed/top-tenure";
const top1 = topTenureRows[0];

const fmtYears = (y?: number) => (y != null ? `${Math.round(y * 10) / 10}년` : "—");

export const metadata: Metadata = buildPageMetadata({
  title: `평균 근속연수 TOP ${topTenureRows.length} — 오래 다니는 회사 (${DART_RANKING_YEAR} 공시)`,
  description: `직원 평균 근속연수가 가장 긴 상장사 TOP ${topTenureRows.length}. DART 사업보고서 공시 기준(근속 공시 ${tenureEligibleCount.toLocaleString("ko-KR")}곳) — 오래 다니는 회사의 공시 평균 근속연수와 평균연봉을 함께 확인하세요.`,
  path: PATH,
  keywords: ["근속연수 긴 회사", "평균 근속연수 순위", "오래 다니는 회사", "공시 평균 근속연수"],
});

export default function TopTenurePage() {
  return (
    <MetricRankingView
      cfg={{
        path: PATH,
        h1: `평균 근속연수 TOP ${topTenureRows.length}`,
        heroLead: (
          <>
            직원들이 가장 오래 다니는 공시기업 순위입니다. {DART_RANKING_YEAR} 사업보고서에 평균
            근속연수를 공시한 공시기업 {tenureEligibleCount.toLocaleString("ko-KR")}곳 기준이며,
            1위는 <strong className="text-navy">{top1.nameKo}</strong>(
            {fmtYears(top1.avgTenureYears)}, 평균연봉 {formatManwonKorean(top1.avgSalaryManwon)})입니다.
            평균 근속연수만으로 고용 안정성·복지 만족도를 판단할 수는 없습니다.
          </>
        ),
        valueHeader: "평균 근속",
        barValue: (row) => row.avgTenureYears ?? 0,
        renderValue: (row) => fmtYears(row.avgTenureYears),
        // R2 B4 (2026-08-31) — 데이터 변수 기반 인용문 (하드코딩 금지)
        citation: {
          quote: `${DART_RANKING_YEAR} 사업연도 DART 공시 기준 직원 평균 근속연수가 가장 긴 공시기업은 ${top1.nameKo}(${fmtYears(top1.avgTenureYears)}, 공시 평균연봉 ${formatManwonKorean(top1.avgSalaryManwon)})다. 근속연수를 공시한 공시기업 ${tenureEligibleCount.toLocaleString("ko-KR")}곳 기준.`,
          quoteId: "top-tenure-no1",
        },
        faqItems: [
          {
            question: "평균 근속연수가 가장 긴 공시기업은 어디인가요?",
            answer: `${DART_RANKING_YEAR} 공시 기준 ${top1.nameKo}로, 평균 근속 ${fmtYears(top1.avgTenureYears)}입니다 (평균연봉 ${formatManwonKorean(top1.avgSalaryManwon)}).`,
          },
          {
            question: "근속연수는 어떤 데이터인가요?",
            answer: "각 회사가 DART 사업보고서 「직원 등의 현황」에 공시한 직원 평균 근속연수입니다. 회사별로 산정 범위(기간제 포함 여부 등)가 다를 수 있어 공시 원문 기준으로 표기합니다.",
          },
          {
            question: "근속연수가 길면 무조건 좋은 회사인가요?",
            answer: "평균 근속연수만으로 고용 안정성을 단정할 수 없으며, 신규 채용이 적거나 연공서열 문화가 강한 경우도 있습니다. 평균연봉·인상률과 함께 비교하는 것이 좋습니다.",
          },
        ],
        methodologyExtra: `근속연수를 공시한 ${tenureEligibleCount.toLocaleString("ko-KR")}곳 기준입니다.`,
        datasetName: `공시기업 평균 근속연수 TOP ${topTenureRows.length} (${DART_RANKING_YEAR})`,
        rows: topTenureRows,
      }}
    />
  );
}
