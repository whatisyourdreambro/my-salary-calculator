import type { CalcAfterAdsLinkItem } from "../LinksView";

export const links: readonly CalcAfterAdsLinkItem[] = [
  {
    // 지방세법 제23조 제1호: 취득을 원인으로 하는 등기는 등록면허세의 '등록'에서 빠진다(취득세로 과세)
    before: "매매·증여·상속으로 소유권을 넘기는 등기는 등록면허세가 아니라 취득세로 한 번에 냅니다. 주택 수·면적별 세율은 ",
    href: "/tools/real-estate/acquisition-tax",
    label: "취득세 계산기",
    after: "에서 계산하세요.",
  },
];
