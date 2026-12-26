// src/lib/seo.ts
//
// 페이지 메타데이터 생성 헬퍼.
// canonical/openGraph/twitter/robots를 한 번에 일관되게 채워서
// 모든 페이지가 동일한 SEO 베이스라인을 갖도록 한다.

import type { Metadata } from "next";
import { getGuideContentDate } from "./guideContentRevisions";
import { englishPolicyCounterpart } from "./englishSite";
import { salaryOgImagePath } from "./ogUrlVersion";
import { formatManwonKorean } from "./manwonFormat";
import { isCompanyMetaDisclosedLive } from "./companyMetaDisclosed";
// /salary 제목·설명의 연도 = 현행 요율 연도 (금액과 같은 포인터 — 2026-09-25 N3)
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { COMPANY_BONUS_TITLE_IDS, COMPANY_BONUS_TITLE_MAX_CHARS } from "@/config/companyBonusTitles";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const DEFAULT_KEYWORDS = [
 "연봉 계산기",
 "실수령액 계산기",
 "2026 연봉 계산기",
 "세후 월급 계산기",
 "4대보험 계산기",
];

export interface PageMetadataOptions {
 /** H1과 동일하거나 더 구체적인 제목. " | 머니샐러리"는 자동 추가됨 */
 title: string;
 /** 검색 결과에 노출되는 1~2문장 설명 (140~160자 권장) */
 description: string;
 /** "/home-loan" 같은 절대 경로 (앞에 / 포함) */
 path: string;
 /** OG 이미지 경로/URL. 미지정 시 자동 OG 라우트 또는 기본값 사용 */
 ogImage?: string;
 /** 추가 키워드 (기본 키워드와 합쳐짐) */
 keywords?: string[];
 /** noindex (개발/임시 페이지 등) */
 noIndex?: boolean;
 /** OG type override (default: "website", 가이드 글은 "article") */
 ogType?: "website" | "article";
 /** 발행일 (article 타입일 때) */
 publishedTime?: string;
 /** 수정일 */
 modifiedTime?: string;
}

/**
 * RSS 자동발견 링크 — layout.tsx 와 buildPageMetadata 가 공유 (2026-09-05).
 * Next metadata 는 페이지가 alternates 를 자체 정의하면 layout 의 alternates.types 를 상속하지
 * 않는다. 그래서 buildPageMetadata(회사 페이지 buildCompanyMetadata 포함)를 쓰는 페이지 전부에서
 * <link rel="alternate" type="application/rss+xml"> 이 사라져 있었다(라이브 HTML 실측 0건).
 * 네이버 수집기가 회사 페이지에서 피드를 발견할 경로를 복원한다.
 * src/app/en/** 는 alternates 를 통째로 자체 정의해 이 상수가 적용되지 않는다 — 한국어 피드라 의도적 미적용.
 */
export const RSS_FEED_ALTERNATES: NonNullable<
 NonNullable<Metadata["alternates"]>["types"]
> = {
 "application/rss+xml": [
 { url: `${SITE_URL}/rss.xml`, title: "머니샐러리 금융 가이드 RSS" },
 {
 url: `${SITE_URL}/rss-companies.xml`,
 title: "머니샐러리 회사 연봉 업데이트 RSS",
 },
 ],
};

/**
 * 2026-11-13 lens-meta-F05: 설명 문장을 max 자 안에서 자를 때 문장 끝(. ! ?)에서 끊는다.
 * 전체가 max 이하면 그대로(공백만 정리), 앞 절반 안에 문장 끝이 없으면 낱말 경계에서 자르고 '…'.
 * 가이드 카테고리 허브·주제 허브 메타 설명 전용 — /calc 설명(seoText.ts)은 calcDescriptionFreeze 가 고정하므로 쓰지 않는다.
 */
