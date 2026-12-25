// src/data/publicEntryPay.ts
//
// 공공기관 공식 신입 초임 — 알리오(공공기관 경영정보 공개시스템) '직원 평균보수' 공시(reportFormRootNo=2060)의
// '2. 신입사원 초임' 표 원문 값(천원 단위 그대로 원으로). 추정 금지 — 공시 원문 값만 적는다.
//
// 쓰는 곳(COMPANY-05): 직급별 연봉표(CompanySalaryTable) 신입 행과 회사 연봉 FAQ 의 신입 금액.
// 산업은행·기업은행의 <title>·meta·요약 카드(신입 총보상 추정)와 모든 회사의 순위·비교는 salary.entry 자체 추정 그대로 둔다.
// publicPay.ts 에 급여 공시 전체를 옮긴 39곳은 제목·설명·요약 카드의 신입 금액도 이 초임을 쓴다(2026-12-25).
// 처음 대상: 같은 레코드의 추정 신입(기본급+평균 인센티브)이 이 초임보다 23~53% 높던 9곳과, 본문에 초임을 적은 근로복지공단(13%)·기업은행(3%).
//
// 원문 확인: 2026-10-06 각 기관 itemReportTerm.do?apbaId=…&reportFormRootNo=2060 의 2026년 1분기 공시
// (기준일 2025-12-31) doc.html 표를 직접 읽었다(산업은행·국민건강보험공단·기업은행은 2026-12-25). 회사 레코드 disclosed.note·careerLevels 나
// companyPay 사실에 적힌 초임 값과 같다.
// 갱신: 매년 4월 알리오 결산 공시 뒤 — 표의 '2025년 결산'·'2026년 예산' 열이 한 해씩 밀린다.
// ⚠️ 회사 데이터·DART 배열을 여기서 import 하지 않는다(타입만) — sitemap·RSS·메타 경로에도 실릴 수 있다.

import type { CompanyProfile, JobLevel } from "@/types/company";
import { entryIncludesBonus, getPublicPay, PUBLIC_PAY_IDS } from "./publicPay";

export interface OfficialEntryPay {
  /** 알리오 기관 코드(apbaId) — 출처 인용 */
  apbaId: string;
  /** 공시 제출일 */
  submittedOn: string;
  /** 결산 사업연도 */
  fiscalYear: string;
  /** 초임 합계(원) — 표의 '합계' 행, 결산 */
  totalWon: number;
  /** 기본급(원) — 표의 '기본급' 행, 결산 */
  baseWon: number;
  /** 성과상여금 + 경영평가 성과급(원), 결산 — 없으면 0 */
  bonusWon: number;
  /** 다음 연도 예산 기준 초임 합계(원)와 그 연도 */
  budgetYear: string;
  budgetWon: number;
  /** 국책은행 세 곳과 한국투자공사 — '경영평가 성과급' 칸을 해마다 비우고 성과급을 모두 '성과상여금' 칸에 적는다. '경영평가 성과급 제외'라고 쓰지 않는다 */
  bonusCoversAppraisal?: boolean;
}

const entry = (
  apbaId: string,
  submittedOn: string,
  totalWon: number,
  baseWon: number,
  bonusWon: number,
  budgetWon: number
): OfficialEntryPay => ({ apbaId, submittedOn, fiscalYear: "2025", totalWon, baseWon, bonusWon, budgetYear: "2026", budgetWon });

