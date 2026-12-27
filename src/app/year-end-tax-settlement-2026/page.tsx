// src/app/year-end-tax-settlement-2026/page.tsx
// 연말정산 결과 보는 법 — 차감징수세액·결정세액, 더 내게 된 이유, 안 했을 때 (2026-12-27 새로 씀. 주소는 그대로 둔다)
//
// 종전에는 12월 성과급 절세 쪽이라 해가 바뀌면 쓸모가 없었다. 1월 중순~3월 중순에 사람들이 찾는 말에 답한다.
//  - 이 쪽이 맡은 물음: 원천징수영수증 읽기, 더 내게 된 이유, 나온 결과를 바꾸는 방법과 기한, 연말정산을 안 했을 때.
//    환급금이 언제·어디로 들어오나와 조회 = /calc/january-bonus, 시기별 할 일 = /year-end-tax-2027, 퇴사·이직 절차 = /year-end-tax-mid-resign,
//    2026년에 달라진 공제와 한도 = /year-end-tax 와 /year-end-tax-2027. 여기서 되풀이하지 않는다.
//  - 금액은 모두 src/lib/yearEndResult2026.ts 가 사이트 엔진(2026년 상수)으로 셈한다. 글에 숫자로 적지 않는다.
//  - 광고 부품·개수·차례는 종전과 같다. 광고 위의 높이는 어느 폭에서도 종전보다 커지면 안 된다(docs/ad-experiments.md 2026-12-27).
//    긴 글과 표, 출처는 마지막 광고(MultiplexAd) 아래 ResultMore.tsx 에 둔다.
//  - '올해'·'내년' 대신 연도와 날짜로 쓴다. 줄 번호는 소득세법 시행규칙 별지 제24호서식(1) <개정 2026. 3. 20.>.
// 갱신: ① 2027년 3월쯤 시행규칙이 바뀌면 줄 번호를 다시 본다(국세청 신고안내의 개정안은 국민성장펀드 칸이 생겨 45번부터 밀린다).
//   ② 2027년 5월에 국세청이 종합소득세 안내를 내면 5월 신고의 환급 날짜(ResultMore 의 #fix)를 다시 본다.