export function clampToSentence(text: string, max: number): string {
 const t = text.replace(/\s+/g, " ").trim();
 if (t.length <= max) return t;
 const cut = t.slice(0, max);
 const ends = [...cut.matchAll(/[.!?](?=\s)/g)];
 const last = ends.length ? ends[ends.length - 1].index ?? -1 : -1;
 if (last + 1 > max * 0.5) return cut.slice(0, last + 1);
 const space = cut.slice(0, max - 1).lastIndexOf(" ");
 return (space > max * 0.6 ? cut.slice(0, space) : cut.slice(0, max - 1)).trimEnd() + "…";
}

/**
 * 표준 페이지 메타데이터 생성.
 * 모든 page.tsx의 generateMetadata 또는 export const metadata에서 사용.
 */
export function buildPageMetadata(options: PageMetadataOptions): Metadata {
 const {
 title,
 description,
 path,
 ogImage,
 keywords = [],
 noIndex = false,
 ogType = "website",
 publishedTime,
 modifiedTime,
 } = options;

 const url = `${SITE_URL}${path}`;
 const fullTitle = title.includes(SITE_NAME)
 ? title
 : `${title} | ${SITE_NAME}`;

 // OG 이미지: 명시 → 동적 OG 라우트 → 기본값
 const ogImageUrl = ogImage
 ? ogImage.startsWith("http")
 ? ogImage
 : `${SITE_URL}${ogImage}`
 : `${SITE_URL}/api/og?path=${encodeURIComponent(path)}&title=${encodeURIComponent(title)}`;

 const allKeywords = [...new Set([...DEFAULT_KEYWORDS, ...keywords])];

 const metadata: Metadata = {
 // title.absolute = layout의 `template: "%s | 머니샐러리"` 중복 적용 차단.
 // (string 형태로 두면 layout이 또 "| 머니샐러리"를 붙여 사이트명 2번 노출)
 title: { absolute: fullTitle },
 description,
 keywords: allKeywords.join(", "),
 alternates: {
 canonical: url,
 // hreflang 전체 적용(7차): 미국 노출 193·클릭 0 (잘못된 매칭) 차단.
 // 영문 카운터파트가 있는 페이지는 page별로 languages를 override.
 languages: {
 "ko-KR": url,
 ...(englishPolicyCounterpart(path) ? { en: `${SITE_URL}/en${path}` } : {}),
 "x-default": url,
 },
 // RSS 자동발견 — 자체 alternates 로 layout 값이 끊기므로 여기서 다시 넣는다.
 types: RSS_FEED_ALTERNATES,
 },
 robots: noIndex
 ? { index: false, follow: false }
 : {
 index: true,
 follow: true,
 googleBot: {
 index: true,
 follow: true,
 "max-image-preview": "large",
 "max-snippet": -1,
 },
 },
 openGraph: {
 type: ogType,
 locale: "ko_KR",
 url,
 siteName: SITE_NAME,
 title: fullTitle,
 description,
 images: [
 {
 url: ogImageUrl,
 width: 1200,
 height: 630,
 alt: title,
 },
 ],
 ...(ogType === "article" && publishedTime
 ? { publishedTime, modifiedTime: modifiedTime || publishedTime }
 : {}),
 },
 twitter: {
 card: "summary_large_image",
 title: fullTitle,
 description,
 images: [ogImageUrl],
 },
 };

 return metadata;
}

/**
 * /salary/[amount] 동적 페이지 전용 헬퍼.
 * 연봉 금액을 받아 SEO 친화적 메타데이터 생성.
 * monthlyNet을 넘기면 OG 이미지에 월 실수령액 숫자를 직접 박아 SNS 공유 CTR 상승.
 */
