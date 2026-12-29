import type { CalcNewsNoteItem } from "../NewsView";
import type { CalcAfterAdsLinkItem } from "../LinksView";
import { LG_HYUNDAI_POSCO_GUIDE } from "./shared";

//   포스코: 파이낸셜뉴스 2026-11-28 https://www.fnnews.com/news/202611282044100922 (찬성 65.01%, 특별조정분 60만원은 620만원과 별도 항목).
export const news: CalcNewsNoteItem = {
  title: "2026년 임금협상 가결과 일시금 — 2026년 11월 28일 언론 보도 기준",
  points: [
    "파이낸셜뉴스 2026년 11월 28일 보도에 따르면 포스코의 2026년 임금협상안은 11월 28일 조합원 투표에서 찬성 65.01%로 가결됐고, 기본급은 2.6% 오릅니다.",
    "일시금은 목표달성 격려금 350만원, 타결 축하·노사화합 장려금 220만원, 지역사랑상품권 50만원을 더한 620만원이고, 특별조정분 60만원은 별도 항목입니다.",
    "이 일시금은 회사 실적에 따라 받는 PI·PS와 다른 돈이라 이 계산기 결과에는 들어 있지 않습니다.",
  ],
  href: "/salary-db/posco",
  label: "포스코 연봉 정보 보기",
  source: "출처: 파이낸셜뉴스 2026년 11월 28일 보도. 회사 공식 발표 자료가 아닙니다.",
};

export const links: readonly CalcAfterAdsLinkItem[] = [{ before: "포스코 성과급 구조를 현대차·기아·LG와 비교하려면 ", ...LG_HYUNDAI_POSCO_GUIDE }];
