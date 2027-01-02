// src/app/new-employee-salary-2026/page.tsx
//
// '대기업 신입 초봉'·'신입 초봉 순위'를 찾는 사람에게 회사가 직접 밝힌 초봉으로 답하는 쪽 (2026-12-26).
// 종전에는 이 사이트의 추정(기본급+평균 성과급) TOP 50 이 본 표였다. 이제 본 표는 지속가능경영보고서·모집요강에 적힌 금액이고
// (자료 src/data/officialEntryPay.ts, 묶는 법 src/lib/salary-data/officialEntryRanking.ts), 추정 TOP 50 은 마지막 광고 아래에 접어 두었다(EntryMore.tsx).
//  - 연봉·월급을 금액으로 적은 곳만 순위를 매긴다. 최저임금 비율·시급·기본급만 적은 곳은 기준을 적어 따로 묶는다.
//  - '연봉 총액 순위'라고 쓰지 않는다: 기본급인지 총액인지 적지 않은 곳이 대부분이다.
//  - 제목의 해는 현행 요율 연도를 따라 1월 1일에 함께 바뀐다. 금액의 해는 자료에서 나온다.
// 광고: GuideMid → InArticle → CalcResult → 쿠팡 → HomeTop. 종류·차례·자리는 종전 그대로이고, 광고 위의 높이는 어느 폭에서도 종전보다 커지면 안 된다.

