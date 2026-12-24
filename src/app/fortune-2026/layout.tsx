import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import AutoShareSection from "@/components/AutoShareSection";
import JsonLd from "@/components/JsonLd";
import { autoBreadcrumbLd } from "@/lib/structuredData";

export const metadata: Metadata = buildPageMetadata({
 title: "2026 운세 — 직장인 재물·연봉 운세 한 번에",
 description:
 "태어난 연도와 월을 넣으면 띠와 2026년 재물운·커리어운·연봉운 문구를 보여 주는 재미용 직장인 운세입니다. 실제 운세나 투자 시기를 예측하지 않습니다.",
 path: "/fortune-2026",
 keywords: ["2026 운세", "직장인 운세", "재물운", "연봉 운세", "이직 운세"],
});

export default function Fortune2026Layout({ children }: { children: React.ReactNode }) {
 return (
 <>
 {children}
 {/* BreadcrumbList 구조화데이터(홈 > 잎) — 전면 최적화 (운영자 지시 2026-09-02) */}
 <JsonLd data={autoBreadcrumbLd("/fortune-2026", { leafName: "2026 직장인 운세" })} />
 <AutoShareSection contentType="fun" maxWidth="3xl" />
 </>
 );
}
