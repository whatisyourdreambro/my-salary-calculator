// FIRE 조기은퇴 계산기 — 글·구조화 데이터·광고는 서버가 그리고, 계산기는 Client.tsx (2026-12-27 나눔)
import { GuideMidAd } from "@/components/AdPlacement";
import JsonLd from "@/components/JsonLd";
import PageFooterAds from "@/components/PageFooterAds";
import RelatedCalculators from "@/components/RelatedCalculators";
import {
 autoBreadcrumbLd,
 faqLd,
 softwareApplicationLd,
} from "@/lib/structuredData";
import { Landmark } from "lucide-react";
import FireCalculator from "./Client";

// FIRE FAQ — faqLd(JSON-LD) + 본문 아코디언 공용 (home-loan/page.tsx 패턴)
const FAQ_ITEMS = [
 {
 question: "4% 룰은 어떤 근거가 있나요?",
 answer:
 "미국 트리니티 대학 연구(Trinity Study)에서 나온 경험칙으로, 주식·채권 혼합 포트폴리오에서 은퇴 자산의 4%를 첫해에 인출하고 이후 물가상승률만큼 늘려 인출해도 30년 이상 자산이 유지될 확률이 높았다는 결과에 기반합니다. 거꾸로 계산하면 '연 생활비 × 25배'가 FIRE 목표액이 됩니다. 다만 미국 시장 과거 데이터 기반이므로, 보수적으로 3~3.5% 인출률을 쓰는 경우도 많습니다.",
 },
 {
 question: "Coast FIRE와 Barista FIRE는 무엇이 다른가요?",
 answer:
 "Coast FIRE는 지금까지 모은 자산만으로도 복리 성장을 통해 65세에 은퇴 목표액에 도달할 수 있어, 더 이상 노후 대비 저축을 하지 않아도 되는 상태입니다(일은 계속하되 저축 압박에서 해방). Barista FIRE는 생활비의 절반 정도를 파트타임 소득으로 충당하면서 반은퇴 상태로 사는 전략이라, 필요한 목표 자산이 완전 은퇴 대비 크게 줄어듭니다.",
 },
 {
 question: "은퇴 후 자산을 인출할 때 세금은 어떻게 되나요?",
 answer:
 "한국 기준으로 이자·배당소득에는 15.4% 원천징수가 적용되고, 금융소득이 연 2,000만원을 초과하면 금융소득종합과세 대상이 됩니다. 연금저축·IRP 같은 연금계좌에서 연금으로 수령하면 3.3~5.5%의 낮은 연금소득세가 적용되고, ISA 계좌는 비과세·분리과세 혜택이 있습니다. 인출 단계의 세금 설계에 따라 실제 필요 자산이 달라지므로 절세 계좌를 우선 활용하는 것이 유리합니다.",
 },
 {
 question: "이 계산기는 물가상승률을 반영하나요?",
 answer:
 "네. 목표 금액이 연 2% 물가상승률만큼 매년 늘어나는 것으로 가정해, 달성 시점의 목표액이 현재 가치 기준보다 커지도록 설계되어 있습니다. 입력하는 수익률은 세전 명목 수익률 기준이며, 실제 수익률·물가에 따라 결과는 달라질 수 있습니다.",
 },
];

