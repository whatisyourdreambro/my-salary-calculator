"use client";

import { useState, useMemo } from "react";
import { InArticleAd, GuideMidAd, HomeTopAd, CalcResultAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import RelatedCalculators from "@/components/RelatedCalculators";
import {
 Calculator,
 CheckCircle2,
 AlertCircle,
 Clock,
 Banknote,
 ChevronDown,
 ChevronUp,
 ExternalLink,
 Info,
 HelpCircle,
} from "lucide-react";
import NumberInput from "@/components/NumberInput";
import Link from "@/components/AppLink";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { UNEMPLOYMENT_BENEFIT_2026, UNEMPLOYMENT_BENEFIT_2027, WAGE_CAP_MULTIPLE_2027, unemploymentDailyLowerBound } from "@/config/unemploymentBenefit";
import { UNEMPLOYMENT_BENEFIT_FAQ } from "./faq";
import "./unemployment-benefit.css";

const formatNumber = (n: number) => Math.round(n).toLocaleString("ko-KR");
const parseNumber = (s: string) => Number(s.replace(/,/g, "")) || 0;

const AGE_GROUPS = [
 { label: "50세 미만", value: "under50" },
 { label: "50세 이상 / 장애인", value: "over50" },
] as const;

type AgeGroup = (typeof AGE_GROUPS)[number]["value"];

// 소정급여일수 (고용보험법 별표1 · easylaw.go.kr 구직급여 수급일수 2026-09-25 확인):
// 피보험기간 1년 미만은 50세 이상·장애인도 120일 — 50세 이상 +30일 가산은 1년 이상 구간부터.
const INSURANCE_PERIODS = [
 { label: "1년 미만 (12개월 미만)", days: { under50: 120, over50: 120 } },
 { label: "1년 이상 ~ 3년 미만", days: { under50: 150, over50: 180 } },
 { label: "3년 이상 ~ 5년 미만", days: { under50: 180, over50: 210 } },
 { label: "5년 이상 ~ 10년 미만", days: { under50: 210, over50: 240 } },
 { label: "10년 이상", days: { under50: 240, over50: 270 } },
] as const;

// 상·하한 정본: src/config/unemploymentBenefit.ts (상한 = 시행령 임금일액 상한 × 60% · 하한 = 최저시급 × 80% × 1일 소정근로시간)
const DAILY_UPPER_LIMIT = UNEMPLOYMENT_BENEFIT_2027.DAILY_UPPER;

// 맨 아래 표 — 퇴사 연도별 1일 하한액. 하한은 이직일 당시 최저임금으로 정한다(고용보험법 제45조·제46조).
const LOWER_BOUND_ROWS = [8, 7, 6, 5, 4].map((hours) => ({
 hours,
 y2026: unemploymentDailyLowerBound(hours, MINIMUM_WAGE_2026),
 y2027: unemploymentDailyLowerBound(hours, MINIMUM_WAGE_2027),
}));

/** 통상임금이 평균임금보다 큰 경우의 예 — 월급이 모두 통상임금일 때 하루 통상임금(209시간, 8시간) */
const ORDINARY_WAGE_EXAMPLE = { monthly: 3_000_000, daily: (3_000_000 / 209) * 8 };

// FAQ 는 faq.ts 단일 소스 — page.tsx 의 FAQPage JSON-LD 와 같은 배열 (B15 META-02)
const FAQ = UNEMPLOYMENT_BENEFIT_FAQ;

export default function UnemploymentBenefitContent() {
 const [monthlyWage, setMonthlyWage] = useState("3000000");
 const [workHoursPerDay, setWorkHoursPerDay] = useState("8");
 const [ageGroup, setAgeGroup] = useState<AgeGroup>("under50");
 const [periodIdx, setPeriodIdx] = useState(1);
 const [openFaq, setOpenFaq] = useState<number | null>(null);

 const result = useMemo(() => {
  const wage = parseNumber(monthlyWage);
  const hoursPerDay = parseNumber(workHoursPerDay);
  if (wage <= 0 || hoursPerDay <= 0) return null;

  const dailyWage = wage / 30;
  const dailyBenefit = dailyWage * 0.6;

  const lowerLimit = unemploymentDailyLowerBound(hoursPerDay, MINIMUM_WAGE_2027);
  // 60% 금액이 하한보다 적으면 하한액을 지급한다(고용보험법 제46조 제2항) — max 를 바깥에 둘 것.
  const clampedDailyBenefit = Math.max(
   Math.min(dailyBenefit, DAILY_UPPER_LIMIT),
   lowerLimit
  );

  const paymentDays = INSURANCE_PERIODS[periodIdx].days[ageGroup];
  const totalBenefit = clampedDailyBenefit * paymentDays;
  const monthlyBenefit = clampedDailyBenefit * 30;

  return {
   dailyBenefit: clampedDailyBenefit,
   paymentDays,
   totalBenefit,
   monthlyBenefit,
   isUpperLimit: lowerLimit < DAILY_UPPER_LIMIT && dailyBenefit >= DAILY_UPPER_LIMIT,
   isLowerLimit: lowerLimit >= DAILY_UPPER_LIMIT || dailyBenefit < lowerLimit,
  };
 }, [monthlyWage, workHoursPerDay, ageGroup, periodIdx]);

 return (
  <div className="max-w-3xl mx-auto px-4 py-8">
   {/* 헤더 */}
   <div className="text-center mb-8">
    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
     <Banknote className="w-4 h-4" />
     2027년 기준
    </div>
    <h1 className="text-3xl font-bold text-foreground mb-3">
     실업급여 계산기
    </h1>
    <p className="text-muted-foreground text-base">
     월급과 고용보험 가입 기간을 입력하면 예상 수령액을 즉시 계산합니다.
    </p>
   </div>

   <HomeTopAd />

   {/* 계산기 */}
   <section className="bg-card rounded-2xl border border-border p-6 mb-6 shadow-sm">
    <h2 className="text-lg font-bold flex items-center gap-2 mb-5">
     <Calculator className="w-5 h-5 text-primary" />
     실업급여 예상 수령액 계산
    </h2>

    <div className="space-y-5">
     {/* 월 평균임금 */}
     <div>
      <label htmlFor="ms-unemployment-benefit-field-0" className="block text-sm font-medium text-foreground mb-2">
       퇴직 전 월 평균임금 (세전)
      </label>
      <div className="relative">
       <NumberInput id="ms-unemployment-benefit-field-0"
        type="text"
        manwonTo={100_000_000}
        value={Number(monthlyWage).toLocaleString("ko-KR")}
        onChange={(e) =>
         setMonthlyWage(String(parseNumber(e.target.value)))
        }
        className="w-full border border-border rounded-xl px-4 py-3 pr-10 text-right text-lg font-bold bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
        placeholder="3,000,000"
       />
       <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
        원
       </span>
      </div>
      <p className="text-xs text-muted-foreground mt-1">
       퇴직 전 3개월 평균 월 급여 (세전 기준)
      </p>
     </div>

     {/* 1일 소정근로시간 */}
     <div>
      <p id="ub-hours-label" className="block text-sm font-medium text-foreground mb-2">
       1일 소정근로시간
      </p>
      <div className="flex gap-2" role="group" aria-labelledby="ub-hours-label">
       {[4, 5, 6, 7, 8].map((h) => (
        <button
         key={h}
         type="button"
         aria-pressed={workHoursPerDay === String(h)}
         onClick={() => setWorkHoursPerDay(String(h))}
         className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all ${
          workHoursPerDay === String(h)
           ? "bg-primary text-primary-foreground border-primary"
           : "bg-background border-border hover:border-primary/50 text-foreground"
         }`}
        >
         {h}시간
        </button>
       ))}
      </div>
     </div>

     {/* 나이 구분 */}
     <div>
      <p id="ub-age-label" className="block text-sm font-medium text-foreground mb-2">
       나이 구분
      </p>
      <div className="grid grid-cols-2 gap-3" role="group" aria-labelledby="ub-age-label">
       {AGE_GROUPS.map((ag) => (
        <button
         key={ag.value}
         type="button"
         aria-pressed={ageGroup === ag.value}
         onClick={() => setAgeGroup(ag.value)}
         className={`py-3 rounded-xl text-sm font-medium border transition-all ${
          ageGroup === ag.value
           ? "bg-primary text-primary-foreground border-primary"
           : "bg-background border-border hover:border-primary/50 text-foreground"
         }`}
        >
         {ag.label}
        </button>
       ))}
      </div>
     </div>

     {/* 고용보험 가입 기간 */}
     <div>
      <p id="ub-period-label" className="block text-sm font-medium text-foreground mb-2">
       고용보험 가입 기간
      </p>
      <div className="space-y-2" role="group" aria-labelledby="ub-period-label">
       {INSURANCE_PERIODS.map((p, i) => (
        <button
         key={i}
         type="button"
         aria-pressed={periodIdx === i}
         onClick={() => setPeriodIdx(i)}
         className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm border transition-all ${
          periodIdx === i
           ? "bg-primary/5 border-primary text-primary font-medium"
           : "bg-background border-border hover:border-primary/30 text-foreground"
         }`}
        >
         <span>{p.label}</span>
         <span className="font-bold">
          {p.days[ageGroup]}일
         </span>
        </button>
       ))}
      </div>
     </div>
    </div>
   </section>

   {/* 결과 */}
   {result && (
    <section className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl border border-primary/20 p-6 mb-6">
     <h2 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
      <CheckCircle2 className="w-5 h-5" />
      예상 실업급여 수령액
     </h2>

     <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4" aria-live="polite">
      <div className="bg-background rounded-xl p-4 text-center border border-border">
       <p className="text-xs text-muted-foreground mb-1">1일 구직급여액</p>
       <p className="text-2xl font-bold sm:max-md:text-xl text-primary">
        {formatNumber(result.dailyBenefit)}원
       </p>
       {result.isUpperLimit && (
        <p className="text-xs unemployment-orange-500 mt-1">상한액 적용</p>
       )}
       {result.isLowerLimit && (
        <p className="text-xs unemployment-blue-500 mt-1">하한액 적용</p>
       )}
      </div>
      <div className="bg-background rounded-xl p-4 text-center border border-border">
       <p className="text-xs text-muted-foreground mb-1">월 예상 수령액</p>
       <p className="text-2xl font-bold sm:max-md:text-xl text-foreground">
        {formatNumber(result.monthlyBenefit)}원
       </p>
       <p className="text-xs text-muted-foreground mt-1">
        (일 구직급여 × 30일 기준)
       </p>
      </div>
      <div className="bg-background rounded-xl p-4 text-center border border-border">
       <p className="text-xs text-muted-foreground mb-1">총 지급액 ({result.paymentDays}일)</p>
       <p className="text-2xl font-bold sm:max-md:text-xl text-foreground">
        {formatNumber(result.totalBenefit)}원
       </p>
      </div>
     </div>

     <div className="unemployment-background-70 rounded-xl p-4 text-sm text-muted-foreground">
      <p className="flex items-start gap-2">
       <Info className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
       2027년 이직자 기준: 하한액은 최저시급(10,700원)의 80% × 1일 소정근로시간으로
       8시간 기준 68,480원(월 약 205만원), 상한액은 하루 70,568원입니다. 신청 후 7일 대기기간이 있어 첫 지급은 약 3주 후 시작됩니다.
      </p>
     </div>
    </section>
   )}

   <InArticleAd />

   {/* 신청 조건 안내 */}
   <section className="bg-card rounded-2xl border border-border p-6 mb-6">
    <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
     <CheckCircle2 className="w-5 h-5 text-green-500" />
     실업급여 신청 조건
    </h2>
    <div className="space-y-3">
     {[
      {
       icon: "①",
       title: "비자발적 퇴사",
       desc: "해고, 권고사직, 계약 만료, 정년퇴직 등. 자진 퇴사도 정당한 사유가 있으면 가능.",
      },
      {
       icon: "②",
       title: "고용보험 180일 이상",
       desc: "퇴직 전 18개월 중 고용보험 피보험 기간이 180일 이상이어야 합니다.",
      },
      {
       icon: "③",
       title: "근로 의지 및 구직활동",
       desc: "일할 능력과 의지가 있으며 적극적으로 재취업 활동을 해야 합니다.",
      },
     ].map((item) => (
      <div
       key={item.icon}
       className="flex items-start gap-3 p-3 bg-secondary/30 rounded-xl"
      >
       <span className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold shrink-0">
        {item.icon}
       </span>
       <div>
        <p className="font-medium text-sm">{item.title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
       </div>
      </div>
     ))}
    </div>
   </section>

   {/* 자진 퇴사 예외 */}
   <section className="bg-card rounded-2xl border border-border p-6 mb-6">
    <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
     <AlertCircle className="w-5 h-5 unemployment-orange-500" />
     자진 퇴사도 받을 수 있는 예외 조건
    </h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
     {[
      "임금 체불 (2개월 이상)",
      "직장 내 괴롭힘·성희롱 피해",
      "통근 불가 (왕복 3시간 이상)",
      "건강 악화로 현 직무 수행 불가",
      "배우자 이직으로 원거리 이사",
      "부양가족 간호 (30일 이상)",
      "사업장 이전·축소",
      "최저임금 미달 임금",
     ].map((item) => (
      <div
       key={item}
       className="flex items-center gap-2 p-3 bg-orange-50 dark:bg-orange-950/20 rounded-xl text-sm border border-orange-200 dark:border-orange-900/30"
      >
       <CheckCircle2 className="w-4 h-4 unemployment-orange-500 shrink-0" />
       {item}
      </div>
     ))}
    </div>
   </section>

   {/* 자진 퇴사 예외·신청 절차 섹션 경계 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
   <CalcResultAd />

   {/* 신청 절차 */}
   <section className="bg-card rounded-2xl border border-border p-6 mb-6">
    <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
     <Clock className="w-5 h-5 text-primary" />
     실업급여 신청 절차
    </h2>
    <div className="space-y-3">
     {[
      {
       step: "STEP 1",
       title: "이직확인서 제출 요청",
       desc: "회사에 고용보험 EDI 이직확인서 제출 요청. 지연 시 고용노동부(1350) 신고.",
      },
      {
       step: "STEP 2",
       title: "수급자격 신청",
       desc: "퇴직일 다음 날부터 12개월 이내. 고용24(work24.go.kr) 온라인 또는 고용센터 방문.",
      },
      {
       step: "STEP 3",
       title: "취업특강 수강",
       desc: "1회 필수 수강. 온·오프라인 가능. 대기기간 7일은 실업 신고일부터.",
      },
      {
       step: "STEP 4",
       title: "구직활동 및 실업인정",
       desc: "4주마다 재취업활동 1회(5차부터 2회) 이상 증명. 인정 후 급여 지급.",
      },
     ].map((item, i) => (
      <div key={i} className="flex gap-4 items-start">
       <div className="w-20 shrink-0">
        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">
         {item.step}
        </span>
       </div>
       <div className="flex-1 pb-3 border-b border-border last:border-0">
        <p className="font-medium text-sm">{item.title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
       </div>
      </div>
     ))}
    </div>
   </section>

   <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

   {/* FAQ */}
   <section className="bg-card rounded-2xl border border-border p-6 mb-6">
    <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
     <HelpCircle className="w-5 h-5 text-primary" />
     자주 묻는 질문
    </h2>
    <div className="space-y-2">
     {FAQ.map((item, i) => (
      <div key={i} className="border border-border rounded-xl overflow-hidden">
       <button
        type="button"
        onClick={() => setOpenFaq(openFaq === i ? null : i)}
        aria-expanded={openFaq === i}
        aria-controls={`ub-faq-answer-${i}`}
        className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium hover:bg-secondary/30 transition-colors"
       >
        <span>{item.question}</span>
        {openFaq === i ? (
         <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
        ) : (
         <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
        )}
       </button>
       {/* 답변은 항상 DOM 에 둔다 — 접힌 상태는 hidden(display:none)이라 접힌 높이는 종전과 같다.
         이 FAQ 는 GuideMidAd 위라 높이 불변 필수 (B15 META-02) */}
       <div
        id={`ub-faq-answer-${i}`}
        hidden={openFaq !== i}
        className="px-4 pb-4 text-sm text-muted-foreground border-t border-border pt-3"
       >
        {item.answer}
       </div>
      </div>
     ))}
    </div>
   </section>

   {/* 관련 링크 */}
   <section className="bg-card rounded-2xl border border-border p-6 mb-6">
    <h2 className="text-lg font-bold mb-4">관련 링크</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
     {[
      {
       title: "고용24 실업급여 신청",
       desc: "온라인 신청 바로가기",
       href: "https://www.work24.go.kr",
       external: true,
      },
      {
       title: "고용24 구직 등록",
       desc: "구직활동 증빙용 이력서 등록",
       href: "https://www.work24.go.kr",
       external: true,
      },
      {
       title: "실업급여 완벽 가이드",
       desc: "조건·신청 방법 상세 안내",
       href: "/guides/unemployment-benefits-complete",
       external: false,
      },
      {
       title: "퇴직금 계산기",
       desc: "퇴직금 수령액 계산",
       href: "/?tab=severance",
       external: false,
      },
     ].map((link) => (
      <a
       key={link.title}
       href={link.href}
       target={link.external ? "_blank" : "_self"}
       rel={link.external ? "noopener noreferrer" : undefined}
       className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl hover:bg-secondary/50 transition-colors group"
      >
       <div>
        <p className="font-medium text-sm">{link.title}</p>
        <p className="text-xs text-muted-foreground">{link.desc}</p>
       </div>
       <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
      </a>
     ))}
    </div>
   </section>

   <GuideMidAd />

   {/* 마지막 광고 아래 관련 계산기 — 본문 내 내부 링크 0건인 dead-end 해소 (2026-09-11) */}
   <RelatedCalculators currentPath="/unemployment-benefit" />

   {/* 퇴사 연도별 하한액 — 모든 광고 아래. section 이 아니라 div: 자동광고가 저장한 형제 section 순번을 바꾸지 않는다 */}
   <div id="lower-bound-2027" className="scroll-mt-24 mt-10 bg-card rounded-2xl border border-border p-6">
    <h2 className="text-lg font-bold mb-3">
     2027년 1월 1일 이후 퇴사: 하루 {formatNumber(LOWER_BOUND_ROWS[0].y2027)}~{formatNumber(DAILY_UPPER_LIMIT)}원(8시간 기준)
    </h2>
    <p className="text-sm leading-7 text-muted-foreground mb-4">
     하한액은 이직일(고용보험 상실일의 전날)의 최저시급 × 80% × 1일 소정근로시간입니다. 이직일이 2026년
     12월 31일이면 2026년 금액이 적용됩니다. 상한액은 2026년까지 정해진 금액이었지만, 2027년에 그만둔 사람부터는
     최저시급({formatNumber(MINIMUM_WAGE_2027.hourly)}원) × 8시간 × {WAGE_CAP_MULTIPLE_2027}배의 60%입니다. 위 계산기로는 월급{" "}
     {formatNumber(LOWER_BOUND_ROWS[0].y2027 / 0.6 * 30)}원까지 하한액을 받고, 353만원부터 상한액을 받습니다.
    </p>
    <table className="w-full text-sm">
     <caption className="mb-2 text-left text-xs">구직급여 1일 하한액과 상한액</caption>
     <thead>
      <tr>
       <th scope="col" className="px-2">1일 소정근로</th>
       <th scope="col" className="px-2 text-right">2026년 퇴사</th>
       <th scope="col" className="px-2 text-right">2027년 퇴사</th>
      </tr>
     </thead>
     <tbody>
      {LOWER_BOUND_ROWS.map((row) => (
       <tr key={row.hours}>
        <th scope="row" className="px-2">{row.hours}시간</th>
        <td className="px-2 text-right tabular-nums">{formatNumber(row.y2026)}원</td>
        <td className="px-2 text-right font-bold tabular-nums">{formatNumber(row.y2027)}원</td>
       </tr>
      ))}
      <tr>
       <th scope="row" className="px-2">상한액</th>
       <td className="px-2 text-right tabular-nums">{formatNumber(UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER)}원</td>
       <td className="px-2 text-right font-bold tabular-nums">{formatNumber(DAILY_UPPER_LIMIT)}원</td>
      </tr>
     </tbody>
    </table>
    <p className="mt-4 text-xs leading-6 text-muted-foreground">
     위 계산기는 2027년 이직자 기준입니다. 2026년에 퇴사했다면 상한액은 {formatNumber(UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER)}원이고,
     하한액은 표의 2026년 칸을 보세요. 근거: 고용보험법 제45조·제46조, 같은 법 시행령 제68조(대통령령 제37052호,
     2026년 12월 31일 공포).
    </p>
    {/* 고용보험법 제45조 제2항 — 평균임금이 통상임금보다 적으면 통상임금이 기초일액. 위 계산기는 평균임금만 받는다(2026-12-25) */}
    <h3 className="mt-6 mb-2 text-base font-bold">통상임금이 평균임금보다 많으면 통상임금으로 계산합니다</h3>
    <p className="text-sm leading-7 text-muted-foreground">
     월급 {formatNumber(ORDINARY_WAGE_EXAMPLE.monthly)}원이 모두 통상임금이면 하루 통상임금은 월급 ÷ 209시간 × 8시간 ={" "}
     {formatNumber(ORDINARY_WAGE_EXAMPLE.daily)}원입니다. 그 60%는 {formatNumber(ORDINARY_WAGE_EXAMPLE.daily * 0.6)}원이라 2026년
     퇴사자는 상한액인 하루 {formatNumber(UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER)}원을 받고, 2027년 퇴사자는
     그대로 받습니다. 위 계산기는 평균임금만 쓰므로 실제 금액이 이보다 많을 수 있습니다. 일용근로자는 평균임금을 씁니다. 근거:{" "}
     <a
      href="https://www.easylaw.go.kr/CSA/template/hwp/csm/722/2-3-2-27/parsed/content.view.html"
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-4"
     >
      고용보험법 제45조 제2항(찾기쉬운 생활법령정보)
     </a>
    </p>
    <p className="mt-3 text-sm leading-7 text-muted-foreground">
     다음으로{" "}
     <Link href="/tools/finance/severance" className="font-bold text-primary underline underline-offset-4">
      퇴직금 계산기
     </Link>
     에서 받을 퇴직금을,{" "}
     <Link href="/minimum-wage-2027" className="font-bold text-primary underline underline-offset-4">
      2027 최저임금
     </Link>
     에서 새 시급의 월급 환산액을 확인할 수 있습니다.
    </p>
   </div>
  </div>
 );
}
