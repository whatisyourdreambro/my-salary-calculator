// src/app/calc/naver-bonus/data.ts
//
// 네이버 성과급 계산기 데이터 모듈 — Client.tsx 에 인라인이던 상수를 분리한
// 순수 데이터 소스(sk-hynix-bonus/psData.ts 와 같은 패턴). 2026-09-05 10배 계획 L13b ①.
// 값·주석은 Client.tsx 원본 그대로 옮겼다(동작 무변경). 수치 출처는 page.tsx 푸터의
// 출처 표기와 src/data/bonusData.ts(calcSlug "naver-bonus") 프로필을 따른다.
//
// 갱신 규칙: 새 지급률 보도 시 여기만 고치고, ① 같은 폴더 data.test.ts 의 동결값
// ② bonusData.ts 프로필 ③ page.tsx 출처 문구를 함께 갱신한 뒤
// `node scripts/verify-bonus-data.mjs`(Client.tsx + data.ts 합산 스캔) 로 정합 확인.

// 2026-12-25: 버튼을 보도된 평가 등급으로 바꿨다. 2025년분(2026년 설 연휴쯤 지급) 최소 지급률은
//   B 9.6% · A(평균 등급) 16% · Aa 20.8% · Ss 25.6% · Sss 40% — 뉴스1 2026-03-10 https://v.daum.net/v/20260310060236913
//   버튼 값은 정수로 반올림했다(9.6 → 10, 25.6 → 26). 새 지급률 보도(보통 1~3월)가 나오면 여기와 page.tsx 를 함께 고친다.
export const PI_SCENARIOS = [
  { value: 10, label: "10% (B)" },
  { value: 16, label: "16% (A)" },
  { value: 26, label: "26% (Ss)" },
  { value: 40, label: "40% (Sss)" },
] as const;

/** 처음 선택된 지급률 — 평균 등급 A */
export const DEFAULT_PI_PERCENT = 16;
export const DEFAULT_SALARY_MANWON = 8000; // 입력 예시값(기본 연봉 평균은 공시되지 않는다)
export const DEFAULT_NAVER_STOCK = 160_000; // 2026-12-24 종가 158,500원 https://news.jkn.co.kr/post/1193211
export const DEFAULT_RSU_SHARES = 50; // 일반 직원 RSU 가정
