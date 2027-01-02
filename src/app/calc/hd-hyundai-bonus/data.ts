// src/app/calc/hd-hyundai-bonus/data.ts
//
// HD현대중공업 성과급 계산기 데이터 모듈 — Client.tsx 에 인라인이던 상수를 분리한
// 순수 데이터 소스(sk-hynix-bonus/psData.ts 와 같은 패턴). 2026-09-05 10배 계획 L13b ①.
// 값·주석은 Client.tsx 원본 그대로 옮겼다(동작 무변경). 수치 출처는 page.tsx 푸터의
// 출처 표기와 src/data/bonusData.ts(calcSlug "hd-hyundai-bonus") 프로필을 따른다.
//
// 갱신 규칙: 새 지급률 보도 시 여기만 고치고, ① 같은 폴더 data.test.ts 의 동결값
// ② bonusData.ts 프로필 ③ page.tsx 출처 문구를 함께 갱신한 뒤
// `node scripts/verify-bonus-data.mjs`(Client.tsx + data.ts 합산 스캔) 로 정합 확인.

// HD현대중공업 시나리오 — 2026-12-25: 10월 27일 타결로 끝난 '노조 요구 1,400%' 를 빼고 보도된 지급률로 바꿨다.
//   2026년 연말: 비연봉제 763%, 12월 31일 지급, 연봉제는 2027년 2월 예정 — 아주경제 2026-12-30 https://www.ajunews.com/view/20261223102706700 ,
//     디지털데일리 2026-12-30 https://www.ddaily.co.kr/page/view/2026123015594780071 (2027-01-02 확인)
//   2025년 연말: 합병 전 HD현대중공업 소속 638%(통합 600%대, HD현대미포 소속 559%), HD현대삼호 837% — 파이낸셜뉴스 2025-12-30
//     https://www.fnnews.com/news/202512301745275677
//   2026년 2월 추가분 뒤: HD현대중공업 600~800%, HD현대삼호 상한 1,000% — 대한경제 2026-02-09
//     https://www.dnews.co.kr/uhtml/view.jsp?idxno=202602091543476930292
//   2024년 연말 377%(2023년 251%): 해사신문 http://www.haesanews.com/news/articleView.html?idxno=130247 — 2026년분이 들어오며 단추에서 뺐다(글의 표에 있다)
export const SCENARIOS = [
  { id: "average", label: "2025 연말 (638%)", percent: 638, hint: "옛 미포는 559%" },
  { id: "current", label: "2026 연말 (763%)", percent: 763, hint: "비연봉제 지급률" },
  { id: "samho", label: "HD현대삼호 (1,000%)", percent: 1000, hint: "추가분 포함 상한" },
  { id: "extra", label: "추가분 포함 (800%)", percent: 800, hint: "2025년분 상단" },
] as const;

// 월 기본급과 연봉 — 상여금과 수당이 기본급 밖에 있어 고정연봉은 기본급의 약 28배다(회사 페이지 표와 같은 비율, src/data/krCompanies_Batch4.ts).
//   회사 보고서의 2025년 비관리직 고정연봉 6,300만원·총급여 8,700만원에서 되짚은 월 기본급은 약 240만원이다. 종전 기본값 450만원·18배는 근거가 없었다(2026-12-25).
export const DEFAULT_BASIC_MANWON = 250;
export const ANNUAL_PER_BASIC = 28;
