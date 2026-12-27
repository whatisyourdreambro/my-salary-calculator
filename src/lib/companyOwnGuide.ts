import type { CompanyProfile } from "@/types/company";

/**
 * 회사 쪽 "다음에 확인할 것"의 둘째 줄 링크.
 * 그 회사나 그 업종을 다룬 글이 있으면 이직 통계 글 대신 그 글로 잇는다(회사 쪽 방문자가 바로 이어 읽을 글).
 *
 * 라벨은 종전 문구("연봉 협상 전에 준비할 것")보다 길게 쓰지 않는다 — 이 목록 바로 아래가 광고(InArticleAd)라
 * 휴대폰에서 두 줄이 되면 광고가 내려간다. companyOwnGuide.test.ts 가 길이와 글이 있는지를 지킨다.
 */
export interface OwnGuideLink {
  slug: string;
  label: string;
}

// 2026-12-26: 협상 글(salary-negotiation-secret)이 '연봉 동결·삭감' 글로 바뀌어, 다른 회사를 견줘 보는 사람에게 맞는 이직 통계 글로 잇는다.
const DEFAULT_LINK: OwnGuideLink = { slug: "job-change-salary-jump-2026", label: "이직 연봉 인상률 평균" };

const IT_SERVICE: OwnGuideLink = { slug: "it-service-big3-salary-2026", label: "IT서비스 3사 연봉 비교" };
const CPA: OwnGuideLink = { slug: "cpa-salary-table-2026", label: "회계사 연봉 테이블" };
const BANK: OwnGuideLink = { slug: "banker-starting-salary-2026", label: "5대 은행 초봉 비교" };
const POWER: OwnGuideLink = { slug: "power-company-salary-2026", label: "발전 공기업 연봉 비교" };
const NURSE: OwnGuideLink = { slug: "nurse-salary", label: "간호사 연차별 월급표" };
const FOREIGN: OwnGuideLink = { slug: "foreign-bonus-structure-2026", label: "외국계 보너스·RSU 구조" };
const BIG_MANUFACTURER: OwnGuideLink = { slug: "lg-hyundai-posco-bonus-2026", label: "대기업 성과급 비교" };
const PUBLIC: OwnGuideLink = { slug: "public-company-salary-ranking-2026", label: "공기업 연봉 순위" };

/** 회사 id → 그 회사를 직접 다룬 글(없으면 같은 업종 글) */
const BY_COMPANY: Record<string, OwnGuideLink> = {
  "samsung-electronics": { slug: "samsung-special-bonus-q3-preview-2027", label: "특별성과급 2027 전망" },
  "sk-hynix": { slug: "sk-hynix-ps-cash-vs-stock-scenarios-2026", label: "PS 현금·자사주 비교" },
  "hl-mando": { slug: "hl-mando-salary-2026", label: "HL만도 연봉 총정리" },
  kai: { slug: "kai-salary-2026", label: "KAI 연봉 총정리" },
  lgensol: { slug: "lgensol-wage-negotiation-2026", label: "2026 임금협상 정리" },
  "samsung-medison": { slug: "samsung-medison-salary-2026", label: "삼성메디슨 연봉 정리" },
  "deloitte-anjin": { slug: "deloitte-anjin-salary-2026", label: "직급별 연봉과 승진" },
  "sk-cc": { slug: "sk-ax-salary-2026", label: "SK AX 연봉 총정리" },
  "samsung-sds": IT_SERVICE,
  "lg-cns": IT_SERVICE,
  "pwc-korea": CPA,
  "kpmg-korea": CPA,
  "ey-hanyoung": CPA,
  "kb-bank": BANK,
  "shinhan-bank": BANK,
  "hana-bank": BANK,
  "woori-bank": BANK,
  "nh-bank": BANK,
  "korea-east-west-power": POWER,
  "korea-midland-power": POWER,
  "korea-south-east-power": POWER,
  "korea-southern-power": POWER,
  "korea-western-power": POWER,
  "asan-medical-center": NURSE,
  "catholic-medical-center": NURSE,
  "goryeo-university-hospital": NURSE,
  "hanyang-university-hospital": NURSE,
  "samsung-seoul-hospital": NURSE,
  "seoul-national-university-hospital": NURSE,
  "severance-hospital": NURSE,
  kakao: { slug: "kakao-rsu-tax-saving-2026", label: "카카오 RSU 세금" },
  naver: { slug: "naver-rsu-tax-strategy-2026", label: "네이버 RSU 세금" },
  toss: { slug: "toss-rsu-ipo-tax-2026", label: "토스 RSU·상장 세금" },
  google: FOREIGN,
  amazon: FOREIGN,
  meta: FOREIGN,
  microsoft: FOREIGN,
  hyundai: BIG_MANUFACTURER,
  kia: BIG_MANUFACTURER,
  posco: BIG_MANUFACTURER,
  lgelectronics: BIG_MANUFACTURER,
  // 공공기관 분류(tier "public") 밖의 공기업·금융 공공기관
  kepco: PUBLIC,
  kogas: PUBLIC,
};

export function companyOwnGuide(company: Pick<CompanyProfile, "id" | "tier">): OwnGuideLink {
  return BY_COMPANY[company.id] ?? (company.tier === "public" ? PUBLIC : DEFAULT_LINK);
}

/** 시험용 — 표에 적은 회사 id 전부 */
export const OWN_GUIDE_COMPANY_IDS = Object.keys(BY_COMPANY);
