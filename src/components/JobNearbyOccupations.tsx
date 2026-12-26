// src/components/JobNearbyOccupations.tsx
//
// 종전 직업 쪽(/job/[slug] 62개)의 마지막 광고(MultiplexAd) 아래에서 정부 조사로 만든 새 직업 쪽으로 가는 링크 여섯 (2026-12-26).
// 광고 위로 옮기지 말 것. 고르는 규칙은 src/lib/occupationRanking.ts 의 newPagesNearJob — 직업분류가 가까운 순, 같으면 중위 연봉이 비슷한 순. 서버 컴포넌트.
import Link from "@/components/AppLink";
import { occupations } from "@/data/occupations";
import { formatManwonShort } from "@/lib/manwonFormat";
import { newPagesNearJob } from "@/lib/occupationRanking";

export default function JobNearbyOccupations({ jobId }: { jobId: string }) {
  const links = newPagesNearJob(jobId);
  if (links.length === 0) return null;
  return (
    <section aria-labelledby="nearby-occupations" data-msy-module="job-nearby" className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <h2 id="nearby-occupations" className="text-lg font-bold text-gray-900 dark:text-white">가까운 직업의 연봉도 볼까요?</h2>
      <p className="mt-2 text-sm leading-7 text-gray-600 dark:text-gray-300">
        한국고용정보원 {occupations[0].surveyYear}년 재직자 조사의 중위 연봉입니다. 이 쪽 위의 평균과는 기준이 다릅니다.
      </p>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="group flex items-center justify-between gap-3 rounded-xl bg-gray-50 px-4 py-3 transition-colors hover:bg-blue-50 dark:bg-gray-700/50 dark:hover:bg-blue-900/20">
            <span className="text-sm font-medium text-gray-800 group-hover:text-blue-700 dark:text-gray-200 dark:group-hover:text-blue-300">{link.name}</span>
            <span className="shrink-0 text-sm font-semibold text-blue-600 dark:text-blue-400">중위 {formatManwonShort(link.median)}</span>
          </Link>
        ))}
      </div>
      <Link href="/job#ranking" className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-blue-600 hover:underline dark:text-blue-400">
        직업 {occupations.length}개 연봉 순위 보기
      </Link>
    </section>
  );
}
