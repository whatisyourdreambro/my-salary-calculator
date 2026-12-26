// 연봉 순위 화면의 짧은 글과 금액 다듬기 — 계산기·표·연봉 금액 쪽이 함께 쓴다(순수 함수).
import { formatManwonKorean } from "@/lib/manwonFormat";
import { MONTHLY_PAY_EDGES, topPercentInBrackets } from "@/lib/wageCurve";

/** 만원 칸에 원 단위로 적은 금액(50,000,000)도 알아듣는다 — 100억원 이상은 원으로 본다 */
export function typedManwon(text: string): number {
  const value = Number(text.replace(/,/g, ""));
  if (!Number.isFinite(value) || value <= 0) return 0;
  return value >= 1_000_000 ? Math.round(value / 10_000) : Math.round(value);
}

/** "근로자 100명 가운데 34명쯤이 더 많이 받습니다." — 1% 보다 위는 1,000명·1만 명으로 */
export function peopleAboveText(topPercent: number): string {
  const [crowd, count] = topPercent >= 1 ? ["100명", topPercent] : topPercent >= 0.1 ? ["1,000명", topPercent * 10] : ["1만 명", topPercent * 100];
  return `근로자 ${crowd} 가운데 ${Math.min(99, Math.max(1, Math.round(count)))}명쯤이 더 많이 받습니다.`;
}

/** 한 달 보수가 이 금액(만원)부터는 발표된 칸이 하나라 '상위 5% 안'처럼 적는다 */
export const TOP_BRACKET_FROM = MONTHLY_PAY_EDGES[MONTHLY_PAY_EDGES.length - 1];

/** 또래 안에서 상위 몇 % 인지(정수) — 월 1,000만원부터는 발표된 칸이 하나라 그 칸의 비중을 올린 값(그 안의 자리는 자료에 없다) */
export function peerTopPercent(shares: readonly number[], monthlyPay: number): number {
  const top = topPercentInBrackets(shares, monthlyPay);
  return Math.min(99, Math.max(1, monthlyPay >= TOP_BRACKET_FROM ? Math.ceil(top) : Math.round(top)));
}

/** "상위 약 33%" · 맨 위 칸이면 "상위 5% 안" */
export const peerPositionText = (shares: readonly number[], monthlyPay: number): string =>
  monthlyPay >= TOP_BRACKET_FROM ? `상위 ${peerTopPercent(shares, monthlyPay)}% 안` : `상위 약 ${peerTopPercent(shares, monthlyPay)}%`;

/** "126만원 많음" · "1,117만원 적음" · "같음" */
export function versus(mine: number, other: number): string {
  const gap = Math.round(mine - other);
  return gap === 0 ? "같음" : `${formatManwonKorean(Math.abs(gap))} ${gap > 0 ? "많음" : "적음"}`;
}

/**
 * 이 연봉(만원)에 가장 가까운 /salary 쪽 — 500만~1억은 50만원, 그 위 2억까지는 500만원 단위로 있다(sitemapGridAmounts).
 * 2억 1,000만원이 넘으면 가까운 쪽이 없어 null
 */
export function salaryPageAmount(manwon: number): number | null {
  if (manwon <= 10_000) return Math.max(500, Math.round(manwon / 50) * 50);
  return manwon > 21_000 ? null : Math.min(20_000, Math.round(manwon / 500) * 500);
}

/** 문장 속 "2억 1,200만원" 이 줄 끝에서 갈라지지 않게 */
export const unbroken = (text: string): string => text.replace(/억 (?=\d)/g, "억\u00a0");

/** "173만 5,725명" */
export function peopleKorean(people: number): string {
  if (people < 10_000) return `${people.toLocaleString("ko-KR")}명`;
  const rest = people % 10_000;
  return `${Math.floor(people / 10_000).toLocaleString("ko-KR")}만${rest > 0 ? ` ${rest.toLocaleString("ko-KR")}` : ""}명`;
}
