// src/app/health-insurance-fee-2026/page.tsx
// 건강보험료 계산기 — 직장가입자 / 지역가입자 / 피부양자 전환 시점 확인
// 2027-01-02: 제목·계산·질문을 2027년 요율로 옮겼다. 주소는 그대로 두고, 2026년 값은 마지막 광고 아래 구역에서 견준다.
// 금액은 모두 taxConstants 정본에서 셈한다(계산기 본체는 HealthInsuranceFeeClient.tsx).

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { autoBreadcrumbLd, faqLd, softwareApplicationLd, howToLd } from "@/lib/structuredData";
import { HomeTopAd, InArticleAd, CalcResultAd, GuideMidAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import ShareButtons from "@/components/ShareButtons";
import HealthInsuranceFeeClient from "./HealthInsuranceFeeClient";
import { rateLabels } from "@/config/currentRates";
import { HEALTH_PREMIUM_LIMITS_2026 } from "@/lib/guides/bonusNetFigures2026";
import { INSURANCE_RATES_2026, type InsuranceRates } from "@/lib/taxConstants2026";
import { HEALTH_PREMIUM_LIMITS_2027, HEALTH_REGIONAL_POINT_VALUE_2027, INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

const R = rateLabels(INSURANCE_RATES_2027);
/** 장기요양 비율은 고시와 같은 자릿수로(13.14%, 13.90%) */
const careLabel = (rates: InsuranceRates) => `${(rates.LONG_TERM_CARE_RATIO * 100).toFixed(2)}%`;
const CARE_2026 = careLabel(INSURANCE_RATES_2026);
const CARE_2027 = careLabel(INSURANCE_RATES_2027);
const won = (n: number) => Math.round(n).toLocaleString("ko-KR");
/** 월급 400만원의 장기요양보험료 본인 몫 — 고지서처럼 10원 아래는 버린다 */
const careOn400 = (rates: InsuranceRates) => won(Math.floor((4_000_000 * rates.HEALTH_INSURANCE * rates.LONG_TERM_CARE_RATIO) / 10) * 10);

export const metadata: Metadata = buildPageMetadata({
  title: "2027 건강보험료 계산기 — 직장가입자·지역가입자(재산분) 계산",
  description:
    `월급 400만원이면 본인 건보료 약 16만 4천원, 600만원이면 약 24만 6천원. 2027 직장가입자 보험료율 ${R.health} + 장기요양 ${R.ltcOfIncome} 자동 계산. 지역가입자는 재산분 계산(소득분·임의계속가입은 별도 확인).`,
  path: "/health-insurance-fee-2026",
  keywords: [
    "건강보험료 계산기",
    "2027 건보료",
    "2027 건강보험료",
    "건강보험료 계산",
    "직장가입자 건보료",
    "지역가입자 건보료",
    "임의계속 가입",
    "피부양자 조건",
    "건강보험료율",
    "장기요양보험료",
  ],
});

const FAQS = [
  {
    q: "2027년 건강보험료율은 얼마인가요?",
    a: `2027년 직장가입자 건강보험료는 보수월액의 ${R.healthTotal}(본인 ${R.health} + 회사 ${R.health})이고, 장기요양보험료(건강보험료의 ${CARE_2027})가 더해집니다. 본인이 내는 금액은 보수월액의 약 4.09%(${R.health} + ${R.ltcOfIncome})로, 월 400만원이면 본인과 회사가 각각 약 16만 4천원입니다. 2026년에는 건강보험료율이 같았고, 장기요양보험료가 건강보험료의 ${CARE_2026}였습니다.`,
  },
  {
    q: "지역가입자 건강보험료는 어떻게 계산되나요?",
    a: "지역가입자는 소득에는 직장과 동일한 정률(7.19%)을, 재산(기본공제 1억원)에는 점수제(점수당 211.5원, 2027년 기준)를 적용해 산정합니다. 자동차 부과 점수는 2024년 2월부터 전면 폐지됐습니다. 재산분은 재산 등급이 가장 높아도 월 약 56만원(장기요양보험료 포함)이고, 소득분은 여기에 따로 더해집니다.",
  },
  {
    q: "퇴직 후 건강보험료는 어떻게 되나요?",
    a: "퇴직하면 자동으로 지역가입자로 전환되며 보험료가 크게 오를 수 있습니다. 이를 막기 위해 ① 가족(배우자·부모·자녀)의 피부양자로 등록 (소득·재산 요건 충족 시), 또는 ② 임의계속가입 신청(지역가입자 전환 후 최초 고지된 지역보험료 납부기한부터 2개월 이내, 최대 36개월간 직장가입자 수준 보험료로 납부) 두 가지 옵션이 있습니다.",
  },
  {
    q: "피부양자 등록 요건은 어떻게 되나요?",
    a: "① 연간 합산소득 2,000만원 이하(사업자등록이 있으면 사업소득 0원, 없으면 사업소득 연 500만원 이하), ② 재산세 과세표준 5억 4천만원 이하 — 5억 4천만원 초과 9억원 이하는 연간 합산소득 1,000만원 이하일 때만 인정, ③ 직장가입자에게 부양받는 가족 관계(부양 요건). 2022년 9월 건강보험료 부과체계 2단계 개편으로 소득 요건이 강화돼 이전 피부양자 다수가 지역가입자로 전환됐습니다.",
  },
  {
    q: "임의계속가입은 무엇이고 왜 좋나요?",
    a: "지역가입자가 된 뒤 처음 고지된 지역보험료의 납부기한부터 2개월 이내 신청하면 최대 36개월간 최근 12개월 평균 보수월액으로 계산한 보험료(본인 + 회사분 전액)를 내되 50%를 경감받아, 사실상 재직 때 본인부담분 수준으로 납부할 수 있습니다. 소득은 줄었지만 재산이 많은 은퇴자에게 유리한 경우가 많습니다. 신청 기한 안에 처음 받은 지역보험료 고지액과 비교해 보세요.",
  },
  {
    q: "본인부담상한제는 무엇인가요?",
    a: "1년간 본인이 부담한 의료비가 소득 분위별 상한(2026년 진료분 90만원~843만원, 2025년 진료분 89만원~826만원 — 매년 갱신)을 넘으면 다음해 8월 말 공단 안내를 받은 뒤 신청하면 환급됩니다(지급동의계좌를 등록해 두면 이후 자동 입금, 신청은 3년 이내). 큰 수술이나 만성질환으로 본인부담이 컸다면 건강보험공단에서 본인 분위와 환급 예정 금액을 확인하세요.",
  },
];

const HOWTO_STEPS = [
  { name: "가입 유형 선택", text: "직장가입자 / 지역가입자 중 본인 상황 선택." },
  { name: "월 보수액 입력", text: "직장가입자는 비과세 제외 월 보수액 (식대 20만원 등 제외)." },
  { name: "결과 확인", text: "본인 부담 건보료 + 장기요양보험료 + 회사 분담분(직장)이 표시됩니다." },
];

export default function HealthInsuranceFee2026Page() {
  return (
    <main className="w-full min-h-screen bg-canvas dark:bg-canvas-950 pb-20">
      <JsonLd
        data={[
          autoBreadcrumbLd("/health-insurance-fee-2026", { leafName: "2027 건강보험료 계산기" }),
          softwareApplicationLd({
            name: "2027 건강보험료 계산기",
            description: "직장가입자 건강보험료 + 장기요양보험료, 지역가입자 재산분 보험료 자동 산출",
            url: "/health-insurance-fee-2026",
          }),
          faqLd(FAQS.map((f) => ({ question: f.q, answer: f.a }))),
          howToLd({
            name: "2027 건강보험료 계산법",
            description: "월 보수액(직장가입자) 또는 재산 점수(지역가입자)로 건보료 1분 산출",
            totalTime: "PT1M",
            steps: HOWTO_STEPS,
          }),
        ]}
      />

      <div className="page-width pt-24 pb-3">
        <Breadcrumbs path="/health-insurance-fee-2026" leafName="건강보험료 계산기 2027" />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <header data-ms-enter="each" className="mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-10 text-electric font-bold text-xs uppercase tracking-wider mb-3">
            국민건강보험 NHIS
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-navy dark:text-canvas-50 leading-tight mb-3">
            2027 건강보험료 계산기
          </h1>
          <p className="text-[15px] leading-7 text-muted-blue dark:text-canvas-300">
            직장가입자는 월 보수액으로 건강보험·장기요양보험료를 계산합니다. 지역가입자는
            재산 점수에 따른 재산분만 계산하며 소득분은 제외합니다. 임의계속가입·피부양자
            자격은 별도 안내를 확인하세요.
          </p>
        </header>

        <HomeTopAd />

        <HealthInsuranceFeeClient />

        <CalcResultAd />

        <section className="my-10 prose prose-slate dark:prose-invert max-w-none text-[15px] leading-7 text-muted-blue dark:text-canvas-300">
          <h2 className="text-xl font-black text-navy dark:text-canvas-50">
            직장가입자 vs 지역가입자 — 어떤 차이가 있나?
          </h2>
          <p>
            <strong>직장가입자</strong>는 보수월액의 7.19%를 회사와 절반씩 분담하며, 부양가족은
            피부양자로 무료 등재됩니다. <strong>지역가입자</strong>는 자영업·프리랜서·은퇴자가
            해당하며, 소득 정률(7.19%) + 재산 점수제로 산정해 단독 부담합니다(자동차 부과는 2024년 폐지). 회사 분담이
            없어 같은 소득이라도 부담이 더 큰 경우가 많습니다.
          </p>

          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mt-10">
            퇴직 후 건강보험 — 3가지 옵션
          </h2>
          <ol>
            <li><strong>피부양자 등재 (무료)</strong>: 가족 직장가입자에 등록. 단 연소득 2천만원 이하 + 재산세 과세표준 5.4억 이하 원칙.</li>
            <li><strong>임의계속가입 (직장 시절 수준)</strong>: 지역보험료 최초 고지 납부기한부터 2개월 이내 신청, 최대 36개월간 본인+회사분 절반 본인 부담. 재산은 있는데 소득 줄어든 은퇴자에게 유리.</li>
            <li><strong>지역가입자 (점수 기반)</strong>: 위 둘 다 안 되면 자동 전환. 재산분은 월 최대 약 56만원.</li>
          </ol>

          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mt-10">
            건강보험료 절감 전략
          </h2>
          <ul>
            <li><strong>비과세 식대 활용</strong>: 월 20만원 비과세는 보수월액에서 제외 → 건보료도 줄어듦 (연 약 9~10만원 절감)</li>
            <li><strong>피부양자 적극 등재</strong>: 무직·저소득 가족을 본인 피부양자로 등록</li>
            <li><strong>임의계속가입 검토</strong>: 재산이 많다면 지역보험료와 비교</li>
            <li><strong>본인부담상한제 환급 확인</strong>: 의료비 부담 컸다면 다음해 8월 신청 환급</li>
          </ul>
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
        <RelatedCalculators currentPath="/health-insurance-fee-2026" title="건보료와 함께 보면 좋은 도구" />

        {/* 관련 링크 직후 보강 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <GuideMidAd />
        {/* 14차 — ShareButtons (공유 유입) */}
        <div className="my-8">
          <ShareButtons title="2027 건강보험료 계산기" description="직장/지역 가입자별 본인 부담 + 장기요양" />
        </div>

        {/* 2026년과 견줌 — 마지막 광고(GuideMidAd) 아래. 노인장기요양보험법 시행령 제4조(대통령령 제37003호), 보건복지부고시 제2025-222호(2026년)·제2026-280호(2027년),
            국민건강보험법 시행령 제44조(2027-01-02 확인) */}
        <section className="my-10" aria-labelledby="fee-2026">
          <h2 id="fee-2026" className="text-lg font-black text-navy dark:text-canvas-50 mb-3">2026년 건강보험료와 견주면</h2>
          <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300">
            건강보험료율 {R.healthTotal}(본인 {R.health})와 지역가입자 점수당 {HEALTH_REGIONAL_POINT_VALUE_2027}원은 2026년과 같습니다. 장기요양보험료는 2026년에 건강보험료의 {CARE_2026}였고
            2027년 <strong className="text-navy dark:text-canvas-50">{CARE_2027}</strong>로 올랐습니다. 월급 400만원이면 장기요양보험료 본인 몫이 한 달{" "}
            {careOn400(INSURANCE_RATES_2026)}원에서 {careOn400(INSURANCE_RATES_2027)}원이 됐습니다. 직장인이 한 달에 내는 건강보험료의 상한은 본인 몫{" "}
            {won(HEALTH_PREMIUM_LIMITS_2026.MONTHLY_CAP_TOTAL / 2)}원에서 {won(HEALTH_PREMIUM_LIMITS_2027.MONTHLY_CAP_TOTAL / 2)}원으로 올랐습니다.
          </p>
          <p className="mt-2 text-sm leading-7 text-muted-blue dark:text-canvas-300">
            2026년에 낸 보험료는 <Link href="/social-insurance-rates-2026" className="font-bold text-electric hover:underline">2026 4대보험 요율표</Link>, 국민연금과 고용보험까지 더한 2027년 금액은{" "}
            <Link href="/social-insurance-rates-2027" className="font-bold text-electric hover:underline">2027 4대보험 요율표</Link>와{" "}
            <Link href="/table/2027/monthly" className="font-bold text-electric hover:underline">2027 월급 실수령액 표</Link>에 있습니다.
          </p>
        </section>

        <section className="my-10">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-4">함께 보면 좋은 계산기</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">연봉 실수령액 계산기</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">4대보험·소득세 자동 공제</p>
            </Link>
            <Link href="/health-insurance-2026" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">4월 건보료 정산 가이드</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">전년도 보수 기준 정산금</p>
            </Link>
            <Link href="/national-pension-estimate-2026" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">국민연금 예상수령액</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">가입기간별 월 수령액</p>
            </Link>
            <Link href="/income-tax-2026" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">종합소득세 계산기</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">8단계 누진세율 산출</p>
            </Link>
            {/* LT-05 A (i) — 마지막 광고(GuideMidAd) 아래 카드 그리드에 1개 (10월 bc95e36b 재반영, 2026-11-02 RL-05) */}
            <Link href="/health-checkup-2026" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">건강검진 2027</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">대상·항목·비용·예약</p>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
