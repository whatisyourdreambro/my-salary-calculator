import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import PageFooterAds from "@/components/PageFooterAds";
import AutoShareSection from "@/components/AutoShareSection";
import TopicNextSteps from "@/components/TopicNextSteps";
import LateScenes from "@/components/motion/LateScenes";
import TableTools from "@/components/TableTools";
import ReportDataLinks from "./ReportDataLinks";

// /insights 인덱스 전용 메타데이터.
// /insights/<slug> 리포트 페이지는 자체 metadata 가 우선 적용된다.
export const metadata: Metadata = buildPageMetadata({
  title: "머니샐러리 데이터 리포트 — 연봉·성과급 데이터 분석",
  description:
    "국내 400여 개사 연봉 DB와 공시·정부 통계를 집계한 머니샐러리의 데이터 리포트. 업종별 초봉 순위, 성과급 지급률 총정리 등 자료별 조건을 확인하고 출처 표기 시 자유롭게 인용할 수 있습니다.",
  path: "/insights",
  keywords: [
    "연봉 데이터",
    "업종별 연봉",
    "연봉 리포트",
    "초봉 순위",
    "머니샐러리 데이터 리포트",
  ],
});

export default function InsightsLayout({
  children,
  below,
}: {
  children: React.ReactNode;
  /** 병렬 라우트 @below — 그 리포트에서 마지막 광고 아래에 두는 표(성과급 리포트만, 나머지는 null) */
  below: React.ReactNode;
}) {
  return (
    <>
      {children}
      <PageFooterAds maxWidth="3xl" />
      {below}
      {/* 원본 데이터 CSV·JSON + 위젯(/embed) 링크 — 마지막 광고(PageFooterAds) 아래에만.
          리포트 본문(방법론 섹션)은 광고 위라 삽입 금지. 슬러그 매핑은 컴포넌트 내부 (2026-09-05) */}
      <ReportDataLinks maxWidth="3xl" className="mt-6" />
      {/* 공유 fallback은 광고 아래 — 광고 밀림 방지 (2026-08-16 수익 대응) */}
      <AutoShareSection contentType="report" maxWidth="3xl" className="pb-16" />
      {/* 표의 막대와 메달을 지켜보고, 누른 줄을 복사하게 한다 — 둘 다 아무것도 그리지 않는다 */}
      <LateScenes />
      <TableTools />
      {/* '이어서 확인할 내용' 상자 — 반드시 맨 끝(모든 광고·공유 아래 + 기존 형제의 자동광고 CSS 경로 불변).
          2026-10-19 에 insights/page.tsx 의 <main> 끝에 들어가 PageFooterAds 를 밀던 것을 옮김(B12, 운영자 승인 2026-11-01).
          usePathname 으로 고르며 /insights 만 맵에 있다 — 리포트 페이지(/insights/<slug>)는 null (TopicNextSteps.tsx) */}
      <TopicNextSteps />
    </>
  );
}
