"use client";

// src/app/earned-income-credit/EarnedIncomeCreditContent.tsx
//
// 2026-12-27: 소득 연도(2026·2027)를 고르고, 금액은 국세청 산정표(src/lib/eitc.ts)로 원 단위까지 낸다.
//  - 광고 위의 높이는 종전을 넘지 않는다. 연도 단추는 '가구 유형' 줄의 빈자리(카드 위 여백)에 겹쳐 두고, 머리 메뉴에 가려 보이지 않던
//    초록 딱지를 뺀 만큼 제목을 내려 메뉴 밑에서 다 보이게 했다. 320~1442px 를 1px 씩 잰 값은 docs/ad-experiments.md.
//  - 산정표·달력·가구 구분 같은 긴 글은 children(EitcArticle.tsx, 서버에서 그린다)으로 마지막 광고(GuideMidAd) 아래에 온다.

import { useState, type ReactNode } from "react";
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
import {
 EITC_DEFAULT_YEAR, EITC_HOUSEHOLDS, EITC_RULES, EITC_YEARS,
 eitcResult, type EitcHousehold, type EitcYear, type EitcZone,
} from "@/lib/eitc";
import { EARNED_INCOME_CREDIT_FAQ } from "./faq";
import "./earned-income-credit.css";

const HOUSEHOLDS: Record<EitcHousehold, { label: string; description: string; icon: ReactNode }> = {
 "single": {
  label: "단독가구",
  description: "배우자·18세 미만 자녀·70세 이상 부모 없음",
  icon: <User size={18} />,
 },
 "one-earner": {
  label: "홑벌이가구",
  description: "배우자(소득 300만 미만)·부양자녀·70세 이상 부모",
  icon: <Users size={18} />,
 },
 "dual-earner": {
  label: "맞벌이가구",
  description: "신청인 + 배우자 각각 소득 300만원 이상",
  icon: <Heart size={18} />,
 },
};

/** 소득이 어느 구간에 있는지 — 법의 말(점증·평탄·점감)을 풀어 쓴다 */
const ZONE_LABEL: Record<EitcZone, string> = {
 rising: "소득이 늘면 더 받음",
 flat: "가장 많이 받는 구간",
 falling: "소득이 늘면 덜 받음",
};

const won = (v: number) => Math.round(v).toLocaleString("ko-KR");

/** 사업소득에서 미리 떼는 비율 — 2027년 1월 1일 지급분부터 2.2%(소득세법 제129조 제1항 제3호, 법률 제22151호 부칙 제16조). 3.3%가 남는 일은 EitcArticle 에 적는다 */
const WITHHELD: Record<EitcYear, string> = { 2026: "3.3%", 2027: "2.2%" };

/** 셋 가운데 하나를 고르는 줄의 앞말 — 360px 보다 좁으면 줄이 나뉘어 화면 낭독기에만 들린다 */
const OR = "또는 ";

/** 언제 신청하면 언제 얼마를 받나 — 2026년 소득은 2027년에, 2027년 소득은 2027년 9월부터 신청한다. 화살표가 있는 줄에는 '지급'이 붙는다(360px 부터) */
function schedule(year: EitcYear, { amount, late, december }: { amount: number; late: number; december: number }): [label: string, won: number][] {
 if (year === 2026) return [["3월 신청 → 6월", amount], ["5월 신청 → 8~9월", amount], ["6~11월 신청(95%)", late]];
 const may: [string, number] = [`${OR}2028년 5월 신청`, amount];
 // 12월 몫(35%)이 15만원이 안 되면 12월에는 지급하지 않고 이듬해 6월에 한꺼번에 준다
 return december ? [["9월 신청 → 12월 35%", december], ["2028년 6월 나머지", amount - december], may] : [["9월 신청 → 이듬해 6월", amount], may];
}

