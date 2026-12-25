"use client";

// src/app/earned-income-credit/EarnedIncomeCreditContent.tsx

import { useState, useMemo } from "react";
import {
 Gift,
 ChevronDown,
 ChevronUp,
 Users,
 User,
 Heart,
 AlertCircle,
 CheckCircle2,
 Calendar,
 ExternalLink,
} from "lucide-react";
import { InArticleAd, GuideMidAd, HomeTopAd, CalcResultAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import Link from "@/components/AppLink";
import NumberInput from "@/components/NumberInput";
import { EARNED_INCOME_CREDIT_FAQ } from "./faq";

type HouseholdType = "single" | "one-earner" | "dual-earner";

interface HouseholdConfig {
 label: string;
 description: string;
 maxIncome: number; // 만원
 peakStart: number; // 만원 — 점증구간 끝
 peakEnd: number;   // 만원 — 평탄구간 끝
 maxBenefit: number; // 만원
 icon: React.ReactNode;
}

const HOUSEHOLD_CONFIGS: Record<HouseholdType, HouseholdConfig> = {
 "single": {
  label: "단독가구",
  description: "배우자·부양자녀·70세 이상 직계존속 없음",
  maxIncome: 2200,
  peakStart: 400,
  peakEnd: 900,
  maxBenefit: 165,
  icon: <User size={18} />,
 },
 "one-earner": {
  label: "홑벌이가구",
  description: "배우자(소득 300만 미만)·부양자녀·70세 이상 부모",
  maxIncome: 3200,
  peakStart: 700,
  peakEnd: 1400,
  maxBenefit: 285,
  icon: <Users size={18} />,
 },
 "dual-earner": {
  label: "맞벌이가구",
  description: "신청인 + 배우자 각각 소득 300만원 이상",
  maxIncome: 4400,
  peakStart: 800,
  peakEnd: 1700,
  maxBenefit: 330,
  icon: <Heart size={18} />,
 },
};

/** 2027년 소득분부터의 소득 상한·최대 지급액(만원) — 비교 표에만 쓴다. 계산기는 2026년 소득분까지의 기준(위) */
const CRITERIA_2027: Record<HouseholdType, { maxIncome: number; maxBenefit: number }> = {
 "single": { maxIncome: 2600, maxBenefit: 180 },
 "one-earner": { maxIncome: 3700, maxBenefit: 310 },
 "dual-earner": { maxIncome: 5200, maxBenefit: 360 },
};

const PROPERTY_THRESHOLD = 17000; // 재산 1억7천만원 이상 → 50% 감액
const PROPERTY_MAX = 24000;       // 재산 2억4천만원 이상 → 지급 불가

function calcBenefit(income: number, cfg: HouseholdConfig): number {
 const { peakStart, peakEnd, maxIncome, maxBenefit } = cfg;
 if (income <= 0) return 0;
 if (income >= maxIncome) return 0;

 if (income <= peakStart) {
  // 점증구간
  return (income / peakStart) * maxBenefit;
 } else if (income <= peakEnd) {
  // 평탄구간
  return maxBenefit;
 } else {
  // 점감구간
  return maxBenefit * (maxIncome - income) / (maxIncome - peakEnd);
 }
}

/**
 * 최소 지급액(만원) — 조세특례제한법 제100조의7 제3항. 재산 감액까지 마친 산정액이 1만 5천원 미만이면 지급하지 않고,
 * 점증구간은 10만원 미만이면 10만원, 점감구간은 3만원 미만이면 3만원으로 결정한다.
 */
export function applyMinimumBenefit(amount: number, income: number, cfg: Pick<HouseholdConfig, "peakStart" | "peakEnd">): number {
 if (amount < 1.5) return 0;
 if (income < cfg.peakStart) return Math.max(10, amount);
 if (income > cfg.peakEnd) return Math.max(3, amount);
 return amount;
}

const APPLY_STEPS = [
 {
  step: "01",
  title: "신청 기간 확인",
  desc: "정기 신청: 매년 5월 1~31일 / 반기 신청: 9월(상반기), 다음 해 3월(하반기)",
 },
 {
  step: "02",
  title: "홈택스·손택스 접속",
  desc: "국세청 홈택스(PC) 또는 손택스 앱(모바일) → 장려금 신청 메뉴 선택",
 },
 {
  step: "03",
  title: "소득·재산 정보 확인",
  desc: "대부분 자동 조회됨. 누락 소득(프리랜서 등)은 직접 입력",
 },
 {
  step: "04",
  title: "신청 완료 → 지급",
  desc: "정기 신청은 9월 말 지급. 반기는 12월 35%, 6월 정산",
 },
];

const ELIGIBILITY_CHECKS = [
 { label: "단독가구 소득", value: "연간 2,200만원 미만" },
 { label: "홑벌이가구 소득", value: "연간 3,200만원 미만" },
 { label: "맞벌이가구 소득", value: "연간 4,400만원 미만" },
 { label: "재산 요건", value: "6월 1일 기준 가구원 합산 2억 4천만원 미만" },
 { label: "연령 요건", value: "연령 무관 (단독가구 연령 요건 폐지)" },
 { label: "국적 요건", value: "대한민국 국적 (또는 국적자와 혼인한 외국인)" },
];

// FAQ 는 faq.ts 단일 소스 — page.tsx 의 FAQPage JSON-LD 와 같은 배열 (B15 META-02)
const FAQ_LIST = EARNED_INCOME_CREDIT_FAQ;

export default function EarnedIncomeCreditContent() {
 const [household, setHousehold] = useState<HouseholdType>("one-earner");
 const [incomeInput, setIncomeInput] = useState("2400");
 const [propertyInput, setPropertyInput] = useState("8000");
 const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

 const cfg = HOUSEHOLD_CONFIGS[household];

 const { income, property, baseBenefit, finalBenefit, status } = useMemo(() => {
  const income = parseFloat(incomeInput.replace(/,/g, "")) || 0;
  const property = parseFloat(propertyInput.replace(/,/g, "")) || 0;

  if (property >= PROPERTY_MAX) {
   return { income, property, baseBenefit: 0, finalBenefit: 0, status: "over-property" as const };
  }
  if (income >= cfg.maxIncome) {
   return { income, property, baseBenefit: 0, finalBenefit: 0, status: "over-income" as const };
  }

  const base = calcBenefit(income, cfg);
  const reduced = property >= PROPERTY_THRESHOLD ? base * 0.5 : base;
  return { income, property, baseBenefit: base, finalBenefit: applyMinimumBenefit(reduced, income, cfg), status: "eligible" as const };
 }, [incomeInput, propertyInput, cfg]);

 const isPropertyReduced = property >= PROPERTY_THRESHOLD && property < PROPERTY_MAX;

 const formatWon = (v: number) => Math.round(v).toLocaleString("ko-KR");

 const phaseLabel = (() => {
  if (status !== "eligible" || income === 0) return null;
  if (income <= cfg.peakStart) return "점증구간";
  if (income <= cfg.peakEnd) return "평탄구간 (최대 지급)";
  return "점감구간";
 })();

 return (
  <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
   {/* Hero */}
   <div className="text-center space-y-2">
    <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-1.5 rounded-full text-sm font-semibold">
     <Gift size={15} />
     2026년 근로장려금 계산기
    </div>
    <h1 className="text-2xl font-bold text-navy">
     근로장려금 수령액<br />
     <span className="text-electric">즉시 계산</span>
    </h1>
    <p className="text-sm text-muted-blue">
     가구 유형 + 연간 소득 입력 → 예상 지급액 자동 계산
    </p>
   </div>

   <HomeTopAd />

   {/* Calculator Card */}
   <div className="bg-white rounded-2xl border border-canvas-200 shadow-sm p-6 space-y-5">
    {/* Household Type */}
    <div className="space-y-2">
     <span id="eic-household-label" className="text-sm font-semibold text-navy">가구 유형</span>
     <div role="group" aria-labelledby="eic-household-label" className="grid grid-cols-3 gap-2">
      {(Object.keys(HOUSEHOLD_CONFIGS) as HouseholdType[]).map((type) => {
       const c = HOUSEHOLD_CONFIGS[type];
       return (
        <button
         key={type}
         type="button"
         aria-pressed={household === type}
         onClick={() => setHousehold(type)}
         className={`flex flex-col items-center gap-1 py-3 px-2 rounded-xl border-2 text-xs font-semibold transition-all ${
          household === type
           ? "border-electric bg-electric-5 text-electric"
           : "border-canvas-200 text-muted-blue hover:border-electric-30"
         }`}
        >
         {c.icon}
         <span>{c.label}</span>
        </button>
       );
      })}
     </div>
     <p className="text-xs text-muted-blue bg-canvas rounded-lg px-3 py-2">
      {cfg.description}
     </p>
    </div>

    {/* Annual Income */}
    <div className="space-y-1">
     <label htmlFor="ms-earned-income-credit-field-0" className="text-sm font-semibold text-navy">
      연간 총소득 <span className="text-muted-blue font-normal">(만원)</span>
     </label>
     <div className="relative">
      <NumberInput id="ms-earned-income-credit-field-0"
       type="number"
       allowNegative={false}
       value={incomeInput}
       onChange={(e) => setIncomeInput(e.target.value)}
       min={0}
       max={cfg.maxIncome}
       placeholder="예: 2400"
       className="w-full px-4 py-3 pr-12 rounded-xl border border-canvas-200 text-navy font-semibold focus:outline-none focus:border-electric text-base"
      />
      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-blue text-sm">만원</span>
     </div>
     <div className="flex justify-between text-xs text-muted-blue px-1">
      <span>소득 상한: {formatWon(cfg.maxIncome)}만원</span>
      <span>최대 지급 구간: {formatWon(cfg.peakStart)}~{formatWon(cfg.peakEnd)}만원</span>
     </div>
    </div>

    {/* Property */}
    <div className="space-y-1">
     <label htmlFor="ms-earned-income-credit-field-1" className="text-sm font-semibold text-navy">
      가구원 합산 재산 <span className="text-muted-blue font-normal">(만원)</span>
     </label>
     <div className="relative">
      <NumberInput id="ms-earned-income-credit-field-1"
       type="number"
       allowNegative={false}
       value={propertyInput}
       onChange={(e) => setPropertyInput(e.target.value)}
       min={0}
       placeholder="예: 8000"
       className="w-full px-4 py-3 pr-12 rounded-xl border border-canvas-200 text-navy font-semibold focus:outline-none focus:border-electric text-base"
      />
      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-blue text-sm">만원</span>
     </div>
     <p className="text-xs text-muted-blue px-1">
      토지·건물·자동차·금융재산 합산 / 2억 4천만원 미만이어야 신청 가능
     </p>
    </div>

    {/* Result */}
    <div className={`rounded-xl p-5 space-y-3 ${
     status === "eligible" && finalBenefit > 0
      ? "bg-green-50 border border-green-200"
      : status === "eligible" && income === 0
       ? "bg-canvas border border-canvas-200"
       : "bg-red-50 border border-red-200"
    }`}>
     {status === "over-property" && (
      <div className="flex items-center gap-2 text-red-600 font-semibold">
       <AlertCircle size={18} />
       재산 2억 4천만원 이상 — 지급 대상 제외
      </div>
     )}
     {status === "over-income" && (
      <div className="flex items-center gap-2 text-red-600 font-semibold">
       <AlertCircle size={18} />
       소득 초과 — {cfg.label} 지급 대상 아님
      </div>
     )}
     {status === "eligible" && finalBenefit <= 0 && income > 0 && (
      <div className="flex items-center gap-2 text-red-600 font-semibold">
       <AlertCircle size={18} />
       산정액 1만 5천원 미만 — 지급액 없음
      </div>
     )}
     {status === "eligible" && finalBenefit > 0 && (
      <>
       <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-green-800">예상 지급액</span>
        {phaseLabel && (
         <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">
          {phaseLabel}
         </span>
        )}
       </div>
       <div className="text-3xl font-bold text-green-700">
        {formatWon(finalBenefit)}<span className="text-lg font-semibold">만원</span>
       </div>
       {isPropertyReduced && (
        <div className="text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2 flex items-center gap-1.5">
         <AlertCircle size={13} />
         재산 1억7천만원 이상 → 50% 감액 적용 (기준액 {formatWon(baseBenefit)}만원)
        </div>
       )}
       <div className="grid grid-cols-2 gap-2 pt-1">
        <div className="bg-white rounded-lg p-3 text-center">
         <div className="text-xs text-muted-blue">반기신청 35%</div>
         <div className="text-base font-bold text-navy">{formatWon(finalBenefit * 0.35)}만원</div>
         <div className="text-xs text-muted-blue">12월 지급</div>
        </div>
        <div className="bg-white rounded-lg p-3 text-center">
         <div className="text-xs text-muted-blue">5월 정기 신청 시</div>
         <div className="text-base font-bold text-navy">{formatWon(finalBenefit)}만원</div>
         <div className="text-xs text-muted-blue">연간 일시 지급</div>
        </div>
       </div>
      </>
     )}
     {status === "eligible" && income === 0 && (
      <div className="text-sm text-muted-blue text-center py-2">
       위에 소득을 입력하면 예상 지급액을 계산합니다
      </div>
     )}
    </div>
   </div>

   <InArticleAd />

   {/* Payout Structure Table */}
   <div className="bg-white rounded-2xl border border-canvas-200 shadow-sm p-6 space-y-4">
    <h2 className="text-lg font-bold text-navy flex items-center gap-2">
     <Gift size={18} className="text-electric" />
     2026년 가구 유형별 지급액 구조
    </h2>
    <div className="overflow-x-auto">
     <table className="ms-tight-table w-full text-sm border-collapse">
      <thead>
       <tr className="bg-canvas text-navy">
        <th className="text-left px-3 py-2.5 rounded-tl-lg font-semibold">가구 유형</th>
        <th className="text-right px-3 py-2.5 font-semibold">소득 상한</th>
        <th className="text-right px-3 py-2.5 font-semibold">평탄구간</th>
        <th className="text-right px-3 py-2.5 rounded-tr-lg font-semibold">최대 지급</th>
       </tr>
      </thead>
      <tbody>
       {(Object.keys(HOUSEHOLD_CONFIGS) as HouseholdType[]).map((type) => {
        const c = HOUSEHOLD_CONFIGS[type];
        return (
         <tr key={type} className={`border-t border-canvas-100 ${household === type ? "bg-electric-5" : ""}`}>
          <td className="px-3 py-3 font-semibold text-navy">{c.label}</td>
          <td className="px-3 py-3 text-right text-muted-blue">{formatWon(c.maxIncome)}만원</td>
          <td className="px-3 py-3 text-right text-muted-blue">{formatWon(c.peakStart)}~{formatWon(c.peakEnd)}만원</td>
          <td className="px-3 py-3 text-right font-bold text-electric">{formatWon(c.maxBenefit)}만원</td>
         </tr>
        );
       })}
      </tbody>
     </table>
    </div>
    <div className="text-xs text-muted-blue bg-canvas rounded-lg px-3 py-2 space-y-1">
     <p>• 재산 1억 7천만원 이상 2억 4천만원 미만: 지급액 50% 감액</p>
     <p>• 재산 2억 4천만원 이상: 지급 불가</p>
     <p>• 자녀장려금(18세 미만 자녀 1인당 최대 100만원)과 중복 수급 가능</p>
    </div>
   </div>

   {/* 지급액 구조표·자격 요건 섹션 경계 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
   <CalcResultAd />

   {/* Eligibility */}
   <div className="bg-white rounded-2xl border border-canvas-200 shadow-sm p-6 space-y-4">
    <h2 className="text-lg font-bold text-navy flex items-center gap-2">
     <CheckCircle2 size={18} className="text-electric" />
     신청 자격 요건
    </h2>
    <div className="space-y-2">
     {ELIGIBILITY_CHECKS.map((item, i) => (
      <div key={i} className="flex items-start gap-3 p-3 bg-canvas rounded-xl">
       <CheckCircle2 size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
       <div>
        <div className="text-sm font-semibold text-navy">{item.label}</div>
        <div className="text-xs text-muted-blue">{item.value}</div>
       </div>
      </div>
     ))}
    </div>
   </div>

   <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

   {/* Application Steps */}
   <div className="bg-white rounded-2xl border border-canvas-200 shadow-sm p-6 space-y-4">
    <h2 className="text-lg font-bold text-navy flex items-center gap-2">
     <Calendar size={18} className="text-electric" />
     신청 방법 4단계
    </h2>
    <div className="space-y-3">
     {APPLY_STEPS.map((s) => (
      <div key={s.step} className="flex gap-4 items-start">
       <div className="flex-shrink-0 w-9 h-9 rounded-full bg-electric text-white text-xs font-bold flex items-center justify-center">
        {s.step}
       </div>
       <div>
        <div className="text-sm font-semibold text-navy">{s.title}</div>
        <div className="text-xs text-muted-blue mt-0.5">{s.desc}</div>
       </div>
      </div>
     ))}
    </div>
    <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800 space-y-1">
     <p className="font-semibold">기한 후 신청 (정기 마감 뒤 6개월)</p>
     <p>지급액의 5% 감액 적용. 최대한 5월 정기 신청을 활용하세요.</p>
    </div>
   </div>

   <GuideMidAd />

   {/* FAQ */}
   <div className="bg-white rounded-2xl border border-canvas-200 shadow-sm p-6 space-y-3">
    <h2 className="text-lg font-bold text-navy">자주 묻는 질문</h2>
    {FAQ_LIST.map((item, i) => (
     <div key={i} className="border border-canvas-200 rounded-xl overflow-hidden">
      <button
       type="button"
       onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
       aria-expanded={expandedFaq === i}
       aria-controls={`eic-faq-answer-${i}`}
       className="w-full flex items-center justify-between px-4 py-3.5 text-left bg-white hover:bg-canvas transition-colors"
      >
       <span className="text-sm font-semibold text-navy pr-4">{item.question}</span>
       {expandedFaq === i
        ? <ChevronUp size={16} className="text-muted-blue flex-shrink-0" />
        : <ChevronDown size={16} className="text-muted-blue flex-shrink-0" />
       }
      </button>
      {/* 답변은 항상 DOM 에 둔다 — 접힌 상태는 hidden(display:none)이라 접힌 높이는 종전과 같고,
        FAQPage JSON-LD 의 답변 문구가 본문에도 존재한다 (B15 META-02) */}
      <div
       id={`eic-faq-answer-${i}`}
       hidden={expandedFaq !== i}
       className="px-4 pb-4 text-sm text-muted-blue leading-relaxed border-t border-canvas-100 pt-3"
      >
       {item.answer}
      </div>
     </div>
    ))}
   </div>

   {/* 2027년 소득분부터 오르는 기준 — 마지막 광고(GuideMidAd) 아래. 계산기 값은 2025·2026년 소득분에 적용되는 기준이라 그대로 둔다.
     근거: 조세특례제한법 법률 제22152호(2026-12-22 공포) 제100조의3·제100조의5·부칙 제61조, 국회예산정책처 2026-12-08 표 9 */}
   <section aria-labelledby="eic-2027" className="bg-white rounded-2xl border border-canvas-200 shadow-sm p-6 space-y-4">
    <h2 id="eic-2027" className="text-lg font-bold text-navy">2027년 소득분부터 오르는 기준</h2>
    <p className="text-sm text-muted-blue leading-relaxed">
     2027년 3월 반기 신청과 5월 정기 신청은 2026년 소득으로 계산하므로 위 계산기의 기준이 그대로 적용됩니다.
     오른 기준은 2027년 9월 반기 신청과 2028년 5월 정기 신청부터 적용됩니다.
    </p>
    <div className="overflow-x-auto">
     <table className="ms-tight-table w-full text-sm border-collapse">
      <thead>
       <tr className="bg-canvas text-navy">
        <th scope="col" className="text-left px-2 py-2.5 font-semibold">가구 유형</th>
        <th scope="col" className="text-right px-2 py-2.5 font-semibold">2026년 소득분</th>
        <th scope="col" className="text-right px-2 py-2.5 font-semibold">2027년 소득분</th>
       </tr>
      </thead>
      <tbody>
       {(Object.keys(HOUSEHOLD_CONFIGS) as HouseholdType[]).map((type) => {
        const now = HOUSEHOLD_CONFIGS[type];
        const next = CRITERIA_2027[type];
        return (
         <tr key={type} className="border-t border-canvas-100 align-top">
          <th scope="row" className="px-2 py-3 text-left font-semibold text-navy">{now.label}</th>
          <td className="px-2 py-3 text-right text-muted-blue">
           최대 {formatWon(now.maxBenefit)}만원<br />소득 {formatWon(now.maxIncome)}만원 미만
          </td>
          <td className="px-2 py-3 text-right text-navy">
           <strong>최대 {formatWon(next.maxBenefit)}만원</strong><br />소득 {formatWon(next.maxIncome)}만원 미만
          </td>
         </tr>
        );
       })}
      </tbody>
     </table>
    </div>
    <p className="text-xs text-muted-blue leading-relaxed">
     홑벌이가구에는 배우자 없이 18세 미만 부양자녀가 있거나, 함께 사는 70세 이상 부모(연 소득금액 100만원 이하)를
     부양하는 가구도 들어갑니다. 재산 기준(2억 4천만원 미만, 1억 7천만원 이상은 50% 감액)은 두 해가 같습니다.
     근거: 조세특례제한법 제100조의3·제100조의5(2026년 12월 22일 공포).
    </p>
   </section>

   {/* Related Links */}
   <div className="bg-canvas rounded-2xl p-5 space-y-3">
    <h3 className="text-sm font-bold text-navy">관련 계산기 · 가이드</h3>
    <div className="grid grid-cols-2 gap-2">
     {[
      { label: "실업급여 계산기", href: "/unemployment-benefit" },
      { label: "육아휴직 급여 계산기", href: "/parental-leave" },
      { label: "연봉 실수령액 계산기", href: "/?tab=salary" },
      { label: "연말정산 계산기", href: "/year-end-tax" },
      { label: "근로장려금 완벽 가이드", href: "/guides/earned-income-credit-2026" },
      { label: "청년 지원 정책 총정리", href: "/guides/youth-benefits-2026" },
     ].map((link) => (
      <Link
       key={link.href}
       href={link.href}
       className="flex items-center gap-1.5 text-xs font-semibold text-electric hover:underline"
      >
       <ExternalLink size={12} />
       {link.label}
      </Link>
     ))}
    </div>
   </div>
  </div>
 );
}
