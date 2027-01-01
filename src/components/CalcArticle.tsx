"use client";

// 계산기별 글(2026-12-26) — 마지막 광고 아래에서 그 계산기의 물음에 끝까지 답한다: 지급일 표, 세후 표, 받는 조건, 출처. 연말정산 계산기는 보기와 예외.
// ★ 배치: calc/layout.tsx 의 CalcNewsNote 바로 뒤(모든 광고 아래). page.tsx 에 두면 아래 광고를 밀어낸다.
//   같은 경로에 CalcNewsNote 와 함께 두지 않는다 — 글이 그 상자를 대신한다(형제 수가 그대로라 자동광고 CSS 경로도 그대로다).
// - 글마다 따로 청크라 다른 계산기 쪽에는 실리지 않는다. 서버 렌더에도 들어가 크롤러가 읽는다.
// - 글 앞에 놓는 것(CALC_ASKS): 삼성전자 계산기의 한 번 누르는 투표(2027-01-01). 마지막 광고에서 120px 넘게 띄운다(vote.css 의 ms-vote-far).
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";

export const CALC_ARTICLES: Readonly<Record<string, ComponentType>> = {
  "/calc/civil-servant-net-pay": dynamic(() => import("@/components/calc-articles/civil-servant-net-pay")),
  "/calc/daily-pay": dynamic(() => import("@/components/calc-articles/daily-pay")),
  "/calc/dependent-check": dynamic(() => import("@/components/calc-articles/dependent-check")),
  "/calc/earned-income-tax-quick": dynamic(() => import("@/components/calc-articles/earned-income-tax-quick")),
  "/calc/employee-cost-quick": dynamic(() => import("@/components/calc-articles/employee-cost-quick")),
  "/calc/freelancer-yearly-quick": dynamic(() => import("@/components/calc-articles/freelancer-yearly-quick")),
  "/calc/hd-hyundai-bonus": dynamic(() => import("@/components/calc-articles/hd-hyundai-bonus")),
  "/calc/holiday-bonus": dynamic(() => import("@/components/calc-articles/holiday-bonus")),
  "/calc/hourly-to-yearly": dynamic(() => import("@/components/calc-articles/hourly-to-yearly")),
  "/calc/january-bonus": dynamic(() => import("@/components/calc-articles/january-bonus")),
  "/calc/night-shift-pay-quick": dynamic(() => import("@/components/calc-articles/night-shift-pay-quick")),
  "/calc/overtime-pay-quick": dynamic(() => import("@/components/calc-articles/overtime-pay-quick")),
  "/calc/samsung-bonus": dynamic(() => import("@/components/calc-articles/samsung-bonus")),
  "/calc/severance-pay-quick": dynamic(() => import("@/components/calc-articles/severance-pay-quick")),
  "/calc/sk-hynix-bonus": dynamic(() => import("@/components/calc-articles/sk-hynix-bonus")),
  "/calc/smb-income-tax-break": dynamic(() => import("@/components/calc-articles/smb-income-tax-break")),
  "/calc/unpaid-leave-budget": dynamic(() => import("@/components/calc-articles/unpaid-leave-budget")),
  "/calc/weekend-pay-quick": dynamic(() => import("@/components/calc-articles/weekend-pay-quick")),
};

/** 글 바로 앞에서 방문자에게 묻는 것 */
export const CALC_ASKS: Readonly<Record<string, ComponentType>> = {
  "/calc/samsung-bonus": dynamic(() => import("@/components/vote/OpiVote")),
};

export default function CalcArticle() {
  const pathname = usePathname();
  const path = pathname && pathname.length > 1 ? pathname.replace(/\/+$/, "") : "";
  const Article = CALC_ARTICLES[path], Ask = CALC_ASKS[path];
  return Article ? <>{Ask && <Ask />}<Article /></> : null;
}
