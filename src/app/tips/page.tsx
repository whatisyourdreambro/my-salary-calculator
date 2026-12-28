import TopicNextSteps from '@/components/TopicNextSteps';
import type { Metadata } from "next";
import { BookOpen, TrendingUp, Shield, CreditCard, Home, Briefcase, ChevronRight } from "lucide-react";
import Link from "@/components/AppLink";
import { HomeTopAd, InArticleAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import JsonLd from "@/components/JsonLd";
import LateScenes from "@/components/motion/LateScenes";
import PenText from "@/components/PenText";
import ShareSection from "@/components/ShareSection";
import { autoBreadcrumbLd, faqLd } from "@/lib/structuredData";
import { buildPageMetadata } from "@/lib/seo";

// 9차 점검 — buildPageMetadata 표준화 + JsonLd 추가 (Breadcrumb + Article + FAQ rich result)
export const metadata: Metadata = buildPageMetadata({
 title: "2026 직장인 꿀팁 15선 — 연봉 협상부터 절세·재테크·내집마련까지",
 description:
 "연봉 협상 타이밍, IRP·연금저축 최대 148.5만원 세액공제, 청약통장 소득공제 등 5개 카테고리 15가지 직장인 재정 꿀팁 총정리.",
 path: "/tips",
 ogType: "article",
 publishedTime: "2026-05-23",
 modifiedTime: "2026-12-25T00:00:00+09:00",
 keywords: [
 "직장인 꿀팁",
 "연봉 협상 전략",
 "직장인 절세",
 "직장인 재테크",
 "연말정산 환급",
 "IRP 연금저축 절세",
 "청약통장 소득공제",
 "신생아 특례대출",
 ],
});

const tips = [
 {
 category: "연봉 협상",
 icon: TrendingUp,
 items: [
 { title: "연봉 협상 '최적 타이밍'은 언제인가", desc: "이직 제안과 시장 시세 자료는 협상 근거가 될 수 있습니다. 역제안의 조건·유효기간과 현재 회사의 보상안을 함께 비교하세요." },
 { title: "연봉 외 복리후생 협상법", desc: "성과급 구조, 주식매수선택권(스톡옵션), 퇴직연금 기여율은 세후 소득에 직접적 영향을 줍니다. 연봉 외 '보이지 않는 연봉' 항목을 꼭 따지세요." },
 { title: "이직 시 꼭 확인해야 할 4대 보험 공백 처리", desc: "퇴직 ~ 재입사 사이 '임의계속가입'으로 건강보험료 폭탄을 막을 수 있습니다. 실업급여 신청 자격도 사전에 확인하세요." },
 ]
 },
 {
 category: "절세 전략",
 icon: Shield,
 items: [
 { title: "연말정산 환급 최대화 공제", desc: "신용카드보다 체크카드(공제율 30%), 전통시장(40%)을 전략적으로 혼합 사용하면 환급액이 달라집니다." },
 { title: "IRP·연금저축 세액공제 한도 완벽 정리", desc: "2026년 기준 IRP+연금저축 합산 최대 900만원(세액공제 13.2%~16.5%)을 최대한 활용하면 세금을 매년 최대 148만원 절감할 수 있습니다." },
 { title: "중소기업 취업자 소득세 감면 놓치지 말기", desc: "만 34세 이하 중소기업 취업자는 소득세 90%(한도 200만원)를 감면받을 수 있습니다. 국세청 자동 적용이 안 되므로 직접 신청해야 합니다." },
 ]
 },
 {
 category: "재테크 입문",
 icon: CreditCard,
 items: [
 { title: "직장인 첫 투자, ETF 비교 항목", desc: "S&P500 ETF(TIGER, KODEX)는 분산투자 효과로 개별 종목 리스크를 줄입니다. 매월 자동 매수 설정이 핵심입니다." },
 { title: "청약통장 제대로 쌓는 법", desc: "주택청약종합저축 소득공제는 자격요건 충족 시 연 납입액 300만원 한도의 40%입니다. 납입액 한도와 실제 소득공제액을 구분해 확인하세요." },
 { title: "퇴직연금 DC형 vs DB형 어떤 게 유리할까", desc: "연봉 인상률이 높다면 DB형, 투자 운용에 자신 있다면 DC형이 유리합니다. DC형 운용은 손실도 날 수 있습니다." },
 ]
 },
 {
 category: "부동산 & 내집마련",
 icon: Home,
 items: [
 { title: "생애 최초 주택 구입 세금 혜택 총정리", desc: "취득세 최대 200만원 감면 + 디딤돌 대출(최저 2.85% 금리)을 활용하면 초기 비용을 크게 줄일 수 있습니다. DSR 40% 규제 하에서의 대출 한도 계산이 필수입니다." },
 { title: "전세 vs 월세, 2026년 기준으로 따져보기", desc: "전월세 전환율이 보증금 마련 비용·기회비용보다 낮으면 월세 비용이 더 낮을 수 있습니다. 보증금·이자·월세를 같은 기간으로 비교하세요." },
 { title: "신생아 특례대출 자격 조건 완벽 정리", desc: "접수일 기준 2년 내 출산 가구는 연 1.8~4.5% 특례금리로 최대 4억원까지 대출 가능합니다. 소득은 부부합산 1.3억(맞벌이 2억) 이하입니다." },
 ]
 },
 {
 category: "커리어 & 자기계발",
 icon: Briefcase,
 items: [
 { title: "직장인이 받을 수 있는 국가지원 교육비 정리", desc: "국민내일배움카드로 최대 300만~500만원의 교육비를 정부가 지원합니다. 재직자도 신청 가능합니다." },
 { title: "부업·N잡 수익, 세금 신고 제대로 하는 법", desc: "연간 500만원 이하 사업 소득도 종합소득세 신고 대상입니다. 필요경비 처리로 세부담을 낮출 수 있습니다." },
 { title: "직장인 대출, 신용점수 올리는 현실적인 방법", desc: "신용관리 서비스에서 본인의 평가 항목과 납부 기록을 확인하세요. 같은 행동이라도 개인별 신용정보와 평가 방식에 따라 점수 변화가 다릅니다." },
 ]
 },
];

const relatedLinks = [
 { label: "연봉 계산기", href: "/", desc: "내 실수령액 계산" },
 { label: "연말정산 계산기", href: "/year-end-tax", desc: "환급액 미리 보기" },
 { label: "IRP·연금 계산기", href: "/tools/finance/irp", desc: "노후 자산 시뮬레이션" },
 { label: "주택청약 공제 계산", href: "/calc/housing-subscription", desc: "청약 납입 공제액 확인" },
];

export default function TipsPage() {
 // 9차 — JsonLd FAQ Schema: 15개 tip 모두 Q&A 형식으로 SERP rich result 노출
 const faqItems = tips.flatMap((section) =>
 section.items.map((item) => ({
 question: item.title,
 answer: item.desc,
 }))
 );

 return (
 <main className="w-full min-h-screen bg-white px-4 pt-28 pb-20 font-sans">
 <JsonLd
 data={[
 autoBreadcrumbLd("/tips", { leafName: "직장인 꿀팁 모음" }),
 faqLd(faqItems),
 ]}
 />
 {/* Hero */}
 <div data-ms-enter="each" className="max-w-4xl mx-auto text-center mb-16 pb-12 border-b border-canvas">
 <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary text-sm font-bold rounded-sm mb-6 uppercase tracking-widest">
 <BookOpen size={16} /> 직장인 필수 금융 지식
 </div>
 <h1 className="text-4xl font-black tracking-tight text-navy mb-4 leading-tight">
 직장인 꿀팁 완전정복
 </h1>
 <p className="text-faint-blue text-lg font-medium max-w-2xl mx-auto">
 연봉 협상부터 절세, 재테크, 내집마련까지 직장인이 확인할 재정 점검 항목을 정리했습니다.
 </p>
 </div>

 <div className="max-w-4xl mx-auto space-y-16">
 {/* Ad Top */}
 <HomeTopAd />

 {/* Quick Links */}
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
 {relatedLinks.map((link) => (
 <Link key={link.href} href={link.href} className="group p-4 border border-canvas rounded-xl hover:border-primary hover:bg-primary/5 transition-all">
 <p className="font-bold text-navy group-hover:text-primary text-sm mb-1 transition-colors">{link.label}</p>
 <p className="text-xs text-faint-blue">{link.desc}</p>
 <ChevronRight size={14} className="text-faint-blue group-hover:text-primary mt-2 transition-colors" />
 </Link>
 ))}
 </div>

 {/* Tips Sections */}
 {tips.map((section, si) => (
 <div key={si}>
 <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-primary">
 <div className="w-10 h-10 rounded-sm bg-primary flex items-center justify-center">
 <section.icon size={20} className="text-white" />
 </div>
 <h2 className="text-xl font-black text-navy">{section.category}</h2>
 </div>
 <div className="space-y-4">
 {section.items.map((item, ii) => (
 <div key={ii} className="p-6 rounded-xl border border-canvas bg-white hover:border-primary/30 hover:shadow-sm transition-all">
 <h3 className="font-bold text-navy text-base mb-2 leading-snug">{item.title}</h3>
 <p className="ms-pens text-muted-blue text-sm leading-relaxed"><PenText scene="" max={2}>{item.desc}</PenText></p>
 </div>
 ))}
 </div>
 {si === 1 && (
 <div className="mt-8">
 <InArticleAd />
 </div>
 )}
 {si === 3 && (
 <div className="mt-8">
 <GuideMidAd />
 </div>
 )}
 </div>
 ))}

 {/* Bottom Ad */}
 <CoupangBanner
 responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
 />

 <ShareSection heading="도움이 됐다면 공유해 주세요" contentType="page" className="mt-10" />

 {/* 본문 끝 관련콘텐츠형 광고 — 15선 목록·쿠팡 배너·공유 섹션 아래(광고 연속 배치 회피), 전면 최적화 (운영자 지시 2026-09-02) */}
 <MultiplexAd />
 </div>
   <TopicNextSteps path="/tips" />
 <LateScenes />
 </main>
 );
}