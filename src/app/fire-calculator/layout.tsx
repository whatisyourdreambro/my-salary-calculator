import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import AutoShareSection from "@/components/AutoShareSection";

export const metadata: Metadata = buildPageMetadata({
 title: "파이어족 FIRE 조기은퇴 계산기 - 경제적 자유 시뮬레이션 (2026)",
 description:
 "현재 자산·월 저축액·목표 생활비를 넣으면 파이어족 조기은퇴(FIRE) 가능 시점을 계산합니다. 4% 룰 기반 은퇴 자산 목표와 Coast·Barista FIRE 목표액까지 무료로 보여 줍니다.",
 path: "/fire-calculator",
 keywords: [
 "FIRE 계산기",
 "파이어족 계산기",
 "파이어 계산기",
 "조기은퇴 계산기",
 "경제적 자유",
 "은퇴 자산 시뮬레이션",
 "4% 룰",
 "재테크 계산기",
 ],
});

export default function FireCalculatorLayout({ children }: { children: React.ReactNode }) {
 return (
 <>
 {children}
 <AutoShareSection contentType="tool" maxWidth="4xl" />
 </>
 );
}