export function buildSalaryAmountMetadata(
 amount: number,
 monthlyNet?: number
): Metadata {
 const manwon = Math.round(amount / 10000);
 const formatted = manwon.toLocaleString("ko-KR");
 // 1억 이상은 "1억 2,500만원" 표기(formatSalaryKorean) — "12,500만원"은 SERP
 // 가독성이 나빠 CTR을 깎는다 (buildCompanyMetadata의 GSC 데스크톱 CTR 8.1%
 // 개선 실증 패턴을 /salary 135p에 재적용, 2026-08-24). 1억 미만은 기존과 동일.
 const label =
 amount >= 100_000_000 ? formatSalaryKorean(amount) : `${formatted}만원`;
 const eokShort =
 amount >= 100_000_000 ? `${Math.floor(amount / 100_000_000)}억` : null;
 const netManwon = monthlyNet
 ? Math.round(monthlyNet / 10000).toLocaleString("ko-KR")
 : null;

 // 검색 의도 = "연봉 X 실수령액이 얼마?" → 답(월 실수령액 숫자)을 제목 맨 앞에 박아
 // SERP에서 질문에 즉답 → CTR 상승 (GSC: 이 페이지군이 11~13위인데 클릭0인 문제 해결).
 const title = netManwon
 ? `연봉 ${label} 실수령액 월 ${netManwon}만원 (${CURRENT_RATES_YEAR} 세후 월급)`
 : `연봉 ${label} 실수령액 — ${CURRENT_RATES_YEAR} 세후 월급 계산`;

 const description = netManwon
 ? `연봉 ${label}의 월 실수령액은 약 ${netManwon}만원입니다(${CURRENT_RATES_YEAR}년 최신 세법 기준). 국민연금·건강보험·고용보험·소득세 공제 내역과 세후 월급, 실수령액 표, 같은 연봉대 회사까지 한눈에 확인하세요.`
 : `연봉 ${label}의 세후 월급과 국민연금·건강보험·고용보험·소득세 공제액을 ${CURRENT_RATES_YEAR}년 최신 세법 기준으로 즉시 계산합니다. 실수령액 분석·자산 시뮬레이션·동급 회사 비교까지 무료 제공.`;

 return buildPageMetadata({
 title,
 description,
 path: `/salary/${amount}`,
 keywords: [
 `연봉 ${label}`,
 `연봉 ${label} 실수령액`,
 `연봉 ${formatted} 실수령액`,
 `${label} 실수령액`,
 `연봉 ${label} 월급`,
 `연봉 ${label} 세후`,
 `${label} 세후 월급`,
 // "연봉 1억"류 헤드 쿼리 별칭 — 루트 키워드에 있는 표현과 어휘 매칭
 ...(eokShort
 ? [`연봉 ${eokShort}`, `연봉 ${eokShort} 실수령액`]
 : []),
 ],
 // 금액은 1만원 단위(카드 표시 단위)로 모으고 &v= 버전을 붙인다 — 네이버·카카오가 쥔 9/23 이전
 // ASCII 대체 썸네일을 새 주소로 교체 (OG-03·OG-09, 2026-09-25). 카드 모양·<title> 은 그대로.
 ogImage: `${SITE_URL}${salaryOgImagePath(amount, monthlyNet)}`,
 });
}

export interface ToolMeta {
 /** 툴 이름 (예: "성과급 세금 계산기") */
 name: string;
 /** 한 줄 설명 */
 tagline: string;
 /** 상세 설명 (140~160자) */
 description: string;
 /** 페이지 경로 */
 path: string;
 /** 추가 키워드 */
 keywords?: string[];
 /**
 * 제목 통째 지정 — 주면 `${name} 2026 — ${tagline}` 대신 이 문자열을 쓴다(OG 카드는 name 그대로).
 * 헬퍼 문자열은 21쪽 공용이라 통째로 바꾸지 않고 쪽별로 넘긴다(next-upgrade P-6 메모).
 * 연말정산 시즌 /calc 2쪽(맞벌이·자녀)은 yearEndToolTitle(name) (SEASON-06, 2026-09-26).
 */
 title?: string;
}

/**
 * /tools/* 페이지 전용 헬퍼.
 * 일관된 제목 패턴으로 SEO 강화.
 */