import TopicNextSteps from '@/components/TopicNextSteps';
import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { ArrowRight, FileText } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ShareSection from "@/components/ShareSection";
import PublishedMeta from "@/components/PublishedMeta";
import YearEndTaxCluster from "@/components/YearEndTaxCluster";
import { breadcrumbLd, faqLd, articleLd, speakableLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, CalcResultAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import {
 BONUS_TAX,
 CHILD_LESS_WITHHELD,
 FORMER_REFUND,
 LESS_AT_80_PERCENT,
 MORE_EXAMPLE,
 ONE_DEPENDENT_LESS,
 REFUND_EXAMPLE,
 REFUND_PENSION_CREDIT,
 ZERO_EXAMPLE,
 ZERO_TAX_SALARY_MANWON,
 bonusWithheld,
 num,
 won,
} from "@/lib/yearEndResult2026";
import ResultMore from "./ResultMore";

const PAGE_PATH = "/year-end-tax-settlement-2026";
const PAGE_NAME = "연말정산 결과 보는 법";
/** <title>·Article headline 공용 — 치는 말('연말정산 차감징수세액 보는 법', '추가납부 이유')을 앞에 */
const PAGE_TITLE = "연말정산 차감징수세액 보는 법 — 결정세액·추가납부 이유";
const PAGE_DESC =
 "차감징수세액이 마이너스면 환급, 플러스면 추가 납부입니다. 원천징수영수증에서 볼 줄의 뜻, 2026년 귀속 보기 셋(환급·결정세액 0원·추가 납부), 더 내게 된 이유와 분납·5월 신고·경정청구 기한, 연말정산을 안 하면 어떻게 되는지 정리했습니다.";

export const metadata: Metadata = buildPageMetadata({
 title: PAGE_TITLE,
 description: PAGE_DESC,
 path: PAGE_PATH,
 ogType: "article",
 publishedTime: "2026-01-15",
 modifiedTime: "2026-12-27T00:00:00+09:00",
 keywords: [
 "연말정산 차감징수세액",
 "차감징수세액 마이너스",
 "차감징수세액 플러스",
 "연말정산 결정세액",
 "결정세액 0원",
 "기납부세액",
 "원천징수영수증 보는 법",
 "연말정산 추가납부 이유",
 "연말정산 분납",
 "연말정산 안하면",
 "연말정산 토해내는 이유",
 ],
});

const R = REFUND_EXAMPLE;

/** 원천징수영수증 첫 쪽 아래 'Ⅲ. 세액명세' — [번호, 이름, 뜻, 소득세, 지방소득세] */
const TAX_LINES: [string, string, string, number, number][] = [
 ["71", "결정세액", "한 해 동안 내야 할 세금", R.determined, R.determinedLocal],
 ["72", "기납부세액", "종(전)근무지: 전 직장의 결정세액", R.previous, R.previousLocal],
 ["73", "기납부세액", "주(현)근무지: 월급에서 뗀 세금", R.current, R.currentLocal],
 ["75", "차감징수세액", "71에서 72와 73을 뺀 값", R.due, R.dueLocal],
];
/** 둘째 쪽 'Ⅳ. 정산명세' */
const INCOME_LINES: [string, string, string, number][] = [
 ["21", "총급여", "비과세를 뺀 한 해 급여와 상여", R.grossSalary],
 ["47", "종합소득 과세표준", "총급여에서 소득공제를 뺀 값", R.taxBase],
 ["48", "산출세액", "과세표준에 세율을 곱한 세금", R.calculatedTax],
 ["70", "세액공제 계", "산출세액에서 바로 빼는 돈", R.taxCredit],
];

const EXAMPLES = [
 {
 tag: "환급",
 who: "총급여 4,500만원, 연금저축 300만원",
 f: REFUND_EXAMPLE,
 why: `연금저축 세액공제 ${num(REFUND_PENSION_CREDIT / 10_000)}만원이 들어가 매달 뗀 세금이 한 해 세금보다 많았습니다. 지방소득세까지 ${won(-REFUND_EXAMPLE.total)}을 받습니다.`,
 },
 {
 tag: "결정세액 0원",
 who: "9월에 입사한 신입, 월급 280만원",
 f: ZERO_EXAMPLE,
 why: `넉 달 급여 ${num(ZERO_EXAMPLE.grossSalary / 10_000)}만원에서 공제를 빼면 낼 세금이 없습니다. 지방소득세까지 ${won(-ZERO_EXAMPLE.total)}을 모두 받고, 서류를 더 내도 늘지 않습니다.`,
 },
 {
 tag: "추가 납부",
 who: "6월까지 월급 400만원, 7월에 이직해 450만원",
 f: MORE_EXAMPLE,
 why: `전 직장이 퇴사할 때 반년치만 정산해 ${won(FORMER_REFUND)}을 돌려줬습니다. 두 회사를 합치면 그 세금이 다시 붙어, 지방소득세까지 ${won(MORE_EXAMPLE.total)}을 냅니다.`,
 },
];

const REASONS = [
 {
 title: "이직해 두 회사를 합쳤다",
 body: `전 직장이 반년치만 보고 돌려준 세금을 다시 냅니다. 위 보기에서는 ${won(FORMER_REFUND)}을 먼저 받고 ${won(MORE_EXAMPLE.due)}을 냅니다.`,
 where: "영수증 72번 종(전)근무지",
 },
 {
 title: "공제가 줄었다",
 body: `가족 한 명이 부양가족에서 빠지면 세율 15%인 사람은 소득세가 ${won(ONE_DEPENDENT_LESS)} 늘어납니다. 소득금액이 100만원(근로소득만 있으면 총급여 500만원)을 넘은 가족은 빠집니다.`,
 where: "26번 부양가족, 41번 카드, 69번 월세",
 },
 {
 title: "성과급으로 총급여가 올랐다",
 body: "총급여 5,500만원을 넘으면 연금저축·월세 공제율이, 7,000만원을 넘으면 카드 한도가 줄고, 8,000만원을 넘으면 월세 공제가 없습니다.",
 where: "21번 총급여",
 },
 {
 title: "매달 80%만 떼게 했다",
 body: `총급여 5,000만원이고 부양가족이 없으면 한 해에 덜 떼는 소득세가 ${won(LESS_AT_80_PERCENT)}입니다. 그만큼 2월에 덜 돌려받거나 더 냅니다.`,
 where: "공제신고서의 원천징수세액 선택",
 },
 {
 title: "8~20세 자녀가 있다",
 body: `2026년 3월부터 매달 떼는 소득세가 줄었습니다. 열 달 치가 한 명이면 ${won(CHILD_LESS_WITHHELD[0])}, 두 명이면 ${won(CHILD_LESS_WITHHELD[1])}이고, 그만큼 2월에 덜 돌려받습니다. 2017년생은 2026년 귀속부터 13세가 되기 전까지 자녀세액공제가 없습니다.`,
 where: "56번 자녀",
 },
];

const FIXES = [
 {
 when: "2월분~4월분 월급",
 what: "나눠 내기",
 how: "더 낼 세금은 2월분 월급에서 빠집니다. 소득세가 10만원을 넘으면 4월분까지 석 달에 나눠 낼 수 있습니다. 소득·세액 공제신고서의 '분납신청 여부'에 표시하세요.",
 },
 {
 when: "2027년 5월 1~31일",
 what: "종합소득세 신고",
 how: "빠뜨린 공제를 넣어 돌려받습니다. 잘못 받은 공제도 이때 고치면 가산세가 없습니다.",
 },
 {
 when: "2032년 3월 10일까지",
 what: "경정청구",
 how: "5월을 놓쳤을 때 홈택스에서 합니다. 2026년 귀속분의 5년 기한이 보통 이날입니다.",
 },
];

const FAQ_ITEMS = [
 {
 question: "결정세액이 0원이면 더 돌려받을 수 없나요?",
 answer:
 `네. 결정세액은 0원이 가장 낮은 값이고, 돌려받는 돈은 이미 낸 세금(기납부세액)을 넘지 않습니다. 0원이 된 뒤에는 연금저축이나 기부금을 더 넣어도 환급이 늘지 않습니다. 부양가족이 없는 사람은 서류를 하나도 안 내도 한 해 총급여 ${num(ZERO_TAX_SALARY_MANWON)}만원까지 결정세액이 0원입니다. 쓰지 못한 특례·일반기부금 공제는 10년 안에 다음 해로 넘길 수 있습니다(소득세법 제61조).`,
 },
 {
 question: "기납부세액은 어디서 확인하나요?",
 answer:
 "원천징수영수증 첫 쪽의 '기납부세액' 칸에 있습니다. 급여명세서로 확인하려면 1월부터 12월까지 매달 '소득세'로 뗀 금액을 더합니다. 성과급에서 뗀 소득세도 들어가고, 2월에 정산한 전년도 연말정산 금액은 빼야 합니다. 전 직장이 있으면 그때 뗀 금액이 아니라 전 직장 영수증의 결정세액이 적힙니다.",
 },
 {
 question: "연말정산을 안 하면 벌금이 있나요?",
 answer:
 "서류를 안 내면 벌금이 아니라 공제가 빠집니다. 회사는 서류가 없어도 2월분 월급에서 정산하고, 본인 기본공제와 표준세액공제 13만원만 넣습니다(소득세법 제137조 제3항). 빠진 공제는 5월에 종합소득세로 신고하거나 5년 안에 경정청구를 해서 돌려받습니다. 다만 두 회사의 급여를 합치지 않은 사람은 5월에 신고해야 하고, 안 하면 가산세가 붙습니다.",
 },
 {
 question: "퇴사했거나 이직했으면 어떻게 하나요?",
 answer:
 "퇴사한 달에 회사가 이미 정산했습니다. 서류를 안 냈다면 본인 공제와 표준세액공제만 들어가 있으니, 그해에 재취업하지 않은 사람은 다음 해 5월에 나머지 공제를 넣어 신고합니다. 이직한 사람은 전 직장 원천징수영수증을 새 회사에 내서 합칩니다. 서류와 순서는 '중도퇴사자 연말정산'에 정리했습니다.",
 },
 {
 question: "신입사원과 아르바이트도 연말정산을 하나요?",
 answer:
 "신입사원은 입사한 날부터 12월 31일까지 받은 급여를 정산합니다. 아르바이트도 한 곳에서 3개월 이상 일했으면 직원처럼 정산합니다. 하루 단위로 받는 일용근로자는 급여에서 뗀 세금으로 끝나 연말정산이 없고, 3.3%를 떼고 받은 사람은 5월에 종합소득세로 신고합니다.",
 },
 {
 question: "성과급을 받으면 연말정산에서 세금을 더 내나요?",
 answer:
 `꼭 그렇지는 않습니다. 성과급은 월급과 합쳐 한 번에 정산하고, 받을 때 뗀 세금은 기납부세액에 들어 있습니다. 총급여 5,000만원인 사람이 지급대상기간이 없는 성과급 1,000만원을 1월에 받으면 그때 소득세 ${won(bonusWithheld(1))}을 떼고, 정산에서 ${won(bonusWithheld(1) - BONUS_TAX)}이 돌아옵니다. 성과급으로 총급여가 올라 공제율이 낮아지거나 공제에서 빠지면 더 낼 수 있습니다.`,
 },
];

/** 답 아래의 바로 가기 — 뒤의 넷은 마지막 광고 아래(ResultMore)에 있다 */
const JUMPS = [
 ["why-more", "더 내는 이유"],
 ["what-now", "나눠 내기"],
 ["skip", "안 하면"],
 ["leave", "퇴사·이직"],
 ["new-hire", "신입·알바"],
 ["bonus", "성과급"],
] as const;

const LINE_NO = "mr-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-canvas-200 px-1 text-[11px] font-bold leading-none text-electric tabular-nums";

export default function YearEndTaxResultPage() {
 return (
 <main className="min-h-screen bg-canvas pb-20 pt-28">
 <JsonLd
 data={[
 breadcrumbLd([
 { name: "홈", path: "/" },
 { name: PAGE_NAME, path: PAGE_PATH },
 ]),
 faqLd(FAQ_ITEMS),
 articleLd({
 title: PAGE_TITLE,
 description: PAGE_DESC,
 slug: "year-end-tax-settlement-2026",
 url: PAGE_PATH,
 publishedDate: "2026-01-15",
 modifiedDate: "2026-12-27T00:00:00+09:00",
 }),
 speakableLd({
 url: PAGE_PATH,
 cssSelectors: [".speakable-summary", ".faq-answer"],
 }),
 ]}
 />

 <div className="page-width">
 <div className="text-center mb-8">
 <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
 <FileText className="w-4 h-4" />
 2026년 귀속
 </p>
 <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
 연말정산 <span className="text-electric">결과 보는 법</span>
 </h1>
 <PublishedMeta publishedDate="2026-01-15" updatedDate="2026-12-27" className="mb-2" />
 <YearEndTaxCluster />
 <p className="speakable-summary text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
 <strong className="text-navy">차감징수세액이 마이너스면 그만큼 돌려받고, 플러스면 더 냅니다.</strong> 한 해 세금인
 결정세액 {won(R.determined)}에서 월급에서 이미 뗀 기납부세액 {won(R.current)}을 빼면 {won(R.due)}이니, 이 사람은
 돌려받습니다.
 </p>
 <nav aria-label="이 쪽에서 바로 가기" className="mt-3 text-sm text-muted-blue">
 {JUMPS.map(([id, label], i) => (
 <span key={id}>
 {i > 0 ? " · " : ""}
 <a href={`#${id}`} className="whitespace-nowrap font-bold text-electric hover:underline">{label}</a>
 </span>
 ))}
 </nav>
 </div>

 {/* 원천징수영수증 그림 표 — 첫 쪽 아래와 둘째 쪽. 값은 위 보기의 것 */}
 <section className="mb-12" aria-labelledby="receipt-lines">
 <h2 id="receipt-lines" className="text-xl font-black text-navy mb-4">
 원천징수영수증 보는 법
 </h2>
 <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
 <div className="overflow-hidden rounded-2xl border border-canvas-200 bg-white">
 <table className="ms-tight-table w-full text-sm">
 <caption className="sr-only">근로소득 원천징수영수증 첫 쪽 아래 세액명세에서 볼 줄</caption>
 <thead>
 <tr className="bg-canvas-100 text-navy">
 <th scope="col" className="px-2 py-2 text-left font-black md:px-4">첫 쪽 아래 &lsquo;세액명세&rsquo;</th>
 <th scope="col" className="w-px whitespace-nowrap px-2 py-2 text-right text-xs font-bold md:px-4">소득세</th>
 <th scope="col" className="w-px whitespace-nowrap px-2 py-2 text-right text-xs font-bold md:px-4">지방소득세</th>
 </tr>
 </thead>
 <tbody>
 {TAX_LINES.map(([no, name, meaning, tax, local]) => (
 <tr key={no} className={`border-t border-canvas-200 ${no === "75" ? "bg-electric-10" : ""}`}>
 <th scope="row" className="border-0 bg-transparent px-2 py-1.5 text-left text-sm font-bold text-navy md:px-4">
 <span className={LINE_NO}>{no}</span>
 {name}
 <span className="block text-xs font-medium text-muted-blue">{meaning}</span>
 </th>
 <td className="whitespace-nowrap border-0 px-2 py-1.5 text-right font-bold text-navy tabular-nums md:px-4">{num(tax)}</td>
 <td className="whitespace-nowrap border-0 px-2 py-1.5 text-right text-muted-blue tabular-nums md:px-4">{num(local)}</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 <div className="overflow-hidden rounded-2xl border border-canvas-200 bg-white">
 <table className="ms-tight-table w-full text-sm">
 <caption className="sr-only">근로소득 원천징수영수증 둘째 쪽 정산명세에서 볼 줄</caption>
 <thead>
 <tr className="bg-canvas-100 text-navy">
 <th scope="col" className="px-2 py-2 text-left font-black md:px-4">둘째 쪽 &lsquo;정산명세&rsquo;</th>
 <th scope="col" className="w-px whitespace-nowrap px-2 py-2 text-right text-xs font-bold md:px-4">금액</th>
 </tr>
 </thead>
 <tbody>
 {INCOME_LINES.map(([no, name, meaning, amount]) => (
 <tr key={no} className="border-t border-canvas-200">
 <th scope="row" className="border-0 bg-transparent px-2 py-1.5 text-left text-sm font-bold text-navy md:px-4">
 <span className={LINE_NO}>{no}</span>
 {name}
 <span className="block text-xs font-medium text-muted-blue">{meaning}</span>
 </th>
 <td className="whitespace-nowrap border-0 px-2 py-1.5 text-right font-bold text-navy tabular-nums md:px-4">{num(amount)}</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 <p className="mt-3 text-xs text-muted-blue leading-relaxed">
 실제로 받는 돈은 두 세금을 더한 {won(-R.total)}입니다. 보기는 부양가족이 없고 총급여 4,500만원, 카드 2,000만원, 연금저축
 300만원인 직장인입니다. 48번에서 70번을 빼면 71번입니다. 줄 번호는 2026년 3월 20일 서식이라, 다르면 이름으로 찾으세요.
 </p>
 </section>

 <InArticleAd />

 {/* 보기 셋 — 숫자는 yearEndResult2026.ts */}
 <section className="mb-12" aria-labelledby="examples">
 <h2 id="examples" className="text-xl font-black text-navy mb-4">
 환급, 0원, 추가 납부: 보기 셋
 </h2>
 <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
 {EXAMPLES.map(({ tag, who, f, why }) => (
 <div key={tag} className="p-4 bg-white rounded-2xl border border-canvas-200">
 <p className="text-xs font-bold text-electric">{tag}</p>
 <h3 className="font-bold text-navy text-sm">{who}</h3>
 <dl className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-canvas-100 px-1 py-2 text-center sm:block sm:px-3">
 {[
 ["결정세액", f.determined],
 ["기납부세액", f.previous + f.current],
 ["차감징수세액", f.due],
 ].map(([label, value]) => (
 <div key={label} className="sm:flex sm:items-baseline sm:justify-between sm:gap-2">
 <dt className="text-[11px] sm:text-xs text-muted-blue">{label}</dt>
 <dd className="text-sm font-bold text-navy tabular-nums">{num(Number(value))}</dd>
 </div>
 ))}
 </dl>
 <p className="mt-2 text-xs text-muted-blue leading-relaxed">{why}</p>
 </div>
 ))}
 </div>
 </section>

 <CalcResultAd />

 {/* CTAs — mt-8: 위 광고 바깥 여백(24px)과 병합돼 광고 아래 32px(2026-10-05 운영자 승인 #5, 광고 아래만) */}
 <section className="mt-8 mb-8 grid grid-cols-2 gap-3">
 <Link
 href="/year-end-tax"
 className="block p-4 bg-electric rounded-2xl text-white hover:bg-blue-600 transition-colors"
 >
 <span className="block text-sm sm:text-base font-black">내 결정세액 계산</span>
 <span className="block text-xs opacity-90">연말정산 계산기</span>
 </Link>
 <Link
 href="/calc/january-bonus"
 className="block p-4 bg-white border border-canvas-200 rounded-2xl text-navy hover:border-electric transition-colors"
 >
 <span className="block text-sm sm:text-base font-black">환급금 언제 받나</span>
 <span className="block text-xs text-muted-blue">월급날별 시기와 조회</span>
 </Link>
 </section>

 <section className="mb-12" aria-labelledby="why-more">
 <h2 id="why-more" className="text-xl font-black text-navy mb-3 scroll-mt-28">
 추가 납부 이유 다섯 가지: 왜 토해내나
 </h2>
 <ul className="rounded-2xl border border-canvas-200 bg-white">
 {REASONS.map((r) => (
 <li key={r.title} className="border-t border-canvas-200 px-4 py-2.5 first:border-t-0 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-4">
 <div>
 <h3 className="text-sm font-bold text-navy">{r.title}</h3>
 <p className="text-xs text-electric">{r.where}</p>
 </div>
 <p className="mt-1 text-xs sm:mt-0 sm:text-sm text-muted-blue leading-relaxed">{r.body}</p>
 </li>
 ))}
 </ul>
 </section>

 <GuideMidAd />

 <section className="mb-8" aria-labelledby="what-now">
 <h2 id="what-now" className="text-xl font-black text-navy mb-3 scroll-mt-28">
 분납, 5월 신고, 경정청구는 언제까지
 </h2>
 <ul className="rounded-2xl border border-canvas-200 bg-white">
 {FIXES.map((x) => (
 <li key={x.what} className="border-t border-canvas-200 px-4 py-2.5 first:border-t-0 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-4">
 <div>
 <h3 className="text-sm font-bold text-navy">{x.what}</h3>
 <p className="text-xs text-electric">{x.when}</p>
 </div>
 <p className="mt-1 text-xs sm:mt-0 sm:text-sm text-muted-blue leading-relaxed">{x.how}</p>
 </li>
 ))}
 </ul>
 </section>

 {/* FAQ — 문구는 상단 faqLd 와 같은 배열 */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-3">자주 묻는 질문</h2>
 <div className="grid grid-cols-1 items-start gap-2 md:grid-cols-2">
 {FAQ_ITEMS.map((item) => (
 <details
 key={item.question}
 className="group px-4 py-3 bg-white rounded-2xl border border-canvas-200"
 >
 <summary className="flex items-center justify-between cursor-pointer text-sm font-bold text-navy">
 {item.question}
 <ArrowRight className="w-4 h-4 shrink-0 text-electric transition-transform group-open:rotate-90" />
 </summary>
 <p className="faq-answer mt-3 text-sm text-muted-blue leading-relaxed">
 {item.answer}
 </p>
 </details>
 ))}
 </div>
 </section>

 <CoupangBanner
 responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
 />

 <RelatedCalculators currentPath="/year-end-tax-settlement-2026" />

 <div className="mt-8">
 <HomeTopAd />
 </div>

 <ShareSection heading="도움이 됐다면 공유해 주세요" contentType="page" className="mt-10" />
 {/* 본문 끝 멀티플렉스(관련 콘텐츠형) — 전면 최적화 (운영자 지시 2026-09-02) */}
 <div className="mt-10">
 <MultiplexAd />
 </div>

 {/* 안 했을 때·퇴사·신입·알바, 5월 신고와 경정청구, 성과급, 나머지 칸, 출처 — 마지막 광고 아래 */}
 <ResultMore />
 </div>
   <TopicNextSteps path="/year-end-tax-settlement-2026" />
 </main>
 );
}
