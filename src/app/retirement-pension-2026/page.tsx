// src/app/retirement-pension-2026/page.tsx
// 2026 퇴직연금 종합 가이드 — DB·DC·IRP 비교

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { PiggyBank, ArrowRight, Calculator } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ShareSection from "@/components/ShareSection";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, speakableLd, howToLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, CalcResultAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";

export const metadata: Metadata = buildPageMetadata({
 title: "2026 퇴직연금 완벽 가이드 — DB·DC·IRP 차이와 선택법",
 description:
 "확정급여형(DB)·확정기여형(DC)·개인형퇴직연금(IRP) 차이와 운용 책임, 세제 혜택. IRP 900만원 납입 시 세액공제 최대 148.5만원, 퇴직금 IRP 이전 후 연금 수령 시 퇴직소득세 30~50% 감면 — 본인에게 맞는 퇴직연금 선택법 5단계.",
 path: "/retirement-pension-2026",
 ogType: "article",
 publishedTime: "2026-02-01",
 modifiedTime: "2026-12-25",
 keywords: [
 "퇴직연금",
 "DB DC 차이",
 "IRP 계좌",
 "확정급여형",
 "확정기여형",
 "퇴직연금 운용",
 ],
});

const FAQ_ITEMS = [
 {
 question: "DB와 DC 중 어느 쪽이 유리한가요?",
 answer:
 "DB는 회사가 운용 책임을 지고 약정된 급여를 지급하며, DC는 본인의 운용 결과에 따라 적립금이 달라집니다. DB의 급여를 고정 투자수익률로 설명할 수는 없습니다. 회사의 제도, 임금 경로, 운용 위험을 함께 확인하세요.",
 },
 {
 question: "퇴직 시 IRP로 옮겨야 하나요?",
 answer:
 "2022년 4월 14일부터 회사는 퇴직금을 원칙적으로 근로자가 지정한 IRP 계좌로 지급합니다(55세 이후 퇴직하거나 퇴직금이 소액인 경우 등은 예외). 일시금으로 찾으면 퇴직소득세를 부담합니다. IRP로 이전한 퇴직금을 요건에 맞게 연금으로 받으면 이연퇴직소득세의 70%, 수령 10년 초과~20년 이하에는 60%, 20년 초과에는 50%가 적용됩니다. 공제받은 개인 납입금·운용수익의 연금 과세와 구분해야 합니다.",
 },
 {
 question: "DC 운용은 어떻게 하나요?",
 answer:
 "회사 지정 운용기관(증권사·은행)에서 펀드·예금·ETF 선택. 일반 권장: 30~70% 위험자산(주식형) + 30~70% 안전자산(예금·채권). 단, DC는 일반 위험자산 비중 70% 상한 규제가 있으며, 법정 요건을 충족한 적격 TDF는 이 한도에서 제외됩니다. 20대~30대는 위험자산 70%, 40대 50%, 50대 30~40%로 점진 축소 권장. 분기별 점검 + 연 1회 리밸런싱.",
 },
 {
 question: "IRP 추가 납입은 얼마까지 가능한가요?",
 answer:
 "연 1,800만원까지 입금 가능하지만 세액공제 한도는 연 900만원 (연금저축 합산). 근로소득만 있는 경우 총급여 5,500만원 이하는 16.5%, 초과는 13.2% 세액공제 (지방세 포함). 900만원 납입 시 예상 세액공제는 최대 148.5만원이며, 실제 환급·추가납부는 결정세액과 기납부세액에 따라 달라집니다. 운용수익의 과세는 인출 시점으로 이연됩니다.",
 },
 {
 question: "IRP 위험자산 70% 한도와 적격 TDF 예외는 무엇인가요?",
 answer:
 "IRP의 일반 위험자산 투자한도는 적립금의 70%입니다. 다만 퇴직연금감독규정과 시행세칙의 요건을 충족한 적격 TDF(타겟데이트펀드)는 이 한도에서 제외되어 적립금의 100%까지 투자할 수 있습니다. 모든 TDF가 해당하는 것은 아니므로 상품의 적격 여부를 확인해야 합니다.",
 },
 {
 question: "55세 전 IRP를 인출하면 어떻게 되나요?",
 answer:
 "연금 외 수령 시 공제받은 개인 납입금과 운용수익에는 원칙적으로 기타소득세가 적용됩니다. 이전한 퇴직금은 퇴직소득세로 구분하고, 과세제외 원금·부득이한 사유는 별도로 확인해야 합니다. 세금 외에 과거 공제액을 별도로 다시 더하는 계산은 하지 않습니다.",
 },
 {
 question: "DB에서 DC로 전환할 수 있나요?",
 answer:
 "회사 규정에 따라 가능하지만 일방향 전환만 허용되는 경우가 많습니다(DB→DC는 가능, DC→DB는 불가). 또한 전환 시점의 적립금 평가 방식 차이로 손실 가능성도 있어 신중히 결정해야 합니다. DB의 퇴직급여는 퇴직 직전 평균임금으로 계산하므로, 임금피크제 등으로 급여가 줄어들 예정이라면 그 전에 DC 전환이 가능한지 회사에 확인하세요.",
 },
 {
 question: "퇴직 시점에 시장이 안 좋으면 DC가 손해 아닌가요?",
 answer:
 "맞습니다. DC는 시장 변동성에 노출되므로 퇴직 5년 전부터 위험자산 비중을 30%까지 천천히 줄이는 방법이 권장됩니다. TDF(타겟데이트펀드)는 은퇴 시점이 가까워질수록 안전자산 비중을 자동으로 늘리지만 원금을 보장하지는 않습니다. DB는 정해진 산식으로 급여를 받으므로 시장 수익률의 영향을 직접 받지 않습니다.",
 },
 {
 question: "공무원·교사·군인 연금과 어떻게 다른가요?",
 answer:
 "공무원·교사·군인은 국민연금 대신 공무원연금·사학연금·군인연금에 가입합니다. 회사가 적립하는 퇴직연금(DB·DC)과는 구조와 수령액 계산이 다릅니다. 이 가이드는 일반 직장인 퇴직연금 기준입니다.",
 },
 {
 question: "퇴직연금 가입 회사를 어떻게 확인하나요?",
 answer:
 "회사 인사팀 또는 사내 HR 시스템에서 (1) 퇴직급여 제도 종류(DB/DC), (2) 운용기관, (3) 본인 적립금·수익률을 조회할 수 있습니다. 퇴직연금에 가입하지 않은 회사라면 법정 퇴직금을 받습니다. 금융감독원 통합연금포털(100lifeplan.fss.or.kr)에서는 본인의 퇴직연금·연금저축을 한 번에 조회할 수 있습니다.",
 },
];

