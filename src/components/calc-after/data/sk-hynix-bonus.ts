import type { CalcAfterAdsFacts, CalcAfterAdsLinkItem } from "../LinksView";
import { PAYOUT_REPORT } from "./shared";

export const links: readonly CalcAfterAdsLinkItem[] = [
  {
    before: "2026년 실적분 PS를 영업이익으로 가늠해 보려면 ",
    href: "/guides/sk-hynix-ps-forecast-2027",
    label: "SK하이닉스 PS 2027 전망 — 영업이익 10%",
    after: "를 참고하세요(전망은 보도 기반이며 확정이 아닙니다).",
  },
  {
    // SBS Biz 2026-02-04(기본급 2,964%, 5일 지급)·2026-09-16(당해 현금 50%·자사주 30%, 1·2년 뒤 자사주 10%씩), MTN 2026-09-16(내년 지급분부터)
    // — 값은 psData(PS_HISTORY 2025·AGREEMENT_2026.newSplit)와 같다
    before:
      "2025년 실적분 PS는 기본급의 2,964%(2026년 2월 5일 지급)였고, 2026년 실적분부터는 현금 50%·자사주 30%에 1·2년 뒤 자사주 10%씩입니다(SBS Biz·MTN 보도 기준). 연도별 지급률은 ",
    href: "/guides/sk-hynix-ps-history-2026-prospect",
    label: "SK하이닉스 PS 연도별 지급률과 2026 지급 방식",
    after: "에서 볼 수 있습니다.",
  },
  {
    before: "PS 일부를 퇴직연금에 넣을 때와 현금으로 받을 때 남는 돈은 ",
    href: "/calc/bonus-dc-pension",
    label: "성과급 퇴직연금(DC) 계산기",
    after: "에서 비교할 수 있습니다.",
  },
  {
    before: "SK하이닉스 PS처럼 기본급 대비 %로 주는 회사와 연봉 대비 %로 주는 회사를 기준별로 나눠 모은 대기업별 실지급률은 ",
    ...PAYOUT_REPORT,
    after: "에서 확인하세요.",
  },
  // RL-38(10월 c40f74d43 SK③, 7604b9581 이 보류) — 대상 가이드의 증권거래세 0.20% 정정(GUIDESB)과 같은 묶음에서만 싣는다.
  // 파이낸셜뉴스 2026-10-07(삼성 세후 자사주)·SBS Biz 2026-09-16(SK PS 현금 50%·자사주 30%·이연 자사주)
  {
    before: "삼성전자는 특별경영성과급을 세금·보험료를 뗀 뒤 자사주로, SK하이닉스는 PS를 현금과 자사주로 나눠 줍니다(파이낸셜뉴스·SBS Biz 보도 기준). 두 회사의 주식 성과급 구조 차이는 ",
    href: "/guides/samsung-vs-sk-hynix-stock-bonus-2026",
    label: "삼성전자 vs SK하이닉스 자사주 성과급 비교",
    after: "에서 볼 수 있습니다.",
  },
];

export const facts: CalcAfterAdsFacts = {
  title: "SK하이닉스 2026년 분기별 영업이익(연결, DART 공시)",
  columns: ["기간", "영업이익(연결)", "구분"],
  rows: [
    ["2026년 1분기", "37.6조원", "확정(1분기보고서)"],
    ["2026년 2분기", "60.5조원", "확정(반기-1분기)"],
    ["2026년 3분기", "83.3조원", "확정(누적-반기)"],
    ["2026년 1~3분기 누적", "181.5조원", "확정(3분기보고서)"],
  ],
  note: "1분기는 분기보고서(2026-05-15 접수), 2분기는 반기보고서(2026-08-14 접수)에서 계산했고, 0.1조원 단위 반올림이라 세 분기 합이 1~3분기 누적과 0.1조원 다를 수 있습니다. 계산기 영업이익 칸에는 연간 합계를 넣습니다.",
  source: {
    label: "금융감독원 DART — SK하이닉스 분기보고서(2026.09, 2026-11-16 접수)",
    url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261116001715",
  },
};
