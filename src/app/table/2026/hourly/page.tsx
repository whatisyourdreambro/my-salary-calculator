// src/app/table/2026/hourly/page.tsx

import { Suspense } from "react";
import { combineDisplayDeductions, generateHourlyWageTableData2026 } from "@/lib/generateData";
import { MINIMUM_WAGE_2026 } from "@/config/minimumWage";
import { HelpCircle, TrendingUp } from "lucide-react";
import Link from "@/components/AppLink";
import HourlyTableInteractive from "./HourlyTableInteractive";
import TableHero from "@/components/TableHero";
import SeasonalLinks from "../SeasonalLinks";
import FavoritesButton from "@/components/FavoritesButton";
import { CalcResultAd, Display2Ad } from "@/components/AdPlacement";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { autoBreadcrumbLd, datasetLd, faqLd } from "@/lib/structuredData";
import { CITATION_POLICY_URL } from "@/lib/citationPolicy";
import SalaryTable from "@/components/SalaryTable";
import { SALARY_MODEL_2026 } from "@/lib/salaryModelContent";

export const metadata: Metadata = buildPageMetadata({
  title: "2026 시급 실수령액 표 — 10,320원 기준 시급별 월 환산 실수령액",
  description:
    "2026 최저시급 10,320원(2.9% 인상). 시급 9,500~50,000원 구간별 주휴수당 포함 월 209시간 환산 실수령액과 4대보험·소득세 공제액을 즉시 비교. 알바·파트타임 월급 계산도 한눈에.",
  path: "/table/2026/hourly",
  keywords: [
    "시급 실수령액",
    "2026 최저시급",
    "시급 계산기",
    "시급 월급 환산",
    "최저시급 10320원",
    "알바 실수령액",
    "파트타임 월급",
  ],
});

const tableHeaders = [
 { key: "preTax", label: "시급" },
 { key: "monthlyNet", label: "월 예상 실수령액" },
 { key: "totalDeduction", label: "월 공제액 합계" },
 { key: "pension", label: "국민연금" },
 { key: "health", label: "건강보험·장기요양" },
 { key: "employment", label: "고용보험" },
 { key: "incomeTax", label: "소득세·지방세" },
];

const FAQ_ITEMS = [
 {
 question: "2026년 최저시급은 얼마인가요?",
 answer:
 "2026년 최저시급은 10,320원입니다. 주 40시간 근무 시 주휴수당을 포함한 월 환산액(209시간 기준)은 세전 2,156,880원입니다.",
 },
 {
 question: "시급에 주휴수당은 어떻게 포함되나요?",
 answer:
 "4주 평균 1주 소정근로시간이 15시간 이상이고 소정근로일을 개근하는 등 요건을 충족하면 주휴수당이 발생합니다. 주 40시간 근무 기준 월 환산 시간은 주휴 포함 209시간으로, 시급×209가 세전 월급이 됩니다. 15시간 미만 근무는 주휴수당 대상이 아닙니다.",
 },
 {
 question: "알바도 4대보험과 세금을 공제하나요?",
 answer:
 "월 소득과 근로 시간에 따라 다릅니다. 일정 기준 이상이면 4대보험 가입 대상이고, 3.3% 사업소득 원천징수로 처리되는 경우도 있습니다. 본 표는 근로소득 기준 공제를 적용한 참고치입니다.",
 },
];
// datasetLd 빌더로 dateModified(신선도 신호) 부여 + breadcrumb
const structuredData = [
 datasetLd({
 name: "2026년 시급 실수령액 표",
 description: `2026년 시급 구간별(주휴수당 포함 월 209시간 환산) 예상 월 실수령액과 4대보험·소득세 공제 내역. ${SALARY_MODEL_2026.defaultConditions} 기준, 소득세는 근로소득 간이세액표(2026년 3월 1일 지급분부터).`,
 temporalCoverage: "2026",
 url: "/table/2026/hourly",
 dateModified: "2026-09-25", // A17 간이세액표 엔진으로 표 전체 재산출 (sitemap ROUTE_OVERRIDES 와 같은 날)
 keywords: ["시급", "실수령액", "세후 월급", "시급 테이블", "2026년"],
 // 인용 정책 URL (승인 A23, 2026-09-25 — GSC Dataset license 경고 해소)
 license: CITATION_POLICY_URL,
 }),
 autoBreadcrumbLd("/table/2026/hourly", { leafName: "2026 시급 실수령액 표" }),
 faqLd(FAQ_ITEMS),
];

