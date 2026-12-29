// src/lib/companyDisplayTier.ts
//
// 회사 분류 라벨 보정(COMPANY-15, 2026-12-25). 10월에 준비했던 커밋 5d780e6e6·9471e16de·1139bb940 을 지금 트리에 맞게 옮겼다.
//
// 데이터의 tier 는 순위·집계·필터가 함께 쓰는 값이라 그대로 두고, 화면에 보이는 분류 말만 실제 기업 성격에 맞춘다.
//  - tier "startup" 인데 스타트업이 아닌 곳: 금융지주·증권사·대학병원·거래소 상장사·비상장 중견기업
//  - tier "unicorn" 인데 국내 거래소 상장사
//  - tier "conglomerate" 인데 대기업집단에서 나온 곳(독립계), 공공기관(한국전력공사·한국가스공사는 공기업, 정부가 지분 59.5%를 가진 국책은행 기업은행은 기타공공기관)
//  - tier "foreign" 인데 국내 회계사가 출자한 회계법인(4대 회계법인은 해외 네트워크의 한국 회원사이지 외국계 회사가 아니다, 2026-12-25)
//  - tier "foreign" 인데 국내 대기업집단 계열사(스타벅스코리아 = 이마트가 67.5%를 가진 에스씨케이컴퍼니, 2026-12-25)
//  - tier "public" 인데 공기업이 아니라 준정부기관·기타공공기관인 곳(알리오 기관 목록의 '기관유형', 2026-12-25 — 건강보험공단·국민연금공단·수출입은행 등 18곳).
//    배지만 원래보다 한 음절 길다('공공기관') — 휴대폰에서는 배지가 줄 밖에 떠 있고 넓은 화면에서는 제목 옆 자리가 남아 광고가 내려가지 않는다(실측)
//  - tier "public" 인데 공기업이 아닌 방송사(MBC 는 방송문화진흥회가 최대주주인 주식회사, YTN 은 2024년부터 유진그룹 계열이 최대주주)
// ⚠️ 이 라벨들은 광고 위에 놓인다. 보정 라벨은 원래 라벨과 같은 음절 수이거나 더 짧아야 하고(한글 음절 폭은 모두 같다),
//    원래 tier 가 맞지 않는 보정은 적용하지 않는다(DISPLAY_TIER_BASE).
// ⚠️ /salary-db 허브의 필터는 tier 로 거르므로 그 화면의 배지에는 쓰지 않는다(라벨과 필터가 어긋난다).
// 회사 쪽은 서버(src/app/salary-db/[id]/companyBody.ts)에서 부르고 결과 글자만 넘긴다(2026-12-27). 데이터 import 없는 작은 순수 모듈로 유지할 것.
import type { CompanyProfile } from "@/types/company";

export type CompanyDisplayTier =
  | "finance"
  | "hospital"
  | "listed"
  | "midsize"
  | "listedTech"
  | "independent"
  | "publicCorp"
  | "broadcaster"
  | "big4"
  | "groupAffiliate"
  | "publicBody";

type TierCompany = Pick<CompanyProfile, "id" | "tier">;

/** 보정 라벨마다 허용되는 원래 tier (폭이 맞는 조합만) */
const DISPLAY_TIER_BASE: Record<CompanyDisplayTier, CompanyProfile["tier"] | readonly CompanyProfile["tier"][]> = {
  finance: "startup",
  hospital: "startup",
  listed: "startup",
  midsize: "startup",
  listedTech: "unicorn",
  independent: "conglomerate",
  publicCorp: "conglomerate",
  broadcaster: "public",
  big4: "foreign",
  groupAffiliate: "foreign",
  publicBody: ["public", "conglomerate"], // 뒤쪽은 기업은행
};

/**
 * 보정 라벨 → 회사 id. 근거:
 *  - listed·listedTech: DART 공시 자료의 종목코드(src/data/dart). 에스에프에이(056190)·보령제약(현 보령 003850)은 거래소 기준.
 *    자진 상장폐지한 오스템임플란트(2023-08)·락앤락(2024-12)은 midsize.
 *  - independent: SK증권(2018년 J&W 비아이지)·롯데손해보험(빅튜라)·롯데카드(한국리테일카드홀딩스)는 2025 사업보고서 최대주주 현황,
 *    SK렌터카는 2024-08 어피니티 인수(공정거래위원회).
 *    https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260316000883 · 20260331004266 · 20260327001072
 * 스타트업이 맞는 곳(메가존클라우드·몰로코·베스핀글로벌·클래스101·패스트캠퍼스·마이리얼트립)은 넣지 않는다.
 */
