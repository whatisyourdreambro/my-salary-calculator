// 이직 오퍼 비교 — 넣는 대로 보이는 답 (2026-12-28). 화면은 src/components/SalaryComparator.tsx.
// 금액은 모두 offerComparison.ts 의 compareOffers 가 셈한 값이다. 여기에는 계산식이 없다 — 어느 칸이 비었는지, 누가 앞섰는지만 본다.
import { compareOffers, type OfferComparison, type OfferInput, type OfferResult, type OfferSettings } from "@/lib/offerComparison";
import { formatManwonKorean } from "@/lib/manwonFormat";

export interface LiveOffers {
  /** 오퍼 차례대로 — 연봉을 아직 넣지 않았거나 셀 수 없는 오퍼는 null */
  rows: readonly (OfferResult | null)[];
  /** 모든 오퍼를 셀 수 있을 때 — 자세한 비교 */
  comparison: OfferComparison | null;
  /** 연봉을 넣었는데 셀 수 없는 까닭(가족 수가 어긋남, 비과세액이 연봉보다 큼 …) */
  problem: string | null;
}

/** 화면에 적힌 이름 — 비워 두었으면 차례 */
export const offerName = (offers: readonly OfferInput[], id: number) => {
  const index = offers.findIndex((offer) => offer.id === id);
  return offers[index]?.companyName.trim() || `오퍼 ${index + 1}`;
};

const filled = (offer: OfferInput) => Number(offer.salary.replace(/,/g, "")) > 0;

/** 아직 연봉을 넣지 않은 첫 오퍼의 차례. 다 넣었으면 -1 */
export const firstEmpty = (offers: readonly OfferInput[]) => offers.findIndex((offer) => !filled(offer));

export function liveOffers(offers: OfferInput[], settings: OfferSettings): LiveOffers {
  let problem: string | null = null;
  const rows = offers.map((offer) => {
    if (!filled(offer)) return null;
    // 하나만 넣었을 때도 같은 엔진의 값을 보인다 — 같은 오퍼를 두 번 넣고 하나를 읽는다
    const one = compareOffers([offer, { ...offer, id: -1 }], settings);
    if (one.ok) return one.comparison.results.find((result) => result.id === offer.id) ?? null;
    problem ??= one.error.replace(/^1번째 오퍼/, offerName(offers, offer.id));
    return null;
  });
  if (rows.some((row) => !row)) return { rows, comparison: null, problem };
  const all = compareOffers(offers, settings);
  return all.ok ? { rows, comparison: all.comparison, problem: null } : { rows, comparison: null, problem: all.error };
}

/** 가장 많이 받는 오퍼와 그다음 오퍼의 차이(원) — 같으면 lead 는 null */
export function leadOf(rows: LiveOffers["rows"]): { lead: OfferResult | null; month: number; year: number; gross: number } | null {
  const [first, second] = rows.filter((row): row is OfferResult => !!row).sort((a, b) => b.monthlyNet - a.monthlyNet);
  if (!first || !second) return null;
  const month = first.monthlyNet - second.monthlyNet;
  return { lead: month ? first : null, month, year: first.annualNet - second.annualNet, gross: first.totalAnnual - second.totalAnnual };
}

/** 세전 차이와 세후 차이를 한 줄로. 만원이 안 되는 차이는 적지 않는다 */
export function gapWords({ year, gross }: { year: number; gross: number }): string {
  const [net, before] = [Math.round(Math.abs(year) / 10_000), Math.round(Math.abs(gross) / 10_000)];
  if (!net) return "세금과 4대보험을 뺀 예상 금액이에요.";
  // 세전이 같거나 적은데 더 받는 일은 이 모델에 없지만(같은 조건), 생겨도 틀린 말을 하지 않는다
  if (!before || Math.sign(year) !== Math.sign(gross)) return `1년이면 ${formatManwonKorean(net)} 차이예요.`;
  return `1년이면 세전 ${formatManwonKorean(before)}, 세후 ${formatManwonKorean(net)} 차이예요.`;
}
