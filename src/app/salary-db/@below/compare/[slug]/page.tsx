// 회사 비교 페이지의 광고 아래 블록만 그리는 병렬 라우트 — salary-db/layout.tsx 의 {below} 자리(PageFooterAds 뒤)에 들어간다.
// 주소·메타데이터·404·리디렉트는 모두 본 쪽(src/app/salary-db/compare/[slug]/page.tsx)이 정한다.
import CompanyBelowAdsBlocks from "@/components/CompanyBelowAdsBlocks";

export const dynamic = "force-static";

export default async function CompanyCompareBelow({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CompanyBelowAdsBlocks path={`/salary-db/compare/${slug}`} />;
}
