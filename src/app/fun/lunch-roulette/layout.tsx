import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";

export const metadata: Metadata = buildPageMetadata({
 title: "직장인 점심 메뉴 룰렛 - 오늘 뭐 먹지?",
 description: "점심 메뉴가 고민인 직장인을 위한 추천 룰렛입니다. 김치찌개·돈까스·짜장면·초밥 등 12가지 메뉴 중 하나를 무작위로 골라 줍니다. 버튼 한 번이면 끝나고 결과는 공유할 수 있습니다.",
 path: "/fun/lunch-roulette",
 keywords: ["점심메뉴추천", "오늘뭐먹지", "점심룰렛", "메뉴고르기", "직장인점심"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
 const jsonLd = {
 "@context": "https://schema.org",
 "@type": "SoftwareApplication",
 "name": "직장인 점심 메뉴 룰렛",
 "description": "무작위 점심 메뉴 추천 및 의사결정 도구",
 "applicationCategory": "LifestyleApplication",
 "operatingSystem": "Any",
 "offers": {
 "@type": "Offer",
 "price": "0",
 "priceCurrency": "KRW"
 }
 };

 return (
 <>
 <JsonLd data={jsonLd} />
 {children}
 </>
 );
}
