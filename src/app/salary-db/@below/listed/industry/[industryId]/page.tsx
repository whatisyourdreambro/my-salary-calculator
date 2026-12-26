// 업종 순위 쪽의 광고 아래 블록만 그리는 병렬 라우트 — salary-db/layout.tsx 의 {below} 자리(PageFooterAds 뒤)에 들어간다.
// 주소·메타데이터·404 는 모두 본 쪽(src/app/salary-db/listed/industry/[industryId]/page.tsx)이 정한다. 없는 업종이면 아무것도 그리지 않는다.
// ★ 지우지 말 것: 짝이 되는 @below 쪽이 없으면 화면 안 이동 때 Next 가 앞 쪽의 @below 내용을 그대로 남긴다.
import IndustryRankingMore from "@/components/IndustryRankingMore";
import { getIndustryRanking } from "@/lib/salary-data/dartRanking";
import { industryView } from "@/lib/salary-data/industryRankingText";

export const dynamic = "force-static";

export default async function ListedIndustryBelow({ params }: { params: Promise<{ industryId: string }> }) {
  const { industryId } = await params;
  const ranking = getIndustryRanking(industryId);
  return ranking && <IndustryRankingMore view={industryView(ranking)} />;
}