/** 회사 id → 알리오 2025년 결산 신입사원 초임 */
export const officialEntryPayById: ReadonlyMap<string, OfficialEntryPay> = new Map([
  // 한국철도공사: 기본급 27,748 + 고정수당 7,199 + 실적수당 3,424 + 급여성 복리후생비 800 = 39,171천원, 성과급 없음
  ["korail", entry("C0268", "2026-04-13", 39_171_000, 27_748_000, 0, 40_512_000)],
  // 인천국제공항공사: 기본급 43,595 + 고정수당 5,285 = 48,880천원, 성과급 없음
  ["incheon-airport", entry("C0105", "2026-04-13", 48_880_000, 43_595_000, 0, 50_406_000)],
  // 한국토지주택공사: 기본급 40,035 + 실적수당 1,149 = 41,184천원, 성과급 없음
  ["lh", entry("C0396", "2026-04-15", 41_184_000, 40_035_000, 0, 42_184_000)],
  // 한국수자원공사: 기본급 37,313 + 고정수당 246 + 실적수당 334 + 성과상여금 3,816 + 기타 5 = 41,714천원, 경영평가 성과급 없음
  ["k-water", entry("C0221", "2026-04-10", 41_714_000, 37_313_000, 3_816_000, 41_948_000)],
  // 한국수력원자력: 기본급 32,868 + 고정수당 10,776 + 실적수당 766 = 44,410천원, 성과급 없음
  ["khnp", entry("C0220", "2026-04-08", 44_410_000, 32_868_000, 0, 45_964_000)],
  // 국민연금공단(대졸 6급갑 1호봉): 기본급 25,152 + 고정수당 12,081 + 실적수당 3,113 + 급여성 복리후생비 700 = 41,046천원, 성과급 없음
  ["nps", entry("C0028", "2026-04-08", 41_046_000, 25_152_000, 0, 42_169_000)],
  // 한국도로공사: 기본급 35,868 + 고정수당 358 + 실적수당 145 + 급여성 복리후생비 16 + 성과상여금 5,982 = 42,369천원, 경영평가 성과급 없음
  ["korea-highway", entry("C0183", "2026-04-08", 42_369_000, 35_868_000, 5_982_000, 43_850_000)],
  // 한국산업은행: 기본급 30,451 + 고정수당 6,259 + 실적수당 1,294 + 급여성 복리후생비 600 + 성과상여금 16,219 + 기타 5 = 54,828천원, 경영평가 성과급 칸은 '-'
  ["kdb", { ...entry("C0210", "2026-04-13", 54_828_000, 30_451_000, 16_219_000, 56_745_000), bonusCoversAppraisal: true }],
  // 기업은행: 기본급 31,722 + 고정수당 15,861 + 실적수당 4,916 + 급여성 복리후생비 402 + 성과상여금 5,291 + 기타 10 = 58,202천원, 경영평가 성과급 칸은 '-'
  ["ibk", { ...entry("C0127", "2026-04-09", 58_202_000, 31_722_000, 5_291_000, 60_224_000), bonusCoversAppraisal: true }],
  // 국민건강보험공단: 기본급 29,928 + 고정수당 9,083 + 실적수당 3,648 + 급여성 복리후생비 550 = 43,209천원, 성과급 없음
  ["nhis", entry("C0026", "2026-04-14", 43_209_000, 29_928_000, 0, 44_451_000)],
  // 근로복지공단(2026-12-25 원문 확인): 기본급 26,200 + 고정수당 6,712 + 실적수당 3,176 + 급여성 복리후생비 550 = 36,638천원, 성과급 없음
  ["kcomwel", entry("C0035", "2026-04-06", 36_638_000, 26_200_000, 0, 37_742_000)],
  // 급여 공시 전체를 옮긴 39곳(publicPay.ts, 2026-12-25) — 같은 표에서 온 초임이라 여기 다시 적지 않는다. 위에 이미 있는 곳과는 값이 같다(시험이 견준다)
  ...PUBLIC_PAY_IDS.map((id): [string, OfficialEntryPay] => {
    const pay = getPublicPay(id)!;
    const row = entry(pay.apbaId, pay.submittedOn, pay.years[0][1] * 1000, pay.entryBase * 1000, entryIncludesBonus(pay) ? pay.entryBonus * 1000 : 0, pay.entryBudget * 1000);
    return [id, id === "exim-bank" || id === "kic" || id === "kdb" ? { ...row, bonusCoversAppraisal: true } : row];
  }),
]);

/** 공식 공시 신입 초임 — 있는 공공기관만, 없으면 null */
export function getOfficialEntryPay(company: { id?: string }): OfficialEntryPay | null {
  return (company.id ? officialEntryPayById.get(company.id) : undefined) ?? null;
}

/**
 * 직급별 연봉표(CompanySalaryTable) 한 행의 금액(원) — 표·링크 검사·테스트의 단일 소스.
 * 신입 행은 공식 초임이 있으면 그 값 — 다른 행처럼 기본급 칸에 수당을 넣어 두 칸의 합이 총액과 같다(종전에는 3~5년차 기본급이 두 배로 뛰어 보였다),
 * 그 밖은 자체 추정(기본급 + 평균 인센티브).
 */
export function companySalaryTableRow(
  company: Pick<CompanyProfile, "id" | "salary">,
  rank: JobLevel
): { base: number; incentive: number; total: number; official: OfficialEntryPay | null } {
  const official = rank === "entry" ? getOfficialEntryPay(company) : null;
  if (official) {
    return { base: official.totalWon - official.bonusWon, incentive: official.bonusWon, total: official.totalWon, official };
  }
  const comp = company.salary[rank];
  const incentive = comp.incentive.avgAmount || 0;
  return { base: comp.base, incentive, total: comp.base + incentive, official: null };
}
