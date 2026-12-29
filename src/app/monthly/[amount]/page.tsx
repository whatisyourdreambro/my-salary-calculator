// src/app/monthly/[amount]/page.tsx
//
// 월급(세전 월 기본급) 기준 실수령액 리포트 — /salary/[amount](연봉 축)의 자매 축.
// "월급 300만원 실수령액" 계열 쿼리는 연봉 쿼리에 필적하는 볼륨인데 전용 URL이
// 없었다 (2026-08-15 수익 개선 Phase 3 신설).
//
// 도어웨이 방지 — /salary 와 본문 완전 차별화:
//   · 상여금 시나리오별 연봉 환산표 (월급×12 ≠ 연봉인 회사 대응)
//   · 시급·주급·일급 환산 (최저임금 미만이면 접힌 FAQ에서 안내)
//   · 국민연금 기준소득월액 상한(월 659만, 2026-07~) 도달 여부 안내
// 정적 생성: 월 160만~1,000만 10만 단위 + 1,050만~2,000만 50만 단위 (dynamicParams=false)

import { Metadata } from "next";
import Link from "@/components/AppLink";
import { notFound } from "next/navigation";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import SalaryResultCard from "@/components/SalaryResultCard";
import RelatedCalculators from "@/components/RelatedCalculators";
import RelatedCompanies from "@/components/RelatedCompanies";
// 서버 전용 (dartDisclosed 1.3MB) — 클라 반입 금지
import ListedSalaryBandTable from "@/components/ListedSalaryBandTable";
import SeasonalLinks from "@/app/table/2026/SeasonalLinks";
import JsonLd from "@/components/JsonLd";
import ShareSection from "@/components/ShareSection";
import FavoritesButton from "@/components/FavoritesButton";
// InArticleAd 는 SalaryResultCard 내부(결과 직하)가 담당 — 여기서 또 쓰면 dedup 사망
import { CalcResultAd, GuideMidAd, HomeTopAd, Display2Ad } from "@/components/AdPlacement";
import NextActions from "@/components/NextActions";
import { nextActionHrefs } from "@/lib/nextActionLinks";
import CoupangBanner from "@/components/CoupangBanner";
import Breadcrumbs from "@/components/Breadcrumbs";
import { ChevronRight, ArrowRight } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { formatManwonKorean, formatManwonShort } from "@/lib/manwonFormat";
import { breadcrumbLd, faqLd, speakableLd } from "@/lib/structuredData";
import { salaryReportHrefOrNearest } from "@/lib/salaryRedirect";
import { getStaticMonthlyAmounts, MIN_MONTHLY, MAX_MONTHLY } from "@/lib/monthlyStaticParams";
import { PENSION_BASE_2026 } from "@/lib/taxConstants2026";
// 요율 문구·연도 표기(제목·설명·요약·FAQ)는 현행 포인터 — 1/1 전환 시 계산(calculateSalary2026 기본 요율)과 함께 바뀐다 (2026-09-25 N3)
import { CURRENT_RATES_YEAR, CURRENT_RATE_LABELS } from "@/config/currentRates";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { SALARY_MODEL_2026 } from "@/lib/salaryModelContent";
import "../../../components/pay/looks.css";

/** 이 페이지 전 계산의 비과세 식대 기준 (calculateSalary2026 호출과 공유) */
const NON_TAXABLE_MONTHLY = 200_000;

export const dynamicParams = false;

export function generateStaticParams(): { amount: string }[] {
  return getStaticMonthlyAmounts().map((amount) => ({ amount: String(amount) }));
}

function parseMonthlyParam(param: string): number | null {
  if (!/^\d+$/.test(param)) return null;
  const amount = parseInt(param, 10);
  if (!Number.isFinite(amount) || amount < MIN_MONTHLY || amount > MAX_MONTHLY) {
    return null;
  }
  return amount;
}

// /salary 링크의 격자 스냅은 정본 salaryReportHrefOrNearest(src/lib/salaryRedirect) — 종전의 로컬 선형 탐색
// 복제는 2026-09-12 S2-2 에서 제거. 집합 범위 안이면 가장 가까운 정적 페이지, 범위 밖(상여 800% 환산이
// 3.5억을 넘는 고월급 행 등)은 집합 끝 페이지로 클램프하지 않고 null → 링크 생략.