// 서버 컴포넌트는 데이터 로직에만 집중합니다.
function HourlyTable2026() {
 // 보이는 공제 칸이 '월 공제액 합계'와 맞도록 장기요양·지방세를 합친 화면용 행 (fallback 표와 시뮬레이터 표 공통)
 const allData = combineDisplayDeductions(generateHourlyWageTableData2026());
 const highlightRows = [MINIMUM_WAGE_2026.hourly, 12000, 15000, 20000];

 return (
 <>
 <JsonLd data={structuredData} />
 <main className="w-full bg-background">
 <TableHero
 badgeText="2026년 최신 데이터 반영"
 title={
 <>
 2026 시급 실수령액 <br className="sm:hidden" />
 <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">
 미리보기
 </span>
 </>
 }
 description={
 <>
 2026년 최저시급은 <strong>10,320원</strong>으로 확정되었습니다. <br className="hidden sm:block" />
 주휴수당 포함 월 209시간 기준, 내 시급의 월 환산 실수령액을 미리 확인해보세요.
 </>
 }
 />

 {/* fallback 은 서버에서 렌더한 실제 표다. HourlyTableInteractive 는 useSearchParams 를
          쓰므로 CSR 바일아웃이 일어나 프리렌더 HTML 에서 통째로 빠지는데,
          fallback 이 "Loading..." 이면 크롤러·저사양 클라이언트가 받는 정적
          HTML 에 표 데이터가 0행이 된다(2026-09-06 전수검사: annual·monthly 는
          354개 행 링크, weekly·hourly 는 0개). 같은 SalaryTable 을 fallback 으로
          두면 하이드레이션 전에도 표가 보이고 색인 대상 본문이 생긴다. */}
        <Suspense
          fallback={
            <SalaryTable
              headers={tableHeaders}
              data={allData.slice(0, 100)}
              highlightRows={highlightRows}
              linkColumnBaseHref="/salary"
              linkValueMultiplier={2508}
            />
          }
        >
 <HourlyTableInteractive
 allData={allData}
 tableHeaders={tableHeaders}
 highlightRows={highlightRows}
 />
 </Suspense>

 {/* 운영자 승인 광고 배치(2026-07-07): 표와 본문 사이 — 표 전 구간 무광고였음 */}
 <CalcResultAd />

 <div className="w-full py-16">
 <section>
 <h2 className="text-3xl font-bold text-center mb-10 text-foreground flex items-center justify-center gap-3">
 <TrendingUp className="w-8 h-8 text-primary" />
 2025년 vs 2026년 최저시급 비교
 </h2>
 <div className="bg-card p-6 rounded-xl shadow-lg border border-border">
 <p className="text-center text-muted-foreground">
 2026년 최저임금이 10,320원으로 확정되었습니다.
 </p>
 <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
 <div>
 <h3 className="font-bold text-xl mb-3 text-center">2025년</h3>
 <ul className="space-y-2 text-muted-foreground">
 <li>- 최저시급: 10,030원</li>
 <li>- 월 환산액: 2,096,270원</li>
 </ul>
 </div>
 <div>
 <h3 className="font-bold text-xl mb-3 text-center">2026년 (확정)</h3>
 <ul className="space-y-2 text-muted-foreground">
 <li>- 최저시급: <span className="font-semibold text-primary">10,320원 (2.9% 인상)</span></li>
 <li>- 월 환산액: <span className="font-semibold text-primary">2,156,880원</span></li>
 </ul>
 </div>
 </div>
 </div>
 </section>
 <section className="mt-16">
 <h2 className="text-3xl font-bold text-center mb-10 text-foreground flex items-center justify-center gap-3">
 <HelpCircle className="w-8 h-8 text-primary" />
 시급에 대한 모든 궁금증 (Q&A)
 </h2>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
 <div className="bg-card p-6 rounded-xl shadow-lg border border-border">
 <h3 className="font-bold text-xl mb-3">
 Q. 2026년 최저시급은 얼마인가요?
 </h3>
 <p className="text-muted-foreground">
 2026년 최저시급은 <strong>10,320원</strong>으로 결정되었습니다. 2025년 10,030원 대비 290원(2.9%) 인상된 금액입니다.
 </p>
 <p className="text-muted-foreground mt-3">
 한편 2027년 최저임금은 <strong>10,700원</strong>으로 확정되어, 내년에는 시급이 한 번 더 오릅니다.
 </p>
 <Link
 href="/minimum-wage-2026"
 className="text-primary font-semibold mt-4 inline-block"
 >
 2026 최저임금 시급·월급·연봉 환산표 →
 </Link>
 <Link
 href="/minimum-wage-2027"
 className="text-primary font-semibold mt-2 block"
 >
 2027 최저임금 10,700원 총정리 →
 </Link>
 </div>
 <div className="bg-card p-6 rounded-xl shadow-lg border border-border">
 <h3 className="font-bold text-xl mb-3">
 Q. 알바도 4대보험에 가입해야 하나요?
 </h3>
 <p className="text-muted-foreground">
                  아르바이트의 보험 가입 여부는 근로시간·근로기간·연령 등 보험별 요건에 따라 다릅니다. 본 표는 일반 근로소득자의 공제 모형이며, 개별 가입 제외 조건은 따로 확인해야 합니다.
 </p>
 <Link
 href="/?tab=freelancer"
 className="text-primary font-semibold mt-4 inline-block"
 >
 프리랜서/알바 계산기 바로가기 →
 </Link>
 </div>
 </div>
 </section>
 {/* 자주 묻는 질문 — monthly 표와 동일 패턴 (가시 FAQ + FAQPage 스키마 쌍) */}
 <section className="mt-12 px-4 sm:px-6">
  <div className="max-w-3xl mx-auto">
  <h2 className="text-2xl font-black text-navy mb-6">자주 묻는 질문</h2>
  <div className="space-y-6">
  {FAQ_ITEMS.map((item) => (
  <div key={item.question}>
  <h3 className="font-bold text-navy mb-2">Q. {item.question}</h3>
  <p className="text-faint-blue leading-relaxed text-sm faq-answer">{item.answer}</p>
  </div>
  ))}
  </div>
  </div>
 </section>


 {/* 실험 #1 (docs/ad-experiments.md, 운영자 승인 2026-08-17): display-2 추가 배치.
     env NEXT_PUBLIC_ADSENSE_SLOT_DISPLAY_2 미설정 시 자동 미렌더. */}
 <div className="mt-10 px-4 sm:px-6">
 <Display2Ad />
 </div>

 {/* 시즌 크로스링크 — 표 유입을 시즌 피크 페이지로 라우팅 (2026-07-16, 광고 슬롯과 무관한 본문 영역) */}
 <SeasonalLinks className="px-4 sm:px-6" />

 {/* 즐겨찾기 락인 — 재방문 수요 큰 표 페이지 (2026-08-17, 광고 아래 영역) */}
 <div className="mt-6 flex justify-center">
 <FavoritesButton path="/table/2026/hourly" title="2026 시급 실수령액 표" />
 </div>
 </div>
 </main>
 </>
 );
}

export default function HourlyTable2026Page() {
 return <HourlyTable2026 />;
}
