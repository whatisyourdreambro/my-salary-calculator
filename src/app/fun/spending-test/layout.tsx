import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";

export const metadata: Metadata = buildPageMetadata({
 title: "소비 성향 테스트 - 나의 소비 습관은 어떤 동물일까?",
 description: "4가지 질문으로 나의 소비 습관을 동물 캐릭터로 알려 주는 재미용 소비 성향 테스트. 사자·거북이·다람쥐·토끼 중 나는 어떤 쪽인지 확인하고 결과 이미지를 공유해 보세요.",
 path: "/fun/spending-test",
 keywords: ["과소비테스트", "소비습관", "절약팁", "짠테크", "심리테스트", "재무진단"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
 const jsonLd = {
 "@context": "https://schema.org",
 "@type": "SoftwareApplication",
 "name": "소비 성향 테스트",
 "description": "4가지 질문으로 소비 습관을 동물 캐릭터로 보여 주는 재미용 테스트",
 "applicationCategory": "EntertainmentApplication",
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
