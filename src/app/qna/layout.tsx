import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import PageFooterAds from "@/components/PageFooterAds";
import AutoShareSection from "@/components/AutoShareSection";
import LateScenes from "@/components/motion/LateScenes";

export const metadata: Metadata = buildPageMetadata({
 title: "연봉·세금 자주 묻는 질문 - 4대보험·연말정산 Q&A",
 description:
 "연봉 실수령액, 4대보험 공제, 연말정산 환급, 퇴직금, 성과급 세금 등 직장인이 가장 많이 묻는 질문에 2027년 세법 기준으로 명쾌하게 답합니다.",
 path: "/qna",
 keywords: ["연봉 FAQ", "세금 자주 묻는 질문", "4대보험 Q&A", "연말정산 질문"],
});

// JSON-LD(FAQPage·Breadcrumb)는 /qna 인덱스 page.tsx에서만 선언.
// layout에 두면 /qna/[slug] 59개 전부에 중복 주입돼 각 페이지의 자체 faqLd와 충돌한다.
export default function QnaLayout({ children, below }: { children: React.ReactNode; below: React.ReactNode }) {
 return (
 <>
 {children}
 {/* 목록과 질문별 페이지 공통 하단 광고 */}
 <PageFooterAds maxWidth="3xl" />
 {/* 마지막 광고 아래 — 답변의 2026년 숫자가 2027년에 어떻게 바뀌는지. 병렬 라우트 @below 가 그 쪽과 상관있는 줄만 그린다 */}
 {below}
 {/* 공유 fallback은 광고 아래 — 광고 밀림 방지 (2026-08-16 수익 대응) */}
 <AutoShareSection contentType="page" maxWidth="3xl" className="pb-16" />
 {/* 형광펜이 화면에 들어올 때 그어지게 지켜본다 — 아무것도 그리지 않는다 */}
 <LateScenes />
 </>
 );
}
