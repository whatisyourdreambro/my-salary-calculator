import type { CalcAfterAdsLinkItem } from "../LinksView";

export const links: readonly CalcAfterAdsLinkItem[] = [
  {
    // 고용노동부 고시 제2026-60호(2026-08-05): 2027년 시간급 10,700원, 월 209시간 기준 2,236,300원 — src/config/minimumWage.ts 와 같다
    before: "2027년 1월 1일부터 적용되는 최저임금은 시급 10,700원(월 2,236,300원, 고용노동부 고시)입니다. 월급·연봉 환산은 ",
    href: "/minimum-wage-2027",
    label: "2027 최저임금 환산표",
    after: "에서 바로 볼 수 있습니다.",
  },
];