/** 인근 월급 링크 — 격자 위 값만 (±10만/±20만/±50만/±100만) */
function monthlyNeighbors(amount: number): number[] {
  const set = new Set(getStaticMonthlyAmounts());
  const out: number[] = [];
  for (const off of [-1_000_000, -500_000, -200_000, -100_000, 100_000, 200_000, 500_000, 1_000_000]) {
    const v = amount + off;
    if (set.has(v) && v !== amount) out.push(v);
  }
  return Array.from(new Set(out)).sort((a, b) => a - b);
}

const fmtManwon = (won: number) =>
  Math.round(won / 10_000).toLocaleString("ko-KR");

/** 연봉(원) → "9,600만원" / "1억 2,000만원" — 1억 미만은 `${fmtManwon(won)}만원` 과 같은 문자열
 *  (2026-09-25 B14 META-06: "12,000만원" 다섯 자리 만원 표기 정리). FAQ(JSON-LD 원천) 전용 —
 *  월급 금액에는 쓰지 않는다. 화면 본문 표·크로스링크의 연봉은 formatManwonShort("1.2억원") — "12,000만원"보다 넓지 않아 광고 위 줄 수가
 *  늘지 않는다(2026-12-25). */
const fmtAnnualKo = (won: number) => formatManwonKorean(Math.round(won / 10_000));

type Props = { params: Promise<{ amount: string }> };

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
  const params = await pendingParams;
  const monthly = parseMonthlyParam(params.amount);
  if (monthly === null) {
    return { title: "페이지를 찾을 수 없습니다", robots: { index: false, follow: false } };
  }
  const annual = monthly * 12;
  const tax = calculateSalary2026(annual, NON_TAXABLE_MONTHLY, 1, 0);
  const m = fmtManwon(monthly);
  const net = fmtManwon(tax.netPay);
  return buildPageMetadata({
    title: `월급 ${m}만원 실수령액 — 세후 월 ${net}만원 (${CURRENT_RATES_YEAR} 기준)`,
    description: `세전 월급 ${m}만원의 ${CURRENT_RATES_YEAR}년 실수령액은 약 ${net}만원. 4대보험·소득세 공제 내역, 상여금 포함 연봉 환산표, 시급·주급 환산까지 월급 기준으로 정리했습니다.`,
    path: `/monthly/${monthly}`,
    keywords: [
      `월급 ${m}만원 실수령액`,
      `월급 ${m} 실수령`,
      `세전 ${m}만원 세후`,
      `월급 ${m}만원 연봉`,
      `${m}만원 실수령액`,
    ],
  });
}

