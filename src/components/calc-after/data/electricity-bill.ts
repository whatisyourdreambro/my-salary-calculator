import type { CalcAfterAdsFacts } from "../LinksView";

// RL-30 CS-27 ① — 계산기 compute(batch2.ts electricity-bill)와 같은 값. 한전 사이버지점 요금표·법제처 생활법령(2026-10-15 기준) 2026-11-18 대조
export const facts: CalcAfterAdsFacts = {
  title: "주택용 전력(저압) 누진 요금표",
  columns: ["월 사용량", "기본요금(원/호)", "전력량요금(원/kWh)"],
  rows: [
    ["200kWh 이하", "910", "120.0"],
    ["201~400kWh", "1,600", "214.6"],
    ["400kWh 초과", "7,300", "307.3"],
  ],
  note: "부가가치세 10%와 전력산업기반기금(전기요금의 2.7%)이 더해집니다. 기후환경요금·연료비조정요금은 별도이고, 7~8월은 누진 구간을 300kWh·450kWh로 넓힌 하계 요금이 따로 적용됩니다.",
  source: {
    label: "법제처 찾기쉬운 생활법령정보 — 주택용 전기요금(2026년 10월 15일 기준)",
    url: "https://easylaw.go.kr/CSP/CnpClsMain.laf?popMenu=ov&csmSeq=1008&ccfNo=2&cciNo=1&cnpClsNo=1",
  },
};