const APPLY_STEPS = [
 {
  step: "01",
  title: "신청 기간 확인",
  desc: "3월 1~15일과 9월은 월급·일당만 받은 사람, 5월 1~31일은 누구나",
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
  desc: "3월 신청은 6월, 5월은 8~9월, 9월은 12월부터 지급",
 },
];

const COMMON_CHECKS = [
 { label: "재산 요건", value: "6월 1일 기준 가구원 합산 2억 4천만원 미만" },
 { label: "연령 요건", value: "나이 제한 없음 (부모의 부양자녀는 제외)" },
 { label: "국적 요건", value: "본인, 배우자, 부양자녀 중 한 명이 한국 국적" },
];

// FAQ 는 faq.ts 단일 소스 — page.tsx 의 FAQPage JSON-LD 와 같은 배열 (B15 META-02)
const FAQ_LIST = EARNED_INCOME_CREDIT_FAQ;

export default function EarnedIncomeCreditContent({ children }: { children?: ReactNode }) {
 const [year, setYear] = useState<EitcYear>(EITC_DEFAULT_YEAR);
 const [household, setHousehold] = useState<EitcHousehold>("single");
 const [incomeInput, setIncomeInput] = useState("1400");
 const [propertyInput, setPropertyInput] = useState("8000");
 const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

 const rule = EITC_RULES[year][household];
 const income = parseFloat(incomeInput.replace(/,/g, "")) || 0;
 const property = parseFloat(propertyInput.replace(/,/g, "")) || 0;
 const result = eitcResult({ income, property, household, year });
 const { status, amount } = result;

 return (
  <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
   {/* 제목 — 위 여백은 고정된 머리 메뉴(69px, 넓은 화면 79px)에 가리지 않는 만큼이다. 전체 높이는 종전(132px) 이하 */}
   <div className="text-center pt-[52px] xl:pt-[60px]">
    <h1 className="text-2xl font-bold text-navy">
     근로장려금 계산기 <span className="text-electric">2027</span>
    </h1>
    <p className="mt-2 text-sm text-muted-blue">
     3월·5월 신청은 2026년, 9월은 2027년 소득으로 계산합니다.
    </p>
   </div>

   <HomeTopAd />

   {/* Calculator Card */}
   <div className="bg-white rounded-2xl border border-canvas-200 shadow-sm p-6 space-y-5">
    {/* Household Type */}
    <div className="space-y-2">
     {/* 소득 연도 단추(36px)는 이 줄(26px)의 위아래로 5px 씩 넘친다. 넘치는 자리는 카드 위 여백과 줄 사이라 높이가 늘지 않는다 */}
     <div className="flex h-[26px] flex-row-reverse items-center justify-between">
      <div role="radiogroup" aria-label="어느 해에 번 소득인가요" className="flex earned-translate-y-3px rounded-lg border border-canvas-200 bg-canvas p-0.5">
       {EITC_YEARS.map((y) => (
        <label
         key={y}
         className={`relative flex h-[30px] cursor-pointer items-center rounded-md px-2.5 text-xs font-semibold transition-colors focus-within:outline focus-within:outline-2 earned-outline-electric ${
          year === y ? "bg-white text-electric shadow-sm" : "text-muted-blue hover:text-navy"
         }`}
        >
         <input type="radio" name="eitc-year" value={y} checked={year === y} onChange={() => setYear(y)} className="sr-only" />
         {y}년 소득
        </label>
       ))}
      </div>
      <span id="eic-household-label" className="text-sm font-semibold text-navy">가구 유형</span>
     </div>
     <div role="group" aria-labelledby="eic-household-label" className="grid grid-cols-3 gap-2">
      {EITC_HOUSEHOLDS.map((type) => (
       <button
        key={type}
        type="button"
        aria-pressed={household === type}
        onClick={() => setHousehold(type)}
        className={`flex flex-col items-center gap-1 py-3 px-2 rounded-xl border-2 text-xs font-semibold transition-all ${
         household === type
          ? "border-electric bg-electric-5 text-electric"
          : "border-canvas-200 text-muted-blue earned-electric-30"
        }`}
       >
        {HOUSEHOLDS[type].icon}
        <span>{HOUSEHOLDS[type].label}</span>
       </button>
      ))}
     </div>
     <p className="text-xs text-muted-blue bg-canvas rounded-lg px-3 py-2">
      {HOUSEHOLDS[household].description}
     </p>
    </div>

    {/* Annual Income */}
    <div className="space-y-1">
     <label htmlFor="ms-earned-income-credit-field-0" className="block text-sm font-semibold text-navy">
      {year}년 {household === "single" ? "소득" : "본인과 배우자 소득"} <span className="text-muted-blue font-normal">(세전, 만원)</span>
     </label>
     <div className="relative">
      <NumberInput id="ms-earned-income-credit-field-0"
       type="number"
       allowNegative={false}
       value={incomeInput}
       onChange={(e) => setIncomeInput(e.target.value)}
       min={0}
       max={rule.maxIncome}
       placeholder="예: 1400"
       className="w-full px-4 py-3 pr-12 rounded-xl border border-canvas-200 text-navy font-semibold focus:outline-none focus:border-electric text-base"
      />
      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-blue text-sm">만원</span>
     </div>
     <p className="px-1 text-xs text-muted-blue">
      {won(rule.maxIncome)}만원 미만이면 대상, {won(rule.peakStart)}~{won(rule.peakEnd)}만원이면 최대. {WITHHELD[year]}를 떼면 떼기 전 금액의 <span className="whitespace-nowrap">90%를</span> 넣으세요.
     </p>
    </div>

    {/* Property */}
    <div className="space-y-1">
     <label htmlFor="ms-earned-income-credit-field-1" className="block text-sm font-semibold text-navy">
      가구원 재산: 집·전세금·예금·차 <span className="text-muted-blue font-normal">(만원)</span>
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
     <p className="px-1 text-xs text-muted-blue">
      {year}년 6월 1일 기준이고, 빚은 빼지 않습니다.
     </p>
    </div>

    {/* Result */}
    <div className={`rounded-xl p-5 space-y-3 ${
     amount > 0
      ? "bg-green-50 border border-green-200"
      : status === "no-income"
       ? "bg-canvas border border-canvas-200"
       : "bg-red-50 border border-red-200"
    }`}>
     {amount > 0 ? (
      <>
       <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-green-800">예상 지급액</span>
        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">
         {ZONE_LABEL[result.zone]}
        </span>
       </div>
       <div className="text-3xl font-bold text-green-700">
        {won(amount)}<span className="text-lg font-semibold">원</span>
       </div>
       {result.halved && (
        <div className="text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2 flex items-center gap-1.5">
         <AlertCircle size={13} className="flex-shrink-0" />
         재산 1억 7천만원 이상이라 절반 (원래 {won(result.table)}원)
        </div>
       )}
       <dl className="rounded-lg bg-white px-3 py-2.5 text-xs leading-5 break-keep">
        {schedule(year, result).map(([label, value]) => (
         <div key={label} className="flex justify-between gap-2">
          <dt className="text-muted-blue">
           {label.startsWith(OR) && <span className="max-[359px]:sr-only">{OR}</span>}
           {label.replace(OR, "")}
           {/월$/.test(label) && <span className="max-[359px]:sr-only"> 지급</span>}
          </dt>
          <dd className="whitespace-nowrap font-bold tabular-nums text-navy">{won(value)}원</dd>
         </div>
        ))}
       </dl>
      </>
     ) : status === "no-income" ? (
      <div className="text-sm text-muted-blue text-center py-2">
       위에 소득을 입력하면 예상 지급액을 계산합니다
      </div>
     ) : (
      <div className="flex items-center gap-2 text-red-600 font-semibold">
       <AlertCircle size={18} className="flex-shrink-0" />
       {status === "over-property"
        ? "재산 2억 4천만원 이상 — 지급 대상 제외"
        : status === "over-income"
         ? `소득 초과 — ${HOUSEHOLDS[household].label} 지급 대상 아님`
         : status === "not-dual"
          ? "부부 소득이 600만원 미만이면 홑벌이입니다"
          : "산정액 1만 5천원 미만 — 지급액 없음"}
      </div>
     )}
    </div>
   </div>

   <InArticleAd />

   {/* Payout Structure Table */}
   <div className="bg-white rounded-2xl border border-canvas-200 shadow-sm p-6 space-y-4">
    <h2 className="text-lg font-bold text-navy flex items-center gap-2">
     <Gift size={18} className="text-electric" />
     {year}년 소득분 지급 기준
    </h2>
    <div className="overflow-x-auto">
     {/* 380px 보다 좁은 화면에서 '최대 지급' 칸이 옆으로 밀려 보이지 않던 것을 여백(345px 보다 좁으면 글자도)을 줄여 넣는다. 줄 높이는 그대로거나 낮다 */}
     <table className="ms-tight-table w-full text-sm border-collapse max-[379px]:[&_:is(td,th)]:!px-0.5 max-[344px]:[&_:is(td,th)]:!text-xs max-[344px]:[&_:is(td,th)]:tracking-[-0.05em]">
      <thead>
       <tr className="bg-canvas text-navy">
        <th className="text-left px-3 py-2.5 rounded-tl-lg font-semibold">가구 유형</th>
        <th className="text-right px-3 py-2.5 font-semibold">소득 상한</th>
        <th className="text-right px-3 py-2.5 font-semibold">최대액 구간</th>
        <th className="text-right px-3 py-2.5 rounded-tr-lg font-semibold">최대 지급</th>
       </tr>
      </thead>
      <tbody>
       {EITC_HOUSEHOLDS.map((type) => {
        const c = EITC_RULES[year][type];
        return (
         <tr key={type} className={`border-t border-canvas-100 ${household === type ? "bg-electric-5" : ""}`}>
          <td className="px-3 py-3 font-semibold text-navy">{HOUSEHOLDS[type].label}</td>
          <td className="px-3 py-3 text-right text-muted-blue">{won(c.maxIncome)}만원</td>
          <td className="px-3 py-3 text-right text-muted-blue">{won(c.peakStart)}~{won(c.peakEnd)}만원</td>
          <td className="px-3 py-3 text-right font-bold text-electric">{won(c.maxBenefit)}만원</td>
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
     {[
      ...EITC_HOUSEHOLDS.map((type) => ({
       label: `${HOUSEHOLDS[type].label} 소득`,
       value: `${year}년 ${won(EITC_RULES[year][type].maxIncome)}만원 미만 (세전)`,
      })),
      ...COMMON_CHECKS,
     ].map((item) => (
      <div key={item.label} className="flex items-start gap-3 p-3 bg-canvas rounded-xl">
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
     <p>{year}년 소득은 {year + 1}년 11월 30일까지. 95%만 받습니다.</p>
    </div>
   </div>

   <GuideMidAd />

   {/* 산정표·달력·반기와 정기·놓쳤을 때·가구 구분(EitcArticle.tsx) — 마지막 광고 아래 */}
   {children}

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

   {/* Related Links */}
   <div className="bg-canvas rounded-2xl p-5 space-y-3">
    <h3 className="text-sm font-bold text-navy">관련 계산기 · 가이드</h3>
    <div className="grid grid-cols-2 gap-2">
     {[
      { label: "실업급여 계산기", href: "/unemployment-benefit" },
      { label: "육아휴직 급여 계산기", href: "/parental-leave" },
      { label: "연봉 실수령액 계산기", href: "/?tab=salary" },
      { label: "연말정산 계산기", href: "/year-end-tax" },
      { label: "근로장려금 신청·지급일", href: "/guides/earned-income-credit-2026" },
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