const HOW_TO_STEPS = [
 {
 name: "1단계 — 본인 회사 제도 확인",
 text: "회사 인사팀에 (1) 퇴직급여 제도(DB/DC), (2) 운용기관 확인. DB만 있으면 선택 불가. DC가 있으면 본인 운용.",
 },
 {
 name: "2단계 — 본인 성향 판단",
 text: "투자 자신·여유시간 있으면 DC, 안정 우선·운용 모르면 DB.",
 },
 {
 name: "3단계 — DC 선택 시 포트폴리오 구성",
 text: "20~30대: 위험자산 60~70% + 안전자산 30~40%. 40대: 50:50. 50대: 위험 30~40% + 안전 60~70%. TDF로 자동 운용도 옵션.",
 },
 {
 name: "4단계 — IRP 추가 가입 (절세)",
 text: "연 900만원 한도 세액공제. 연봉 5,500만 이하 16.5%, 초과 13.2%. 매월 자동이체로 자연스럽게 적립.",
 },
 {
 name: "5단계 — 퇴직 시 IRP 이전",
 text: "IRP 이전 후 연금수령 요건과 인출 시점을 확인. 이전한 퇴직금과 개인 납입금·운용수익의 과세 방식 구분.",
 },
];

const AGE_RECOMMEND = [
 {
 age: "20대",
 strategy: "DC + IRP 풀 활용",
 detail:
 "위험자산 70% (주식형) + 안전자산 30%. IRP 연 900만 세액공제 최대 활용. 시간이 가장 큰 자산.",
 color: "#0145F2",
 },
 {
 age: "30대",
 strategy: "DC + IRP 적극 운용",
 detail:
 "위험자산 60~70%. 결혼·자녀 등 큰 지출 고려해 IRP 추가 납입 균형. 매년 리밸런싱.",
 color: "#7C83FF",
 },
 {
 age: "40대",
 strategy: "DC 50:50 + IRP 안정 강화",
 detail:
 "위험자산 50% + 안전자산 50%. IRP 안전 비중 늘림. 자녀 교육비 vs 노후 자금 균형.",
 color: "#F59E0B",
 },
 {
 age: "50대",
 strategy: "DC 안정 강화 + IRP 안전",
 detail:
 "위험자산 30%+. 안전자산 비중 점진 확대. IRP는 안정성 우선 TDF로 일임도 옵션.",
 color: "#EF4444",
 },
];

