// 회사 페이지의 광고 아래 블록만 그리는 병렬 라우트 — salary-db/layout.tsx 의 {below} 자리(PageFooterAds 뒤)에 들어간다.
// 주소·메타데이터·404·리디렉트는 모두 본 쪽(src/app/salary-db/[id]/page.tsx)이 정한다.
import CompanyBelowAdsBlocks from "@/components/CompanyBelowAdsBlocks";
import CompanyVote from "@/components/vote/CompanyVote";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

export const dynamic = "force-static";

export default async function CompanyBelow({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const company = companyRepository.getById(id);
  return <CompanyBelowAdsBlocks path={`/salary-db/${id}`} vote={company && <CompanyVote company={company} />} />;
}
