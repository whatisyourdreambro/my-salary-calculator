// 직원이 국민연금과 고용보험 대신 사학연금에 드는 대학병원의 회사 쪽 — 마지막 광고 아래 한 문단(CompanyPayExtra). 2027-01-02
// 회사 쪽의 세후 금액은 모두 국민연금으로 셈해 이 병원들은 신입 기준으로 한 달에 11만원쯤 많게 나온다. 광고 위의 숫자를 바꾸면 그 금액이 잇는
// 연봉 실수령액 쪽(/salary/…)과 어긋나므로, 아래에 그 병원의 연금으로 셈한 금액과 까닭을 적는다.
// 근거를 직접 확인한 곳만 둔다: 서울대병원은 사립학교교직원 연금법 제60조의4 제6항, 세브란스는 데일리메디 2025-10-01("사학연금을 적용받는 기관").
// 고용보험이 없는 까닭은 고용보험법 제10조 제1항 제4호, 본인 몫 9% 는 사립학교교직원 연금법 제44조 제4항. 서버에서만 쓴다.
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import type { CompanyPayBelow } from "@/data/companyPay";
import { companySalaryTableRow } from "@/data/publicEntryPay";
import { jobPayMonthlyNet } from "@/lib/jobPayNet";
import type { CompanyProfile } from "@/types/company";

const LAW = { label: "사립학교교직원 연금법", url: "https://www.law.go.kr/법령/사립학교교직원연금법" };

const SCHOOL_PENSION: Readonly<Record<string, CompanyPayBelow["sources"]>> = {
  "seoul-national-university-hospital": [{ ...LAW, label: "사립학교교직원 연금법 제60조의4" }],
  "severance-hospital": [LAW, { label: "데일리메디 2025-10-01", url: "https://www.dailymedi.com/news/news_view.php?wr_id=929532" }],
};

const RANKS = [["entry", "신입"], ["junior", "주니어(3~5년차)"], ["senior", "시니어(6~10년차)"]] as const;

/** 세전 연봉(원) → 사학연금 가입자의 세후 월급(만원). 회사 쪽의 다른 금액과 같은 조건: 본인 1명, 비과세 월 20만원 */
export const schoolPensionNet = (annualWon: number) => jobPayMonthlyNet(annualWon / 10_000, { fund: "civil", mealIncluded: true }, 200_000);

export function schoolPensionExtra(company: CompanyProfile): CompanyPayBelow | undefined {
  const sources = SCHOOL_PENSION[company.id];
  if (!sources) return undefined;
  const nets = RANKS.map(([rank, label]) => `${label} 약 ${schoolPensionNet(companySalaryTableRow(company, rank).total).toLocaleString("ko-KR")}만원`).join(", ");
  return {
    title: "사학연금으로 계산한 세후 월급",
    text: `이 쪽의 세후 금액은 국민연금과 고용보험에 든 회사원 기준입니다. 이 병원 직원은 그 대신 본인이 9%를 내는 사학연금에 들어 실제로 받는 돈이 더 적습니다. 사학연금으로 계산하면 세후 월급은 ${nets}입니다(${CURRENT_RATES_YEAR}년 요율, 본인 1명, 비과세 월 20만원).`,
    sources,
  };
}