export default async function MonthlyPage({ params: pendingParams }: Props) {
  const params = await pendingParams;
  const monthly = parseMonthlyParam(params.amount);
  if (monthly === null) notFound();

  const annual = monthly * 12;
  const tax = calculateSalary2026(annual, NON_TAXABLE_MONTHLY, 1, 0);
  const m = fmtManwon(monthly);
  const netManwon = fmtManwon(tax.netPay);
  const deductManwon = fmtManwon(tax.totalDeductions);

  // 시급·주급·일급 환산 — 월 209시간(주 소정근로 40시간 + 유급 주휴, 최저임금 월 환산과 같은 기준)
  const hourly = Math.round(monthly / 209);
  const daily = Math.round((monthly / 209) * 8);
  const weekly = Math.round((monthly / 209) * 40);
  // 주휴수당 포함 주급 — /table/2026/weekly 의 '주 40시간(주휴 포함 48시간분)' 정의와 같다 (SG-09)
  const weeklyWithHoliday = Math.round((monthly / 209) * 48);
  // 최저임금은 현행 요율 포인터를 따른다(1/1 에 RL-44 와 함께 2027 로 전환) — 월 209시간 환산액과 비교.
  // 미만이면 접힌 FAQ(시급 환산) 답변에만 조건부로 알린다(보이는 시급 상자는 그대로) — N2-app-data-pages-05.
  const minWage = CURRENT_RATES_YEAR === 2027 ? MINIMUM_WAGE_2027 : MINIMUM_WAGE_2026;
  const belowMinWage = monthly < minWage.monthly;

  // 국민연금 상한(기준소득월액 659만, 2026-07-01~) 도달 여부.
  // 페이지 전체가 비과세 식대 월 20만원을 전제로 계산하므로(아래 calculateSalary2026
  // 호출과 동일 기준), 상한 판정도 비과세를 뺀 보수월액으로 해야 한다. 종전에는
  // 세전 월급을 그대로 비교해 월급 659만~679만 구간에서 "더 올라도 연금 공제가
  // 늘지 않는다"고 단언했지만 같은 화면의 연금액은 계속 증가했다.
  const pensionCapped =
    monthly - NON_TAXABLE_MONTHLY >= PENSION_BASE_2026.MAX_MONTHLY;

  // 상여금 시나리오별 연봉 환산 (기본급 대비 %)
  const bonusScenarios = [0, 100, 200, 400, 600, 800].map((pct) => ({
    pct,
    annual: Math.round(annual + (monthly * pct) / 100),
  }));

  // 월 160만~2,000만 × 12 는 항상 집합 범위 안 — null 분기는 방어용
  const salaryHref = salaryReportHrefOrNearest(annual);
  const neighbors = monthlyNeighbors(monthly);

  const faqItems = [
    {
      question: `월급 ${m}만원의 실수령액은 얼마인가요?`,
      answer: `세전 월급 ${m}만원 기준 ${CURRENT_RATES_YEAR}년 실수령액은 약 ${netManwon}만원입니다. 국민연금 ${CURRENT_RATE_LABELS.pension}, 건강보험 ${CURRENT_RATE_LABELS.health}(+장기요양), 고용보험 ${CURRENT_RATE_LABELS.employment}와 근로소득세·지방소득세를 공제한 값입니다 (비과세 식대 20만원, 본인 1인 공제 기준). ${SALARY_MODEL_2026.incomeTaxMethod}`,
    },
    {
      question: "월급 실수령액과 '연봉 ÷ 12'가 왜 다른가요?",
      answer: `상여금·성과급이 별도인 회사는 연봉이 월급×12보다 큽니다. 예를 들어 월 기본급 ${m}만원에 상여 400%면 연봉은 약 ${fmtAnnualKo(annual + monthly * 4)}이 됩니다. 위의 상여금 포함 연봉 환산표에서 확인하세요.`,
    },
    {
      question: `월급 ${m}만원은 시급으로 얼마인가요?`,
      answer: `월 209시간(주 소정근로 40시간+유급 주휴, 최저임금 월 환산과 같은 기준)으로 나누면 시급 약 ${hourly.toLocaleString("ko-KR")}원입니다. 주 40시간 근무분은 약 ${fmtManwon(weekly)}만원이고, 주휴수당(8시간분)을 더한 주급은 약 ${fmtManwon(weeklyWithHoliday)}만원입니다(주급 실수령액 표와 같은 48시간분 기준). 일급(8시간)은 약 ${Math.round(daily / 10000)}만원 수준입니다.${belowMinWage ? ` 이 금액은 ${minWage.year}년 최저임금(시급 ${minWage.hourly.toLocaleString("ko-KR")}원, 월 209시간 환산 ${minWage.monthly.toLocaleString("ko-KR")}원)보다 적습니다. 주 40시간 전일제라면 매월 받는 수당까지 합친 금액이 이보다 적을 때 최저임금 미달이니 근로시간과 임금 구성을 확인하세요.` : ""}`,
    },
    {
      question: "4대보험은 월급 기준으로 어떻게 계산되나요?",
      answer: pensionCapped
        ? `국민연금은 기준소득월액 상한(2026년 7월부터 월 ${fmtManwon(PENSION_BASE_2026.MAX_MONTHLY)}만원)이 있어, 월급 ${m}만원은 상한을 초과하므로 상한 기준으로만 부과됩니다. 이 계산의 건강보험·고용보험은 비과세 제외 보수월액에 비례한 추정이며, 건강보험 상·하한과 정산은 반영하지 않습니다.`
        : `국민연금·건강보험·고용보험 모두 세전 보수월액(비과세 제외)에 요율을 곱해 매월 부과됩니다. 국민연금에는 기준소득월액 상한(2026년 7월부터 월 ${fmtManwon(PENSION_BASE_2026.MAX_MONTHLY)}만원)이 있으며, 월급 ${m}만원에서 비과세 식대 20만원을 뺀 보수월액 ${fmtManwon(monthly - NON_TAXABLE_MONTHLY)}만원은 상한 미만이라 전액 부과 대상입니다.`,
    },
  ];

  const breadcrumbItems = [
    { name: "홈", path: "/" },
    // 표 연도는 현행 요율 포인터를 따른다 — 이 쪽의 계산값과 표의 값이 늘 같은 연도가 되게(YEARSWITCH-15)
    { name: "월급 실수령액", path: `/table/${CURRENT_RATES_YEAR}/monthly` },
    { name: `월급 ${m}만원`, path: `/monthly/${monthly}` },
  ];

  return (
    <main className="min-h-screen bg-canvas pb-20 pt-24">
      <JsonLd
        data={[
          breadcrumbLd(breadcrumbItems),
          faqLd(faqItems),
          speakableLd({
            url: `https://www.moneysalary.com/monthly/${monthly}`,
            cssSelectors: [".speakable-summary", ".faq-answer"],
          }),
        ]}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={breadcrumbItems} className="mb-6" />

        <h1 data-ms-enter="" className="text-3xl sm:text-4xl font-black text-navy text-center mb-4 leading-tight">
          월급 <span className="text-primary">{m}만원</span>의
          <br />
          실수령액 분석
        </h1>

        <div className="flex justify-center mb-4">
          <FavoritesButton
            path={`/monthly/${monthly}`}
            title={`월급 ${m}만원 실수령액`}
            variant="icon"
          />
        </div>

        <p className="speakable-summary max-w-xl mx-auto text-center text-sm text-muted-blue mb-8">
          세전 월급 {m}만원의 {CURRENT_RATES_YEAR}년 실수령액은 약 {netManwon}만원, 4대보험·세금
          공제는 월 약 {deductManwon}만원입니다.
        </p>

        <SalaryResultCard
          monthlyNet={tax.netPay}
          totalDeduction={tax.totalDeductions}
          breakdown={{
            pension: tax.nationalPension,
            health: tax.healthInsurance,
            longTermCare: tax.longTermCare,
            employment: tax.employmentInsurance,
            incomeTax: tax.incomeTax,
            localTax: tax.localIncomeTax,
          }}
          adjustAnnual={annual}
        />

        <div className="mt-6">
          <CalcResultAd />
        </div>

        <div className="mt-2">
          <NextActions annualSalary={annual} category="salary" />
        </div>

        {/* ── 월급 고유 콘텐츠 ① 상여금 시나리오별 연봉 환산 ── */}
        <section className="mt-12 p-6 bg-white rounded-2xl border border-canvas-200">
          <h2 className="text-xl font-black text-navy mb-3">
            상여금 포함 연봉 환산표 — 월급 {m}만원의 진짜 연봉
          </h2>
          <p className="text-sm text-muted-blue leading-relaxed mb-5">
            상여금이 기본급과 별도로 지급되는 회사라면 연봉은 월급×12보다
            큽니다. 본인 회사의 상여 비율(기본급 대비 연간 %)로 확인하세요.
          </p>
          <div className="overflow-x-auto">
            <table className="ms-tight-table w-full text-sm max-sm:[&_td]:px-2 pay-td-text-sm max-sm:[&_th]:px-2">
              <thead>
                <tr className="border-b border-canvas-200 text-left text-faint-blue">
                  <th className="py-2 pr-4">상여 비율</th>
                  <th className="py-2 pr-4">환산 연봉</th>
                  <th className="py-2">근접 구간 리포트</th>
                </tr>
              </thead>
              <tbody>
                {bonusScenarios.map((s) => {
                  const href = salaryReportHrefOrNearest(s.annual);
                  return (
                    <tr key={s.pct} className="border-b border-canvas-100">
                      <td className="py-2.5 pr-4 font-bold text-navy">
                        {s.pct === 0 ? "없음 (월급×12)" : `${s.pct}%`}
                      </td>
                      {/* (B14 2026-09-25) 이 셀의 연봉은 억 표기로 바꾸지 않는다 — 폰트 실측(320~460px 1px 간격)에서
                          연봉 1억 이상 월급대의 371~379px·450~460px 폭에서 행마다 한 줄씩 늘어
                          아래 Display2Ad 를 최대 120px 밀었다. 본문 표는 제목·설명·FAQ 게이트 대상 밖. */}
                      <td className="whitespace-nowrap py-2.5 pr-4 tabular-nums">
                        약 {formatManwonShort(Math.round(s.annual / 10_000))}
                      </td>
                      <td className="py-2.5">
                        {href ? (
                          <Link
                            href={href}
                            className="inline-flex items-center gap-1 break-keep text-primary font-bold hover:underline"
                          >
                            실수령 보기 <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        ) : (
                          <span className="text-faint-blue">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 실험 #1 (docs/ad-experiments.md, 운영자 승인 2026-08-17): display-2
            추가 배치 — 상여금 환산표 직후, 기존 광고와 1스크린+ 간격.
            env NEXT_PUBLIC_ADSENSE_SLOT_DISPLAY_2 미설정 시 자동 미렌더. */}
        <div className="mt-8">
          <Display2Ad />
        </div>

        {/* ── 월급 고유 콘텐츠 ② 시급·주급 환산 + 국민연금 상한 ── */}
        <section className="mt-8 p-6 bg-white rounded-2xl border border-canvas-200">
          <h2 className="text-xl font-black text-navy mb-4">
            시급·주급으로 환산하면?
          </h2>
          {/* 금액이 두 줄로 갈라지지 않게(114,83/3원) 휴대폰에서는 칸 여백·글자를 줄인다 — 종전 두 줄보다 낮다 */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center mb-5">
            <div className="px-0.5 py-4 sm:px-4 bg-canvas-50 rounded-xl">
              <p className="text-xs text-faint-blue mb-1">시급 (209시간)</p>
              <p className="whitespace-nowrap text-xs min-[360px]:text-[13px] pay-min-400px-text-sm font-black text-navy tabular-nums">
                {hourly.toLocaleString("ko-KR")}원
              </p>
            </div>
            <div className="px-0.5 py-4 sm:px-4 bg-canvas-50 rounded-xl">
              <p className="text-xs text-faint-blue mb-1">일급 (8시간)</p>
              <p className="whitespace-nowrap text-xs min-[360px]:text-[13px] pay-min-400px-text-sm font-black text-navy tabular-nums">
                {daily.toLocaleString("ko-KR")}원
              </p>
            </div>
            <div className="px-0.5 py-4 sm:px-4 bg-canvas-50 rounded-xl">
              <p className="text-xs text-faint-blue mb-1">주급 (40시간)</p>
              <p className="whitespace-nowrap text-xs min-[360px]:text-[13px] pay-min-400px-text-sm font-black text-navy tabular-nums">
                {weekly.toLocaleString("ko-KR")}원
              </p>
            </div>
          </div>
          <p className="text-sm text-muted-blue leading-relaxed">
            {pensionCapped ? (
              <>
                월급 {m}만원은 국민연금 기준소득월액{" "}
                <strong>
                  상한(월 {fmtManwon(PENSION_BASE_2026.MAX_MONTHLY)}만원,
                  2026년 7월 인상)
                </strong>
                을 넘어, 국민연금은 상한 기준으로만 부과됩니다. 월급이 더
                올라도 국민연금 공제액은 늘지 않습니다.
              </>
            ) : (
              <>
                4대보험은 세전 보수월액 기준으로 매월 부과됩니다. 국민연금
                상한(월 {fmtManwon(PENSION_BASE_2026.MAX_MONTHLY)}만원, 2026년
                7월 인상)까지는 월급에 비례해 공제액이 늘어납니다.
              </>
            )}{" "}
            시급 환산은 최저임금법 월 유급근로 209시간(주휴 포함) 기준입니다.
          </p>
        </section>

        {/* FAQ */}
        <section className="mt-8">
          <h2 className="text-xl font-black text-navy mb-4">자주 묻는 질문</h2>
          <div className="space-y-3">
            {faqItems.map((item) => (
              <details
                key={item.question}
                className="group p-5 bg-white rounded-xl border border-canvas-200"
              >
                <summary className="cursor-pointer text-sm font-bold text-navy flex items-start justify-between gap-3">
                  <span>{item.question}</span>
                  <ArrowRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5 transition-transform group-open:rotate-90" />
                </summary>
                <p className="faq-answer mt-3 text-sm text-muted-blue leading-relaxed">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        <div className="mt-8">
          <GuideMidAd />
        </div>

        {/* 연봉 축 크로스링크
            (B14 2026-09-25) 이 블록의 연봉은 억 표기로 바꾸지 않는다 — 폰트 실측에서 344~360px 폭,
            연봉 1억 이상 월급대에서 문단·버튼이 한 줄씩 늘어 아래 쿠팡·HOME_TOP 광고를 20~27px 밀었다. */}
        <section className="mt-8 p-6 bg-primary/5 rounded-2xl border border-primary/20">
          <h2 className="text-lg font-black text-navy mb-2">
            연봉 기준으로도 확인해 보세요
          </h2>
          <p className="text-sm text-muted-blue mb-4">
            월급 {m}만원 × 12개월 = 연봉 약 {formatManwonShort(Math.round(annual / 10_000))}의 상세
            리포트 (자산 시뮬레이션·연봉 티어 포함)
          </p>
          {salaryHref && (
            <Link
              href={salaryHref}
              className="inline-flex items-center gap-2 px-5 py-3 bg-primary text-white font-bold rounded-xl hover:opacity-90 transition"
            >
              연봉 {formatManwonShort(Math.round(annual / 10_000))} 리포트 보기
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </section>

        {/* 인근 월급 */}
        {neighbors.length > 0 && (
          <section className="mt-8">
            <h2 className="text-lg font-black text-navy mb-4">
              다른 월급 실수령액
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {neighbors.map((n) => (
                <Link
                  key={n}
                  href={`/monthly/${n}`}
                  className="flex h-[46px] flex-col justify-center bg-white rounded-xl border border-canvas-200 text-center text-[13px] leading-[17px] font-bold text-navy hover:border-primary transition"
                >
                  <span>월급 {fmtManwon(n)}만원</span>
                  {/* 아래에 광고 둘이 있어 상자 높이(46px)는 그대로 두고 두 줄로 나눈다 */}
                  <span className="text-xs font-semibold tabular-nums text-link">{`실수령 ${fmtManwon(calculateSalary2026(n * 12, NON_TAXABLE_MONTHLY, 1, 0).netPay)}만원`}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8">
          <CoupangBanner
            responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
          />
        </div>

        <div className="mt-6">
          <HomeTopAd />
        </div>

        <ShareSection contentType="salary_result" className="mt-8" />

        {/* 이 월급대 실제 회사 — 연봉 환산 ±15% 매칭. /salary/[amount]:338 검증
            패턴 복제 (G5 메쉬, 2026-08-23). 광고 블록 전부 아래 위치 준수. */}
        <RelatedCompanies
          currentId={`__monthly-${monthly}`}
          targetSalary={annual}
          limit={6}
          title="이 월급대의 실제 회사들"
        />

        {/* 증강 팩 ① (2026-08-30): 이 월급대(연 환산) 공시 평균연봉 상장사 — DART 원값.
            준중복 해소 + lite 내부링크. 광고 블록 전부 아래 위치 준수 */}
        <div className="mt-10">
          <ListedSalaryBandTable
            annualWon={annual}
            title={`월급 ${Math.round(monthly / 10_000).toLocaleString("ko-KR")}만원 수준의 공시기업`}
          />
        </div>

        {/* 위 NextActions(salary 3종)와 같은 대상은 빼고 채움 — 4개 유지 (S2-3 중복 제거) */}
        <RelatedCalculators
          currentPath={`/monthly/${monthly}`}
          limit={4}
          title="함께 보면 좋은 계산기"
          exclude={nextActionHrefs("salary")}
        />

        {/* 시즌 크로스링크 — 표 4종 공용 블록 재사용 (G8 메쉬, 2026-08-23) */}
        <SeasonalLinks />
      </div>
    </main>
  );
}
