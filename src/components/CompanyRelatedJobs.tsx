// 회사 페이지 하단 "업계 주요 직업 연봉" 링크 블록 (google-clusters-2). 서버 컴포넌트.
// - 회사 650곳·상장 lite 219곳 → /job/[slug] 로 가는 컨텍스트 내부링크가 0건이던 결핍 해소.
// - 배치: salary-db/layout.tsx 에서 PageFooterAds(푸터 광고 묶음) 뒤 {below} 자리 — 광고 위 UI 삽입 금지(2026-08-16) 준수.
//   페이지(page.tsx)에는 절대 넣지 말 것 — PageFooterAds 위에 놓이게 된다.
// - 이 회사의 허브 하나만 받는다(고르는 곳: CompanyBelowAdsBlocks). 전에는 layout 이 회사 전체 맵(약 13KB)을
//   클라이언트로 넘겨 모든 회사 쪽이 함께 싣고 갔다(2026-12-25 WP-09).

import { Briefcase, ArrowRight } from "lucide-react";
import Link from "@/components/AppLink";
import type { CompanyJobsHub } from "@/lib/companyJobsResolve";
import { formatManwonKorean } from "@/lib/manwonFormat";

const MAX_WIDTH_CLASS = {
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "7xl": "max-w-7xl",
} as const;

interface CompanyRelatedJobsProps {
  /** 이 회사가 속한 업종 허브. 없으면 아무것도 그리지 않는다. */
  hub: CompanyJobsHub | null;
  /** 소속 layout 컨테이너 폭과 맞출 것 (salary-db 는 5xl) */
  maxWidth?: keyof typeof MAX_WIDTH_CLASS;
  className?: string;
}

export default function CompanyRelatedJobs({
  hub,
  maxWidth = "5xl",
  className = "",
}: CompanyRelatedJobsProps) {
  if (!hub || hub.jobs.length === 0) return null;

  return (
    <section
      data-msy-module="job-related"
      className={`${MAX_WIDTH_CLASS[maxWidth]} mx-auto px-4 sm:px-6 lg:px-8 mt-10 ${className}`}
    >
      <h2 className="flex items-center gap-2 text-base font-black text-navy dark:text-canvas-50 mb-3">
        <Briefcase size={18} className="text-electric flex-shrink-0" />
        {hub.name} 업계 주요 직업 연봉
      </h2>
      <div className="ms-rise-list grid grid-cols-1 sm:grid-cols-2 gap-2">
        {hub.jobs.map((job) => (
          <Link
            key={job.slug}
            href={`/job/${job.slug}`}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 hover:border-electric transition-colors text-sm group"
          >
            <span className="flex-1 font-medium text-navy dark:text-canvas-100">
              {job.name} 연봉
            </span>
            <span className="text-xs text-muted-blue dark:text-canvas-300">
              평균 {formatManwonKorean(job.avg)}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-electric flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-blue dark:text-canvas-400">
        <Link href={`/industry/${hub.id}`} className="underline underline-offset-2 hover:text-electric">
          {hub.name} 업계 연봉 전체 보기
        </Link>
      </p>
    </section>
  );
}
