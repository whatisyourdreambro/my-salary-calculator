import { Car as CarIcon, ShieldCheck } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import PageFooterAds from "@/components/PageFooterAds";
import RelatedCalculators from "@/components/RelatedCalculators";
import { autoBreadcrumbLd, faqLd, softwareApplicationLd } from "@/lib/structuredData";
import CarFinder from "./Client";

// 자동차 할부 FAQ — faqLd(JSON-LD) + 본문 아코디언 공용 (home-loan/page.tsx 패턴)
const FAQ_ITEMS = [
 {
 question: "자동차 할부 월 납부액은 어떻게 계산하나요?",
 answer:
 "원리금균등 상환 공식으로 계산합니다. 이 계산기는 선수금 없이 차량 가격 전액을 할부로 산다고 보고, 월 이자율과 할부 개월 수를 적용해 매월 같은 금액을 내는 조건입니다. 예를 들어 3,000만원을 연 5.5%, 60개월 할부로 사면 월 납부액은 약 57만원, 총 이자는 약 438만원입니다. 목록의 차량 가격은 비교용 참고값이라 트림·옵션에 따라 실제 견적과 다를 수 있습니다.",
 },
 {
 question: "연봉 대비 적정 차량 가격은 얼마인가요?",
 answer:
 "정해진 공식 기준은 없습니다. 이 계산기는 세전 연봉의 40~70%를 예산 참고 범위로 보여 주며, 연봉 5,000만원이면 2,000만~3,500만원입니다. 할부금에 입력한 주유(충전)비와 보험료를 더한 금액이 월 실수령액(세전의 85%로 가정)의 20%를 넘는 차량에는 '주의'를 표시합니다. 취득세·자동차세·정비비는 이 합계에 들어 있지 않으니 따로 더해 보세요.",
 },
 {
 question: "캐피탈 할부와 카드 할부, 어느 쪽이 유리한가요?",
 answer:
 "차종·기간·신용도와 할인 행사에 따라 달라서 어느 한쪽이 항상 유리하지는 않습니다. 금리만 보지 말고 할인·캐시백과 수수료까지 넣은 총 납부액으로 비교하세요. 3,000만원을 60개월로 갚는 경우 연 5.5%와 6.5%의 총 이자 차이는 약 84만원입니다. 여신금융회사별 자동차 할부 조건은 여신금융협회 공시정보포털에서 검색해 비교할 수 있습니다.",
 },
 {
 question: "선수금(선납금)을 늘리면 얼마나 이득인가요?",
 answer:
 "선수금을 늘리면 대출 원금이 줄어 월 납부액과 총 이자가 함께 감소합니다. 3,000만원 차량을 연 5.5% 60개월 할부로 살 때 선수금을 0원에서 1,000만원으로 늘리면 총 이자가 약 146만원 줄어듭니다. 이 계산기에는 선수금 입력란이 없어 목록의 월 할부금은 전액 할부 기준입니다. 다만 비상금까지 선수금에 넣는 것은 위험하므로, 생활비 3~6개월치는 남겨두는 것을 권장합니다.",
 },
 {
 question: "60개월 이상 장기 할부의 단점은 무엇인가요?",
 answer:
 "월 납부액은 가벼워지지만 이자를 내는 기간이 길어져 총 이자가 크게 늘어납니다. 또한 차량 감가상각이 빨라 할부 잔액이 차량 시세보다 큰 '깡통 구간'이 생길 수 있어, 중도 매각 시 추가 비용이 발생할 수 있습니다. 가급적 36~60개월 내에서 월 납부액이 감당되는 차량을 고르는 것이 안전합니다.",
 },
];

export default function CarLoanPage() {
 return (
 <main className="w-full bg-background min-h-screen pb-20">
 <JsonLd
 data={[
 faqLd(FAQ_ITEMS),
 softwareApplicationLd({
 name: "자동차 할부 계산기",
 description:
 "연봉·할부 기간·이자율로 목록의 차량별 월 할부금과 유지비를 비교합니다. 차량 가격 전액을 할부로 가정하며 선납금·잔금은 반영하지 않습니다.",
 url: "/car-loan",
 }),
 autoBreadcrumbLd("/car-loan", { leafName: "자동차 할부 계산기" }),
 ]}
 />

 {/* Hero Section */}
 <section className="relative py-20 sm:pt-28 overflow-hidden bg-electric text-white">
 <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
 <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />

 <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
 {/* H1(LCP) 포함 hero — 글은 처음부터 보이고 자리만 잡는다 */}
 <div data-ms-enter="each">
 <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-primary-foreground font-medium text-sm mb-6">
 <CarIcon className="w-4 h-4" />
 <span>연봉 기반 차량 비교</span>
 </div>
 <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
 자동차 할부 계산기<span className="hidden sm:inline"> —</span><br className="sm:hidden" /> 내 연봉으로 살 수 있는 <br className="sm:hidden" />
 <span className="text-white">
 드림카는 무엇일까요?
 </span>
 </h1>
 <p className="text-lg text-white/90 max-w-2xl mx-auto">
 할부금뿐만 아니라 유지비, 기회비용까지 고려한 <br className="hidden sm:block" />
 가장 현실적이고 현명한 차량 구매 가이드를 제공합니다.
 </p>
 </div>
 </div>
 </section>

 <div className="page-width -mt-10 relative z-20">
 <CarFinder />

 {/* FAQ — faqLd JSON-LD 와 동일 데이터 (home-loan/page.tsx 패턴) */}
 <section className="mt-16 mb-4">
 <h2 className="text-2xl font-bold mb-5 flex items-center gap-2">
 <ShieldCheck className="w-6 h-6 text-primary" />
 자동차 할부, 자주 묻는 질문
 </h2>
 <div className="space-y-3">
 {FAQ_ITEMS.map((item, idx) => (
 <details
 key={idx}
 className="rounded-2xl bg-card border border-border p-5 group transition-shadow hover:shadow-md"
 >
 <summary className="cursor-pointer font-bold flex items-center justify-between gap-3">
 <span>{item.question}</span>
 <span className="text-primary group-open:rotate-180 transition-transform flex-shrink-0">
 ▾
 </span>
 </summary>
 <p className="mt-3 text-muted-foreground leading-relaxed text-sm">
 {item.answer}
 </p>
 </details>
 ))}
 </div>
 </section>

 {/* 관련 계산기 — 연봉·대출·DSR cross-link */}
 <RelatedCalculators currentPath="/car-loan" />
 </div>
 <PageFooterAds maxWidth="5xl" />
 </main>
 );
}

