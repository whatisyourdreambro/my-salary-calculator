import Art from "@/components/art/Art";
import { companyArt } from "@/lib/art/pick";
import { Metadata } from "next";
import type { CompanyProfile } from "@/types/company";
import { companyRepository, companyAlternateNames } from "@/lib/salary-data/CompanyRepository";
import { permanentRedirect } from "next/navigation";
import CompanyDetailClient from "./CompanyDetailClient";
import { bodyCompany, bodyNumbers } from "./companyBody";
import SamsungCompanySummary, { SamsungSectionAnchor } from "./SamsungCompanySummary";
import CompanyInsights from "@/components/CompanyInsights";
import CompanySalaryTable from "@/components/CompanySalaryTable";
import CompanySalaryGroupNotice from "@/components/CompanySalaryGroupNotice";
import CompanyUniqueStats from "@/components/CompanyUniqueStats";
import CompanyDisclosedSalary from "@/components/CompanyDisclosedSalary";
// 서버 전용 DART 집계 — 클라이언트 컴포넌트에서 import 금지 (dartReport.ts 헤더 참조)
import {
 dartTop100,
 dartTop100CardBadgeCorps,
 dartReportStats,
 dartCompanyStatsById,
} from "@/lib/salary-data/dartReport";
// R2 W1 (2026-08-31) — 공시 카드→업종 랭킹 도선 (서버 전용)
import { industryRankingByCompanyId } from "@/lib/salary-data/dartRanking";
import CompanyCareerLevels from "@/components/CompanyCareerLevels";
import CompanyBonusCalculatorLink from "@/components/CompanyBonusCalculatorLink";
import CompanyNarrative from "@/components/CompanyNarrative";
// 삼성전자 전용 폼 — 나머지 회사 페이지 첫 로드에서 폼 청크를 빼려고 지연 래퍼를 같은 이름으로 가져온다
// (2026-11-15 N2-perf-04, 아래 JSX 한 줄은 그대로 — PrivateFeedbackLazy 주석 참조)
import PrivateFeedback from "@/components/PrivateFeedbackLazy";
import CompanyFaq from "@/components/CompanyFaq";
import CompanyIndustryRank from "@/components/CompanyIndustryRank";
import RelatedCompanies from "@/components/RelatedCompanies";
import RelatedCalculators from "@/components/RelatedCalculators";
import CompanyConnections from "@/components/CompanyConnections";
import JsonLd from "@/components/JsonLd";
import { CompanyTopAd, Display2Ad, GuideMidAd, InArticleAd, HomeTopAd, SidebarAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import Breadcrumbs from "@/components/Breadcrumbs";
import UpdatedBadge from "@/components/UpdatedBadge";
import SalaryLookupTracker from "@/components/SalaryLookupTracker";
import { buildCompanyMetadata } from "@/lib/seo";
import { companyMetadataInput } from "@/lib/companyPageMetadata";
import { DISCLOSED_CORRECTION_HOLD_IDS } from "@/lib/companyMetaDisclosed";
// 회사 FAQ 문항(JSON-LD·본문 공용) — 회귀 테스트를 위해 lib 로 분리 (2026-09-25 B14)
import { buildCompanyFaq } from "@/lib/companyFaqItems";
import {
 autoBreadcrumbLd,
 companyOrganizationLd,
 datasetLd,
 faqLd,
} from "@/lib/structuredData";
import { CITATION_POLICY_URL } from "@/lib/citationPolicy";
// Dataset temporalCoverage·variableMeasured (2026-11-15 SEASONC — JSON-LD 만, 화면 불변)
import { companyDatasetCoverage, companyDatasetVariables } from "@/lib/companyDatasetMeta";
import { getPublicPay, publicEntryWon, publicPayCards } from "@/data/publicPay";
import { nearestStaticSalaryAmount, salaryReportHref } from "@/lib/salaryRedirect";
import { COMPANY_BONUS_SLUG } from "@/lib/companyNextSteps";

export const dynamic = "force-static";

export async function generateStaticParams() {
 const companies = companyRepository.getAll();
 return companies.map((company) => ({
 id: company.id,
 }));
}

export async function generateMetadata({
 params: pendingParams,
}: {
 params: Promise<{ id: string }>;
}): Promise<Metadata> {
 const params = await pendingParams;
 const company = companyRepository.getById(params.id);
 if (!company) return { title: "Company Not Found" };

 // 인자 조립은 rss-companies.xml 과 공유(src/lib/companyPageMetadata.ts) — RSS item 제목이
 // 이 페이지 <title> 과 문자열 그대로 같게 유지된다 (2026-09-25 B7, 출력 불변 이동).
 return buildCompanyMetadata(companyMetadataInput(company));
}

/** Dataset JSON-LD citation/isBasedOn 재료 — 공시 출처 URL 이 실재하는 회사만
 *  (수기 disclosed 우선·없으면 DART 주입분: CompanyRepository.enrich 우선순위 그대로).
 *  출처명은 URL 호스트로 판정 — DART·알리오 외(언론 보도 등)는 데이터 파일의 source 문구. */
function disclosedCitation(
 disclosed: CompanyProfile["disclosed"]
): { name: string; url: string } | null {
 const url = disclosed?.sourceUrl;
 if (!url) return null;
 let host = "";
 try {
 host = new URL(url).hostname;
 } catch {
 return null;
 }
 const name =
 host === "dart.fss.or.kr" || host.endsWith(".dart.fss.or.kr")
 ? "금융감독원 DART 사업보고서"
 : host === "alio.go.kr" || host.endsWith(".alio.go.kr")
 ? "알리오 공공기관 경영정보"
 : disclosed.source;
 return { name, url };
}

export default async function CompanyDetailPage({
 params: pendingParams,
}: {
 params: Promise<{ id: string }>;
}) {
 const params = await pendingParams;
 const company = companyRepository.getById(params.id);
 // GSC 404 출혈 차단(7차): 옛 회사 ID 잔재 → /salary-db 메인 308
 if (!company) permanentRedirect("/salary-db");

 const faqItems = buildCompanyFaq(company);
 const citation = disclosedCitation(company.disclosed);
 // DART ETL 원값(급여총액÷인원, 만원) — 수기 disclosed 와의 괴리 투명 공개용 (data-trust-4).
 // dartStats 의 10% 게이트와 별개로 항상 전달 — 게이트로 걸러진 회사일수록 병기가 필요하다.
 const dartSalaryManwon = dartCompanyStatsById.get(company.id)?.dartSalaryManwon ?? null;
 const publicPay = getPublicPay(company.id);
 const officialEntryWon = publicEntryWon(company.id);
 // 같은 기관의 알리오 공시 초임 — 직급 계단의 신입 단
 const publicEntry = publicPay && officialEntryWon ? { base: officialEntryWon - publicPay.entryBonus * 1000, total: officialEntryWon } : undefined;

 return (
 <>
 <SalaryLookupTracker
 companyId={company.id}
 companyName={company.name.ko}
 industry={company.industry}
 />
 <JsonLd
 data={[
 autoBreadcrumbLd(`/salary-db/${company.id}`, { leafName: company.name.ko }),
 companyOrganizationLd({
 name: company.name.ko,
 // 화면 별칭 + 검색 전용 별칭(NAVER-05, 화면 비노출). 둘 다 없으면 undefined — 종전과 같다
 alternateName: companyAlternateNames(company),
 }),
 faqLd(faqItems),
 datasetLd({
 name: `${company.name.ko} 직급별 연봉·실수령액 데이터`,
 // 신뢰 등급 명시(google-authority-8, 2026-09-05): 직급별 값은 about 페이지대로 자체 집계·추정치 —
 // Dataset 노드가 무표기로 인용되지 않도록 description 에 명시. name/keywords 는 불변.
 description: `${company.name.ko}의 신입·주니어·시니어·리드·임원 직급별 평균 연봉, 인센티브, 복지, 워라밸 데이터 — 공시·보도 종합 자체 집계(추정치 포함).`,
 url: `/salary-db/${company.id}`,
 dateModified: company.lastUpdated,
 keywords: [`${company.name.ko} 연봉`, `${company.name.ko} 초봉`, `${company.name.ko} 신입 연봉`],
 // 인용 정책 URL (승인 A23, 2026-09-25 — GSC Dataset "license 누락" 경고 해소). 추정치 포함 명시는 description 유지
 license: CITATION_POLICY_URL,
 // 공시 출처가 실재하는 회사만 citation/isBasedOn (DART·알리오 원문 링크 → 권위 근거를 기계에 전달)
 ...(citation ? { citation, isBasedOn: citation.url } : {}),
 temporalCoverage: companyDatasetCoverage(company.disclosed),
 variableMeasured: companyDatasetVariables(Boolean(company.disclosed)),
 }),
 ]}
 />
 <div className="page-width pt-24 pb-3 flex items-center justify-between gap-3 flex-wrap">
 <Breadcrumbs
 path={`/salary-db/${company.id}`}
 leafName={company.name.ko}
 />
 {/* lastUpdated 는 CompanyRepository.enrich 파생값(데이터일·DART 주입일·실수령액 재계산일 max) — 접두어와 근거 일치 */}
 <UpdatedBadge date={company.lastUpdated} prefix="연봉·실수령액 데이터" />
 </div>
 {/* 첫 광고(CalcResultAd)는 CompanyDetailClient 내부 Quick Stats 직후에 배치 */}
 <CompanyDetailClient
 company={bodyCompany(company)}
 art={<Art name={companyArt(company)} big auto tap className="!absolute -left-1.5 bottom-0 h-[4.25rem] w-[4.25rem] md:-bottom-2 md:-left-3.5 md:h-[5.25rem] md:w-[5.25rem]" />}
 numbers={bodyNumbers(company, publicEntry)}
 summary={company.id === "samsung-electronics" ? <SamsungCompanySummary company={company} dartSalaryManwon={dartSalaryManwon} /> : undefined}
 publicCards={publicPay ? publicPayCards(publicPay) : undefined}
 entryHref={salaryReportHref(company.salary.entry.base + (company.salary.entry.incentive.avgAmount || 0)) ?? undefined}
 bonusHref={COMPANY_BONUS_SLUG[company.id] ? `/calc/${COMPANY_BONUS_SLUG[company.id]}` : undefined}
 />

 {/* 회사 상단 광고 K1 — 신규 유닛 머니샐러리_회사상단(2026-09-27 운영자 승인·발급, docs/ad-experiments.md 실험 #3).
     순증 1: 기존 유닛(결과창·가이드중간·디스플레이2·인아티클·페이지 끝 HomeTop·사이드바)은 제자리.
     자리: 회사 요약 영역(main) 끝 ~ 직급별 연봉표 사이 — H1·히어로 위 아님. env 가 없으면 자리째 렌더하지 않는다.
     aside 태그: 아래 형제 광고 래퍼 DIV.max-w-5xl.mx-auto 의 CSS 경로 순번을 밀지 않게(자동광고 학습 경로 보존).
     my-12: 위 버튼·아래 연봉표와 간격. min-h: 광고 칸(라벨 20 + 소재) 전체 예약 — lg 미만 344 = 소재 324px 까지(모바일 채움 약 300 + 여유 24),
     lg 이상 324 = 소재 304px 까지(데스크톱 최대 336x280 + 여유 24). 광고 칸 자체 아래 여백은 aside 여백과 겹쳐 예약을 먹지 않는다(실측).
     채워지든 미채움으로 접히든 아래 연봉표가 움직이지 않게(삼성전자 '5단계 연봉·실수령 표' 점프 링크 CLS 대책). */}
 {process.env.NEXT_PUBLIC_ADSENSE_SLOT_COMPANY_TOP && (
 <aside
 aria-label="광고"
 data-msy-ad="company-upper"
 className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 my-12 min-h-[344px] lg:min-h-[324px]"
 >
 <CompanyTopAd />
 </aside>
 )}

 {/* 사명 안내(company.nameChange, 현재 LIG넥스원만) — K1 회사 상단 광고 아래·직급별 연봉표 위 (2026-11-01 운영자 승인 B11·P3G-04).
     10/23 추가 때는 CompanyDetailClient 안 결과창 광고 바로 아래, 곧 K1 위에 있어 K1 과 그 아래 광고를 상자 높이+32px 만큼 밀었다.
     K1 위로 되돌리지 말 것 — companyTopAd.test.ts 가 K1 바로 뒤 이 상자, 그 바로 뒤 연봉표 순서를 고정한다. 여백은 아래 컴포넌트 주석. */}
 <CompanyNameChangeNotice company={company} />

 <SamsungSectionAnchor companyId={company.id} id="samsung-salary-table">
 <CompanySalaryTable company={company} />
 </SamsungSectionAnchor>

 {/* 공시 기준 평균연봉 — 금감원 DART 사업보고서·알리오 등 공식 공시 인용값.
 disclosed 필드가 있는 회사만 렌더 (추정 금지). 추정 기반 연봉표 직후에
 배치해 "공식 수치"로 권위 차별화 + 동일 급여 그룹 페이지에 고유 숫자 부여.
 TOP 100 진입사는 순위 배지로 /insights 리포트 역링크 (준고아 해소 2026-08-23). */}
 <SamsungSectionAnchor companyId={company.id} id="samsung-disclosed-salary">
 <CompanyDisclosedSalary
 company={company}
 dartRank={(() => {
 // 카드 배지는 종전 기준에서도 TOP100 이던 corp 만 (광고 위 줄 추가 금지 — 운영자 10/5 결정으로 유지,
 // 해제는 운영자 승인 필요 — dartTop100CardBadgeCorps 주석 참조)
 const row = dartTop100.find(
 (r) => r.companyId === company.id && dartTop100CardBadgeCorps.has(r.corpCode)
 );
 return row
 ? {
 rank: row.rank,
 companyCount: dartReportStats.companyCount,
 rankYear: dartReportStats.rankYear,
 // 순위의 산정 기준값(DART 급여총액÷인원 원값) — 카드 헤드라인(수기 값)과 다를 수 있어 배지에 병기
 salaryManwon: row.avgSalaryManwon,
 }
 : null;
 })()}
 dartSalaryManwon={dartSalaryManwon}
 dartStats={(() => {
 // 증강 팩 ① (2026-08-30): 인상률 배지·3개년 추이 — DART 파생 통계.
 // 수기 disclosed 값과 DART 원값 괴리 10% 초과 시 미전달 (라벨 혼선 방지).
 const stats = dartCompanyStatsById.get(company.id);
 if (!stats || !company.disclosed) return null;
 // 급여 공시를 옮긴 공공기관은 머리 숫자가 알리오 정규직 평균이다 — 기준이 다른 DART 산정치의 전년 대비·순위·이력을 잇지 않는다
 // (한전: 알리오 +8.5% 인데 배지는 +1.9% 였다, 2026-12-25). 알리오 다섯 해 추이는 마지막 광고 아래 CompanyPublicPay 에 있다.
 if (publicPay) return null;
 // DART 자동 주입 블록은 헤드라인·이력이 같은 사업보고서에서 나온다 — 헤드라인이 공시
 // 1인평균 기준(A19)으로 바뀌어 산정치와 벌어져도 배지·이력 표는 유지하고, 카드가
 // 배지·순위에 '급여총액÷인원'·'산정치 기준' 라벨을 달고 같은 연도 산정치를 이력 표
 // 첫 행에 올린다(CompanyDisclosedSalary disclosedHistoryRows — 행 수 불변).
 // (게이트로 빠지면 광고 위 카드가 줄어 GuideMidAd 위치가 바뀐다, 2026-09-25).
 if (company.disclosed.basis) return stats;
 // 수기 값을 원문 값으로 바로잡아 괴리가 사라진 회사 — 종전(괴리 10% 초과로 미전달)과 같은 카드 모양 유지
 // (배지·이력 표가 새로 붙으면 GuideMidAd 위 카드가 길어진다, A5 2026-10 — companyMetaDisclosed 주석 참조)
 if (DISCLOSED_CORRECTION_HOLD_IDS.has(company.id)) return null;
 const gap =
 Math.abs(stats.dartSalaryManwon - company.disclosed.avgSalaryManwon) /
 company.disclosed.avgSalaryManwon;
 return gap <= 0.1 ? stats : null;
 })()}
 industryLink={industryRankingByCompanyId.get(company.id) ?? null}
 />
 </SamsungSectionAnchor>

 {/* 동일 급여 그룹 안내 — 5직급 base 튜플이 동일한 회사(발전 공기업 등)만
 렌더. 표 숫자가 같은 페이지끼리 상호 링크 + "본 DB 수치 기준 동일" 명시로
 near-duplicate 판정 완화 (2026-08-07). 그룹 없으면 null. */}
 <CompanySalaryGroupNotice company={company} />

 {/* 연봉표 직후 중간 광고 — 이 페이지에서 유일하게 GUIDE_MID 슬롯 미사용이었음 (Phase 1) */}
 <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 my-6">
 <GuideMidAd />
 </div>

 {/* 회사 고유 심층 지표 — 전국 순위·실질 시급·복지 가치·15년 누적 소득.
 회사마다 실제 값이 달라지는 카드로 thin content 판정 대응. 데이터 없는
 지표는 카드 자체를 렌더하지 않음 (추정 금지). */}
 <CompanyUniqueStats company={company} />

 {/* 회사 전용 성과급 계산기 역링크 — 매핑 회사는 대형 CTA, 그 외 회사는
     신입 연봉 실수령(/salary/{amount})·일반 성과급 계산기 fallback CTA.
     회사 페이지 방문자를 계산기로 유도해 시즌 트래픽 곱셈 효과. */}
 <CompanyBonusCalculatorLink
   companyId={company.id}
   entryTotalWon={
     officialEntryWon
       ? nearestStaticSalaryAmount(officialEntryWon)
       : company.salary.entry.base + (company.salary.entry.incentive.avgAmount || 0)
   }
 />

 {/* CL 세부 직급 표 — careerLevels 가 있는 회사(삼성전자 등)만 자동 노출.
 5단계 표(CompanySalaryTable) 보다 더 세분화된 호봉/연차별 base+영끌. */}
 <SamsungSectionAnchor companyId={company.id} id="samsung-career-levels">
 <CompanyCareerLevels company={company} />
 </SamsungSectionAnchor>

 {/* 연봉표 직후 광고 ~ 인사이트 직전 광고 사이가 모바일 ~8,500px(10화면) 무광고 구간이었다 — 중간 지점 Display2 (2026-09-11 운영자 승인, 순증 1) */}
 <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 my-6">
 <Display2Ad />
 </div>

 {/* 본문 자동 생성 — 업종 평균 비교 + 신/시니어 비교 + DSR 시뮬 */}
 <CompanyNarrative company={company} />

 {/* 인사이트 직전 인아티클 광고 — 스크롤 깊이 정점 */}
 <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 my-6">
 <InArticleAd />
 </div>

 {/* 삼성전자 비공개 의견 폼 — Display2Ad 와 InArticleAd 사이(본문 하나 위가 InArticleAd)에 있던 것을 InArticleAd 바로 아래로 내렸다
     (2026-10-05 운영자 승인 #6, A06 삼성전자 피드백). my-10 여백이라 광고 아래 첫 버튼은 32px 보다 멀다. 광고 위로 되돌리지 말 것. */}
 {company.id === "samsung-electronics" && (
 <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
 <PrivateFeedback target="samsung_company" />
 </div>
 )}

 <CompanyInsights company={company} />

 {/* 같은 업종 연봉 순위 — 동종사 내부 링크 클러스터 강화 */}
 <CompanyIndustryRank company={company} />

 {/* 업종 허브·경쟁사 비교 — 허브-스포크 내부 링크 */}
 <CompanyConnections company={company} />

 {/* 자주 묻는 질문 — JSON-LD faqLd와 동일 Q&A를 본문에도 노출 */}
 <CompanyFaq companyName={company.name.ko} items={faqItems} />

 <RelatedCompanies
 currentId={company.id}
 industry={company.industry}
 targetSalary={
 company.salary.entry.base + (company.salary.entry.incentive.avgAmount || 0)
 }
 />

 {/* 관련 계산기 — 회사 페이지 방문자의 다음 액션 동선 (세션당 PV ↑) */}
 <div className="page-width">
 <RelatedCalculators
 currentPath={`/salary-db/${company.id}`}
 limit={4}
 title="이 회사 연봉으로 시뮬레이션해보세요"
 />
 </div>

 {/* 페이지 끝 광고 + 쿠팡 + 사이드바 — 회사 페이지 매출 즉효 자리 */}
 <div className="page-width lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10 xl:gap-14 pb-16 mt-8">
 <div>
 <div className="max-w-3xl mx-auto">
 <CoupangBanner
 responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
 />
 <div className="mt-8">
 <HomeTopAd />
 </div>
 </div>
 </div>
 <aside
 className="hidden lg:block lg:sticky lg:top-24 space-y-6 self-start"
 aria-label="추천·광고"
 >
 <SidebarAd />
 <CoupangBanner size="skyscraper" showDisclosure={false} />
 </aside>
 </div>
 </>
 );
}

/** 사명 안내 상자 — company.nameChange 가 있는 회사(현재 LIG넥스원)만, 없으면 아무것도 렌더하지 않는다.
 *  페이지는 K1 회사 상단 광고 바로 아래·연봉표 바로 위에 둔다(2026-11-01 운영자 승인 B11 — 광고 위로 옮기지 말 것).
 *  mt-8 은 K1 aside 의 my-12 와 겹쳐 K1 아래 48px(env 가 없어 K1 이 없으면 요약 영역 main 아래 32px).
 *  아래 연봉표가 자체 py-12 라 바닥 여백은 두지 않는다. */
function CompanyNameChangeNotice({ company }: { company: CompanyProfile }) {
 if (!company.nameChange) return null;
 return (
 <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
 <section
 aria-labelledby="company-name-change-title"
 data-msy-module="company-name-change"
 className="rounded-2xl border border-border bg-card p-5 sm:p-6"
 >
 <h2 id="company-name-change-title" className="text-lg font-bold text-foreground">현재 회사명 안내</h2>
 <p className="mt-3 break-words text-sm leading-7 text-muted-foreground">
 {company.name.ko}의 현재 법인명은 <strong className="text-foreground">{company.nameChange.currentLegalName}</strong>입니다.
 {" "}<time dateTime={company.nameChange.changedAt}>{company.nameChange.changedAt}</time>에 상호가 변경되었습니다.
 {" "}현재 상장명은 {company.nameChange.currentListedName}이며,
 {" "}변경상장일은 <time dateTime={company.nameChange.listingChangedAt}>{company.nameChange.listingChangedAt}</time>입니다.
 </p>
 {company.disclosed && (
 <p className="mt-2 text-sm leading-7 text-muted-foreground">
 이 페이지의 공시 평균급여는 {company.disclosed.fiscalYear} 사업연도 자료입니다. 직급별 연봉은 별도 추정치입니다.
 </p>
 )}
 <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
 {[company.nameChange.source, company.nameChange.listingSource].map(source => (
 <a
 key={source.url}
 href={source.url}
 target="_blank"
 rel="nofollow noopener noreferrer"
 className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
 >{source.label}</a>
 ))}
 </div>
 </section>
 </div>
 );
}
