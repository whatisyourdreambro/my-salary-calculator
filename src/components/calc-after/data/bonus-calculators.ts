import type { CalcAfterAdsFacts, CalcAfterAdsLinkItem } from "../LinksView";
import { PAYOUT_REPORT } from "./shared";

// RL-32(10월 CB-16 de37928ad·605fdc4ae, SJ-02·SE-06 c40f74d43·7604b9581) — 성과급 계산기 8쪽에서 전망·비교 가이드와 실지급률 리포트로.
// 성과급 사실은 2026-11-18 다시 읽은 보도만, 문장 안에 '(매체 보도 기준)'. 문장(before)은 사이트 전체에서 모두 다르다(테스트).
// 10월 S18 의 허브 → /calc/bonus-home-plan 줄은 TopicNextSteps 가 이미 같은 목적지를 링크해 다시 싣지 않는다(triage S4 T06b-S18 obsolete).
export const links: readonly CalcAfterAdsLinkItem[] = [
  {
    before: "은행·보험·조선까지 54곳이 가장 최근에 준 날과 비율, 세후 금액은 ",
    ...PAYOUT_REPORT,
    after: " 표에서 확인할 수 있습니다.",
  },
];

// 값의 기준: opiData.ts(삼성전자 OPI), sk-hynix-bonus/psData.ts(PS), 각 회사 계산기 FAQ — 시험 y27AfterAdsFacts 가 대조한다
export const facts: CalcAfterAdsFacts = {
  title: "2026년 1~3월에 성과급을 받은 날",
  columns: ["회사·성과급", "지급일", "지급률(2025년 실적분)"],
  rows: [
    ["삼성전자 OPI", "2026년 1월 30일", "연봉의 47%(DS)·50%(MX)"],
    ["삼성디스플레이 OPI", "2026년 1월 30일", "연봉의 36%"],
    ["삼성바이오로직스 OPI", "2026년 1월 30일", "연봉의 50%"],
    ["SK하이닉스 하반기 PI", "2026년 1월 30일", "기본급의 150%"],
    ["SK하이닉스 PS", "2026년 2월 5일", "기본급의 2,964% 가운데 80%"],
    ["LG에너지솔루션", "2026년 2월 6일", "기본급의 75%"],
    ["LG이노텍", "2026년 2월 6일", "기본급의 325~523%"],
    ["LG전자", "2026년 2월 10일", "기본급의 47~539%"],
    ["한화에어로스페이스", "2026년 2월 13일", "월 기본급의 494.8~725%"],
    ["LG유플러스", "2026년 2월 13일", "기본급의 429%"],
    ["KB국민은행", "2026년 2월", "기준임금의 300%"],
    ["대한항공", "2026년 3월 26일 주총 뒤", "월 기본급의 평균 393%"],
  ],
  note: "언론 보도 기준입니다. 2027년 날짜와 비율은 회사별 발표가 보도되면 갱신합니다.",
  source: {
    label: "뉴시스 2026년 2월 4일(SK하이닉스 PS) — 나머지 기사는 아래 표의 링크",
    url: "https://www.newsis.com/view/NISX20260204_0003502924",
  },
};
