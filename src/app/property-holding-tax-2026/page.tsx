// src/app/property-holding-tax-2026/page.tsx
// 부동산 보유세 계산기 — 7월·9월 재산세 + 12월 종부세 시즌
// 2026-07-16 시즌 갱신: 7월분 납부기간(7/16~7/31) 시작 반영 — 납부지연가산세·
// 납부 방법·서울시 부과 규모·카드 무이자 안내 추가
// 2026-08-30 시즌 갱신: 9월분(2기분) 전환 — 본문 시즌 섹션 9월 기준 재작성
// 2026-09-25 B6 DATE-15: 배지·헤더·메타·FAQ 기한을 빌드 시점(KST) 날짜로 자동 선택
// (src/lib/propertyTaxPeriod.ts — 10/1 비시즌·11/25 종부세·12/16 비시즌, 경계일 후 첫 배포+Purge)
// (다음 갱신: 12월 종부세 시즌 — 본문 시즌 섹션은 여전히 9월분 기준, 종부세 안내 재작성은 운영자 결정)
// 2026-09-25 후속: 본문 9월분 섹션·FAQ 카드 문장의 시점 문장도 같은 날짜로 자동 선택(10/1~ 과거형)

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { autoBreadcrumbLd, faqLd, softwareApplicationLd, howToLd } from "@/lib/structuredData";
import { HomeTopAd, InArticleAd, CalcResultAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import ShareButtons from "@/components/ShareButtons";
import EditorialTrustNote from "@/components/EditorialTrustNote";
import PropertyHoldingTaxClient from "./PropertyHoldingTaxClient";
import PropertyHoldingTaxDetail from "./PropertyHoldingTaxDetail";
import {
  PERIOD_JULY,
  PERIOD_SEPT,
  pickPropertyTaxPeriod,
  propertyTaxMetaDescription,
  septSectionCopy,
} from "@/lib/propertyTaxPeriod";

// ─────────────────────────────────────────────────────────────
// 2026년 재산세·종부세 납부기간 — src/lib/propertyTaxPeriod.ts 가 단일 소스
// 1) CURRENT_PERIOD는 빌드 시점(KST) 날짜로 자동 선택 — 배지·헤더·메타 설명·FAQ 기한이 함께 바뀜
//    (~9/30 9월분 | 10/1~11/24 비시즌 | 11/25~12/15 종부세 | 12/16~ 비시즌).
//    정적 프리렌더라 경계일 이후 첫 배포(CF Retry deployment 또는 아무 푸시) + 운영자 Purge 로 반영.
//    SEASON_KEY 는 쓰지 않는다(9/26 에 OCT 로 넘어가지만 9월분 납기는 9/30).
// 2) 본문의 시즌 섹션(납부 안내·카드 무이자 일정)은 '2026년 9월분'으로 명시된 기록이라 제목은 고정,
//    시점 문장('이번 9월분…'·'9월분과 함께 정리'·'안내되어 있습니다')만 SEPT_SECTION 이 납기 전(DUE)/
//    후(PAST, 10/1~)로 고른다 — FAQ 카드 무이자 문장도 같은 세트. 종부세 시즌 재작성은 수동 점검.
// ─────────────────────────────────────────────────────────────
const CURRENT_PERIOD = pickPropertyTaxPeriod(new Date());
const SEPT_SECTION = septSectionCopy(CURRENT_PERIOD.key);

export const metadata: Metadata = buildPageMetadata({
  title: "2026 부동산 보유세 계산기 — 재산세 + 종합부동산세 동시 산출",
  description: propertyTaxMetaDescription(CURRENT_PERIOD),
  path: "/property-holding-tax-2026",
  keywords: [
    "부동산 보유세",
    "재산세 계산기",
    "종합부동산세 계산기",
    "2026 보유세",
    "재산세 7월",
    "재산세 납부기간",
    "재산세 9월",
    "종부세 12월",
    "재산세 카드 납부",
    "납부지연가산세",
    "위택스 재산세",
    "1세대 1주택 종부세",
    "다주택자 종부세",
    "공시지가 보유세",
  ],
  ogType: "article",
  publishedTime: "2026-05-22",
  // 2026-11-01 R2-HOLD: 결과 합계에 농어촌특별세·1세대 1주택 세액공제 반영 — sitemap override·내용 검토 원장과 같은 날
  modifiedTime: "2026-12-25",
});

const FAQS = [
  {
    q: "재산세와 종합부동산세는 어떻게 다른가요?",
    a: "재산세는 모든 부동산 소유자가 납부하는 지방세로, 7월(주택분 1/2 + 건축물·선박·항공기분)과 9월(주택분 나머지 1/2 + 토지분)에 부과됩니다. 종합부동산세는 공시가 합계 9억원(1세대 1주택 12억원) 초과 주택을 보유한 경우만 12월에 추가로 부과되는 국세입니다. 같은 주택에 대해 두 세금이 모두 부과될 수 있지만, 종부세는 재산세 납부분 중 중복 과세분을 공제합니다. 12월 종부세 고지서에는 납부할 종부세의 20%인 농어촌특별세가 함께 부과됩니다.",
  },
  {
    q: "공시가격과 시세는 어떻게 다른가요?",
    a: "공시가격은 정부(국토교통부)가 매년 4월 발표하는 공식 가격으로 시세의 약 60~70% 수준입니다. 보유세는 공시가격에 공정시장가액비율을 곱한 과세표준에 세율을 적용해 산출합니다. 2026년 적용 비율은 재산세의 경우 1세대 1주택 43~45%(공시 3억 이하 43%·3~6억 44%·6억 초과 45% — 전년과 동일)·다주택자와 법인은 60%, 종부세는 60%입니다.",
  },
  {
    q: "1세대 1주택자 종부세 공제 12억원이 무엇인가요?",
    a: "1세대가 1주택만 보유한 경우 공시가격에서 12억원을 공제한 후 종부세를 계산합니다. 즉 공시가 12억 이하 1주택자는 종부세 부담이 0원입니다. 공시가 15억 1주택자라면 15-12=3억에 공정시장가액비율 60%를 곱한 1.8억원이 과세표준이라 종부세는 0.5%인 90만원이고, 농어촌특별세 18만원(종부세의 20%)이 더해져 108만원입니다(재산세 중복분 공제·세액공제 전). 과세기준일(6월 1일) 현재 만 60세 이상이면 20~40%, 5년 이상 보유했다면 20~50%의 세액공제를 합계 80%까지 받습니다. 1세대 1주택이 아닌 경우에도 인별 9억원이 기본 공제됩니다(다주택자 포함, 2023년 개정). 2027년분부터는 그 집에 실제 거주하면 14억원, 거주하지 않으면 12억원을 공제합니다. 다만 공시가격이 14억원 이하인 1세대 1주택자는 거주하지 않아도 종부세를 내지 않습니다(종합부동산세법 제7조). 1세대 1주택이 아니면 9억원 대신 4억원에 거주주택 비중만큼(최대 5억원)을 더한 금액을 공제합니다.",
  },
  {
    q: "다주택자 종부세 세율은 어떻게 되나요?",
    a: "2023년 개정으로 조정대상지역 2주택 중과는 폐지되어, 2주택 이하는 일반세율(0.5~2.7%)이 적용됩니다. 중과세율은 3주택 이상 보유하면서 과세표준 12억원을 초과하는 구간부터 적용되며 해당 구간 세율은 2.0~5.0%입니다. 2027년분부터는 과세표준 6~12억원 구간이 1.0%에서 1.3%로, 2주택 이하의 12억원 초과 구간이 1.3~2.7%에서 1.5~3.5%로 오릅니다. 2028년분부터는 주택 수에 따른 구분이 없어지고 12억원 초과 구간은 모두 2.0~5.0%입니다. 종부세는 세부담상한(전년 대비 150%)으로 급격한 증가를 막습니다.",
  },
  {
    q: "세부담상한제는 어떻게 작동하나요?",
    a: "종부세는 전년 대비 150% 이내로 증가가 제한됩니다. 주택분 재산세의 옛 세부담상한제(105~130%)는 2024년 폐지되었고, 대신 과세표준상한제가 시행되어 과세표준 증가가 직전 연도 대비 연 0~5% 이내로 제한됩니다(토지·건축물분 재산세는 150% 상한 유지). 공시가격이 급등해도 보유세가 한 번에 뛰지 않도록 보호하는 장치입니다.",
  },
  {
    q: "재산세 납부 일정은 어떻게 되나요?",
    a: `주택분은 7월(${PERIOD_JULY.range}, 1/2)과 9월(${PERIOD_SEPT.range}, 나머지 1/2) 두 번 분납이 원칙이지만, 주택분 세액이 20만원 이하면 자치단체 조례에 따라 7월에 전액 일시 부과될 수 있습니다. 건축물·선박·항공기분은 7월, 토지분은 9월에 납부하며, 종합부동산세는 12월 1~15일에 납부합니다. 위택스(wetax.go.kr, 전국)나 서울시 이택스·STAX 앱, 간편결제·은행 ATM으로 납부할 수 있고 자동이체 신청도 가능합니다.`,
  },
  {
    q: "재산세를 기한 내에 못 내면 가산세가 얼마나 붙나요?",
    a: `납부기한이 지나면 즉시 3%의 납부지연가산세가 붙습니다. 세목별 세액이 45만원 이상이면 여기에 매월 0.66%가 추가로 붙고(최대 60개월), 45만원 미만이면 3%만 부과됩니다. ${CURRENT_PERIOD.faqDeadline}`,
  },
  {
    q: "재산세를 신용카드로 내면 수수료가 있나요?",
    a: `없습니다. 재산세 같은 지방세는 신용카드로 납부해도 수수료가 0원입니다(납부대행 수수료가 붙는 국세와 다른 점). 2026년 ${SEPT_SECTION.cardNotice}(7월에 진행된 우리·현대·삼성·롯데·KB국민 이벤트는 종료). 캐시백·적립 등 세부 혜택 조건은 카드사·시기별로 달라지므로 결제 전 각 카드사 앱에서 확인하세요.`,
  },
];

/**
 * 2027년분부터 바뀌는 종부세 — 종합부동산세법 법률 제22153호(2026.12.22 공포, 부칙 §1·§2: 2027년분부터) §7·§8·§9,
 * 국회예산정책처 「2026년 개정세법 심의 결과 및 주요 내용」(2026.12.18) 표 26. 계산기는 2026년분 그대로다.
 */
const HOLDING_TAX_2027_ROWS = [
  { item: "내는 사람 (공시가격 합계)", y2026: "1세대 1주택 12억원 초과, 그 밖의 개인 9억원 초과", y2027: "1세대 1주택 14억원 초과(거주하지 않아도 같음), 그 밖의 개인 9억원 초과" },
  { item: "1세대 1주택 기본공제", y2026: "12억원", y2027: "실거주 14억원, 비거주 12억원" },
  { item: "부부 공동명의 1주택 (1인당)", y2026: "9억원", y2027: "거주 9억원, 비거주 6억원" },
  { item: "그 밖의 기본공제", y2026: "9억원", y2027: "4억원 + 5억원 × (거주주택가액 ÷ 주택가액 합계)" },
  { item: "공정시장가액비율", y2026: "60%", y2027: "70~100% 범위에서 시행령으로 정함" },
  { item: "세율: 과세표준 6~12억원", y2026: "1.0%", y2027: "1.3%" },
  { item: "세율: 12~25억원 (2주택 이하)", y2026: "1.3%", y2027: "1.5% (2028년분부터 2.0%)" },
  { item: "세율: 25억원 초과 (2주택 이하)", y2026: "1.5~2.7%", y2027: "2.0~3.5% (2028년분부터 3.0~5.0%)" },
  { item: "1세대 1주택 세액공제", y2026: "나이+보유 기간, 합계 80%", y2027: "나이+거주 기간, 합계 80%·최대 800만원 (2028년분부터 600만원)" },
  { item: "세부담상한", y2026: "150%", y2027: "150%" },
];

const HOWTO_STEPS = [
  { name: "공시가격 입력", text: "국토부 공시가격 확인 후 입력합니다 (2주택 이상은 보유 주택 공시가격 합계)." },
  { name: "주택 수 선택", text: "1주택 / 2주택 / 3주택 이상 중 선택 (다주택은 중과세 가능성)." },
  { name: "1세대 1주택 여부", text: "1세대 1주택자는 12억원 공제 + 우대세율 적용." },
  { name: "결과 확인", text: "재산세(7·9월)와 종부세·농어촌특별세(12월)를 합친 연 보유세 총액이 표시됩니다." },
  { name: "나이·보유기간 선택", text: "1세대 1주택자는 페이지 아래 12월 종부세 상세에서 6월 1일 현재 나이와 보유기간을 고르면 고령자·장기보유 세액공제(합계 80% 한도)가 반영됩니다." },
];

export default function PropertyHoldingTax2026Page() {
  return (
    <main className="w-full min-h-screen bg-canvas dark:bg-canvas-950 pb-20">
      <JsonLd
        data={[
          autoBreadcrumbLd("/property-holding-tax-2026", { leafName: "2026 부동산 보유세 계산기" }),
          softwareApplicationLd({
            name: "2026 부동산 보유세 계산기",
            description: "재산세 + 종합부동산세 동시 자동 산출",
            url: "/property-holding-tax-2026",
          }),
          faqLd(FAQS.map((f) => ({ question: f.q, answer: f.a }))),
          howToLd({
            name: "2026 부동산 보유세 계산법",
            description: "공시가격·주택 수·1세대 1주택 여부로 재산세와 종부세를 한 번에 계산",
            totalTime: "PT1M",
            steps: HOWTO_STEPS,
          }),
        ]}
      />

      <div className="page-width pt-24 pb-3">
        <Breadcrumbs path="/property-holding-tax-2026" leafName="부동산 보유세 계산기 2026" />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <header data-ms-enter="each" className="mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-10 text-electric font-bold text-xs uppercase tracking-wider mb-3">
            {CURRENT_PERIOD.badge}
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-navy dark:text-canvas-50 leading-tight mb-3">
            2026 부동산 보유세 계산기
          </h1>
          <p className="text-[15px] leading-7 text-muted-blue dark:text-canvas-300">
            주택 공시가격을 입력하면 7·9월 재산세와 12월 종합부동산세를 동시에 계산합니다. 1세대
            1주택 12억 공제, 다주택자 공제 9억, 공정시장가액비율 특례까지 반영.{" "}
            {CURRENT_PERIOD.headerCta}
          </p>
        </header>

        <HomeTopAd />

        <PropertyHoldingTaxClient />

        <CalcResultAd />

        {/* 2026-08-30 시즌 섹션 — 9월 2기분 납부 안내 (12월 종부세 시즌 때 재점검)
            2026-09-25: 시점 문장은 SEPT_SECTION(납기 전 DUE / 10/1~ PAST) — 제목은 사실 라벨이라 고정 */}
        <section className="my-10 prose prose-slate dark:prose-invert max-w-none text-[15px] leading-7 text-muted-blue dark:text-canvas-300">
          <h2 className="text-xl font-black text-navy dark:text-canvas-50">
            2026년 9월분 재산세 — {PERIOD_SEPT.range} 납부
          </h2>
          <p>
            2026년 9월분(2기분) 재산세 납부기간은 <strong>{PERIOD_SEPT.range}</strong>
            {SEPT_SECTION.afterRange}
            <strong>{PERIOD_SEPT.scope}</strong>
            {SEPT_SECTION.afterScope}
          </p>

          <h3 className="text-lg font-black text-navy dark:text-canvas-50 mt-8">
            기한을 넘기면 — 즉시 3% 납부지연가산세
          </h3>
          <p>
            납부기한({PERIOD_SEPT.deadline})이 지나면 <strong>즉시 3%의 납부지연가산세</strong>가
            붙습니다. 세목별 세액이 45만원 이상이면 여기에 <strong>매월 0.66%가 추가</strong>로
            붙고(최대 60개월), 45만원 미만이면 3%만 부과됩니다. {SEPT_SECTION.lateClosing}
          </p>

          <h3 className="text-lg font-black text-navy dark:text-canvas-50 mt-8">
            {SEPT_SECTION.missedHeading}
          </h3>
          <p>
            {SEPT_SECTION.missedLead}
            {" "}미납 세액이 45만원 이상이면 매월 0.66%씩 가산세가 계속 쌓이므로, 늦출수록 부담만
            커집니다. 고지서 금액이 예상과 다르다면 위 계산기에 공시가격을 넣어 세액 수준을
            확인해 보세요.
          </p>

          <h3 className="text-lg font-black text-navy dark:text-canvas-50 mt-8">
            납부 방법 — 신용카드 수수료 0원
          </h3>
          <ul>
            <li><strong>위택스(wetax.go.kr)</strong> — 전국 공통 온라인 납부</li>
            <li><strong>이택스(etax.seoul.go.kr)·STAX 앱</strong> — 서울시</li>
            <li>네이버페이·카카오페이 등 간편결제, 은행 ATM</li>
          </ul>
          <p>
            재산세는 지방세라 <strong>신용카드로 내도 납부 수수료가 0원</strong>입니다(납부대행
            수수료가 붙는 국세와 다른 점). {SEPT_SECTION.cardNotice}. 캐시백·
            적립 등 세부 혜택 조건은 카드사와 시기에 따라 달라지므로 결제 전 각 카드사 앱에서
            확인하세요.
          </p>
          <p>
            고지서 1장의 세액이 250만원을 초과하면 지방세법에 따라 분할납부를 신청할 수 있는
            것으로 안내됩니다. 신청 절차는 고지서 안내면 또는 관할 자치단체·위택스에서 확인할 수
            있습니다.
          </p>
        </section>

        {/* 9월 시즌 섹션·본문 섹션 경계 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <GuideMidAd />

        <section className="my-10 prose prose-slate dark:prose-invert max-w-none text-[15px] leading-7 text-muted-blue dark:text-canvas-300">
          <h2 className="text-xl font-black text-navy dark:text-canvas-50">
            보유세 = 재산세 + 종합부동산세
          </h2>
          <p>
            한국의 부동산 보유세는 두 단계로 구성됩니다. <strong>재산세</strong>는 모든 부동산 소유자가
            매년 7·9월에 납부하는 지방세이고, <strong>종합부동산세</strong>는 일정 금액 이상의 부동산을
            보유한 경우 12월에 추가로 부과되는 국세입니다.
          </p>

          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mt-10">
            2026 재산세 (주택분) 세율
          </h2>
          <ul>
            <li>과세표준 6천만원 이하: <strong>0.1%</strong></li>
            <li>6천만~1.5억: 6만원 + 6천만원 초과분의 <strong>0.15%</strong></li>
            <li>1.5억~3억: 19.5만원 + 1.5억 초과분의 <strong>0.25%</strong></li>
            <li>3억 초과: 57만원 + 3억 초과분의 <strong>0.4%</strong></li>
          </ul>
          <p>
            ※ 1세대 1주택자는 공시 9억원 이하 주택에 한해 표준세율보다 구간별 0.05%p 낮은
            0.05~0.35% 특례세율이 적용됩니다. 2026년 12월 31일 공포된 법으로 2029년분까지
            이어집니다.
          </p>

          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mt-10">
            2026 종합부동산세 (일반) 세율
          </h2>
          <ul>
            <li>과세표준 3억 이하: <strong>0.5%</strong></li>
            <li>3억~6억: 150만원 + 3억 초과분의 <strong>0.7%</strong></li>
            <li>6억~12억: 360만원 + 6억 초과분의 <strong>1.0%</strong></li>
            <li>12억~25억: 960만원 + 12억 초과분의 <strong>1.3%</strong></li>
            <li>25억~50억: 2,650만원 + 25억 초과분의 <strong>1.5%</strong></li>
            <li>50억~94억: 6,400만원 + 50억 초과분의 <strong>2.0%</strong></li>
            <li>94억 초과: 1억 5,200만원 + 94억 초과분의 <strong>2.7%</strong></li>
          </ul>

          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mt-10">절세 핵심 5가지</h2>
          <ol>
            <li><strong>1세대 1주택 특례</strong>: 종부세 12억 공제 + 재산세 특례세율·공정시장가액비율 43~45% (다주택자 → 1주택 정리 검토)</li>
            <li><strong>고령자·장기보유 세액공제</strong>: 1세대 1주택자 종부세 한정 — 고령자(60세 20%·65세 30%·70세 40%)와 장기보유(5년 20%·10년 40%·15년 50%)는 각각 독립 적용되며 어느 한쪽만 충족해도 공제, 합산 한도 80%</li>
            <li><strong>임대주택 등록</strong>: 일정 요건 충족 시 종부세 합산 배제 (10년·6년 임대)</li>
            <li><strong>공동명의 활용</strong>: 부부 공동명의로 각자 공제 한도 적용</li>
            <li><strong>종부세 세부담상한</strong>: 전년 대비 150% 한도라 일시적 급등 보호 (재산세는 과세표준상한제 연 0~5%)</li>
          </ol>
        </section>

        <InArticleAd />

        <section className="my-10">
          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-5">자주 묻는 질문</h2>
          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <details key={i} className="group p-5 bg-white dark:bg-canvas-900 rounded-2xl border border-canvas-200 dark:border-canvas-700">
                <summary className="flex items-center justify-between cursor-pointer text-sm font-bold text-navy dark:text-canvas-50">
                  Q. {faq.q}
                </summary>
                <p className="mt-3 text-sm leading-7 text-muted-blue dark:text-canvas-300">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

        {/* 14차 — RelatedCalculators 추가 (dead-end 차단) */}
        <RelatedCalculators currentPath="/property-holding-tax-2026" title="보유세와 함께 보면 좋은 도구" />

        {/* 14차 — ShareButtons (공유 유입) */}
        <div className="my-8">
          <ShareButtons title="2026 부동산 보유세 계산기" description="재산세 + 종부세 통합 자동 산출" />
        </div>

        <section className="my-10">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-4">함께 보면 좋은 계산기</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/tools/real-estate/acquisition-tax" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">취득세 계산기</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">주택 구입 시 한 번 납부</p>
            </Link>
            <Link href="/home-loan" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">주택담보대출 계산기</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">원리금·총 이자 시뮬</p>
            </Link>
            <Link href="/tools/real-estate/dsr" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">DSR 계산기</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">총부채원리금상환비율</p>
            </Link>
            <Link href="/tools/real-estate/gift-tax" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">증여세 계산기</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">가족 간 증여 한도</p>
            </Link>
          </div>
        </section>

        {/* 본문 끝 관련콘텐츠형 광고 — 관련 링크 직후, 전면 최적화 (운영자 지시 2026-09-02) */}
        <div className="my-10">
          <MultiplexAd />
        </div>

        {/* 2026-11-01 R2-HOLD: 12월 종부세 상세(나이·보유기간 입력, 세액공제·농특세 내역) — 마지막 광고 아래라
            어떤 광고도 밀지 않는다. 입력은 위 계산기와 공유(holdingTaxInputs.ts) */}
        <PropertyHoldingTaxDetail />

        {/* 2027년분부터 바뀌는 종부세 — 마지막 광고(MultiplexAd) 아래에만 둔다 */}
        <section className="mt-12" aria-labelledby="holding-tax-2027-heading">
          <h2 id="holding-tax-2027-heading" className="text-xl font-black text-navy dark:text-canvas-50 mb-3">
            종부세, 2027년분부터 바뀌는 것
          </h2>
          <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300 mb-4">
            이 계산기는 2026년분 기준입니다. 2027년분은 공제액과 세율이 바뀌며 공정시장가액비율은
            시행령에서 정합니다. 2027년분은 6월 1일에 보유한 주택을 기준으로 12월에 냅니다.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-900">
            <table className="ms-tight-table w-full text-sm">
              <caption className="sr-only">종합부동산세 2026년분과 2027년분 비교</caption>
              <thead>
                <tr className="border-b border-canvas-200 dark:border-canvas-700 text-left text-navy dark:text-canvas-50">
                  <th scope="col" className="p-3 font-bold">항목</th>
                  <th scope="col" className="p-3 font-bold">2026년분</th>
                  <th scope="col" className="p-3 font-bold">2027년분</th>
                </tr>
              </thead>
              <tbody>
                {HOLDING_TAX_2027_ROWS.map((row) => (
                  <tr key={row.item} className="border-b border-canvas-200 last:border-0 dark:border-canvas-700 align-top text-muted-blue dark:text-canvas-300">
                    <th scope="row" className="p-3 text-left font-bold text-navy dark:text-canvas-50">{row.item}</th>
                    <td className="p-3">{row.y2026}</td>
                    <td className="p-3">{row.y2027}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-6 text-faint-blue">
            2027년분은 거주 기간 공제와 보유 기간 공제의 절반 가운데 높은 쪽을 적용합니다. 출처:{" "}
            <a className="text-electric font-bold hover:underline" href="https://www.law.go.kr/법령/종합부동산세법/(22153,20261222)" target="_blank" rel="noopener noreferrer">
              종합부동산세법(법률 제22153호, 2026년 12월 22일 공포)
            </a>{" "}
            ·{" "}
            <a className="text-electric font-bold hover:underline" href="https://nabo.go.kr/ko/notice/releasesView.do?idx=9605" target="_blank" rel="noopener noreferrer">
              국회예산정책처 (2026년 12월 18일)
            </a>
          </p>
        </section>

        {/* 만든 사람과 확인 방법(G4, 운영자 승인 2026-11-01 구글 개선 5번) — 마지막 광고(MultiplexAd)·종부세 상세 아래 맨 끝 */}
        <EditorialTrustNote path="/property-holding-tax-2026" className="mt-10" />
      </div>
    </main>
  );
}
