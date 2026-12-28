// src/components/SalaryResultCard.tsx
//
// 월 실수령 결과 카드 — 홈 연봉 계산기, /salary/N, /monthly/N 이 같이 쓴다 (2026-12-27 다시 만듦).
//
// "use client" 를 달지 않는다: /salary/N·/monthly/N 은 서버가 그리고 움직이는 숫자·광고·가족 수 단추만 스크립트를 받는다.
// 높이는 결과 직하 광고(InArticleAd)와 카드 아래 광고의 자리를 정한다 — 두 상자 모두 종전 높이를 넘기지 말 것
// (첫 상자 182px, 둘째 상자 490px·435px 미만 화면 510px. 2026-12-27 모든 폭에서 잼).
// data-pay 는 /salary/N·/monthly/N 에서 가족 수를 바꿨을 때 그 자리의 숫자·막대를 고쳐 쓰는 표시다(src/lib/payAdjust.ts).

import type { CSSProperties } from "react";
import Link from "@/components/AppLink";
import { ChevronRight, Plus } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import Meter, { SplitBar } from "@/components/motion/Meter";
import PayAdjust from "@/components/pay/PayAdjust";
import { payColor, payParts, type PayKey } from "@/lib/payParts";
import { InArticleAd } from "./AdPlacement";
import "@/components/pay/pay.css";
import "./pay/looks.css";

interface DeductionItemProps {
 name: string;
 label: string;
 value: number;
 /** 이 항목이 공제 합계에서 차지하는 몫(0~1) */
 share: number;
 color: PayKey;
}

/** 왼쪽 칸의 %와 줄 아래 막대가 같은 몫을 말한다. 막대는 줄의 구분선 자리라 높이를 차지하지 않는다 */
// 태그와 앞쪽 이름(flex flex-wrap …, dt 안의 div, dd.ml-auto 안의 div)은 자동광고가 기억하는 경로라 남겨 둔다(scripts/verify-autoads-paths.mjs)
const DeductionItem = ({ name, label, value, share, color }: DeductionItemProps) => (
 <div data-pay={name} className="flex flex-wrap items-center justify-between gap-3 relative h-[--row] !flex-nowrap pb-1 ms-big-free">
 <dt className="flex min-w-0 items-center gap-3">
 <div data-pay-share="" className="flex items-center justify-center transition-colors bg-secondary h-8 w-11 shrink-0 rounded-lg text-[13px] font-bold tabular-nums text-secondary-foreground">{`${Math.round(share * 100)}%`}</div>
 <span className="break-keep text-[15px] font-medium leading-5 text-muted-foreground">{label}</span>
 </dt>
 <dd className="ml-auto">
 <div className="font-semibold text-foreground font-mono-tabular whitespace-nowrap text-[15px]">
 <AnimatedNumber value={value} />
 <span className="text-sm font-medium ml-0.5 text-muted-foreground">원</span>
 </div>
 </dd>
 <dd aria-hidden="true" className="absolute inset-x-0 bottom-0"><Meter value={share} color={payColor(color)} className="h-1" /></dd>
 </div>
);

interface SalaryResultCardProps {
 monthlyNet: number;
 totalDeduction: number;
 breakdown: {
 pension: number;
 health: number;
 longTermCare: number;
 employment: number;
 incomeTax: number;
 localTax: number;
 };
 // 홈 연봉 계산기 전용. 입력을 고친 뒤 아직 다시 계산하지 않은 이전 결과면 true.
 // 안내는 아래 제목 한 줄의 글자와 색만 바꾼다. 카드 위에 안내문을 따로 넣으면 입력을 고칠 때마다
 // 카드 안 InArticleAd 와 아래 ResultAd 가 그 높이만큼 오르내린다(IVT-03, 2026-11-01 승인 B07).
 // 이 값을 넘기지 않는 서버 렌더 화면(/salary/[amount], /monthly/[amount])은 role 없이 종전 HTML 그대로다.
 stale?: boolean;
 /** 홈 연봉 계산기: 한 단계 올리면 한 달에 얼마 느는지. 누르면 입력과 이 결과가 함께 바뀐다 */
 raise?: { label: string; monthlyGain: number; onRaise: () => void };
 /** /salary/N·/monthly/N: 이 연봉으로 가족 수를 바꿔 볼 수 있다(그 자리에서 다시 계산) */
 adjustAnnual?: number;
}