import Art from "@/components/art/Art";
import { companyArt } from "@/lib/art/pick";
import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { ArrowRight, Building2 } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, articleLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import ShareButtons from "@/components/ShareButtons";
import { InArticleAd, HomeTopAd, GuideMidAd, CalcResultAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import { allCompanies } from "@/data/companies";
import { officialEntryPayById } from "@/data/publicEntryPay";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { formatSalaryKorean } from "@/lib/companyContentBuilder";
import { formatManwonRange } from "@/lib/manwonFormat";
import { companyDisplayTier, displayTierBadge } from "@/lib/companyDisplayTier";
import { rankedCompanyCount, rankedEntries, rankedMedianManwon, rankedYears, statedCompanyCount, topEntriesText } from "@/lib/salary-data/officialEntryRanking";
import type { CompanyProfile } from "@/types/company";
import EntryMore from "./EntryMore";
import { EntryFullTables, EntryTopTable } from "./EntryTables";

export const dynamic = "force-static";

const PATH = "/new-employee-salary-2026";
const TITLE = `대기업 신입 초봉 순위 ${CURRENT_RATES_YEAR} — 회사가 직접 밝힌 ${statedCompanyCount}곳`;
/** 1~3위 금액의 해 — 열두 곳이 모두 같은 해인지 시험이 본다 */
const topYear = rankedEntries[0].year;
const DESCRIPTION = `${topEntriesText(4)}(${topYear}년 세전). 회사가 보고서와 모집요강에 직접 적은 신입 초봉 ${statedCompanyCount}곳을 해, 기준, 출처와 함께 모았습니다. 공공기관 ${officialEntryPayById.size}곳의 초임도 있습니다.`;

export const metadata: Metadata = buildPageMetadata({
 title: TITLE,
 description: DESCRIPTION,
 path: PATH,
 ogType: "article",
 publishedTime: "2026-05-22",
 modifiedTime: "2026-12-26",
 keywords: [
 "대기업 신입 초봉",
 "대기업 초봉 순위",
 "신입 초봉 순위",
 "신입 초봉",
 `신입 초봉 ${CURRENT_RATES_YEAR}`,
 "대기업 초봉",
 "대졸 신입 연봉",
 "신입사원 초봉",
 ],
});

/** 이 사이트의 추정 — 신입 기본급에 평균 성과급을 더한 금액(원) */
function totalEntry(c: CompanyProfile): number {
 return c.salary.entry.base + (c.salary.entry.incentive.avgAmount || 0);
}

const TIER_LABEL_KO: Record<CompanyProfile["tier"], string> = {
 conglomerate: "대기업",
 unicorn: "유니콘",
 startup: "스타트업",
 foreign: "외국계",
 public: "공기업",
};

/** 공공기관의 알리오 공시 초임(원) — 없으면 자체 추정 */
const entryShown = (c: CompanyProfile) => officialEntryPayById.get(c.id)?.totalWon ?? totalEntry(c);

const officialEntries = [...officialEntryPayById.values()].map((e) => Math.round(e.totalWon / 10_000)).sort((a, b) => a - b);

const byTotalEntryDesc = (a: CompanyProfile, b: CompanyProfile) => totalEntry(b) - totalEntry(a);

// 추정 TOP 50 — 국내 기업 기준 (글로벌 기업은 순위 왜곡 방지 위해 제외). 마지막 광고 아래에 접혀 있다
const top50 = allCompanies
 .filter((c) => !c.isGlobal)
 .sort(byTotalEntryDesc)
 .slice(0, 50);

// 경총 '우리나라 대졸 초임 분석 및 한·일 대졸 초임 비교'(2025-01-12 발표, 2023년 기준): 34세 이하 대졸 정규직, 정액급여+특별급여, 초과급여 제외.
// 전체 3,675만원, 300인 이상 5,001만원. https://www.hankyung.com/article/202501120596Y , https://www.inews24.com/view/1803165 (2026-12-26 재확인)
// 2026-02-01 의 한·일·대만 비교(2024년 기준)는 구매력평가 달러 값만 보도돼 원화 평균은 2023년 기준이 최신이다.
const FAQ_ITEMS = [
 {
 question: "초봉이 가장 높은 회사는 어디인가요?",
 answer:
 `연봉이나 월급을 금액으로 밝힌 ${rankedCompanyCount}곳 가운데 ${topEntriesText(3)} 순으로 높습니다. ${topYear}년 세전 금액이고, 세 곳 모두 성과급이 들어 있는지는 적지 않았습니다.`,
 },
 {
 question: "대기업 신입 초봉 평균은 얼마인가요?",
 answer:
 `이 표에서 금액을 밝힌 ${rankedCompanyCount}곳(금액 ${rankedEntries.length}개)의 가운데 값은 약 ${rankedMedianManwon.toLocaleString("ko-KR")}만원입니다(${rankedYears}). 경총 분석에서는 300인 이상 사업체의 대졸 정규직 초임이 평균 5,001만원, 전체 평균이 3,675만원이었습니다(2023년 기준, 상여 포함·초과근무수당 제외). 공공기관은 알리오에 공시된 2025년 초임이 ${formatManwonRange(officialEntries[0], officialEntries[officialEntries.length - 1])}입니다(머니샐러리에 실린 ${officialEntries.length}곳).`,
 },
 {
 question: "회사마다 기준이 왜 다른가요?",
 answer:
 "보고서의 국제 기준(GRI 202-1)이 금액이 아니라 ‘최저임금 대비 신입 임금 비율’을 적게 하기 때문입니다. 그래서 비율만 적은 곳이 많고, 연봉이나 월급, 시급, 기본급을 적은 곳도 있습니다. 기본급에는 수당과 상여가 빠져 있어 연봉과 바로 견줄 수 없습니다.",
 },
 {
 question: "초봉에 성과급도 들어 있나요?",
 answer:
 "대부분 적지 않았습니다. 한국콜마·한국유나이티드제약은 성과급을 뺀 금액이라고 밝혔고, 풀무원은 보고서에 연봉과 성과급을 나눠 적었습니다. SK증권·GS칼텍스·HK이노엔·롯데건설·화승알앤에이·한독은 기본급만 밝혔습니다. SK하이닉스는 계약 연봉, BGF리테일은 총보수 기준이라고 적었습니다. 성과급이 큰 회사는 첫해에 받는 돈이 표보다 많을 수 있습니다.",
 },
 {
 question: "삼성전자와 현대자동차는 왜 없나요?",
 answer:
 "두 회사가 2026년 6월에 낸 지속가능경영보고서에서 신입 초봉 금액이나 비율을 찾지 못했습니다. 이 쪽의 추정 TOP 10과 TOP 50은 회사가 밝힌 값이 아니라 기본급에 평균 성과급을 더한 머니샐러리 추정입니다.",
 },
];

/** 회사 카드 열 장 — 광고 위라 카드 높이는 종전 그대로 */
function CategoryList({ id, label, note, rows }: { id: string; label: string; note?: string; rows: readonly { company: CompanyProfile; amount: string }[] }) {
 return (
 <section id={id} className="mb-8">
 <h2 className="text-xl font-black text-navy mb-4 flex items-center gap-2">
 <Building2 className="w-5 h-5 text-electric" />
 {label}
 </h2>
 {note && <p className="-mt-3 mb-3 text-xs leading-5 text-muted-blue">{note}</p>}
 <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
 {rows.map(({ company: c, amount }, idx) => (
 <Link
 key={c.id}
 href={`/salary-db/${c.id}`}
 className="flex items-center gap-3 p-3 bg-white rounded-xl border border-canvas-200 hover:border-electric transition-colors"
 >
 <div className="w-8 text-center font-black text-electric text-sm">
 {idx + 1}
 </div>
 <Art name={companyArt(c)} lazy className="-my-1 -ml-2 -mr-[5px] h-9 w-9" />
 <div className="flex-1 min-w-0">
 <p className="font-bold text-navy text-sm truncate">{c.name.ko}</p>
 <p className="text-[11px] text-faint-blue truncate">{c.industry}</p>
 </div>
 <p className="text-sm font-black text-electric flex-shrink-0">{amount}</p>
 </Link>
 ))}
 </div>
 </section>
 );
}

export default function NewEmployeeSalary2026Page() {
 const conglomerateTop = top50.filter((c) => c.tier === "conglomerate").slice(0, 10);
 const unicornTop = allCompanies
 .filter((c) => c.tier === "unicorn")
 .sort(byTotalEntryDesc)
 .slice(0, 10);
 // 외국계 표: 국내 채용 외국계(tier foreign) — 글로벌 본사 기업과, 국내 회계사가 출자한 4대 회계법인은 뺀다 (companyDisplayTier 와 같은 기준)
 const foreignTop = allCompanies
 .filter((c) => c.tier === "foreign" && !c.isGlobal && companyDisplayTier(c) === null)
 .sort(byTotalEntryDesc)
 .slice(0, 10);
 // 공공기관 표: 알리오에 신입 초임이 공시된 곳만 그 금액 순으로(2026-12-25). 종전에는 성과급을 더한 자체 추정이라 각 회사 쪽 제목의 초임과 달랐다
 const publicTop = allCompanies
 .filter((c) => officialEntryPayById.has(c.id))
 .sort((a, b) => entryShown(b) - entryShown(a))
 .slice(0, 10);
 const estimated = (list: readonly CompanyProfile[]) => list.map((company) => ({ company, amount: `약 ${formatSalaryKorean(totalEntry(company))}` }));

 return (
 <main className="min-h-screen bg-canvas pb-20 pt-28">
 <JsonLd
 data={[
 breadcrumbLd([
 { name: "홈", path: "/" },
 { name: "신입 초봉 순위", path: PATH },
 ]),
 faqLd(FAQ_ITEMS),
 articleLd({
 title: TITLE,
 description: DESCRIPTION,
 slug: "new-employee-salary-2026",
 url: PATH,
 publishedDate: "2026-05-22",
 modifiedDate: "2026-12-26",
 }),
 ]}
 />

 <div className="page-width">
 <div className="max-w-3xl mx-auto mb-12">
 <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-3">
 신입 초봉 순위 <span className="text-electric">{CURRENT_RATES_YEAR}</span>
 </h1>
 <PublishedMeta publishedDate="2026-05-22" updatedDate="2026-12-26" className="mb-2" />
 {/* 한 덩어리 글로 둔다 — 값마다 글 조각이 나뉘면 웹 글꼴이 도착할 때 화면 밀림(CLS)이 커진다(2026-12-25) */}
 <p className="text-base text-muted-blue leading-relaxed">
 {`신입 초봉 금액을 밝힌 ${rankedCompanyCount}곳 가운데 ${topEntriesText(3)} 순으로 높습니다. ${topYear}년 세전 금액이며, 성과급이 들어 있는지는 적지 않은 곳이 많습니다.`}
 </p>
 <EntryTopTable />
 <p className="mt-2 text-xs leading-5 text-muted-blue">
 월급은 12를 곱했습니다. LG전자는 노사 합의를 전한 보도 기준입니다. 나머지 회사와 출처는 아래 표에 있습니다.
 </p>
 </div>

 <GuideMidAd />

 {/* 회사가 밝힌 초봉 전체 — 종전 TOP 50 표가 있던 구역 그대로 */}
 <section aria-labelledby="entry-all" className="mb-12">
 <EntryFullTables />
 </section>

 <InArticleAd />

 {/* 데이터 리포트 1호 크로스링크 — 회사 단위(이 페이지)와 업종 단위(리포트)는
     상호보완 관계. 광고 아래 배치 (신규 UI 광고 위 금지 규칙, 2026-08-17).
     mt-8: 위 광고 바깥 여백(24px)과 병합돼 광고 아래 32px(2026-10-05 운영자 승인 #5, 광고 아래만) */}
 <Link
 href="/insights/entry-salary-by-industry-2026"
 className="group flex items-center justify-between gap-4 p-5 mt-8 mb-12 rounded-2xl bg-electric/5 border border-electric/30 hover:border-electric transition-colors"
 >
 <span className="min-w-0">
 <span className="block text-xs font-bold text-electric mb-1">
 머니샐러리 데이터 리포트
 </span>
 <span className="block font-black text-navy leading-snug">
 회사가 아닌 업종으로 보면? — 2026 업종별 신입 초봉 순위
 </span>
 <span className="block text-xs font-medium text-faint-blue mt-1">
 업종별 평균·중앙값·1위 기업까지 — 증권·핀테크가 상위권
 </span>
 </span>
 <ArrowRight className="w-5 h-5 text-electric shrink-0 group-hover:translate-x-0.5 transition-transform" />
 </Link>

 {/* 리포트 크로스링크·카테고리 TOP10 섹션 경계 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
 <CalcResultAd />

 {/* 공공기관은 알리오에 공시된 금액, 나머지 셋은 추정이라 제목에 밝힌다 */}
 <CategoryList
 id="public"
 label={`공공기관 ${officialEntryPayById.size}곳 초임 TOP 10`}
 note="알리오에 공시된 2025년 결산 금액입니다."
 rows={publicTop.map((company) => ({ company, amount: formatSalaryKorean(entryShown(company)) }))}
 />
 <p className="mb-4 text-sm leading-6 text-muted-blue">
 아래 세 표는 회사가 밝힌 금액이 아니라 2026년 기본급에 평균 성과급을 더한 추정입니다.
 </p>
 {[
 { label: "대기업 신입 초봉 TOP 10 (추정)", list: conglomerateTop, anchor: "conglomerate" },
 { label: "IT 유니콘 신입 초봉 TOP 10 (추정)", list: unicornTop, anchor: "unicorn" },
 { label: `외국계 신입 초봉 TOP ${foreignTop.length} (추정)`, list: foreignTop, anchor: "foreign" },
 ].map((cat) =>
 cat.list.length > 0 ? (
 <CategoryList key={cat.anchor} id={cat.anchor} label={cat.label} rows={estimated(cat.list)} />
 ) : null
 )}

 <CoupangBanner
 responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
 />

 {/* FAQ */}
 <section className="mb-12 max-w-3xl mx-auto">
 <h2 className="text-xl font-black text-navy mb-6">신입 초봉 자주 묻는 질문</h2>
 <div className="space-y-3">
 {FAQ_ITEMS.map((item) => (
 <details
 key={item.question}
 className="group p-5 bg-white rounded-2xl border border-canvas-200"
 >
 <summary className="cursor-pointer text-sm font-bold text-navy">
 {item.question}
 </summary>
 <p className="faq-answer mt-3 text-sm text-muted-blue leading-relaxed">
 {item.answer}
 </p>
 </details>
 ))}
 </div>
 </section>

 <RelatedCalculators currentPath={PATH} />

 <div className="mt-8 max-w-3xl mx-auto">
 <ShareButtons title={TITLE} description={DESCRIPTION} />
 </div>

 <div className="mt-8">
 <HomeTopAd />
 </div>

 <EntryMore
 estimated={top50.map((c) => ({
 id: c.id,
 name: c.name.ko,
 tier: displayTierBadge(c) ?? TIER_LABEL_KO[c.tier],
 manwon: Math.round(totalEntry(c) / 10_000),
 }))}
 />
 </div>
 </main>
 );
}
