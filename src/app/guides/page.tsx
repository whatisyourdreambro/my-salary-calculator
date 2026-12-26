import { koGuideCards as allKoGuideCards, categories } from "@/lib/guidesData";
import { withoutHeldBackGuides } from "@/lib/guideReleaseHoldback";
import JsonLd from "@/components/JsonLd";
import { autoBreadcrumbLd, itemListLd } from "@/lib/structuredData";
import { MultiplexAd } from "@/components/AdPlacement";
import GuidesListClient from "./GuidesListClient";
import { compareGuideListOrder } from "@/lib/guideDiscovery";
import { getGuideContentDate } from "@/lib/guideContentRevisions";

// 공개 보류 중인 새 가이드는 목록에 넣지 않는다 — 최신순 첫 6장이 GuideMidAd 위라 새 가이드(가장 최신)가
// 들어오면 카드 높이가 바뀌어 광고가 움직인다. JSON-LD 도 화면과 같은 목록으로 만든다 (guideReleaseHoldback.ts)
// 목록은 '수정·발행일 기준'이라고 적혀 있으므로 글 쪽에 보이는 마지막 수정일과 같은 날짜로 늘어놓는다(2026-12-25).
const koGuideCards = withoutHeldBackGuides(allKoGuideCards).map((guide) => {
  const revised = getGuideContentDate(guide);
  return revised > (guide.modifiedDate ?? guide.publishedDate) ? { ...guide, modifiedDate: revised } : guide;
});

// 목록 페이지는 서버 컴포넌트로 유지 — 본문(content) 없는 카드 메타만 클라이언트에
// props 로 전달해 First Load JS 에서 가이드 본문(~888KB)을 제거한다.
// (페이지 메타데이터는 guides/layout.tsx 가 제공)
export default function GuidesPage() {
  // 목록 기본 정렬과 같은 최신 발행일 순서의 30개 가이드.
  // (salary-db/page.tsx 패턴. breadcrumb 없음 — layout 도 미주입이라 중복 없음)
  const topGuides = [...koGuideCards]
    .sort(compareGuideListOrder)
    .slice(0, 30)
    .map((g) => ({
      name: g.title,
      url: `/guides/${g.slug}`,
    }));

  return (
    <>
      <JsonLd data={[itemListLd({ name: "금융·연봉 가이드", items: topGuides }), autoBreadcrumbLd("/guides")]} />
      <GuidesListClient guides={koGuideCards} categories={categories} />
      {/* 목록 그리드 하단 멀티플렉스 — env 미설정 시 렌더 안 함 (layout PageFooterAds 위) */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <MultiplexAd />
      </div>
    </>
  );
}