export function buildToolMetadata(tool: ToolMeta): Metadata {
 return buildPageMetadata({
 title: tool.title ?? `${tool.name} 2026 — ${tool.tagline}`,
 description: tool.description,
 path: tool.path,
 keywords: tool.keywords,
 ogImage: `${SITE_URL}/api/og?type=tool&name=${encodeURIComponent(tool.name)}`,
 });
}

/**
 * /guides/[slug] 동적 페이지 전용 헬퍼.
 * Article 타입 OG와 발행일/수정일 포함.
 */
export function buildGuideMetadata(guide: {
 slug: string;
 title: string;
 description: string;
 publishedDate: string;
 modifiedDate?: string;
 tags?: string[];
}): Metadata {
 return buildPageMetadata({
 title: guide.title,
 description: guide.description,
 path: `/guides/${guide.slug}`,
 keywords: guide.tags,
 ogType: "article",
 publishedTime: new Date(guide.publishedDate).toISOString(),
 modifiedTime: new Date(getGuideContentDate(guide)).toISOString(),
 // /api/og의 type=guide 분기는 slug가 아닌 title 파라미터를 읽음 — slug만 넘기면
 // 전 가이드 공유 카드가 기본 문구("연봉 실수령액 계산기")로 렌더되던 회귀 정정 (2026-07-06)
 ogImage: `${SITE_URL}/api/og?type=guide&title=${encodeURIComponent(guide.title)}`,
 });
}

/**
 * 연봉 액수를 한글 표기로 포맷 (예: 5,200만원 / 1억 200만원).
 * companyContentBuilder에 있던 것을 이동 — 그 파일은 allCompanies 전체를
 * import해서 edge 라우트 메타데이터에서 쓰기엔 번들이 무거움.
 */
export function formatSalaryKorean(amount: number): string {
 // 만원으로 먼저 반올림한 뒤 억을 나눈다 — 199,995,000원 이상이 "1억 10,000만원" 으로 나오지 않게.
 const totalManwon = Math.round(amount / 10000);
 const eok = Math.floor(totalManwon / 10000);
 const manwon = totalManwon % 10000;

 if (eok > 0 && manwon > 0) {
 return `${eok}억 ${manwon.toLocaleString("ko-KR")}만원`;
 }
 if (eok > 0) {
 return `${eok}억원`;
 }
 return `${manwon.toLocaleString("ko-KR")}만원`;
}

/** 회사 meta description 상한(한글 글자 수) — L10'·S2-4 규칙 */
export const COMPANY_DESCRIPTION_MAX_CHARS = 150;

/**
 * 머리 문장 + 꼬리 후보(긴 것부터) + 후미 문구 → 상한 안에 드는 첫 조합.
 * 어느 것도 맞지 않으면 가장 짧은 꼬리로 — 상한 초과는 회귀 테스트가 잡는다(데이터가 바뀐 경우).
 */
function fitCompanyDescription(head: string, tails: string[], suffix: string): string {
 for (const tail of tails) {
 const text = `${head} ${tail}${suffix}`;
 if (text.length <= COMPANY_DESCRIPTION_MAX_CHARS) return text;
 }
 return `${head} ${tails[tails.length - 1]}${suffix}`;
}

/**
 * /salary-db/[id] 회사 페이지 전용 헬퍼.
 */
