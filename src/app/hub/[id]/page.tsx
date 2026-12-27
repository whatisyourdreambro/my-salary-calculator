// src/app/hub/[id]/page.tsx
// 주제별 허브(필러) 페이지 — hubs.ts 의 모든 허브를 단일 동적 라우트로 정적 생성.

import TopicNextSteps from '@/components/TopicNextSteps';
import { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import Link from "@/components/AppLink";
import { ArrowRight } from "lucide-react";
import { getHubById, getAllHubIds, hubs } from "@/lib/hubs";
import { buildPageMetadata, clampToSentence } from "@/lib/seo";
import { autoBreadcrumbLd } from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  HomeTopAd,
  InArticleAd,
  GuideMidAd,
  CalcResultAd,
  MultiplexAd,
} from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareSection from "@/components/ShareSection";

export const dynamic = "force-static";

export async function generateStaticParams() {
  return getAllHubIds().map((id) => ({ id }));
}

export async function generateMetadata({
  params: pendingParams,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const params = await pendingParams;
  const hub = getHubById(params.id);
  if (!hub) return { title: "Not Found" };

  const intro = hub.intro[0];
  // lens-meta-F05: 158자를 넘으면 문장 끝에서 자른다(/hub/fire 만 해당, 나머지는 그대로).
  const description = clampToSentence(intro, 158);

  return buildPageMetadata({
    title: hub.title,
    description,
    path: `/hub/${hub.id}`,
    keywords: hub.keywords,
  });
}

export default async function HubPage({ params: pendingParams }: { params: Promise<{ id: string }> }) {
  const params = await pendingParams;
  const hub = getHubById(params.id);
  // GSC 404 출혈 차단(7차): 옛 허브 ID → /hub 메인 308
  if (!hub) permanentRedirect("/hub");

  const otherHubs = hubs.filter((h) => h.id !== hub.id);

  return (
    <main className="min-h-screen bg-canvas dark:bg-canvas-950 pb-20">
      <JsonLd
        data={[autoBreadcrumbLd(`/hub/${hub.id}`, { leafName: hub.title })]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        <Breadcrumbs path={`/hub/${hub.id}`} leafName={hub.title} className="mb-6" />

        <header data-ms-enter="each" className="mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-10 text-electric font-bold text-xs uppercase tracking-wider mb-4">
            주제별 종합 가이드
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-navy dark:text-canvas-50 mb-3">
            {hub.title}
          </h1>
          <p className="text-lg text-muted-blue dark:text-canvas-300">
            {hub.tagline}
          </p>
        </header>

        <article className="space-y-4 mb-10">
          {hub.intro.map((paragraph, i) => (
            <p
              key={i}
              className="text-base leading-7 text-muted-blue dark:text-canvas-300"
            >
              {paragraph}
            </p>
          ))}
        </article>

        <HomeTopAd />

        <div className="space-y-10 mt-8">
          {hub.sections.map((section, si) => (
            <section key={section.heading}>
              <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-4">
                {section.heading}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {section.links.map((link) => (
                  <Link
                    key={`${link.href}-${link.label}`}
                    href={link.href}
                    className="group flex items-start gap-3 p-4 bg-white dark:bg-canvas-900 rounded-2xl border border-canvas-200 dark:border-canvas-800 hover:border-electric transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-navy dark:text-canvas-50 group-hover:text-electric transition-colors">
                        {link.label}
                      </p>
                      <p className="text-xs text-muted-blue dark:text-canvas-400 mt-1 leading-relaxed">
                        {link.desc}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-electric flex-shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                ))}
              </div>
              {/* 첫 섹션 직후 슬롯 — 상단 광고(HomeTop)와 섹션 1개 간격 유지 */}
              {si === 0 && (
                <div className="mt-8">
                  <CalcResultAd />
                </div>
              )}
              {si === 1 && (
                <div className="mt-8">
                  <InArticleAd />
                </div>
              )}
              {/* 스크롤 깊은 지점 슬롯 보강 — 4번째 섹션 직후 (운영자 승인 2026-07-13) */}
              {si === 3 && (
                <div className="mt-8">
                  <GuideMidAd />
                </div>
              )}
            </section>
          ))}
        </div>

        <div className="mt-10">
          <CoupangBanner
            responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
          />
        </div>

        <nav aria-label="다른 주제 종합 가이드" className="mt-12 pt-8 border-t border-canvas-200 dark:border-canvas-800">
          <h2 className="text-sm font-black text-faint-blue uppercase tracking-widest mb-4">
            다른 주제 종합 가이드
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {otherHubs.map((other) => (
              <Link
                key={other.id}
                href={`/hub/${other.id}`}
                className="group flex items-center justify-between gap-3 p-4 bg-white dark:bg-canvas-900 rounded-2xl border border-canvas-200 dark:border-canvas-800 hover:border-electric transition-colors"
              >
                <span className="font-bold text-navy dark:text-canvas-50 group-hover:text-electric transition-colors">
                  {other.title.split(" — ")[0]}
                </span>
                <ArrowRight className="w-4 h-4 text-electric flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ))}
          </div>
        </nav>

        {/* 본문 끝 멀티플렉스(관련 콘텐츠형) — 다른 주제 링크 직후, 쿠팡 아래로 기존 광고 밀림 없음 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <div className="mt-10">
          <MultiplexAd />
        </div>
        {/* 공유 버튼 — 마지막 광고 아래(하이드레이션 뒤에 나타나도 광고가 밀리지 않게, OF4 A1). 광고 위로 되돌리지 말 것. */}
        <ShareSection contentType="page" className="mt-10" />

        {/* 새로 추가된 계산기·안내(2026-11-18 R5 AFTERADS RL-52, 10월 MI-15 — 운영자 결정 질문 2) — 마지막 광고(MultiplexAd)·공유 뒤,
            TopicNextSteps 앞. 섹션 배열은 광고 사이라 건드리지 않는다. afterAdsLinks 가 없는 허브는 렌더하지 않음(hubs.ts) */}
        {hub.afterAdsLinks && hub.afterAdsLinks.length > 0 && (
          <section data-msy-module="hub-after-ads" aria-labelledby="hub-after-ads-title" className="mt-10">
            <h2 id="hub-after-ads-title" className="text-xl font-black text-navy dark:text-canvas-50 mb-4">
              새로 추가된 계산기·안내
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {hub.afterAdsLinks.map((link) => (
                <Link
                  key={`${link.href}-${link.label}`}
                  href={link.href}
                  className="group flex items-start gap-3 p-4 bg-white dark:bg-canvas-900 rounded-2xl border border-canvas-200 dark:border-canvas-800 hover:border-electric transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-navy dark:text-canvas-50 group-hover:text-electric transition-colors">
                      {link.label}
                    </p>
                    <p className="text-xs text-muted-blue dark:text-canvas-400 mt-1 leading-relaxed">
                      {link.desc}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-electric flex-shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
      <TopicNextSteps path={`/hub/${hub.id}`} />
    </main>
  );
}