const COMPARISON = [
 {
 name: "DB (확정급여형)",
 desc: "회사가 운용. 퇴직 시 약속된 금액 지급.",
 pros: ["안정적 (회사 보장)", "운용 신경 X", "원금 보장"],
 cons: ["임금 경로에 따라 급여 차이", "회사 부도 리스크"],
 suitable: "안정 우선",
 },
 {
 name: "DC (확정기여형)",
 desc: "본인이 운용. 운용 결과가 퇴직금.",
 pros: ["수익률 높을 수 있음", "본인 통제", "포트폴리오 자유"],
 cons: ["손실 가능성", "운용 시간 필요"],
 suitable: "투자 자신",
 },
 {
 name: "IRP (개인형퇴직연금)",
 desc: "본인 명의 계좌 + 추가 납입 가능.",
 pros: ["연금저축 합산 최대 900만원 세액공제(IRP 단독 900만 가능)", "퇴직금 합산 운용", "55세 후 연금 수령 저세율"],
 cons: ["일반 위험자산 70% 한도(적격 TDF 예외)", "55세 전 인출 손실 큼"],
 suitable: "절세 + 노후 자금 동시 추구",
 },
];

export default function RetirementPension2026Page() {
 return (
 <main className="min-h-screen bg-canvas pb-20 pt-28">
 <JsonLd
 data={[
 breadcrumbLd([
 { name: "홈", path: "/" },
 { name: "2026 퇴직연금 가이드", path: "/retirement-pension-2026" },
 ]),
 faqLd(FAQ_ITEMS),
 howToLd({
 name: "퇴직연금 (DB·DC·IRP) 선택 5단계",
 description:
 "본인 회사 제도 확인부터 IRP 절세, 퇴직 시 이전까지 5단계 가이드.",
 steps: HOW_TO_STEPS,
 totalTime: "PT10M",
 }),
 speakableLd({
 url: "/retirement-pension-2026",
 cssSelectors: [".faq-answer"],
 }),
 ]}
 />

 <div className="page-width">
 <div className="text-center mb-12">
 <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
 <PiggyBank className="w-4 h-4" />
 2026 퇴직연금
 </p>
 <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
 퇴직연금 <span className="text-electric">완벽 가이드</span>
 </h1>
 <PublishedMeta publishedDate="2026-02-01" updatedDate="2026-12-25" className="mb-2" />
 <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
 DB·DC·IRP 3가지 퇴직연금 차이와 본인에게 맞는 선택.
 </p>
 </div>

 {/* 3가지 비교 */}
 <div className="space-y-4 mb-12">
 {COMPARISON.map((item) => (
 <div key={item.name} className="p-6 bg-white rounded-2xl border border-canvas-200">
 <h2 className="text-lg font-black text-navy mb-2">{item.name}</h2>
 <p className="text-sm text-muted-blue mb-4">{item.desc}</p>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
 <div className="p-3 bg-canvas rounded-xl">
 <p className="text-xs font-bold text-electric mb-2">장점</p>
 <ul className="text-xs text-muted-blue space-y-1">
 {item.pros.map((p) => <li key={p}>· {p}</li>)}
 </ul>
 </div>
 <div className="p-3 bg-canvas rounded-xl">
 <p className="text-xs font-bold text-faint-blue mb-2">단점</p>
 <ul className="text-xs text-muted-blue space-y-1">
 {item.cons.map((c) => <li key={c}>· {c}</li>)}
 </ul>
 </div>
 </div>
 <p className="text-xs text-faint-blue">
 <strong className="text-navy">적합:</strong> {item.suitable}
 </p>
 </div>
 ))}
 </div>

 <InArticleAd />

 {/* 의사결정 플로우 — HowTo 5단계 */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-6">
 본인에게 맞는 퇴직연금 선택 — 5단계
 </h2>
 <div className="space-y-3">
 {HOW_TO_STEPS.map((step, i) => (
 <div
 key={step.name}
 className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-canvas-200"
 >
 <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-electric flex items-center justify-center font-black text-white">
 {i + 1}
 </div>
 <div>
 <p className="font-bold text-navy text-sm mb-1">{step.name}</p>
 <p className="text-xs text-muted-blue leading-relaxed">
 {step.text}
 </p>
 </div>
 </div>
 ))}
 </div>
 </section>

 <CalcResultAd />

 {/* 연령대별 추천 전략 */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-6">
 연령대별 추천 전략
 </h2>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 {AGE_RECOMMEND.map((a) => (
 <div
 key={a.age}
 className="p-5 bg-white rounded-2xl transition-all hover:-translate-y-0.5 hover:shadow-md"
 style={{ borderLeft: `4px solid ${a.color}` }}
 >
 <div className="flex items-center justify-between mb-2">
 <p
 className="text-xl font-black"
 style={{ color: a.color }}
 >
 {a.age}
 </p>
 <p className="text-xs font-bold text-navy">{a.strategy}</p>
 </div>
 <p className="text-xs text-muted-blue leading-relaxed">
 {a.detail}
 </p>
 </div>
 ))}
 </div>
 <p className="text-xs text-faint-blue mt-4 leading-relaxed">
 ※ 위 비중은 일반 권장. 본인 위험 성향·자산 규모·다른 노후 자산(국민연금·부동산)
 보유 여부에 따라 조정 필요합니다.
 </p>
 </section>

 {/* 본문 - 심화 */}
 <article className="prose prose-sm sm:prose-base max-w-none mb-12">
 <h2 className="text-xl font-black text-navy mt-8 mb-4">
 DB vs DC, 10년 운용 차이는?
 </h2>
 <p className="text-muted-blue leading-relaxed">
 DB의 급여를 연 3% 보장 상품처럼 계산하면 안 됩니다. DC의 결과도 납입 시점과
 운용수익률에 따라 달라집니다. 같은 근속기간이라도 회사 제도·임금 경로·납입액을
 먼저 맞춰 비교하고, DC는 운용손익에 따라 적립금이 달라지는 점을 확인하세요.
 </p>

 <h2 className="text-xl font-black text-navy mt-8 mb-4">
 IRP 세액공제 — 진짜 가치
 </h2>
 <p className="text-muted-blue leading-relaxed">
 근로소득만 있는 경우 IRP 본인 부담금으로 연 900만원을 납입하면 예상
 세액공제는 총급여 5,500만원 이하에서 최대 148.5만원, 초과 시 최대
 118.8만원입니다(지방소득세 포함). 연금저축과 합산한 공제 한도 내에서
 계산하며, 실제 환급·추가납부는 결정세액과 기납부세액에 따라 달라집니다.
 운용수익의 과세는 인출 시점으로 이연됩니다.
 </p>

 <h2 className="text-xl font-black text-navy mt-8 mb-4">
 퇴직 시점 일시 수령 vs IRP 이전
 </h2>
 <p className="text-muted-blue leading-relaxed">
 퇴직금 일시 수령 세액은 근속연수 등 조건에 따라 달라집니다. IRP로 이전한
 퇴직금을 연금으로 받으면 이연퇴직소득세에 수령 연차별 비율을 적용합니다.
 퇴직금 원금에 3.3~5.5%를 곱하는 방식과는 다릅니다. 개인 납입금·운용수익의
 과세와 인출 필요 시점을 구분해 비교하세요.
 </p>

 <h2 className="text-xl font-black text-navy mt-8 mb-4">
 흔한 실수 5가지
 </h2>
 <ul className="space-y-1 text-muted-blue leading-relaxed">
 <li>
 • <strong>DC 운용 미확인</strong> — 현재 선택된 운용상품과 실제 수익률·수수료를 확인하세요.
 </li>
 <li>
 • <strong>인출 조건 미확인</strong> — 필요한 자금의 시점·규모와 인출 조건을 확인하세요.
 인출 원천별 과세도 함께 확인하세요.
 </li>
 <li>
 • <strong>퇴직 시 수령 방식 단정</strong> — 일시금과 연금 수령의 세금·수수료·수령 시점을 비교하세요.
 </li>
 <li>
 • <strong>IRP 투자한도 오해</strong> — 일반 위험자산 70% 한도와 적격 TDF 예외를 구분.
 TDF라는 이름만으로 한도에서 제외되는 것은 아님.
 </li>
 <li>
 • <strong>노후 자금 추정만으로 판단</strong> — 본인의 예상 연금액·보유 자산을 확인하고
 예상 생활비와 비교하세요.
 </li>
 </ul>
 </article>

 <GuideMidAd />

 {/* CTA — mt-8: 위 GuideMidAd 바깥 여백(24px)과 병합돼 광고 아래 32px(2026-10-06 운영자 승인 C4·2026-11-13 재확인 B7, 광고 아래만) */}
 <Link
 href="/tools/finance/irp"
 className="block mt-8 mb-12 p-6 sm:p-8 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors group"
 >
 <div className="flex items-center justify-between gap-4">
 <div>
 <p className="text-sm font-bold opacity-90 mb-2">IRP 절세 효과 시뮬</p>
 <h3 className="text-xl sm:text-2xl font-black mb-2">
 IRP·연금저축 세액공제 계산
 </h3>
 <p className="text-sm opacity-90">
 총급여와 납입액에 따른 예상 세액공제 계산
 </p>
 </div>
 <Calculator className="w-12 h-12 opacity-50 group-hover:opacity-80 transition-opacity flex-shrink-0" />
 </div>
 </Link>

 {/* FAQ */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-6">자주 묻는 질문</h2>
 <div className="space-y-3">
 {FAQ_ITEMS.map((item) => (
 <details
 key={item.question}
 className="group p-5 bg-white rounded-2xl border border-canvas-200"
 >
 <summary className="flex items-center justify-between cursor-pointer text-sm font-bold text-navy">
 {item.question}
 <ArrowRight className="w-4 h-4 text-electric transition-transform group-open:rotate-90" />
 </summary>
 <p className="faq-answer mt-3 text-sm text-muted-blue leading-relaxed">{item.answer}</p>
 </details>
 ))}
 </div>
 </section>

 <CoupangBanner
 responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
 />

 <RelatedCalculators currentPath="/retirement-pension-2026" />

 <div className="mt-8">
 <HomeTopAd />
 </div>

 <ShareSection heading="도움이 됐다면 공유해 주세요" contentType="page" className="mt-10" />

 {/* 본문 끝 관련콘텐츠형 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
 <div className="mt-8">
 <MultiplexAd />
 </div>

 {/* 다음 계산 링크 — 마지막 광고(MultiplexAd) 아래 (2026-12-25) */}
 <p className="mt-10 text-sm text-muted-blue leading-relaxed">
 퇴직금을 한 번에 받을지 연금으로 받을지는{" "}
 <Link href="/calc/severance-vs-pension" className="font-bold text-electric hover:underline">퇴직금 vs 퇴직연금 비교</Link>
 에서, 퇴직소득세는{" "}
 <Link href="/tools/finance/severance" className="font-bold text-electric hover:underline">퇴직금 세금 계산기</Link>
 에서 계산할 수 있습니다.
 </p>
 </div>
 </main>
 );
}
