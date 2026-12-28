// src/components/JobPayGuide.tsx
// 직업 페이지 '급여는 이렇게 정해집니다' — 마지막 광고(MultiplexAd) 아래에만 둔다. 광고 위로 옮기지 말 것.
// 자료: src/data/jobPay/*.ts (공식 자료를 직접 확인한 직업만). 자료가 없으면 아무것도 그리지 않는다.
import Link from "@/components/AppLink";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { getJobPayGuide } from "@/data/jobPay";
import type { JobPayGuide as Guide } from "@/data/jobPay";
import { jobPayMonthlyNet } from "@/lib/jobPayNet";
import { formatManwonKorean } from "@/lib/manwonFormat";
import "./stats/looks.css";

/** 세후 월급 아래 계산 기준 한 줄 */
function netBasis(pension: Guide["publicPension"]): string {
  if (!pension) return `${CURRENT_RATES_YEAR}년 요율, 본인 1명, 비과세 식대 월 20만원 기준으로 연봉을 12로 나눈 값입니다.`;
  const contribution = pension.fund === "military" ? "군인연금 기여금 7%" : "공무원연금 기여금 9%";
  const meal = pension.mealIncluded ? "급식비 월 16만원은 비과세로 계산했습니다." : "따로 받는 급식비와 직급보조비는 넣지 않았습니다.";
  return `본인 1명 기준으로 연봉을 12로 나눠 ${contribution}, ${CURRENT_RATES_YEAR}년 건강보험료와 소득세를 뺀 값입니다. 국민연금과 고용보험료는 내지 않습니다. ${meal}`;
}

export default function JobPayGuide({ jobId, jobName }: { jobId: string; jobName: string }) {
  const guide = getJobPayGuide(jobId);
  if (!guide) return null;
  const headingId = `job-pay-${jobId}`;

  return (
    <section
      aria-labelledby={headingId}
      data-msy-module="job-pay-guide"
      className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
    >
      <h2 id={headingId} className="text-lg font-bold text-gray-900 dark:text-white">
        {jobName} 급여는 이렇게 정해집니다
      </h2>
      <p className="mt-3 text-sm leading-7 text-gray-700 dark:text-gray-200">{guide.lead}</p>

      {guide.blocks.map((block) => (
        <div key={block.title} className="mt-6">
          <h3 className="text-base font-bold text-gray-900 dark:text-white">{block.title}</h3>
          {block.text?.map((paragraph) => (
            <p key={paragraph} className="mt-2 text-sm leading-7 text-gray-600 dark:text-gray-300">
              {paragraph}
            </p>
          ))}
          {block.rows && (
            <dl className="mt-3 divide-y wage-divide-gray-100 rounded-xl border border-gray-100 text-sm dark:divide-gray-700 dark:border-gray-700">
              {block.rows.map(([name, value]) => (
                <div key={name} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3">
                  <dt className="text-gray-600 dark:text-gray-300">{name}</dt>
                  <dd className="font-semibold text-gray-900 dark:text-white">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      ))}

      {guide.netExamples && guide.netExamples.length > 0 && (
        <div className="mt-6">
          <h3 className="text-base font-bold text-gray-900 dark:text-white">세후 월급으로 보면</h3>
          <dl className="mt-3 divide-y wage-divide-gray-100 rounded-xl border border-gray-100 text-sm dark:divide-gray-700 dark:border-gray-700">
            {guide.netExamples.map((example) => (
              <div key={example.label} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3">
                <dt className="text-gray-600 dark:text-gray-300">
                  {example.label} · 세전 {formatManwonKorean(example.annualManwon)}
                </dt>
                <dd className="font-semibold text-gray-900 dark:text-white">
                  월 약 {jobPayMonthlyNet(example.annualManwon, guide.publicPension).toLocaleString("ko-KR")}만원
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs leading-6 text-gray-500 dark:text-gray-400">{netBasis(guide.publicPension)}</p>
        </div>
      )}

      <ul className="mt-6 space-y-2 text-sm">
        {guide.links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="inline-flex min-h-11 items-center font-bold text-blue-600 hover:underline dark:text-blue-400">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-4 border-t border-gray-100 pt-4 text-xs leading-6 text-gray-500 dark:border-gray-700 dark:text-gray-400">
        <p>자료 확인 {guide.checkedOn}</p>
        <ul>
          {guide.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
