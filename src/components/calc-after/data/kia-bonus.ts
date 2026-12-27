import type { CalcAfterAdsLinkItem } from "../LinksView";
import { LG_HYUNDAI_POSCO_GUIDE, PAYOUT_REPORT } from "./shared";

export const links: readonly CalcAfterAdsLinkItem[] = [
  // MTN 2026-08-28: 기아 2026 임단협 가결 — 경영성과금 300%+400만원·품질향상 격려금 100%+470만원·기념 격려금 400만원, 자사주 47주
  { before: "기아 2026년 임단협 성과금 400%+1,270만원·자사주 47주(MTN 보도 기준)를 현대차·LG·포스코와 비교하려면 ", ...LG_HYUNDAI_POSCO_GUIDE },
  {
    before: "기아처럼 월 기본급 %에 정액을 더해 주는 회사와 연봉 %로 주는 회사를 나눠 모은 실지급률 표는 ",
    ...PAYOUT_REPORT,
    after: " 리포트에 있습니다.",
  },
];
