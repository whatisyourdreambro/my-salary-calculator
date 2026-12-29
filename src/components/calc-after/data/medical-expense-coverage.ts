import type { CalcAfterAdsLinkItem } from "../LinksView";

export const links: readonly CalcAfterAdsLinkItem[] = [
  {
    // 국세청: 실손의료보험금 수령액은 그 원인이 된 연도의 의료비에서 뺀다
    before: "연말정산 의료비 세액공제에서는 실손보험금으로 돌려받은 금액을 빼고 계산합니다. 공제액은 ",
    href: "/medical-tax-credit-2026",
    label: "의료비 세액공제 계산기",
    after: "에서 확인하세요.",
  },
];
