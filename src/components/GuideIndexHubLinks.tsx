"use client";

// /guides 인덱스 전용 '주제별 가이드 허브' 링크 7곳 (10월 MI-14 640e8d117 — 2026-11-18 R5 AFTERADS 재착지, RL-52).
// GuidesListClient 는 SSR 에서 카드 일부만 <a> 로 내고 필터·더보기는 <button> 이라 크롤러가 따라갈 수 없다.
// 카테고리 허브(/guides/category/*)는 가이드 전편을 SSR 목록으로 덮지만 /guides 인덱스에서 링크가 0 이었다.
// ★ 배치 규칙: guides/layout.tsx 에서 PageFooterAds(레이아웃 마지막 광고)·GuideSupplement·AutoShareSection 뒤 맨 끝에만.
// - layout 은 /guides/[slug]·/guides/category/* 에도 적용되므로 usePathname 으로 /guides 에서만 렌더한다(SSR 에도 동작).
// - 편수는 서버(layout)가 koGuideCards 를 withoutHeldBackGuides 로 거른 뒤 빌드 시 계산해 넘긴다 — 허브 쪽 목록과 같은 수.
//   guidesData 는 여기서 import 금지(클라 번들 오염).
import { usePathname } from "next/navigation";
import Link from "@/components/AppLink";

export interface GuideIndexHub {
  slug: string;
  title: string;
  count: number;
}

/** /guides 인덱스(끝 슬래시 허용)에서만 true */
export function isGuidesIndexPath(pathname: string | null): boolean {
  return pathname === "/guides" || pathname === "/guides/";
}

export default function GuideIndexHubLinks({ hubs }: { hubs: GuideIndexHub[] }) {
  const pathname = usePathname();
  if (!isGuidesIndexPath(pathname) || hubs.length === 0) return null;
  return (
    <section
      data-msy-module="guides-hub-links"
      aria-labelledby="guides-hub-links-title"
      className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 mb-12"
    >
      <h2 id="guides-hub-links-title" className="text-2xl font-bold tracking-tight text-foreground mb-4">
        주제별 가이드 허브
      </h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {hubs.map((hub) => (
          <li key={hub.slug}>
            <Link
              href={`/guides/category/${hub.slug}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 text-sm font-semibold text-foreground hover:border-primary transition-colors"
            >
              <span>{hub.title}</span>
              <span className="text-muted-foreground tabular-nums">{hub.count}편</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
