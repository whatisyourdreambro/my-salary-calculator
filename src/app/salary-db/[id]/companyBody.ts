// 회사 상세 본문(CompanyDetailClient)에 넘길 값 — 서버에서만 부른다 (2026-12-27).
// 세액 계산(간이세액표)과 분류 보정표는 여기서 끝내고 방문자에게는 결과만 보낸다. 그래서 본문 쪽은 이 파일에서 타입만 가져간다.
// 본문의 마크업은 클라이언트 컴포넌트에 둔다: 서버 컴포넌트로 두면 같은 마크업이 회사 쪽마다 스트림에 한 번 더 실린다(verify:payload 상한 +5.9%).
import { companyBonusCard, type BonusCard } from "@/lib/companyBonusCard";
import { displayTierBadge } from "@/lib/companyDisplayTier";
import { salaryReportHref } from "@/lib/salaryRedirect";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import type { CompanyProfile, JobLevel } from "@/types/company";
import type { LadderStep } from "./SalaryLadder";

/** 본문이 쓰는 칸만 */
export type BodyCompany = Pick<CompanyProfile, "id" | "name" | "description" | "incentiveCard"> & {
  salary: Pick<CompanyProfile["salary"], "entry">;
  workLife: Pick<CompanyProfile["workLife"], "weeklyHours" | "remoteWork">;
  culture: Pick<CompanyProfile["culture"], "score" | "keywords" | "pros" | "cons">;
  benefits: Pick<CompanyProfile["benefits"][number], "title" | "description">[];
};

export interface BodyNumbers {
  /** 제목 옆 분류 배지 */
  tier: string;
  /** 공시된 직원 평균 연봉(만원)과 그 기준 — 있는 회사만. 첫 화면의 둘째 칸 */
  average?: { manwon: number; basis: string };
  /** 마지막으로 준 성과급 — 제목에 '성과급'이 든 회사만. 첫 화면의 넷째 칸(그 밖의 회사는 종전 '인센티브 범위') */
  bonus?: BonusCard;
  /** 신입 총보상의 세후 월급(원) */
  monthlyNet: number;
  /** 직급 계단의 다섯 단 */
  ladder: LadderStep[];
}

/** 직급별 급여·공시·연혁·출처는 서버에 남긴다 — 표와 본문이 이미 HTML 로 그린다 */
export function bodyCompany({ id, name, description, incentiveCard, salary, workLife, culture, benefits }: CompanyProfile): BodyCompany {
  return {
    id,
    name,
    description,
    ...(incentiveCard ? { incentiveCard } : {}),
    salary: { entry: salary.entry },
    workLife: { weeklyHours: workLife.weeklyHours, remoteWork: workLife.remoteWork },
    culture: { score: culture.score, keywords: culture.keywords, pros: culture.pros, cons: culture.cons },
    benefits: benefits.map(({ title, description: text }) => ({ title, description: text })),
  };
}

// 히어로 배지 — 영문 enum(CONGLOMERATE 등) raw 노출 방지 한글 매핑
// (SalaryDbClient 의 TIER_LABEL 과 동일 규칙)
const TIER_LABEL_KO: Record<string, string> = {
  conglomerate: "대기업",
  unicorn: "유니콘",
  startup: "스타트업",
  foreign: "외국계",
  public: "공기업",
};

const LADDER_LEVELS: readonly { key: JobLevel; name: string; years: string }[] = [
  { key: "entry", name: "신입", years: "1~2년차" },
  { key: "junior", name: "주니어", years: "3~5년차" },
  { key: "senior", name: "시니어", years: "6~10년차" },
  { key: "lead", name: "리드", years: "11~15년차" },
  { key: "executive", name: "임원", years: "15년차 이상" },
];

/** 본인 1명, 비과세 식대 월 20만원 — 아래 연봉표의 월 실수령과 같은 엔진·같은 조건 */
const netOf = (won: number) => calculateSalary2026(won, 200_000, 1, 0).netPay;

/** publicEntry 는 급여 공시를 옮긴 공공기관의 알리오 공시 초임(원). base 는 성과급을 뺀 금액(수당 포함) */
export type PublicEntry = { base: number; total: number };

/** 직급 계단의 다섯 단 — 금액은 종전 그래프와 같은 식(기본급 + 성과급 평균) */
export function ladderSteps(company: CompanyProfile, publicEntry?: PublicEntry): LadderStep[] {
  return LADDER_LEVELS.map(({ key, name, years }) => {
    const pay = company.salary[key];
    const { base, total } = key === "entry" && publicEntry ? publicEntry : { base: pay.base, total: pay.base + (pay.incentive.avgAmount || 0) };
    const filed = (pay.filedPeople ?? 0) > 0;
    return {
      name,
      years: key === "entry" && publicEntry ? "첫해" : filed ? `미등기 ${pay.filedPeople!.toLocaleString("ko-KR")}명 평균` : years,
      base: Math.round(base / 10_000),
      bonus: Math.round(total / 10_000) - Math.round(base / 10_000),
      net: Math.round(netOf(total) / 10_000),
      href: salaryReportHref(total),
      ...(filed ? { filed } : {}),
    };
  });
}

/** 기준은 한 줄에 들어가는 짧은 말로 — 자세한 산정 기준과 출처는 아래 공시 카드(CompanyDisclosedSalary)에 있다 */
const averageOf = ({ avgSalaryManwon, basis, fiscalYear }: NonNullable<CompanyProfile["disclosed"]>) => ({
  manwon: avgSalaryManwon,
  basis: basis === "computed" ? "급여총액÷인원" : /^20\d\d$/.test(fiscalYear) ? `${fiscalYear}년 공시 기준` : "공시 기준",
});

export function bodyNumbers(company: CompanyProfile, publicEntry?: PublicEntry): BodyNumbers {
  const { base, incentive } = company.salary.entry;
  const bonus = companyBonusCard(company.id);
  return {
    // 분류 보정(금융기관·상장사 등)은 원래 라벨과 같은 음절 수 — src/lib/companyDisplayTier.ts
    tier: displayTierBadge(company) ?? TIER_LABEL_KO[company.tier] ?? company.tier,
    ...(company.disclosed ? { average: averageOf(company.disclosed) } : {}),
    ...(bonus ? { bonus } : {}),
    monthlyNet: netOf(base + (incentive.avgAmount || 0)),
    ladder: ladderSteps(company, publicEntry),
  };
}
