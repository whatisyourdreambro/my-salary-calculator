// src/app/glossary/[slug]/page.tsx
// 글로서리 용어별 정적 페이지 — long-tail 키워드 ("X 뜻", "X 의미") 노출 50배 증폭.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { ArrowRight, BookOpen, Sparkles, Hash, TrendingUp, Calculator } from "lucide-react";
import {
 toGlossarySlug,
 glossaryData,
 getGlossaryBySlug,
 getRelatedGlossaryItems,
 type GlossaryItem,
} from "@/data/glossaryData";
import { josa } from "@/lib/josa";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import {
 autoBreadcrumbLd,
 faqLd,
} from "@/lib/structuredData";
import {
 HomeTopAd,
 InArticleAd,
 GuideMidAd,
 CalcResultAd,
 MultiplexAd,
} from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import Breadcrumbs from "@/components/Breadcrumbs";
import PenText from "@/components/PenText";

// The static Pages exporter owns encoded-path aliases; only known terms are built.
export const dynamicParams = false;
export function generateStaticParams(): { slug: string }[] {
 return glossaryData.map(item => ({ slug: toGlossarySlug(item.title) }));
}

/** 메타 설명 — "{용어}는 {요약}. {본문 첫 완결 문장}" (약 120자 이내, 말줄임 없이 문장 끝에서 끝낸다).
 *  첫 문장까지 넣으면 넘치는 용어는 요약 뒤에 카테고리 안내로 마무리한다 (META-10, 2026-09-25). */
const GLOSSARY_DESCRIPTION_MAX = 120;

/** 요약 문구 끝맺음 — "빌려줄까?" 같은 물음표 요약에 마침표를 덧붙여 "?."가 되지 않게 */
function summarySentence(summary: string): string {
 return /[.?!]$/.test(summary) ? summary : `${summary}.`;
}

function buildGlossaryDescription(item: GlossaryItem): string {
 const head = `${josa(item.title, "은/는")} ${summarySentence(item.summary)}`;
 const firstSentence = item.content.match(/^.+?[.?!](?=\s|$)/)?.[0];
 if (firstSentence && `${head} ${firstSentence}`.length <= GLOSSARY_DESCRIPTION_MAX) {
 return `${head} ${firstSentence}`;
 }
 return `${head} ${item.category} 용어 쉬운 비유 해설.`;
}

export async function generateMetadata({
 params: pendingParams,
}: {
 params: Promise<{ slug: string }>;
}): Promise<Metadata> {
 const params = await pendingParams;
 const item = getGlossaryBySlug(params.slug);
 if (!item) notFound();

 return buildPageMetadata({
 title: `${item.title} 뜻과 의미 — ${item.summary}`,
 description: buildGlossaryDescription(item),
 path: `/glossary/${toGlossarySlug(item.title)}`,
 keywords: [
 `${item.title} 뜻`,
 `${item.title} 의미`,
 josa(item.title, "이란/란"),
 item.category,
 ],
 });
}

function buildDefinedTermLd(item: { title: string; summary: string; content: string }) {
 return {
 "@context": "https://schema.org",
 "@type": "DefinedTerm",
 name: item.title,
 // about 은 Thing 을 기대하는 속성이라 본문 텍스트 대신 description 에 정의문을 싣는다 (META-10)
 description: item.content,
 inDefinedTermSet: "https://www.moneysalary.com/glossary",
 url: `https://www.moneysalary.com/glossary/${toGlossarySlug(item.title)}`,
 };
}

