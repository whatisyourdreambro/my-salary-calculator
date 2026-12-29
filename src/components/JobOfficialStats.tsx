// src/components/JobOfficialStats.tsx
// 직업 페이지 "정부 공식 통계" 섹션 — officialStats 가 있는 직업만 렌더.
// 워크넷(한국고용정보원) 재직자 조사 등 정부·공공기관 출처의 중위·사분위 연봉을
// 본 DB 추정치와 병기해 권위 신호를 만든다. 데이터: jobsData.ts officialStats.
import { ExternalLink, Landmark } from "lucide-react";
import type { JobOfficialStats as OfficialStats } from "@/data/jobsData";
import Quartiles from "@/components/stats/Quartiles";
import { formatManwonShort } from "@/lib/manwonFormat";
import "./stats/looks.css";

interface Props {
  jobName: string;
  /** 본 DB의 전체 평균(만원) — 공식 통계와의 관계 설명에 사용 */
  dbOverallManwon: number;
  stats: OfficialStats;
}

export default function JobOfficialStats({ jobName, dbOverallManwon, stats }: Props) {
  const { medianAnnualManwon: median, lowerQuartileManwon: low, upperQuartileManwon: high } = stats;
  const isStartingCompensation = stats.statisticKind === "starting-compensation";
  const isAverage = stats.statisticKind === "average";
  const hasRange = !isStartingCompensation && low !== undefined && high !== undefined && high > low;
  const gapPct = Math.round(((median - dbOverallManwon) / dbOverallManwon) * 100);

  return (
    <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
      <div className="flex items-center gap-2 mb-1">
        <Landmark className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden />
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          {stats.computed ? "공식 봉급표로 보는" : isStartingCompensation ? "정부 발표로 보는" : "정부 공식 통계로 보는"} {jobName} 연봉
        </h2>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-5">
        {stats.source} ({stats.year}년 기준)
        {stats.classification ? ` · 통계상 직종명: ${stats.classification}` : ""}
      </p>

      {/* 사분위가 모두 있으면 연봉 순서로 선 사람들과 깃발 셋으로, 값이 하나뿐이면 그 값만 크게 */}
      {hasRange ? (
        <Quartiles marks={[["하위 25%", formatManwonShort(low!)], ["중위 연봉 (상위 50%)", formatManwonShort(median)], ["상위 25%", formatManwonShort(high!)]]} />
      ) : (
        <div className="mb-5 rounded-xl border wage-emerald-100 bg-emerald-50 p-4 text-center dark:border-emerald-800 dark:bg-emerald-900/20">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{isStartingCompensation ? "초임(1호봉) 연 보수" : isAverage ? "평균 연봉" : "중위 연봉 (상위 50%)"}</div>
          <div data-ms-count="" className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">{formatManwonShort(median)}</div>
        </div>
      )}

      <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
        {isStartingCompensation
          ? `이 자료는 초임(1호봉) 연 보수이며 전체 경력자의 중위 연봉이 아닙니다. 본 페이지의 평균(${formatManwonShort(dbOverallManwon)})과는 대상과 수당 포함 범위가 다르므로 직접적인 높고 낮음 비교로 해석하지 마세요.`
          : isAverage
          ? `이 자료는 정부 조사의 평균 연봉이며 중위 연봉이 아닙니다. 소득이 아주 높은 사람이 섞이면 평균은 중위값보다 커집니다. 본 페이지의 평균(${formatManwonShort(dbOverallManwon)})과는 조사 대상과 시점이 달라 그대로 비교하기 어렵습니다.`
          : `정부 조사 기준 중위 연봉은 본 페이지의 평균(${formatManwonShort(dbOverallManwon)})${gapPct === 0 ? "과 같은 수준" : gapPct > 0 ? `보다 약 ${gapPct}% 높은 수준` : `보다 약 ${Math.abs(gapPct)}% 낮은 수준`}입니다. 조사 표본·시점·수당 포함 범위가 달라 차이가 날 수 있으니 두 수치를 함께 참고하세요.`}
        {stats.avgAnnualManwon ? ` 별도 조사의 평균 연봉은 ${formatManwonShort(stats.avgAnnualManwon)}입니다.` : ""}
      </p>

      {stats.note && (
        <p className="mt-2 text-xs text-muted-foreground leading-relaxed">※ {stats.note}</p>
      )}

      {stats.sourceUrl && (
        <a
          href={stats.sourceUrl}
          target="_blank"
          rel="nofollow noopener"
          className="mt-3 inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-300 underline underline-offset-2 hover:opacity-80"
        >
          출처 원문 보기 <ExternalLink className="w-3 h-3" aria-hidden />
        </a>
      )}
    </section>
  );
}
