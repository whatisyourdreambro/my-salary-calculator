import type { Metadata } from "next";
import ComparisonResultContent from "@/components/ComparisonResultContent";
import Scenes from "@/components/motion/Scenes";
import { companies } from "@/lib/companyData";
import { buildPageMetadata } from "@/lib/seo";
// 부활 팩 P2-B (운영자 승인 2026-08-31) — 2유닛 박약 해소: GuideMid 1개 추가
import { GuideMidAd } from "@/components/AdPlacement";

// 2026-09-23 CPU 한도(1102) 대응: edge SSR → 빌드 타임 정적 생성. 비교 슬러그는 6개사의
// 순서쌍 30개로 유한하다. 집합 밖 슬러그는 404 (dynamicParams=false — CF Pages 는 폴백 렌더
// 불가, /salary/[amount] 와 동일 패턴). 슬러그가 전부 ASCII 라 한글 프리렌더 404 함정 없음.
export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  const ids = companies.map((company) => company.id);
  return ids.flatMap((idA) =>
    ids.filter((idB) => idB !== idA).map((idB) => ({ slug: `${idA}-vs-${idB}` }))
  );
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params: pendingParams }: PageProps): Promise<Metadata> {
  const params = await pendingParams;
  const [idA, idB] = params.slug.split("-vs-");
  const nameA = companies.find((c) => c.id === idA)?.name;
  const nameB = companies.find((c) => c.id === idB)?.name;

  // 알 수 없는 기업 조합 URL은 색인 제외 — 무한 thin-content 방지
  if (!nameA || !nameB) {
    return buildPageMetadata({
      title: "회사 연봉 비교",
      description: "두 기업의 연봉·성장성을 한눈에 비교하세요.",
      path: `/company/compare/${params.slug}`,
      noIndex: true,
    });
  }

  // 카니발 해소(전체 점검 2026-06): 동일 비교가 /salary-db/compare/[slug]에 더 풍부하게 존재.
  // 레거시 6개사 비교는 noindex로 색인 권위를 /salary-db로 통합(둘 다 색인 시 순위 분산).
  return buildPageMetadata({
    title: `${nameA} vs ${nameB} 연봉 비교 — 초봉·평균연봉 1:1 비교`,
    description: `${nameA}와 ${nameB}의 신입 초봉, 평균 연봉, 연차별 상승률을 1:1로 비교합니다. 평균 연봉은 2025 사업보고서 기준이고 초봉은 추정치입니다.`,
    path: `/company/compare/${params.slug}`,
    noIndex: true,
    keywords: [
      `${nameA} ${nameB} 비교`,
      `${nameA} vs ${nameB}`,
      `${nameA} 연봉`,
      `${nameB} 연봉`,
      "회사 연봉 비교",
    ],
  });
}

export default async function ComparisonResultPage({ params: pendingParams }: PageProps) {
  const params = await pendingParams;
  return (
    <>
      <Scenes />
      <ComparisonResultContent slug={params.slug} />
      {/* 부활 팩 P2-B (운영자 승인 2026-08-31): 비교 결과와 layout 푸터 광고 사이 */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 my-8">
        <GuideMidAd />
      </div>
    </>
  );
}
