// src/app/fun/layout.tsx
//
// /fun/* 페이지(20+ 게임/재미 도구) 공통 푸터.
// 결과 화면 후 광고 + 쿠팡 배너 일괄 노출.
//
// noindex 처리: /fun 페이지들은 세션 단위 결과(공유링크 등)가 많아
// thin content 정책에 걸리기 쉬움. 카테고리 인덱스나 공유 링크 라우트는
// 각 page.tsx에서 개별 metadata로 noindex 결정 (이 layout은 가시성에만 관여).

import type { Metadata } from "next";
import { CalcResultAd, HomeTopAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import AutoBreadcrumb from "@/components/AutoBreadcrumb";
import AutoShareSection from "@/components/AutoShareSection";
import FunRelatedPages from "@/components/FunRelatedPages";
import FunOfficialWageStats from "@/components/FunOfficialWageStats";

export const metadata: Metadata = {
  // 카테고리 단위 robots 기본값 — 개별 page.tsx에서 override 가능
  robots: {
    index: true,
    follow: true,
  },
};

export default function FunLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AutoBreadcrumb />
      {children}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="my-6">
          <CalcResultAd />
        </div>
        <CoupangBanner
          responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
        />
        <div className="mt-6">
          <HomeTopAd />
        </div>
      </div>
      {/* 연봉 순위 두 쪽에서만 보인다. 마지막 광고(HomeTopAd) 아래라 광고 자리는 그대로 */}
      <FunOfficialWageStats />
      {/* 공유 fallback은 광고 블록 아래 — 광고 밀림 방지 (2026-08-16 수익 대응) */}
      <AutoShareSection contentType="fun" maxWidth="3xl" className="pb-16" />
      <FunRelatedPages />
    </>
  );
}
