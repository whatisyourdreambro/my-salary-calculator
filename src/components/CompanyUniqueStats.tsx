// src/components/CompanyUniqueStats.tsx
//
// 회사 페이지 — 회사 고유 심층 지표 카드 (server component, SEO 텍스트).
// 전 회사 공통 치환 템플릿이 아니라, 회사마다 실제 값이 달라지는 3개 지표
// (전국 순위 · 실질 시급 · 누적 소득)를 기존 데이터 필드만으로
// 계산해 thin content 판정을 깨는 고유 신호를 추가한다.
// 데이터가 없는 지표는 카드 자체를 렌더하지 않는다 (추정 문구 금지).
// '연봉 외 복지 가치' 카드는 2026-12-25 에 지웠다 — 복지 금액 777개를 확인해 보니 출처가 있는 것이 없었다(예: 아마존 연 5,015만원).

import { Trophy, Clock, TrendingUp } from "lucide-react";
import type { CompanyProfile } from "@/types/company";
import {
  getOverallRank,
  overallRankLabel,
  getRealHourlyWage,
  getCumulativeIncome,
  formatSalaryKorean,
  industryLabelKo,
} from "@/lib/companyContentBuilder";
import { josa } from "@/lib/josa";
import { PairLines, RankTrack, vars } from "@/components/motion/RowBar";

function fmt(n: number) {
  return Math.round(n).toLocaleString("ko-KR");
}

/** ±N% 표기 — 양수면 + 붙임 */
function signedPercent(p: number) {
  return p >= 0 ? `+${p}%` : `${p}%`;
}