export default function SalaryResultCard({
 monthlyNet,
 totalDeduction,
 breakdown,
 stale,
 raise,
 adjustAnnual,
}: SalaryResultCardProps) {
 const shareOf = (value: number) => (totalDeduction > 0 ? Math.round((value / totalDeduction) * 1000) / 1000 : 0);
 const taxes = breakdown.incomeTax + breakdown.localTax;
 return (
 <div className="w-full max-w-lg mx-auto space-y-4" data-pay-card={adjustAnnual === undefined ? undefined : ""}>
 <div className="ms-panel">
 <div className="flex justify-between items-center mb-2">
 {/* 이전 결과 문구는 320px 폭에서도 한 줄(14px 굵게 약 166px)이라 광고 위 줄 수가 그대로다. 두 줄이 되는 문구로 바꾸지 말 것. */}
 <span
 role={stale === undefined ? undefined : "status"}
 className={`text-sm font-semibold ${stale ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground"}`}
 >
 {stale ? "이전 결과 · 다시 계산해 주세요" : "예상 월 실수령액"}
 </span>
 </div>

 <div data-pay="net" data-ms-enter="drop" className="flex flex-wrap items-baseline gap-1">
 <h2 data-salary-result-summary tabIndex={-1} aria-label={`예상 월 실수령액 ${monthlyNet.toLocaleString("ko-KR")}원`}
 className="scroll-mt-24 text-[clamp(1.75rem,6vw,2.75rem)] leading-tight font-bold text-foreground font-mono-tabular tracking-tight break-all">
 {/* 다시 계산하면 앞 금액에서 새 금액으로 구른다(같은 폭 숫자라 자리 이동 0). 서버 HTML 은 마지막 금액 그대로고, 낭독은 위 aria-label 이 맡는다. */}
 <AnimatedNumber value={monthlyNet} ms={760} />
 </h2>
 <span className="text-xl font-semibold text-foreground">원</span>
 </div>

 {/* 세전 월급이 어디로 가는지 — 종전 금액 아래 빈 24px 과, 8px 낮춘 공제 상자의 몫에 들어간다 */}
 <div className="flex h-8 items-center" style={{ "--ms-wait": "260ms" } as CSSProperties}>
 <SplitBar pour className="h-3 w-full" parts={payParts({ monthlyNet, ...breakdown })} />
 </div>

 <div data-pay="total" className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-secondary rounded-xl">
 <span className="text-[15px] font-medium text-muted-foreground">월 공제 합계</span>
 <span className="font-semibold text-[15px] text-foreground font-mono-tabular">
 -<AnimatedNumber value={totalDeduction} />원
 </span>
 </div>
 </div>

 {/* 결과 직하 광고 — viewability 가장 높은 위치 */}
 <InArticleAd />

 {/* 상세 공제 내역 리스트 */}
 <div className="ms-panel">
 <div className="flex items-center justify-between mb-2">
 <h3 className="text-base font-semibold text-foreground">월 공제 상세</h3>
 </div>

 {/* 줄 높이: 홈은 52px, 아래에 가족 수 칸이 붙는 /salary/N·/monthly/N 은 45px → 상자 높이가 종전 안에 든다 */}
 <dl className="divide-y divide-border pay-div-border-t-0" style={{ "--row": adjustAnnual === undefined ? "3.25rem" : "2.8125rem" } as CSSProperties}>
 <DeductionItem name="pension" label="국민연금" value={breakdown.pension} share={shareOf(breakdown.pension)} color="pension" />
 <DeductionItem name="health" label="건강보험" value={breakdown.health} share={shareOf(breakdown.health)} color="health" />
 {/* 장기요양보험 행 — 누락 시 항목 합 ≠ 총 공제액 (2026-08-30 감사 수정) */}
 <DeductionItem name="care" label="장기요양보험" value={breakdown.longTermCare} share={shareOf(breakdown.longTermCare)} color="health" />
 <DeductionItem name="work" label="고용보험" value={breakdown.employment} share={shareOf(breakdown.employment)} color="work" />
 <DeductionItem name="tax" label="소득세·지방소득세" value={taxes} share={shareOf(taxes)} color="tax" />
 </dl>

 {raise && (
 <button type="button" onClick={raise.onRaise} className="mt-3 flex min-h-[3.25rem] w-full items-center justify-between gap-2 rounded-xl bg-accent px-4 text-left text-accent-foreground">
 <span className="min-w-0 break-keep text-sm font-medium leading-5">{raise.label} 오르면 한 달에</span>
 <span className="flex items-center gap-2 whitespace-nowrap text-base font-bold tabular-nums"><AnimatedNumber value={raise.monthlyGain} prefix="+" suffix="원" /><Plus size={18} aria-hidden="true" /></span>
 </button>
 )}
 {adjustAnnual !== undefined && <PayAdjust annual={adjustAnnual} net={monthlyNet} />}

 {/* 국민연금 공제액 → 예상수령액 페이지 동선 (2026-07-16 — 7월 상한 재산정 시즌 갭 해소) */}
 <Link
 href="/national-pension-estimate-2026"
 className="ms-button ms-button-ghost mt-3 w-full justify-between text-sm"
 >
 <span>이 국민연금, 나중에 얼마나 돌려받을까? 예상수령액 확인</span>
 <ChevronRight size={15} className="flex-shrink-0" />
 </Link>
 </div>

 {/* 안내 문구 */}
 <div className="rounded-xl border border-border bg-secondary/50 p-4">
 <p className="text-sm text-muted-foreground leading-6">
 입력한 조건을 기준으로 산출한 예상 금액입니다. 비과세 항목·부양가족·감면 적용 여부와 실제 급여 정산 방식에 따라 지급액은 달라질 수 있습니다.
 </p>
 </div>
 </div>
 );
}
