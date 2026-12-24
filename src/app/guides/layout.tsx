import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import PageFooterAds from "@/components/PageFooterAds";
import AutoShareSection from "@/components/AutoShareSection";
import GuideSupplement from "@/components/GuideSupplement";
import { guideSupplements } from "@/lib/guides/supplements";
import GuideIndexHubLinks, { type GuideIndexHub } from "@/components/GuideIndexHubLinks";
import { GUIDE_CATEGORY_HUBS } from "@/lib/guideCategories";
import { koGuideCards } from "@/lib/guidesData";
import { withoutHeldBackGuides } from "@/lib/guideReleaseHoldback";

// /guides 인덱스 맨 아래 주제별 허브 링크(RL-52, 10월 MI-14) — 편수는 빌드 시 파생(하드코딩 금지). 공개 보류 가이드는 /guides·
// 허브 목록과 똑같이 뺀다(withoutHeldBackGuides). 이 배열은 모든 /guides/* 쪽 RSC 에 실리므로 slug·title·count 만 둔다(약 0.4KB).
const PUBLISHED_KO_GUIDES = withoutHeldBackGuides(koGuideCards);
const GUIDE_INDEX_HUBS: GuideIndexHub[] = GUIDE_CATEGORY_HUBS.map((hub) => ({
  slug: hub.slug,
  title: hub.title,
  count: PUBLISHED_KO_GUIDES.filter((g) => g.category === hub.categoryId).length,
})).filter((hub) => hub.count > 0);

// /guides 허브 페이지 전용 메타데이터.
// /guides/[slug] 글 페이지는 자체 generateMetadata 가 우선 적용된다.
export const metadata: Metadata = buildPageMetadata({
  title: "금융·연봉 가이드 — 연말정산·재테크·세금 절약 실전 가이드",
  description:
    "연봉 협상, 연말정산, 4대보험, 재테크까지 직장인이 꼭 알아야 할 금융 지식을 쉽게 풀어낸 가이드 모음입니다. 2026년 계산 기준과 항목별 적용 조건을 함께 확인하세요.",
  path: "/guides",
  keywords: [
    "금융 가이드",
    "연봉 가이드",
    "연말정산 가이드",
    "재테크 가이드",
    "직장인 재무 가이드",
  ],
});

// hreflang 상호성 보정 (2026-09-06 전수검사).
// /en/guides 는 ko-KR → /guides 를 선언하는데 /guides 쪽에는 en 선언이 없어
// 단방향이었다. 구글은 상호 참조가 없는 hreflang 주석을 무시하므로 영문 허브가
// 영어권 SERP 에서 한국어 허브와 묶이지 못했다. (/guides/[slug] 는 이미
// 영문판 존재 여부에 따라 en 을 선언한다 — 허브만 누락)
metadata.alternates = {
  ...metadata.alternates,
  languages: {
    "ko-KR": "https://www.moneysalary.com/guides",
    en: "https://www.moneysalary.com/en/guides",
    "x-default": "https://www.moneysalary.com/guides",
  },
};

export default function GuidesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      {/* 308개 가이드 글 + 메인 = 광고 부재 시 수익 누수 큼. layout 자동 광고. */}
      <PageFooterAds maxWidth="3xl" />
      {/* 글별 보강 섹션(S3-4, 2026-09-12) — 반드시 PageFooterAds 아래(광고 위 UI 금지). layout 에는 params 가 없어
          서버가 supplements 맵을 넘기고 클라가 pathname 으로 슬러그를 고른다(CompanyRelatedJobs 패턴). 항목 없는 글은 null. */}
      <GuideSupplement map={guideSupplements} maxWidth="3xl" />
      {/* 공유 fallback은 광고 아래 — 광고 밀림 방지 (2026-08-16 수익 대응) */}
      <AutoShareSection contentType="guide" maxWidth="3xl" className="pb-16" />
      {/* /guides 인덱스 전용 주제별 허브 7곳(2026-11-18 R5 AFTERADS RL-52, 운영자 결정 질문 2) — 모든 광고(PageFooterAds)·보강·공유 뒤
          맨 끝. 기존 형제 순서 불변, /guides 밖에서는 null (GuideIndexHubLinks.tsx) */}
      <GuideIndexHubLinks hubs={GUIDE_INDEX_HUBS} />
    </>
  );
}
