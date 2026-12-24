import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import AutoShareSection from "@/components/AutoShareSection";
import JsonLd from "@/components/JsonLd";
import { autoBreadcrumbLd } from "@/lib/structuredData";

export const metadata: Metadata = buildPageMetadata({
  title: "연봉 MBTI 테스트 — 나의 머니 성향 유형 분석",
  description:
    "5가지 질문으로 보는 재미용 돈 성향 테스트입니다. 유형별 강점·약점과 가상 연봉 그래프, 함께 읽을 재테크 가이드를 보여 줍니다. 공식 MBTI 검사나 연봉 예측이 아닙니다.",
  path: "/mbti-salary",
  keywords: [
    "연봉 MBTI",
    "머니 MBTI",
    "재테크 성향 테스트",
    "소비 성향 테스트",
    "돈 성향 테스트",
  ],
});

export default function MbtiSalaryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      {/* BreadcrumbList 구조화데이터(홈 > 잎) — 전면 최적화 (운영자 지시 2026-09-02) */}
      <JsonLd data={autoBreadcrumbLd("/mbti-salary", { leafName: "연봉 MBTI 테스트" })} />
      <AutoShareSection contentType="fun" maxWidth="3xl" />
    </>
  );
}
