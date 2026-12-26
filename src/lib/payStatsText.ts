// src/lib/payStatsText.ts
//
// 규모·직급·학력·일의 종류별 연봉 네 쪽의 표 칸 (숫자 정본: src/data/payStats2026.ts, 2026-12-26).
// 세후 월급은 사이트 계산 엔진의 현행 요율(CURRENT_RATES_YEAR)로 셈한다 — 1월 1일 빌드부터 저절로 새 요율이 된다. 글에 세후 금액을 숫자로 적지 않는다.
// 서버 전용 — 요율표가 든 계산 엔진을 싣고 있어 클라이언트 컴포넌트에서 가져오지 않는다.
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { formatManwonKorean, formatManwonShort } from "@/lib/manwonFormat";
import { getMonthlyNetEstimateManwon } from "@/lib/salaryMetadataEstimate";

/** 만원 → "4,135만원", "1억 133만원" */
export const won = formatManwonKorean;
/** 좁은 칸의 1억 이상 금액 → "1.45억원" */
export const wonShort = formatManwonShort;

/** 세전 연봉(만원)의 세후 월급 → "303만원" */
export const netMonth = (annualManwon: number) => formatManwonKorean(getMonthlyNetEstimateManwon(annualManwon));

/** 세후 월급을 셈한 조건 — 쪽마다 한 번 적는다 */
export const NET_BASIS = `${CURRENT_RATES_YEAR}년 요율, 본인 1명, 비과세 식대 월 20만원`;

/** 글(가이드) 표의 줄 — 첫 칸은 이름, 나머지는 적힌 그대로 */
export const row = (...cells: readonly (string | number)[]) => `<tr>${cells.map((cell) => `<td>${cell}</td>`).join("")}</tr>`;

/** 표에서 먼저 읽을 금액 */
export const strong = (text: string) => `<strong>${text}</strong>`;
/** 이름이 긴 표의 금액 — 360px 부터 "1억 / 2,531만원"으로 나뉘지 않게 */
export const oneLine = (text: string) => `<strong class="min-[360px]:whitespace-nowrap">${text}</strong>`;

/** 금액과 그 세후 월급 — 휴대폰에서는 두 줄, 640px 부터 한 줄 */
const withNet = (amount: string, annualManwon: number, br = '<br class="sm:hidden">') =>
  `${strong(amount)} ${br}<span class="text-xs">세후 ${netMonth(annualManwon).replace(/원$/, "")}</span>`;

/** 연봉 칸 — "3,504만원 · 세후 260만" */
export const annualCell = (manwon: number) => withNet(won(manwon), manwon);

/** 이름이 긴 표의 연봉 칸 — 360px 부터 "1억 / 6,255만원"으로 나뉘지 않게 */
export const annualCellOneLine = (manwon: number) => annualCell(manwon).replace(strong(won(manwon)), oneLine(won(manwon)));

/** 금액이 세 칸인 본문 표의 연봉 칸 — 어느 폭에서나 두 줄. 1024px 부터 글 양옆에 단이 생겨, 한 줄이면 "세후 280 / 만"으로 갈라진다 */
export const annualCellStacked = (manwon: number) => withNet(won(manwon), manwon, "<br>");

/** 월급 칸 — "562만원 · 세후 466만" */
export const monthCell = (manwon: number) => withNet(won(manwon), manwon * 12);

/** 좁은 칸의 연봉 — 단위(만원)를 표 머리에 적은 표에서 쓴다. "3,944 · 세후 290" */
export const bareCell = (manwon: number) =>
  `${strong(manwon.toLocaleString("ko-KR"))} <br class="sm:hidden"><span class="text-xs">세후 ${getMonthlyNetEstimateManwon(manwon).toLocaleString("ko-KR")}</span>`;

/** 정부의 네 단계(실무 지원자·실무 담당자·실무 전문가·팀·부서관리자)에 붙인 흔한 직급 이름 — 우리 풀이라고 글에 밝힌다 */
export const GRADE_NAMES = ["사원급", "대리급", "과장·차장급", "부장급"] as const;

/** 생산직 평균을 공시한 회사 가운데 본문 표에 싣는 줄 수 — 나머지는 광고 아래 보강에 있다 */
export const PRODUCTION_ROWS = 6;

/** 좁은 화면에서 낱말 가운데가 끊기지 않게 나눌 곳을 정해 둔 긴 회사 이름 */
const SOFT_BREAKS: Readonly<Record<string, string>> = {
  한국항공우주산업: "한국항공<wbr>우주산업",
  "LIG D&A(옛 LIG넥스원)": "LIG D&amp;A<wbr>(옛&nbsp;LIG넥스원)",
  원익머트리얼즈: "원익<wbr>머트리얼즈",
  케이피항공산업: "케이피<wbr>항공산업",
  동우팜투테이블: "동우팜<wbr>투테이블",
  한국타이어앤테크놀로지: "한국타이어앤<wbr>테크놀로지",
  LG에너지솔루션: "LG에너지<wbr>솔루션",
  삼성바이오로직스: "삼성<wbr>바이오로직스",
  두산에너빌리티: "두산<wbr>에너빌리티",
};

/** 회사 이름 — 사이트에 쪽이 있으면 링크를 건다 */
export const companyLink = (name: string, href: string | null) => {
  const label = SOFT_BREAKS[name] ?? name;
  return href ? `<a href="${href}">${label}</a>` : label;
};
