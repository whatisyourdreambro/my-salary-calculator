"use client";

import { useState, useMemo } from "react";
import { InArticleAd, GuideMidAd, HomeTopAd, CalcResultAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import RelatedCalculators from "@/components/RelatedCalculators";
import {
 Baby,
 Calculator,
 CheckCircle2,
 ChevronDown,
 ChevronUp,
 ExternalLink,
 HelpCircle,
 Info,
 Star,
 Users,
} from "lucide-react";
import NumberInput from "@/components/NumberInput";
import { PARENTAL_LEAVE_FAQ } from "./faq";
import "./parental-leave.css";

const formatNumber = (n: number) => Math.round(n).toLocaleString("ko-KR");
const parseNumber = (s: string) => Number(s.replace(/,/g, "")) || 0;

// 6+6 부모 육아휴직: 첫 6개월 통상임금 100%, 상한 월 250→450만원 (2025 개편: 첫달 250만)
const MONTHS_6_6_LIMIT = [250, 250, 300, 350, 400, 450];
/** 육아휴직 급여 하한 (고용보험법 시행령) — 본문 월별 상세 안내('하한: 월 70만원')와 단일 소스 */
const BENEFIT_FLOOR = 700_000;

// 일반 육아휴직 (2025 개편, 사후지급금 폐지 — 매월 전액 지급)
// 1~3개월 100% (상한 250만) / 4~6개월 100% (상한 200만) / 7개월~ 80% (상한 160만)
function getGeneralBenefit(month: number) {
 if (month <= 3) return { rate: 1.0, limit: 2_500_000 };
 if (month <= 6) return { rate: 1.0, limit: 2_000_000 };
 return { rate: 0.8, limit: 1_600_000 };
}

/** 맨 아래 표 — 출산휴가와 관련 휴가의 급여 상한 (고용노동부고시 제2026-118호, 「2027년부터 이렇게 달라집니다」 126쪽) */
const LEAVE_CAPS_2027 = [
 ["출산휴가 30일", "220만원", "225만원"],
 ["배우자 출산휴가 20일", "1,684,210원", "1,722,400원"],
 ["난임치료휴가 4일", "336,840원", "344,480원"],
 ["배우자 유산·사산휴가 3일", "252,630원", "258,360원"],
] as const;

// FAQ 는 faq.ts 단일 소스 — page.tsx 의 FAQPage JSON-LD 와 같은 배열 (B15 META-02)
const FAQ = PARENTAL_LEAVE_FAQ;

export default function ParentalLeaveContent() {
 const [monthlyWage, setMonthlyWage] = useState("4000000");
 const [useParents, setUseParents] = useState(true);
 const [openFaq, setOpenFaq] = useState<number | null>(null);

 const result = useMemo(() => {
  const wage = parseNumber(monthlyWage);
  if (wage <= 0) return null;

  const months = [];

  if (useParents) {
   // 6+6: 첫 6개월은 통상임금 100%, 상한은 월별 다름 (250→450만원)
   for (let m = 1; m <= 6; m++) {
    const limit = MONTHS_6_6_LIMIT[m - 1] * 10000;
    const benefit = Math.max(BENEFIT_FLOOR, Math.min(wage, limit));
    const rateLabel = `100% (상한 ${MONTHS_6_6_LIMIT[m - 1]}만원)`;
    months.push({ month: m, benefit, rateLabel, label: `${m}개월`, is6Plus6: true });
   }
  }

  // 일반 구간 (2025 개편): 1~3개월 100%(상한 250만) / 4~6개월 100%(상한 200만) / 7개월~ 80%(상한 160만)
  const startMonth = useParents ? 7 : 1;
  for (let m = startMonth; m <= 12; m++) {
   const { rate, limit } = getGeneralBenefit(m);
   // 하한 월 70만원 — 페이지 본문이 안내하는 값이지만
   // 종전에는 계산에 반영되지 않아 저임금 근로자에게 실제 지급액보다
   // 적게 표시됐다(통상임금 80만원이면 월 64만 표시 vs 실지급 70만).
   const benefit = Math.max(BENEFIT_FLOOR, Math.min(wage * rate, limit));
   const rateLabel = `${Math.round(rate * 100)}% (상한 ${limit / 10000}만원)`;
   months.push({ month: m, benefit, rateLabel, label: `${m}개월`, is6Plus6: false });
  }

  const total6Plus6 = months.filter(m => m.is6Plus6).reduce((s, m) => s + m.benefit, 0);
  const totalGeneral = months.filter(m => !m.is6Plus6).reduce((s, m) => s + m.benefit, 0);
  const grandTotal = total6Plus6 + totalGeneral;

  return { months, total6Plus6, totalGeneral, grandTotal };
 }, [monthlyWage, useParents]);

 return (
  <div className="max-w-3xl mx-auto px-4 py-8">
   {/* 헤더 */}
   <div className="text-center mb-8">
    <div className="inline-flex items-center gap-2 parental-pink-500-10 dark:text-pink-400 px-4 py-2 rounded-full text-sm font-medium mb-4">
     <Baby className="w-4 h-4" />
     2027년 기준
    </div>
    <h1 className="text-3xl font-bold text-foreground mb-3">
     육아휴직 급여 계산기
    </h1>
    <p className="text-muted-foreground text-base">
     통상임금을 입력하면 월별 육아휴직 급여를 즉시 계산합니다.
    </p>
   </div>

   <HomeTopAd />

   {/* 계산기 */}
   <section className="bg-card rounded-2xl border border-border p-6 mb-6 shadow-sm">
    <h2 className="text-lg font-bold flex items-center gap-2 mb-5">
     <Calculator className="w-5 h-5 text-primary" />
     육아휴직 급여 예상 계산
    </h2>

    <div className="space-y-5">
     {/* 통상임금 */}
     <div>
      <label htmlFor="ms-parental-leave-field-0" className="block text-sm font-medium text-foreground mb-2">
       월 통상임금 (세전)
      </label>
      <div className="relative">
       <NumberInput id="ms-parental-leave-field-0"
        type="text"
        manwonTo={100_000_000}
        value={Number(monthlyWage).toLocaleString("ko-KR")}
        onChange={(e) =>
         setMonthlyWage(String(parseNumber(e.target.value)))
        }
        className="w-full border border-border rounded-xl px-4 py-3 pr-10 text-right text-lg font-bold bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
        placeholder="4,000,000"
       />
       <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
        원
       </span>
      </div>
      <p className="text-xs text-muted-foreground mt-1">
       통상임금 = 기본급 + 고정 수당 (식대, 교통비 등 포함)
      </p>
     </div>

     {/* 6+6 부모 육아휴직 여부 */}
     <div>
      <label id="pl-mode-label" className="block text-sm font-medium text-foreground mb-2">
       부모 모두 육아휴직 사용 여부
      </label>
      <div role="group" aria-labelledby="pl-mode-label" className="grid grid-cols-2 gap-3">
       <button
        type="button"
        aria-pressed={useParents}
        onClick={() => setUseParents(true)}
        className={`py-3 rounded-xl text-sm font-medium border transition-all ${
         useParents
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-background border-border hover:border-primary/50 text-foreground"
        }`}
       >
        <Users className="w-4 h-4 inline mr-1.5" />
        6+6 (부모 모두 사용)
       </button>
       <button
        type="button"
        aria-pressed={!useParents}
        onClick={() => setUseParents(false)}
        className={`py-3 rounded-xl text-sm font-medium border transition-all ${
         !useParents
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-background border-border hover:border-primary/50 text-foreground"
        }`}
       >
        일반 (1인만 사용)
       </button>
      </div>
      {useParents && (
       <p className="text-xs text-primary mt-2 bg-primary/5 px-3 py-2 rounded-lg">
        생후 18개월 이내 자녀 대상. 첫 6개월 통상임금 100% 지급 (상한 월 250만원에서 시작, 최대 월 450만원)
       </p>
      )}
     </div>
    </div>
   </section>

   {/* 결과 */}
   {result && (
    <>
     {/* 요약 */}
     <section aria-live="polite" className="bg-gradient-to-br parental-pink-500-10-2 rounded-2xl border dark:border-pink-900/30 p-6 mb-6">
      <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
       <CheckCircle2 className="w-5 h-5 parental-pink-500" />
       예상 육아휴직 급여 (12개월 합산)
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
       {useParents && (
        <div className="bg-background rounded-xl p-4 text-center border parental-pink-200 dark:border-pink-900/30">
         <p className="text-xs text-muted-foreground mb-1">6+6 기간 합계 (6개월)</p>
         <p className="text-2xl font-bold parental-pink-600 dark:text-pink-400">
          {formatNumber(result.total6Plus6)}원
         </p>
        </div>
       )}
       <div className="bg-background rounded-xl p-4 text-center border border-border">
        <p className="text-xs text-muted-foreground mb-1">
         일반 기간 합계 ({useParents ? 6 : 12}개월)
        </p>
        <p className="text-2xl font-bold text-foreground">
         {formatNumber(result.totalGeneral)}원
        </p>
       </div>
       <div className="bg-background rounded-xl p-4 text-center border border-primary/20">
        <p className="text-xs text-muted-foreground mb-1">12개월 총 합계</p>
        <p className="text-2xl font-bold text-primary">
         {formatNumber(result.grandTotal)}원
        </p>
       </div>
      </div>
     </section>

     {/* 월별 상세 */}
     <section className="bg-card rounded-2xl border border-border p-6 mb-6">
      <h2 className="text-lg font-bold mb-4">월별 급여 상세</h2>
      <div className="space-y-2">
       {result.months.map((m) => (
        <div
         key={m.month}
         className={`flex items-center justify-between p-3 rounded-xl text-sm ${
          m.is6Plus6
           ? "parental-pink-50 dark:bg-pink-950/20 border dark:border-pink-900/30"
           : "bg-secondary/30 border border-border"
         }`}
        >
         <div className="flex items-center gap-2">
          {m.is6Plus6 && (
           <Star className="w-3.5 h-3.5 parental-pink-500 shrink-0" />
          )}
          <span className="font-medium">
           {m.label}
           {m.is6Plus6 && (
            <span className="ml-1.5 text-xs parental-pink-500 font-bold">6+6</span>
           )}
          </span>
         </div>
         <div className="text-right">
          <p className="font-bold">{formatNumber(m.benefit)}원</p>
          <p className="text-xs text-muted-foreground">통상임금 {m.rateLabel}</p>
         </div>
        </div>
       ))}
      </div>
      <div className="mt-4 p-3 bg-secondary/30 rounded-xl text-xs text-muted-foreground flex items-start gap-2">
       <Info className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
       <span>
        2025년 개편으로 사후지급금이 폐지되어 매월 급여 전액이 당월 지급됩니다.
        상한: 1~3개월 250만 / 4~6개월 200만 / 7개월부터 160만 (6+6은 첫 6개월 최대
        250~450만원). 하한: 월 70만원. 휴직 기간은 부모 각각 3개월 이상 사용 등 조건
        충족 시 최대 1년 6개월까지 연장됩니다.
       </span>
      </div>
     </section>
    </>
   )}

   <InArticleAd />

   {/* 비교표 */}
   <section className="bg-card rounded-2xl border border-border p-6 mb-6">
    <h2 className="text-lg font-bold mb-4">출산·육아 관련 제도 비교</h2>
    <div className="overflow-x-auto">
     <table className="w-full text-sm border-collapse min-w-[400px]">
      <thead>
       <tr className="bg-secondary/50">
        <th scope="col" className="p-3 text-left font-medium">구분</th>
        <th scope="col" className="p-3 text-center font-medium">기간</th>
        <th scope="col" className="p-3 text-right font-medium">급여</th>
       </tr>
      </thead>
      <tbody>
       <tr className="border-t border-border">
        <td className="p-3">출산전후휴가</td>
        <td className="p-3 text-center">90일 (다태아 120일)</td>
        <td className="p-3 text-right">통상임금 100%<br /><span className="text-xs text-muted-foreground">상한 월 225만원</span></td>
       </tr>
       <tr className="border-t border-border">
        <td className="p-3">배우자 출산휴가</td>
        <td className="p-3 text-center">20일 (유급, 3회 분할 가능)</td>
        <td className="p-3 text-right">통상임금 100%</td>
       </tr>
       <tr className="border-t border-border parental-pink-50-2 dark:bg-pink-950/10">
        <td className="p-3 font-medium">
         육아휴직 (6+6)
        </td>
        <td className="p-3 text-center">첫 6개월</td>
        <td className="p-3 text-right">통상임금 100%<br /><span className="text-xs parental-pink-500">상한 최대 월 450만원</span></td>
       </tr>
       <tr className="border-t border-border">
        <td className="p-3">육아휴직 (일반)</td>
        <td className="p-3 text-center">최대 1년 6개월<br /><span className="text-xs text-muted-foreground">(부모 각 3개월+ 사용 등 조건부)</span></td>
        <td className="p-3 text-right">1~6개월 100%, 7개월~ 80%<br /><span className="text-xs text-muted-foreground">상한 월 250→200→160만원</span></td>
       </tr>
       <tr className="border-t border-border">
        <td className="p-3">육아기 근로시간 단축</td>
        <td className="p-3 text-center">최대 3년</td>
        <td className="p-3 text-right">주 10시간 100%<br /><span className="text-xs text-muted-foreground">나머지는 비례 지급</span></td>
       </tr>
      </tbody>
     </table>
    </div>
   </section>

   {/* 제도 비교표·신청 방법 섹션 경계 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
   <CalcResultAd />

   {/* 신청 방법 */}
   <section className="bg-card rounded-2xl border border-border p-6 mb-6">
    <h2 className="text-lg font-bold mb-4">육아휴직 신청 방법</h2>
    <div className="space-y-3">
     {[
      { step: "30일 전", title: "회사에 서면 신청", desc: "육아휴직 시작 30일 전까지 사용 기간, 자녀 정보를 포함하여 서면으로 신청." },
      { step: "시작 후", title: "고용24 급여 신청", desc: "시작 1개월 뒤부터 고용24(work24.go.kr)에서 신청. 종료 후 12개월 이내." },
      { step: "매월", title: "급여 지급", desc: "매월 고용보험에서 급여 전액 지급 (2025년 개편으로 사후지급금 폐지)." },
     ].map((item, i) => (
      <div key={i} className="flex gap-4 items-start">
       <div className="shrink-0 w-16 text-center">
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
        onClick={() => setOpenFaq(openFaq === i ? null : i)}
        aria-expanded={openFaq === i}
        aria-controls={`parental-faq-answer-${i}`}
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
        id={`parental-faq-answer-${i}`}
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
       title: "고용24 육아휴직 급여 신청",
       desc: "온라인 신청 바로가기",
       href: "https://www.work24.go.kr",
       external: true,
      },
      {
       title: "육아휴직 완벽 가이드",
       desc: "조건·신청 방법 상세 안내",
       href: "/guides/parental-leave-complete-guide",
       external: false,
      },
      {
       title: "실업급여 계산기",
       desc: "퇴직 후 실업급여 계산",
       href: "/unemployment-benefit",
       external: false,
      },
      {
       title: "연봉 실수령액 계산기",
       desc: "복직 후 실수령액 확인",
       href: "/calc",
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
   <RelatedCalculators currentPath="/parental-leave" />

   {/* 2027년 상한 — 마지막 광고 아래. 육아휴직: 고용보험법 시행령 제95조(대통령령 제37052호, 2026-12-31 공포, 2027-01-01 시행) 250/200/160만원 그대로.
     출산휴가 등: 고용노동부고시 제2026-118호(2026-12-30) https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20261201811 ,
     금액은 재정경제부 「2027년부터 이렇게 달라집니다」 126쪽(econedu.go.kr, 2027-01-02 확인). 다음: 2027년 12월 말 고시 */}
   <div className="mt-8 bg-card rounded-2xl border border-border p-6">
    <h2 className="text-lg font-bold mb-3">2027년 상한: 육아휴직은 그대로, 출산휴가는 225만원</h2>
    <p className="text-sm leading-7 text-muted-foreground">
     육아휴직 급여 상한은 2027년에도 월 250만원(1~3개월)·200만원(4~6개월)·160만원(7개월부터)입니다. 출산휴가와 관련 휴가의
     급여 상한은 2027년 1월 1일부터 올랐습니다.
    </p>
    <table className="mt-4 w-full text-sm">
     <caption className="sr-only">2026년과 2027년의 출산휴가, 배우자 출산휴가, 난임치료휴가 급여 상한</caption>
     <thead>
      <tr>
       <th scope="col" className="px-2 text-left">휴가</th>
       <th scope="col" className="px-2 text-right">2026년</th>
       <th scope="col" className="px-2 text-right">2027년</th>
      </tr>
     </thead>
     <tbody>
      {LEAVE_CAPS_2027.map(([name, before, after]) => (
       <tr key={name}>
        <th scope="row" className="break-keep px-2 text-left">{name}</th>
        <td className="whitespace-nowrap px-1 text-right text-xs tabular-nums sm:px-2 sm:text-sm">{before}</td>
        <td className="whitespace-nowrap px-1 text-right text-xs font-bold tabular-nums sm:px-2 sm:text-sm">{after}</td>
       </tr>
      ))}
     </tbody>
    </table>
    <p className="mt-4 text-sm leading-7 text-muted-foreground">
     출산휴가 90일이면 고용보험이 주는 돈은 675만원까지입니다. 직원이 많은 회사는 첫 60일을 회사가 주고, 마지막 30일만 고용보험이
     줍니다. 표의 나머지 세 휴가는 중소기업(우선지원대상기업) 직원만 고용보험에서 받습니다. 큰 회사는 유급인 날의 임금을 회사가
     줍니다. 1인 자영업자와 프리랜서는 2027년 6월부터 육아수당 150만원을 받을 예정입니다. 아이가 태어난 지 12개월 안이고 소득이 일정
     수준 이상이어야 합니다.
    </p>
    <p className="mt-3 text-xs leading-6 text-muted-foreground">
     근거: 고용보험법 시행령 제95조(대통령령 제37052호),{" "}
     <a href="https://www.law.go.kr/법령/고용보험법/제76조" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
      고용보험법 제76조
     </a>
     ,{" "}
     <a href="https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20261201811" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
      고용노동부고시 제2026-118호
     </a>
     ,{" "}
     정부 책자 「2027년부터 이렇게 달라집니다」{" "}
     <a href="https://www.econedu.go.kr/mec/ots/dif/view.do?difSer=802737fd-4670-4ae7-920f-3f28f7b7ee81&temp=2027&temp2=HALF001" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">122쪽</a>
     ·
     <a href="https://www.econedu.go.kr/mec/ots/dif/view.do?difSer=bd56f92a-bcd8-420a-a9ac-d8229d09b00d&temp=2027&temp2=HALF001" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">126쪽</a>
    </p>
   </div>

   {/* 한부모 특례 — 마지막 광고 아래. 계산기 '일반'은 상한 250만원이라 한부모 첫 3개월이 적게 나온다.
     근거: 고용보험법 시행령 제95조의3 제3항 (대통령령 제36588호, 2026-12-25 확인)
     https://www.law.go.kr/법령/고용보험법시행령/제95조의3
     section 이 아니라 div: 자동광고가 저장한 형제 section 순번을 바꾸지 않는다 */}
   <div className="mt-8 bg-card rounded-2xl border border-border p-6">
    <h2 className="text-lg font-bold mb-3">한부모 근로자는 첫 3개월 상한이 월 300만원</h2>
    <p className="text-sm leading-7 text-muted-foreground">
     한부모가족지원법상 모 또는 부에 해당하면 육아휴직 1~3개월 급여 상한이 월 250만원이 아니라
     300만원입니다. 4~6개월은 월 200만원, 7개월부터는 월 160만원으로 일반 육아휴직과 같습니다. 위
     계산기의 &lsquo;일반&rsquo;은 250만원 상한으로 계산하므로, 월 통상임금이 300만원 이상인 한부모
     근로자는 첫 3개월에 매달 50만원씩 모두 150만원을 더 받습니다. 근거: 고용보험법 시행령 제95조의3
     제3항.
    </p>
   </div>
  </div>
 );
}