export default function CompanyUniqueStats({
  company,
}: {
  company: CompanyProfile;
}) {
  const koName = company.name.ko;
  const overallRank = getOverallRank(company);
  const hourlyWage = getRealHourlyWage(company);
  const cumulativeIncome = getCumulativeIncome(company);

  // 렌더할 카드가 하나도 없으면 섹션 자체를 생략 (글로벌 기업은 참고 배지 카드가 있음)
  if (
    !company.isGlobal &&
    !overallRank &&
    !hourlyWage &&
    !cumulativeIncome
  ) {
    return null;
  }

  const industryKo = industryLabelKo(company.industry);
  const lastPoint = cumulativeIncome?.[cumulativeIncome.length - 1];

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-black text-navy dark:text-canvas-50 mb-2">
          {koName} 심층 지표 — 전국 순위·실질 시급·누적 소득
        </h2>
        <p className="text-sm text-muted-blue dark:text-canvas-300">
          머니샐러리 연봉 DB 추정치로 {koName}의 위치를 계산한 참고 지표입니다.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* 1. 전국(국내) 연봉 순위 — 글로벌 기업은 국내 순위 대신 참고 배지 */}
        {company.isGlobal ? (
          <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5">
            <p className="text-xs font-black uppercase tracking-widest text-electric mb-2 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />
              글로벌 기업
            </p>
            <p className="text-2xl font-black text-navy dark:text-canvas-50 mb-1">
              국내 순위 비교 제외
            </p>
            <p className="text-sm font-bold text-electric mb-2">글로벌 참고 데이터</p>
            <p className="text-sm text-muted-blue dark:text-canvas-300 leading-relaxed">
              {josa(koName, "은/는")} 해외 본사 기준 보상 체계라 국내 채용 시장과 직접
              비교가 어려워 국내 연봉 순위에서 제외하고 글로벌 참고용으로
              제공합니다.
            </p>
          </div>
        ) : overallRank ? (
          <div data-ms-scene="" className="relative rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5">
            {/* 카드 아래 여백(20px)에 놓인 자리 표시 — 오른쪽 끝이 1위다. 높이는 늘지 않는다(아래 카드 둘도 같다) */}
            <span className="absolute inset-x-5 bottom-[7px]"><RankTrack rank={overallRank.rank} total={overallRank.total} /></span>
            <p className="text-xs font-black uppercase tracking-widest text-electric mb-2 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />
              전국 연봉 순위
            </p>
            <p className="text-2xl font-black text-navy dark:text-canvas-50 mb-1">
              국내 {fmt(overallRank.total)}개사 중 {overallRankLabel(overallRank)}
            </p>
            {/* 하위권 회사에 "상위 61%" 같은 오해 소지 표현 방지 — 상위 50% 이내만 백분위 강조 */}
            {overallRank.topPercent <= 50 && (
              <p className="text-sm font-bold text-electric mb-2">
                상위 {overallRank.topPercent}%
              </p>
            )}
            <p className="text-sm text-muted-blue dark:text-canvas-300 leading-relaxed">
              신입 영끌 연봉(기본급+평균 인센티브) 기준입니다.
            </p>
          </div>
        ) : null}

        {/* 2. 실질 시급 */}
        {hourlyWage && (
          <div data-ms-scene="" className="relative rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5">
            {/* 파란 줄이 이 회사, 회색 줄이 업종 평균 */}
            {hourlyWage.industryAvgHourly !== null && (
              <PairLines own={hourlyWage.hourly} average={hourlyWage.industryAvgHourly} className="inset-x-5 bottom-[6px]" />
            )}
            <p className="text-xs font-black uppercase tracking-widest text-electric mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              실질 시급 환산
            </p>
            <p className="text-2xl font-black text-navy dark:text-canvas-50 mb-1">
              시급 약 {fmt(hourlyWage.hourly)}원
            </p>
            {hourlyWage.diffPercent !== null && (
              <p
                className={`text-sm font-bold mb-2 ${
                  hourlyWage.diffPercent >= 0 ? "text-green-700" : "text-red-600"
                }`}
              >
                {industryKo} 평균 대비 {signedPercent(hourlyWage.diffPercent)}
              </p>
            )}
            <p className="text-sm text-muted-blue dark:text-canvas-300 leading-relaxed">
              신입 영끌 연봉을 주 실근무 {hourlyWage.weeklyRealHours}시간 ×
              52주로 나눈 시급으로
              {hourlyWage.industryAvgHourly !== null &&
              hourlyWage.diffPercent !== null
                ? `, 업종 평균 시급 약 ${fmt(hourlyWage.industryAvgHourly)}원 대비 ${signedPercent(hourlyWage.diffPercent)} 수준입니다.`
                : ", 야근이 많을수록 명목 연봉 대비 낮아지는 체감 지표입니다."}
            </p>
          </div>
        )}

        {/* 3. 입사 15년 누적 소득 */}
        {cumulativeIncome && lastPoint && (
          <div data-ms-scene="" className="relative rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5">
            {/* 2·5·10·15년차까지 쌓인 몫 — 앞 구간부터 차례로 찬다 */}
            <span className="absolute inset-x-5 bottom-[7px] flex h-1.5 gap-0.5">
              {cumulativeIncome.map((point, i) => (
                <span key={point.label} className="relative overflow-hidden rounded-full" style={{ ...vars(1, i * 4), flexGrow: (point.cumulative - (cumulativeIncome[i - 1]?.cumulative ?? 0)) / 1e6 }}>
                  <i data-ms-run="" className="absolute inset-0 rounded-full bg-electric" style={{ opacity: 0.35 + i * 0.2 }} />
                </span>
              ))}
            </span>
            <p className="text-xs font-black uppercase tracking-widest text-electric mb-2 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              입사 {lastPoint.years}년 누적 소득
            </p>
            <p className="text-2xl font-black text-navy dark:text-canvas-50 mb-1">
              세전 약 {formatSalaryKorean(lastPoint.cumulative)}
            </p>
            {/* 마지막(15년차)은 바로 위의 큰 금액과 같아 적지 않는다 — 금액이 길어져도 줄이 늘지 않는다(광고 위, 2027-01-02) */}
            <p className="text-sm font-bold text-electric mb-2 tabular-nums">
              {cumulativeIncome
                .slice(0, -1)
                .map((p) => `${p.label} ${formatSalaryKorean(p.cumulative)}`)
                .join(" → ")}
            </p>
            <p className="text-sm text-muted-blue dark:text-canvas-300 leading-relaxed">
              직급별 평균 영끌 연봉을 연차 구간(1~2·3~5·6~10·11~15년차)에
              대입해 단순 합산한 세전 누적 소득으로, 실제와 차이가 있을 수 있습니다.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
