import type { CalcAfterAdsLinkItem } from "../LinksView";
import { LG_HYUNDAI_POSCO_GUIDE } from "./shared";

// SBS Biz 2026-09-01: 현대차 2026 임협 가결 — 성과금 400%+1,270만원, 주식 15주
// 파이낸셜뉴스 2026-12-09: 노사가 8월에 합의한 경영성과급 퇴직연금 적립, 12월에 직원 선택을 조사(출처 주소는 /calc/bonus-dc-pension 의 article.ts)
export const links: readonly CalcAfterAdsLinkItem[] = [
  { before: "현대차 2026년 임금협상 성과금 400%+1,270만원(SBS Biz 보도 기준)을 기아·LG·포스코와 비교하려면 ", ...LG_HYUNDAI_POSCO_GUIDE },
  {
    before: "현대차 노사는 2026년 8월 성과급을 퇴직연금 계좌에 넣을 수 있게 하기로 합의했습니다(파이낸셜뉴스 보도 기준). 넣을 때와 현금으로 받을 때 남는 돈은 ",
    href: "/calc/bonus-dc-pension",
    label: "성과급 퇴직연금(DC) 계산기",
    after: "에서 견줄 수 있습니다.",
  },
];