export function buildCompanyMetadata(company: {
 id: string;
 name: string;
 industry?: string;
 averageSalary?: number;
 seniorSalary?: number;
 juniorSalary?: number;
 leadSalary?: number;
 aliases?: string[];
 /** 검색 전용 별칭(NAVER-05) — keywords 꼬리에만(화면 비노출, 제목·description 무관). 없으면 keywords 종전과 같다 */
 searchAliases?: string[];
 /** 직급별 상세 연봉표(careerLevels) 보유 여부 — 삼성전자·SK하이닉스 등 */
 hasCareerLevels?: boolean;
 /** 데이터 갱신일 (YYYY-MM-DD) — L10' 적용 전 description 의 'N월 업데이트' 라벨에만 쓴다 */
 lastUpdated?: string;
 /**
 * description 후미에 붙일 공시 평균연봉 — L10' 대상 회사만(src/lib/companyMetaDisclosed.ts
 * companyMetaDisclosedFigure). title 에는 쓰지 않는다.
 */
 disclosedAverage?: { avgSalaryManwon: number; fiscalYear: string };
 /** 사업보고서의 올해 육아휴직 사용률(%) — 같은 쪽 마지막 광고 아래 표의 값. 공시 서식의 방법으로 센 회사만. description 에만 쓴다 */
 leaveRates?: { women: number; men: number };
 /** 마지막으로 준 성과급 한 줄(src/data/companyBonusLines.ts, 제목에 성과급이 든 회사는 companyPay/below 의 meta 도) — 있으면 description 의 끝 문장. 화면에는 같은 사실이 마지막 광고 아래에 있다 */
 bonusLine?: string;
 /**
 * <title> 회사명 자리 전용 검색 표기(CompanyProfile.titleName — 운영자 승인 예외만). 회사명과 다르면
 * '{titleName} 연봉 2026 ({name}) — …'. keywords 에 '{titleName} 연봉' 을 더한다. description 은 그대로.
 */
 titleName?: string;
 /** false 면 <title> 에서 자체 추정 수치를 빼고 수치 없는 꼬리만 쓴다(CompanyProfile.titleFigures) */
 titleFigures?: boolean;
 /**
 * 상호 변경 회사의 현재 상장명(CompanyProfile.nameChange.currentListedName) — 있으면 <title> 이
 * '{상장명}(구 {name}) 연봉 2026 — 신입 초봉·직급별 연봉표'(수치 없음 — 제목 길이).
 */
 currentListedName?: string;
 /** 신입 금액이 자체 추정이 아니라 알리오 공시 초임인 공공기관(src/data/publicPay.ts) — 제목 틀은 그대로, 설명 첫 구절만 공시와 추정을 나눠 적는다 */
 officialEntry?: boolean;
 /** 상호 변경일 YYYY-MM-DD(nameChange.changedAt) — L10' 적용 후 description 머리 '{날짜} {name}에서 상호 변경.' */
 nameChangedAt?: string;
}): Metadata {
 // 네이버 검색 데이터 기준: "{회사} 연봉"·"{회사} 신입 연봉"·"{회사} 초봉"·
 // "{회사} 직급" 쿼리 비중이 압도적. page.tsx가 넘기는 averageSalary는 실제로
 // 신입 영끌 수치이므로 "신입 초봉"으로 정확히 라벨링하고, "{회사} 연봉"을
 // title 맨 앞에 둬 핵심 키워드 매칭을 강화한다 (영문 industry 접미사 제거).
 // 금액은 1억 이상에서 "1억 2,500만원" 표기(formatSalaryKorean) — "12,500만원"은
 // SERP 가독성이 나빠 CTR을 깎는다 (GSC 데스크톱 CTR 8.1% 개선, 2026-07-06).
 const entryFigure = company.averageSalary
 ? formatSalaryKorean(company.averageSalary)
 : null;
 const seniorFigureTitle = company.seniorSalary
 ? formatSalaryKorean(company.seniorSalary)
 : null;
 // 제목에 연봉 "범위"(신입~시니어)를 노출 — 상한선이 보여 "{회사} 연봉" 검색의
 // 클릭을 더 끈다. 꼬리의 "직급별 연봉표"는 "{회사} 직급별 연봉" 쿼리 매칭 훅.
 // (기존 꼬리 "실수령액"은 데스크톱 SERP에서 잘리던 위치라 description으로 이동)
 // 회사명 자리·수치 생략은 운영자 승인 예외만(2026-11-01 승인 목록 8번, B34) — 그 밖의 회사는 종전 제목 그대로:
 //  - 상호 변경 회사(currentListedName): '{상장명}(구 {name}) 연봉 2026' + 수치 없는 꼬리 (OPP-17)
 //  - 검색 표기(titleName): '{titleName} 연봉 2026 ({name})' — H1 의 회사명을 괄호로 남긴다 (CTR-6)
 //  - titleFigures false: 자체 추정 수치 대신 수치 없는 꼬리 (CTR-6 — 공시 확인 전까지)
 // 수치 없는 꼬리는 '신입 초봉·직급별 연봉표'(종전 '… 정보' 는 신입 수치 없는 회사용이었고 해당 회사 0곳).
 //  - 성과급을 많이 찾는 회사(companyBonusTitles.ts): '연봉 2026' 자리에 '연봉·성과급 2026'
 const titleName = company.titleName ?? company.name;
 const bonusTitle = COMPANY_BONUS_TITLE_IDS.has(company.id);
 const titleTopic = bonusTitle ? "연봉·성과급 2026" : "연봉 2026";
 const titleLead = company.currentListedName
 ? `${company.currentListedName}(구 ${company.name}) ${titleTopic}`
 : titleName !== company.name
 ? `${titleName} ${titleTopic} (${company.name})`
 : `${company.name} ${titleTopic}`;
 const showTitleFigures = company.titleFigures !== false && !company.currentListedName;
 const fullTitle =
 showTitleFigures && entryFigure && seniorFigureTitle
 ? `${titleLead} — 신입 ${entryFigure}~시니어 ${seniorFigureTitle} 직급별 연봉표`
 : showTitleFigures && entryFigure
 ? `${titleLead} — 신입 초봉 ${entryFigure}·직급별 연봉표`
 : `${titleLead} — 신입 초봉·직급별 연봉표`;
 const title =
 bonusTitle && `${fullTitle} | ${SITE_NAME}`.length > COMPANY_BONUS_TITLE_MAX_CHARS
 ? fullTitle.replace(/ 직급별 연봉표$/, " 연봉표")
 : fullTitle;

 // 별칭(옛 사명·표기 변형)을 "{별칭} 연봉/초봉" 키워드로 확장
 const aliasKeywords = (company.aliases ?? []).flatMap((alias) => [
 `${alias} 연봉`,
 `${alias} 초봉`,
 ]);
 // 검색 전용 별칭(NAVER-05)도 같은 "{별칭} 연봉/초봉" 형식 — keywords 맨 끝(titleName 키워드 뒤)에만 잇는다.
 // 종전 keywords 가 그대로 앞부분으로 남고, 이미 있는 표기는 buildPageMetadata 의 중복 제거가 한 번만 남긴다.
 const searchAliasKeywords = (company.searchAliases ?? []).flatMap((alias) => [
 `${alias} 연봉`,
 `${alias} 초봉`,
 ]);

 // 회사별 고유 설명 — title 수치 반복 대신 title에 없는 주니어·리드 실수치와
 // (L10' 적용 뒤) 공시 평균연봉을 추가해 SERP에서 새 정보를 준다. 직급 라벨은 페이지 본문(신입/주니어/
 // 시니어/리드)과 일치시켜 메타-본문 정합성 유지.
 const juniorFigure = company.juniorSalary
 ? formatSalaryKorean(company.juniorSalary)
 : null;
 const leadFigure = company.leadSalary
 ? formatSalaryKorean(company.leadSalary)
 : null;
 const tableLabel = company.hasCareerLevels
 ? "직급(CL)별 추정 연봉표"
 : "직급별 추정 연봉표";
 let description: string;
 if (isCompanyMetaDisclosedLive()) {
 // L10'(승인⑧) — COMPANY_META_DISCLOSED_DATE(2026-10-01 KST) 이후 빌드부터. title·keywords 는 그대로.
 //  - COMP-06: 'N월 업데이트 기준'을 뺀다. 페이지별 날짜가 직급별 자체 추정치의 최신성을 보증하는
 //    것처럼 읽혔다 — 날짜는 공시 사업연도만 남긴다.
 //  - A7': '로그인 없이' 후미 토큰(경쟁 연봉 정보 8곳의 로그인 게이트 대비, 전 회사 공통).
 //  - L10': 대상 회사(companyMetaDisclosedFigure)는 공시 평균연봉·사업연도를 맨 끝에 덧붙인다 — 첫 구절
 //    (자체 추정치 수치)은 그대로 두는 후미 삽입. 150자 상한은 꼬리 문구를 긴 것부터 줄여 맞춘다.
 const disclosedSuffix =
 company.disclosedAverage && entryFigure && seniorFigureTitle
 ? ` 공시 평균연봉 ${formatManwonKorean(company.disclosedAverage.avgSalaryManwon)}(${company.disclosedAverage.fiscalYear} 사업연도).`
 : "";
 // 'CL'은 삼성전자·SK하이닉스의 직급 이름이다 — 직급표가 있는 다른 회사(SK텔레콤·LG전자·네이버·은행 등)는 '직급별'(2026-12-25)
 const liveTableLabel = company.id === "samsung-electronics" || company.id === "sk-hynix" ? tableLabel : "직급별 추정 연봉표";
 const shorterTails = [
 `${liveTableLabel}와 세후 실수령액을 로그인 없이 확인하세요.`,
 `${liveTableLabel}·실수령액을 로그인 없이 확인하세요.`,
 "로그인 없이 확인하세요.",
 ];
 //  - 상호 변경 회사(B34 OPP-17, 2026-11-01 승인): 맨 앞에 '{변경일} {name}에서 상호 변경.' 한 문장. 이 문장이
 //    회사명을 이미 담으므로 뒤 구절의 회사명은 뺀다 — 150자 상한(lig-nex1 은 회사명을 두면 가장 짧은 꼬리로도 154자).
 //    적용 전 분기(아래 else)는 bd68d860 고정본과 바이트 동일해야 해서 넣지 않는다.
 const nameChangeLead =
 company.currentListedName && company.nameChangedAt
 ? `${company.nameChangedAt} ${company.name}에서 상호 변경. `
 : "";
 const estimateSubject = nameChangeLead ? `${nameChangeLead}연봉` : `${company.name} 연봉`;
 description =
 entryFigure && seniorFigureTitle && juniorFigure && leadFigure
 ? fitCompanyDescription(
 company.officialEntry
 ? `${estimateSubject}: 신입 초임 ${entryFigure}(알리오 공시), 자체 추정치 주니어 ${juniorFigure}, 시니어 ${seniorFigureTitle}, 리드 ${leadFigure}(성과급 포함).`
 : `${estimateSubject} 자체 추정치: 신입 ${entryFigure}, 주니어 ${juniorFigure}, 시니어 ${seniorFigureTitle}, 리드 ${leadFigure} (성과급 포함).`,
 [
 ...(company.bonusLine ? [company.bonusLine] : []),
 ...(company.leaveRates
 ? [
 `${liveTableLabel}와 실수령액, 육아휴직 사용률(여성 ${company.leaveRates.women}%·남성 ${company.leaveRates.men}%)을 로그인 없이 확인하세요.`,
 `직급별 연봉표와 육아휴직 사용률(여성 ${company.leaveRates.women}%·남성 ${company.leaveRates.men}%)을 로그인 없이 확인하세요.`,
 ]
 : []),
 `${liveTableLabel}와 세후 실수령액, 성과급·복지를 로그인 없이 확인하세요.`,
 ...shorterTails,
 ],
 disclosedSuffix
 )
 : entryFigure && seniorFigureTitle
 ? fitCompanyDescription(
 `${estimateSubject} 자체 추정치: 신입 초봉 약 ${entryFigure}, 시니어 약 ${seniorFigureTitle}.`,
 [`${liveTableLabel}와 세후 실수령액, 인센티브·복지를 로그인 없이 확인하세요.`, ...shorterTails],
 disclosedSuffix
 )
 : `${nameChangeLead || `${company.name}의 `}신입 초봉부터 직급별 연봉 자체 추정치와 세후 실수령액을 2026년 기준으로 안내합니다. 동종업계 비교·연봉 협상 팁을 로그인 없이 확인하세요.`;
 } else {
 // L10' 적용 전(10/1 KST 이전 빌드) — 종전 문구 그대로. 적용 배포 확인 뒤 이 분기는 지운다
 // (그때 companyMetaDescription.test.ts 의 적용 전 테스트와 fixtures/companyPreGate-bd68d860.json 도 같이 지운다).
 const updatedLabel = (() => {
 if (!company.lastUpdated) return "2026년 최신";
 const d = new Date(company.lastUpdated);
 return Number.isNaN(d.getTime())
 ? "2026년 최신"
 : `${d.getFullYear()}년 ${d.getMonth() + 1}월 업데이트`;
 })();
 description =
 entryFigure && seniorFigureTitle && juniorFigure && leadFigure
 ? `${company.name} 연봉 자체 추정치: 신입 ${entryFigure}, 주니어 ${juniorFigure}, 시니어 ${seniorFigureTitle}, 리드 ${leadFigure} (성과급 포함). ${tableLabel}와 세후 실수령액, 성과급·복지를 ${updatedLabel} 기준으로 확인하세요.`
 : entryFigure && seniorFigureTitle
 ? `${company.name} 연봉 자체 추정치: 신입 초봉 약 ${entryFigure}, 시니어 약 ${seniorFigureTitle}. ${tableLabel}와 세후 실수령액, 인센티브·복지를 ${updatedLabel} 기준으로 확인하세요.`
 : `${company.name}의 신입 초봉부터 직급별 연봉 자체 추정치와 세후 실수령액을 2026년 기준으로 안내합니다. 동종업계 비교·연봉 협상 팁을 확인하세요.`;
 }

 return buildPageMetadata({
 title,
 description,
 path: `/salary-db/${company.id}`,
 keywords: [
 `${company.name} 연봉`,
 `${company.name} 신입 연봉`,
 `${company.name} 초봉`,
 `${company.name} 신입 초봉`,
 `${company.name} 2026 연봉`,
 `${company.name} 평균 연봉`,
 `${company.name} 직급별 연봉`,
 `${company.name} 실수령액`,
 `${company.name} 월급`,
 // 직급별 long-tail (사원/대리/과장/부장은 검색 빈도 매우 높음)
 `${company.name} 사원 연봉`,
 `${company.name} 대리 연봉`,
 `${company.name} 과장 연봉`,
 `${company.name} 부장 연봉`,
 `${company.name} 시니어 연봉`,
 // 직장인 관심 요소 (취업·이직 검색 의도)
 `${company.name} 신입 월급`,
 `${company.name} 워라밸`,
 `${company.name} 복지`,
 `${company.name} 성과급`,
 `${company.name} 인센티브`,
 ...aliasKeywords,
 // 제목 검색 표기(titleName, 승인 예외 회사만) — 다른 회사 keywords 는 그대로
 ...(company.titleName ? [`${company.titleName} 연봉`] : []),
 // 검색 전용 별칭 꼬리(NAVER-05, 화면 비노출) — companySearchAliases 목록에 있는 회사만
 ...searchAliasKeywords,
 ],
 ogImage: `${SITE_URL}/api/og?type=company&name=${encodeURIComponent(company.name)}`,
 });
}

export const SITE_CONFIG = {
 url: SITE_URL,
 name: SITE_NAME,
 defaultKeywords: DEFAULT_KEYWORDS,
};