export default function FireCalculatorPage() {
 return (
 <main className="w-full min-h-screen bg-white pb-20">
 <JsonLd
 data={[
 faqLd(FAQ_ITEMS),
 softwareApplicationLd({
 name: "FIRE 조기은퇴 계산기",
 description:
 "현재 자산, 월 저축액, 목표 생활비를 입력하면 조기은퇴(FIRE) 가능 시점을 시뮬레이션합니다. 4% 룰 기반 은퇴 자산 목표와 Coast·Barista FIRE 목표액까지 무료로 보여 줍니다.",
 url: "/fire-calculator",
 }),
 autoBreadcrumbLd("/fire-calculator", { leafName: "FIRE 조기은퇴 계산기" }),
 ]}
 />

 {/* Top accent line */}
 <div className="fixed top-0 left-0 w-full h-1 bg-primary z-50" />

 {/* Content Wrapper */}
 <div className="relative z-10 w-full pt-[84px]">
 {/* Header Logo Area */}
 <div className="text-center mb-6">
 {/* 배지가 고정 머리글 뒤에 반쯤 숨던 것 — 아래 여백 36px 를 위로 옮겼다(높이 합은 그대로) */}
 <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full border border-canvas bg-card/60 backdrop-blur-sm text-faint-blue font-sans text-sm tracking-widest uppercase mb-3 shadow-sm">
 <Landmark className="w-4 h-4" />
 <span>파이어 계산기</span>
 </div>
 <h1 className="text-5xl sm:text-6xl font-sans font-medium text-foreground tracking-tight">
 FIRE 조기은퇴 계산기
 </h1>
 </div>

 <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
 <FireCalculator />
 </div>

 {/* ── FIRE 개념 설명 + FAQ — 검색 유입용 본문 콘텐츠 ───────────── */}
 <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 space-y-10">
 <section className="bg-canvas rounded-3xl p-8 border border-canvas">
 <h2 className="text-2xl font-bold text-navy mb-4">4% 룰이란?</h2>
 <p className="text-sm text-muted-blue leading-relaxed">
 은퇴 자산에서 <strong className="text-navy">매년 4%씩 인출해도 30년 이상 자산이 유지될 확률이 높다</strong>는
 경험칙입니다(트리니티 연구). 거꾸로 계산하면 <strong className="text-navy">연 생활비 × 25배</strong>가
 FIRE 목표 자산이 됩니다. 예를 들어 월 생활비 300만원(연 3,600만원)이면 목표액은 9억원입니다.
 시장 변동성에 대비해 인출률을 3~3.5%로 낮춰 잡으면 더 보수적인 계획이 됩니다.
 본 계산기에서는 인출률을 직접 조절해 목표액 변화를 확인할 수 있습니다.
 </p>
 </section>

 <section className="bg-canvas rounded-3xl p-8 border border-canvas">
 <h2 className="text-2xl font-bold text-navy mb-4">Coast FIRE vs Barista FIRE</h2>
 <p className="text-sm text-muted-blue leading-relaxed mb-3">
 <strong className="text-navy">Coast FIRE</strong>는 지금까지 모은 자산이 복리로 불어나
 65세에 은퇴 목표액에 도달하는 상태입니다. 일은 계속하더라도 더 이상 노후 대비
 저축을 하지 않아도 되므로, 소비·커리어 선택의 자유가 커집니다.
 </p>
 <p className="text-sm text-muted-blue leading-relaxed">
 <strong className="text-navy">Barista FIRE</strong>는 생활비의 절반 정도를 파트타임
 소득으로 충당하며 반은퇴 상태를 즐기는 전략입니다. 필요한 목표 자산이 완전 은퇴
 대비 절반 수준으로 줄어, 더 이른 시점에 실행할 수 있습니다. 결과 화면의 두 카드에서
 본인의 Coast·Barista 목표 원금을 확인하세요.
 </p>
 </section>

 <section className="bg-canvas rounded-3xl p-8 border border-canvas">
 <h2 className="text-2xl font-bold text-navy mb-4">세금까지 고려하세요</h2>
 <p className="text-sm text-muted-blue leading-relaxed">
 이자·배당소득에는 15.4% 원천징수가 적용되고, 금융소득이 연 2,000만원을 넘으면
 금융소득종합과세 대상이 됩니다. 연금저축·IRP는 연금 수령 시 3.3~5.5%의 낮은
 연금소득세가 적용되고 ISA는 비과세·분리과세 혜택이 있어, <strong className="text-navy">절세
 계좌를 먼저 채우는 순서</strong>만으로도 같은 자산에서 실수령 현금흐름이 달라집니다.
 본 계산기의 수익률은 세전 기준이므로 인출 단계 세금은 별도로 감안하세요.
 </p>
 </section>

 {/* 개념 설명·FAQ 섹션 경계 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
 <GuideMidAd />

 {/* FAQ — faqLd JSON-LD 와 동일 데이터 */}
 <section>
 <h2 className="text-2xl font-bold text-navy mb-5">자주 묻는 질문</h2>
 <div className="space-y-3">
 {FAQ_ITEMS.map((item, idx) => (
 <details
 key={idx}
 className="rounded-2xl bg-white border border-canvas p-5 group transition-shadow hover:shadow-md"
 >
 <summary className="cursor-pointer font-bold text-navy flex items-center justify-between gap-3">
 <span>{item.question}</span>
 <span className="text-primary group-open:rotate-180 transition-transform flex-shrink-0">
 ▾
 </span>
 </summary>
 <p className="mt-3 text-muted-blue leading-relaxed text-sm">
 {item.answer}
 </p>
 </details>
 ))}
 </div>
 </section>

 {/* 관련 계산기 cross-link */}
 <RelatedCalculators currentPath="/fire-calculator" />
 </div>
 </div>
 <PageFooterAds maxWidth="4xl" />
 </main>
 );
}
