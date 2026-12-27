
import { koGuides, enGuides } from "@/lib/guidesContent";
import { permanentRedirect } from "next/navigation";
import Link from "@/components/AppLink";
import GuidePageClient from "./GuidePageClient";
import RelatedGuides from "@/components/RelatedGuides";
import { getRelatedGuides } from "@/lib/relatedGuides";
import { getGuidePrimaryCalculator } from "@/lib/guidePrimaryCalculator";
import GuideRelatedCalcs from "@/components/GuideRelatedCalcs";
import { guideSupplements } from "@/lib/guides/supplements";
import { CalcResultAd, HomeTopAd } from "@/components/AdPlacement";
import JsonLd from "@/components/JsonLd";
import LateScenes from "@/components/motion/LateScenes";
import TableTools from "@/components/TableTools";
import { speakableLd, articleLd, autoBreadcrumbLd, faqLd } from "@/lib/structuredData";
import { extractGuideFaqs } from "@/lib/guideFaq";
import { buildGuideMetadata } from "@/lib/seo";
import { Metadata } from "next";
import { rankRelatedGuides } from "@/lib/guideDiscovery";
import { getGuideContentDate } from "@/lib/guideContentRevisions";
import { withoutHeldBackGuides } from "@/lib/guideReleaseHoldback";

export const dynamic = 'force-static';

interface Props {
 params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
 return koGuides.map((guide) => ({
 slug: guide.slug,
 }));
}

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
 const params = await pendingParams;
 const guide = koGuides.find((g) => g.slug === params.slug);
 if (!guide) return {};

 // 표준 헬퍼로 키워드·robots·동적 OG 이미지·Article 타입을 일관 적용.
 const base = buildGuideMetadata({
 slug: guide.slug,
 // 검색 전용 제목이 있으면 그것을 쓴다(화면 h1·카드는 guide.title)
 title: guide.metaTitle ?? guide.title,
 // 검색 전용 보강 설명(META-07)이 있으면 그것을, 없으면 화면 TL;DR 과 같은 description 을 쓴다.
 description: guide.metaDescription ?? guide.description,
 publishedDate: guide.publishedDate,
 modifiedDate: guide.modifiedDate,
 tags: guide.tags,
 });

 // 가이드 hreflang: 영문 카운터파트가 실제 존재하는 슬러그에만 "en" 선언.
 // (영문판 없는 글에 en을 달면 /en/guides로 308 리디렉션돼 hreflang 오류 발생 — sitemap.ts와 동일 정책)
 const koUrl = `https://www.moneysalary.com/guides/${guide.slug}`;
 const hasEn = enGuides.some((g) => g.slug === guide.slug);

 return {
 ...base,
 alternates: {
 ...base.alternates,
 languages: hasEn
 ? {
 "ko-KR": koUrl,
 "en": `https://www.moneysalary.com/en/guides/${guide.slug}`,
 "x-default": koUrl,
 }
 : {
 "ko-KR": koUrl,
 "x-default": koUrl,
 },
 },
 };
}

export default async function GuidePage({ params: pendingParams }: Props) {
 const params = await pendingParams;
 const guide = koGuides.find((g) => g.slug === params.slug);

 if (!guide) {
 // GSC 404 출혈 차단(7차): 옛 가이드 슬러그 → /guides 메인 308
 permanentRedirect("/guides");
 }

 // 카드에 쓰는 4개 필드만 넘긴다 — 전체 Guide 를 넘기면 관련 글 3편의 본문 HTML 이
 // RSC payload 에 통째로 실린다(PERF-08: 쪽당 중앙값 13KB·최대 74KB).
 // 공개 보류 중인 새 가이드는 기존 가이드의 관련 글 3편에 넣지 않는다 — 광고 위 높이 불변 (guideReleaseHoldback.ts)
 const relatedGuides = rankRelatedGuides(withoutHeldBackGuides(koGuides, guide.slug), {
 currentSlug: guide.slug, category: guide.category, tags: guide.tags,
 }).slice(0, 3).map(({ slug, title, description, category }) => ({ slug, title, description, category }));

 const articleSchema = articleLd({
 title: guide.title,
 description: guide.description,
 slug: guide.slug,
 publishedDate: guide.publishedDate,
 modifiedDate: getGuideContentDate(guide),
 });

 const breadcrumbSchema = autoBreadcrumbLd(`/guides/${guide.slug}`, {
 leafName: guide.title,
 });

 // 본문의 "자주 묻는 질문" 섹션에서 빌드 타임 추출 — 가시 콘텐츠와 1:1 (중복 데이터 없음)
 // 레이아웃 푸터 광고 아래 보강 섹션(GuideSupplement, guides/layout.tsx)의 FAQ 도 같은 페이지에 보이므로 함께 포함한다.
 const guideFaqs = extractGuideFaqs(guide.content + (guideSupplements[guide.slug] ?? ""));

 return (
 <>
 <JsonLd
 data={[
 articleSchema,
 breadcrumbSchema,
 ...(guideFaqs.length > 0 ? [faqLd(guideFaqs)] : []),
 speakableLd({
 url: `/guides/${guide.slug}`,
 cssSelectors: [".guide-tldr", ".faq-answer"],
 }),
 ]}
 />
 <TableTools />
 <LateScenes />
 <GuidePageClient
 guide={{ ...guide, modifiedDate: getGuideContentDate(guide) }}
 relatedGuides={relatedGuides}
 relatedCalculator={getGuidePrimaryCalculator(guide)}
 />

 <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
 {/* 한↔영 상호 SSR 링크 — /en 트리 크롤 경로·링크 신호 확보 (hreflang과 동일 게이트) */}
 {enGuides.some((g) => g.slug === guide.slug) && (
 <div className="mb-6">
 <Link
 href={`/en/guides/${guide.slug}`}
 hrefLang="en"
 className="inline-flex items-center gap-2 text-sm font-bold text-electric hover:underline"
 >
 🇺🇸 Read this guide in English →
 </Link>
 </div>
 )}
 <CalcResultAd />

 <RelatedGuides
 items={getRelatedGuides({
 currentSlug: guide.slug,
 category: guide.category,
 tags: guide.tags,
 limit: 6,
 excludeSlugs: relatedGuides.map(({ slug }) => slug),
 })}
 title="더 깊이 알아보고 싶다면"
 />

 <GuideRelatedCalcs guideSlug={guide.slug} />

 <div className="my-8">
 <HomeTopAd />
 </div>

 {/* 글별 보강 섹션(GuideSupplement)은 여기(page)가 아니라 guides/layout.tsx 의 PageFooterAds 아래에서 렌더된다 —
    page 에 두면 레이아웃 푸터 광고 3개를 밀어낸다(광고 위 UI 삽입 금지, 2026-09-12 로컬 빌드 HTML 순서 검사로 확인). */}
 </div>
 </>
 );
}