export default async function GlossaryDetailPage({
 params: pendingParams,
}: {
 params: Promise<{ slug: string }>;
}) {
 const params = await pendingParams;
 const item = getGlossaryBySlug(params.slug);
 // 허브는 이 용어를 대체하지 않는다. 실제 대응 URL이 없는 주소는 404로 응답한다.
 if (!item) notFound();

 const Icon = item.icon;
 const related = getRelatedGlossaryItems(item, 5);

 const faqItems = [
 {
 question: `${josa(item.title, "이/가")} 무엇인가요?`,
 answer: `${summarySentence(item.summary)} ${item.content}`,
 },
 {
 question: `${josa(item.title, "을/를")} 쉽게 비유하면?`,
 answer: item.analogy,
 },
 {
 question: `2026년 기준 ${item.title} 핵심 수치는?`,
 answer: item.stat2026,
 },
 {
 question: `월급 300만원 직장인 기준 ${item.title} 계산 예시는?`,
 answer: item.example300,
 },
 {
 question: `${item.title} 관련 알아두면 좋은 팁은?`,
 answer: item.tip,
 },
 ];

 return (
 <main className="w-full min-h-screen bg-canvas pb-20">
 <JsonLd
 data={[
 autoBreadcrumbLd(`/glossary/${toGlossarySlug(item.title)}`, {
 leafName: item.title,
 }),
 buildDefinedTermLd(item),
 faqLd(faqItems),
 ]}
 />

 <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
 <Breadcrumbs
 path={`/glossary/${toGlossarySlug(item.title)}`}
 leafName={item.title}
 className="mb-6"
 />

 <header data-ms-enter="each" className="mb-8">
 <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-10 text-electric font-bold text-xs uppercase tracking-wider mb-4">
 <BookOpen className="w-3 h-3" />
 {item.category}
 </span>
 <div className="flex items-start gap-4">
 <div className="p-4 bg-electric-10 rounded-2xl text-electric flex-shrink-0">
 <Icon className="w-8 h-8" />
 </div>
 <div>
 <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-navy dark:text-canvas-50 mb-2">
 {item.title}
 </h1>
 <p className="text-lg text-muted-blue italic">
 {`“${item.summary}”`}
 </p>
 </div>
 </div>
 </header>

 <HomeTopAd />

 <article className="prose prose-slate dark:prose-invert max-w-none mb-10">
 <h2 className="text-2xl font-black text-navy dark:text-canvas-50 !mt-8 !mb-4">
 {item.title} 자세히 알아보기
 </h2>
 <p className="text-base leading-7 text-muted-blue dark:text-canvas-300">
 {item.content}
 </p>

 <div className="bg-canvas-100 dark:bg-canvas-800 p-6 rounded-2xl !mt-6 not-prose">
 <h3 className="font-bold text-navy dark:text-canvas-50 mb-3 flex items-center gap-2">
 <Hash className="w-4 h-4 text-electric" />
 쉽게 말하면
 </h3>
 <p className="text-base leading-7 text-muted-blue dark:text-canvas-300">
 {item.analogy}
 </p>
 </div>

 <div className="bg-electric-5 border border-electric-20 p-6 rounded-2xl !mt-4 not-prose">
 <h3 className="font-bold text-electric mb-3 flex items-center gap-2">
 <Sparkles className="w-4 h-4" />
 알아두기
 </h3>
 <p className="text-base leading-7 text-muted-blue dark:text-canvas-300">
 {item.tip}
 </p>
 </div>

 {/* 본문 중간 광고 — 개념 설명과 수치 섹션 사이 (운영자 승인 2026-07-13) */}
 <div className="not-prose">
 <GuideMidAd />
 </div>

 {/* 2026 확정 수치 — thin content 해소: 용어별 고유 본문 (faqLd와 동일 텍스트) */}
 <h2 className="text-2xl font-black text-navy dark:text-canvas-50 !mt-10 !mb-4 flex items-center gap-2">
 <TrendingUp className="w-6 h-6 text-electric" />
 2026년 기준 핵심 수치
 </h2>
 <p className="ms-pens text-base leading-7 text-muted-blue dark:text-canvas-300">
 <PenText scene="">{item.stat2026}</PenText>
 </p>

 {/* 월급 300만원 구체 계산 예시 — 검색 의도("내 경우엔 얼마?") 직접 대응 */}
 <h2 className="text-2xl font-black text-navy dark:text-canvas-50 !mt-10 !mb-4 flex items-center gap-2">
 <Calculator className="w-6 h-6 text-electric" />
 월급 300만원 직장인 계산 예시
 </h2>
 <p className="ms-pens text-base leading-7 text-muted-blue dark:text-canvas-300">
 <PenText scene="">{item.example300}</PenText>
 </p>
 </article>

 <InArticleAd />

 {/* 관련 페이지 안내 — 용어 → 계산기/가이드 내부링크 */}
 <section className="mb-10 bg-white dark:bg-canvas-900 p-6 rounded-2xl border border-canvas-200 dark:border-canvas-800">
 <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-3">
 함께 보면 좋은 페이지
 </h2>
 <p className="text-sm leading-6 text-muted-blue dark:text-canvas-300 mb-4">
 {item.relatedNote}
 </p>
 <div className="flex flex-wrap gap-2">
 {item.relatedLinks.map((link) => (
 <Link
 key={link.href}
 href={link.href}
 className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-electric-10 text-electric font-bold text-sm hover:bg-electric hover:text-white transition-colors"
 >
 {link.label}
 <ArrowRight className="w-3.5 h-3.5" />
 </Link>
 ))}
 </div>
 </section>

 {/* 본문 소비 완료 지점 광고 — 관련 페이지 안내와 카테고리 다른 용어 사이.
 관련 용어가 없으면 쿠팡 배너와 연속 배치가 되므로 함께 생략 (연속 광고 금지 규칙) */}
 {related.length > 0 && <CalcResultAd />}

 {related.length > 0 && (
 <section className="mb-10">
 <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-4">
 {item.category} 카테고리의 다른 용어
 </h2>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 {related.map((rel) => {
 const RelIcon = rel.icon;
 return (
 <Link
 key={rel.title}
 href={`/glossary/${toGlossarySlug(rel.title)}`}
 className="group flex items-start gap-3 p-4 bg-white dark:bg-canvas-900 rounded-2xl border border-canvas-200 dark:border-canvas-800 hover:border-electric transition-colors"
 >
 <div className="p-2 bg-canvas-100 dark:bg-canvas-800 rounded-xl text-electric flex-shrink-0">
 <RelIcon className="w-5 h-5" />
 </div>
 <div className="flex-1 min-w-0">
 <p className="font-bold text-navy dark:text-canvas-50 group-hover:text-electric transition-colors">
 {rel.title}
 </p>
 <p className="text-xs text-muted-blue mt-1 line-clamp-1">
 {rel.summary}
 </p>
 </div>
 <ArrowRight className="w-4 h-4 text-electric flex-shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
 </Link>
 );
 })}
 </div>
 </section>
 )}

 <CoupangBanner
 responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
 />

 <section className="mt-10 bg-white dark:bg-canvas-900 p-6 rounded-2xl border border-canvas-200 dark:border-canvas-800">
 <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-4">
 다음 단계 — 직접 계산해보기
 </h2>
 <ul className="space-y-2 text-sm">
 <li>
 <Link href="/calc" className="text-electric hover:underline font-bold">
 → 전체 금융 계산기 둘러보기
 </Link>
 </li>
 <li>
 <Link href="/salary/50000000" className="text-electric hover:underline font-bold">
 → 연봉 5천만원 실수령액 시뮬레이션
 </Link>
 </li>
 <li>
 <Link href="/guides" className="text-electric hover:underline font-bold">
 → 직장인 금융 가이드 전체 보기
 </Link>
 </li>
 </ul>
 </section>

 {/* 본문 끝 멀티플렉스(관련 콘텐츠형) — 다음 단계 섹션 직후, 전 광고 아래로 기존 광고 밀림 없음 — 전면 최적화 (운영자 지시 2026-09-02) */}
 <div className="mt-10">
 <MultiplexAd />
 </div>
 </div>
 </main>
 );
}