const DISPLAY_TIER_IDS: Record<CompanyDisplayTier, readonly string[]> = {
  finance: [
    "bnk-financial", "dgb-financial", "jb-financial", "daishin-securities", "im-securities", "eugene-investment",
    "nice-credit", "fnh",
  ],
  hospital: [
    "severance-hospital", "catholic-medical-center", "goryeo-university-hospital", "hanyang-university-hospital",
  ],
  listed: [
    "hugel", "cosmax", "kolmar", "boryung", "hkinon", "medytox", "seegene", "jwpharm", "il-dong-pharma", "dong-a-st",
    "dentium", "hancom", "lf", "kolon-industry", "hanssem", "bgf-retail", "cuckoo", "kolmar-bnh", "wonik-ips",
    "jusung-engineering", "seah-steel", "doosan-fuel-cell", "nice-holdings", "korea-sfa", "sbs", "megastudy",
    "visang-education", "boryung-pharmaceutical", "korea-pharma",
  ],
  midsize: ["osstem-implant", "lock-lock", "etoos"],
  listedTech: [
    "naver", "netmarble", "krafton", "sm-entertainment", "yg-entertainment", "jyp", "jyp-entertainment", "pearlabyss",
    "wemade", "neowiz", "devsisters", "shift-up", "kakaopay", "afreecatv", "kbank", "socar", "thepinkfong-company",
  ],
  independent: ["sk-rent", "sk-securities", "lotte-insurance", "lotte-card"],
  publicCorp: ["kepco", "kogas"],
  broadcaster: ["mbc", "ytn"],
  big4: ["pwc-korea", "kpmg-korea", "ey-hanyoung", "deloitte-anjin"],
  groupAffiliate: ["starbucks-korea"],
  publicBody: [
    "nhis", "nps", "krc", "hira", "knto", "koica", "korea-env-corp", "koroad", "credit-guarantee", "depic", "housing-finance", "kamco", "kcomwel",
    "kibo", "kspo", "exim-bank", "kic", "kdb", "ibk",
  ],
};

const DISPLAY_TIER_BY_ID: ReadonlyMap<string, CompanyDisplayTier> = new Map(
  (Object.entries(DISPLAY_TIER_IDS) as [CompanyDisplayTier, readonly string[]][]).flatMap(([display, ids]) =>
    ids.map((id) => [id, display] as const),
  ),
);

/** H1 옆 배지·비교 도입문 — 원래 배지(스타트업·유니콘·대기업·공기업)와 같은 음절 수 */
const BADGE: Record<CompanyDisplayTier, string> = {
  finance: "금융기관",
  hospital: "의료기관",
  listed: "상장기업",
  midsize: "중견기업",
  listedTech: "상장사",
  independent: "독립계",
  publicCorp: "공기업",
  broadcaster: "방송사",
  big4: "빅4",
  groupAffiliate: "대기업",
  publicBody: "공공기관",
};

/** 회사 본문 첫 문단 '{라벨} 분류의' — 원래 문구(성장 단계 스타트업·유니콘 IT/스타트업·대기업 계열·공기업/공공기관)와 같은 띄어쓰기·음절 수 */
const NARRATIVE: Record<CompanyDisplayTier, string> = {
  finance: "업력 있는 금융기관",
  hospital: "대학 부속 의료기관",
  listed: "업력 있는 상장기업",
  midsize: "업력 있는 중견기업",
  listedTech: "상장사 IT/성장기업",
  independent: "독립계 기업",
  publicCorp: "공기업 계열",
  broadcaster: "방송사/언론기관",
  big4: "빅4",
  groupAffiliate: "대기업",
  publicBody: "공기업/공공기관",
};

/** 원래 tier 가 맞는 보정 라벨만 돌려준다 (없으면 null → 종전 라벨) */
export function companyDisplayTier(company: TierCompany): CompanyDisplayTier | null {
  const display = DISPLAY_TIER_BY_ID.get(company.id);
  return display && [DISPLAY_TIER_BASE[display]].flat().includes(company.tier) ? display : null;
}

export function displayTierBadge(company: TierCompany): string | null {
  const display = companyDisplayTier(company);
  return display && BADGE[display];
}

export function displayTierNarrative(company: TierCompany): string | null {
  const display = companyDisplayTier(company);
  return display && NARRATIVE[display];
}
