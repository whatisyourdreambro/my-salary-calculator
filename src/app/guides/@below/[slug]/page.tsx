// 이 가이드의 보강 섹션만 그리는 병렬 라우트 — guides/layout.tsx 의 {below} 자리(PageFooterAds 뒤)에 들어간다.
// 주소·메타데이터·404·리디렉트는 모두 본 쪽(src/app/guides/[slug]/page.tsx)이 정한다. 여기서는 항목이 없으면 null.
import GuideSupplement from "@/components/GuideSupplement";
import { guideSupplements } from "@/lib/guides/supplements";

export const dynamic = "force-static";

export default async function GuideBelow({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <GuideSupplement html={guideSupplements[slug]} maxWidth="3xl" />;
}
