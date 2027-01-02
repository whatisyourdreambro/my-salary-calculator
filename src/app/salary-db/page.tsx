// src/app/salary-db/page.tsx — 서버 컴포넌트.
//
// 번들 경량화: 이전에는 'use client' 페이지가 companyRepository 를 직접 import
// 해 전체 회사 프로필(~860KB)이 클라이언트 번들에 포함됐다. 여기서 목록
// 표시·검색에 필요한 필드만 추린 경량 인덱스를 만들어 SalaryDbClient 에 넘긴다.
// (메타데이터는 layout.tsx 담당. breadcrumb JSON-LD는 이중 주입 방지를 위해
// layout이 아니라 각 페이지가 주입 — 2026-08-07)

import { getPublicPay } from "@/data/publicPay";
import { companySalaryTableRow } from "@/data/publicEntryPay";
import { displayTierBadge } from "@/lib/companyDisplayTier";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { listedCohort } from "@/lib/salary-data/dartLite";
import RelatedCalculators from "@/components/RelatedCalculators";
import { industryLabelKo } from "@/lib/salary-data/industryTaxonomy";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, itemListLd } from "@/lib/structuredData";
import SalaryDbClient, { type CompanyIndexItem, type ListedIndexItem } from "./SalaryDbClient";
import { SIBLING_HUBS } from "./siblingHubs";
import { companyArt } from "@/lib/art/pick";
import { artUrls } from "@/lib/art/urls";

// 표준 업종으로 묶으면 뜻이 달라지는 원문만 따로 적는다 (HD현대·SK스퀘어 지주회사, KIST 같은 연구기관)
const HUB_INDUSTRY_KO: Record<string, string> = {
 Holding: "지주회사",
 "Investment Holding": "투자 지주회사",
 "R&D": "연구개발",
};

export default function SalaryDBPage() {
 const companies: CompanyIndexItem[] = companyRepository.getAll().map((c) => ({
 id: c.id,
 nameKo: c.name.ko,
 nameEn: c.name.en,
 ...(c.aliases ? { aliases: c.aliases } : {}),
 // 검색 전용 별칭(NAVER-05) — 검색 매칭에만, 카드에 렌더하지 않는다. 없으면 키 없음(페이로드 불변)
 ...(c.searchAliases ? { searchAliases: c.searchAliases } : {}),
 industry: c.industry,
 tier: c.tier,
 // 카드 배지 보정(금융기관·빅4 등) — 회사 상세 배지와 같은 말. 보정이 없는 회사는 키도 없다
 ...(displayTierBadge(c) ? { badge: displayTierBadge(c)! } : {}),
 art: companyArt(c),
 // 신입 영끌(기본급+평균 인센티브). 알리오 초임이 있는 공공기관은 회사 쪽 표의 첫 줄과 같은 공시 초임이다(2026-12-25)
 entryTotal: companySalaryTableRow(c, "entry").total,
 // 글로벌 본사 기업 — 정렬 시 국내 기업 뒤로 (순위성 노출 방지, 2026-08 점검)
 isGlobal: c.isGlobal ?? false,
 seniorTotal: c.salary.senior.base + (c.salary.senior.incentive.avgAmount || 0),
 incentiveTarget: c.salary.entry.incentive.target,
 weeklyHoursReal: c.workLife.weeklyHours.real,
 // 급여 공시를 옮긴 공공기관 39곳만 키가 생긴다 — 회사 쪽 제목·맨 위 칸과 같은 공시 초임과 1인 평균 성과급
 ...((pay) => (pay ? { official: { entry: Math.round(pay.years[0][1] / 10), bonus: Math.round(pay.years[0][3] / 10) } } : {}))(getPublicPay(c.id)),
 }));

 // 업종 원문(영문) → 한국어 라벨. 회사마다 넣지 않고 서로 다른 원문만 한 번씩 넘긴다(HTML 크기).
 const industryKo = Object.fromEntries(
 [...new Set(companies.map((c) => c.industry))].map((raw) => [raw, HUB_INDUSTRY_KO[raw] ?? industryLabelKo(raw)])
 );

 // 상세 쪽이 없는 상장사 200여 곳 — 찾기 칸에서 그 회사의 공시 평균연봉 쪽으로 잇는다(종전에는 "검색 결과가 없습니다"로 끝났다, 2026-12-27)
 const names = new Set(companies.map((c) => c.nameKo));
 const listed = listedCohort.filter((c) => !names.has(c.nameKo)).map((c): ListedIndexItem => [c.nameKo, c.stockCode, c.avgSalaryManwon]);

 // 목록 페이지 ItemList 구조화데이터 — 신입 영끌 상위 30개사만 (국내 기준,
 // 글로벌 기업 제외 — "회사명 연봉" SERP 리치결과·사이트링크 기회)
 const top30 = companyRepository
 .getAll()
 .filter((c) => !c.isGlobal)
 .map((c) => ({
 id: c.id,
 nameKo: c.name.ko,
 entryTotal: companySalaryTableRow(c, "entry").total,
 }))
 .sort((a, b) => b.entryTotal - a.entryTotal)
 .slice(0, 30)
 .map((c) => ({
 name: `${c.nameKo} 연봉`,
 url: `/salary-db/${c.id}`,
 }));

 return (
 <>
 <JsonLd
 data={[
 breadcrumbLd([
 { name: "홈", path: "/" },
 { name: "회사별 연봉", path: "/salary-db" },
 ]),
 itemListLd({ name: "회사별 연봉 데이터베이스", items: top30 }),
 ]}
 />
 <SalaryDbClient
 companies={companies}
 industryKo={industryKo}
 pictures={artUrls([...companies.map((c) => c.art), ...SIBLING_HUBS.map((h) => h.art)])}
 listed={listed}
 related={<RelatedCalculators currentPath="/salary-db" title="회사 연봉 확인했다면, 내 케이스로 계산해 보세요" />}
 />
 </>
 );
}
