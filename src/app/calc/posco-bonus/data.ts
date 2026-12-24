// src/app/calc/posco-bonus/data.ts
//
// 포스코 성과급 계산기 데이터 모듈 — Client.tsx 에 인라인이던 상수를 분리한
// 순수 데이터 소스(sk-hynix-bonus/psData.ts 와 같은 패턴). 2026-09-05 10배 계획 L13b ①.
// 값·주석은 Client.tsx 원본 그대로 옮겼다(동작 무변경). 수치 출처는 page.tsx 푸터의
// 출처 표기와 src/data/bonusData.ts(calcSlug "posco-bonus") 프로필을 따른다.
//
// 갱신 규칙: 새 지급률 보도 시 여기만 고치고, ① 같은 폴더 data.test.ts 의 동결값
// ② bonusData.ts 프로필 ③ page.tsx 출처 문구를 함께 갱신한 뒤
// `node scripts/verify-bonus-data.mjs`(Client.tsx + data.ts 합산 스캔) 로 정합 확인.

// 2026-12-25 고침: 보도에서 확인되는 값은 '영업이익이 흑자면 경영성과급 최소 800%'(부산일보 2026-04-21
//   https://www.busan.com/view/busan/view.php?code=2026042111264238743 , 같은 내용 국민일보 2026-04-22)와
//   2021년(연결 영업이익 9.2조원) 12월 말 160%·2022년 1월 약 10%(아시아경제 2022-01-04
//   https://view.asiae.co.kr/article/2022010409382441674)뿐이다. 1,000% 는 800% 와 따로 받았다고 볼 때의 합(약 970%)을 어림한 값이고, 100%·400% 는 보도가 없는 가정값이라 그렇게 적는다.
//   종전에는 800% 가 '호황', 400% 가 '평년'·기본 선택이었고 발표 시점이 2025-04 로 잘못 적혀 있었다.
export const SCENARIOS = [
  { id: "deficit", label: "적자기 (100%)", percent: 100, hint: "가정값" },
  { id: "middle", label: "중간 (400%)", percent: 400, hint: "가정값" },
  { id: "profit", label: "흑자 (800%)", percent: 800, hint: "흑자 때 최소치 보도" },
  { id: "super", label: "슈퍼사이클 (1,000%)", percent: 1000, hint: "2021 영업익 9조 수준" },
] as const;

/** 처음 선택된 시나리오 — 흑자면 최소 800% 라는 보도값 */
export const DEFAULT_SCENARIO_ID: (typeof SCENARIOS)[number]["id"] = "profit";

export const DEFAULT_BASIC_MANWON = 450;
