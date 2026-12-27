// src/app/global/page.tsx
//
// '나라별 평균 연봉 순위'·'미국(일본·중국·베트남…) 평균 연봉'·'나라별 최저임금'을 찾는 사람에게 공식 통계로 답하는 쪽 (2026-12-26).
// 종전에는 네 나라의 세후를 임의 환율과 어림 세율로 비교하는 도구 하나였다. 이제 본 표는 OECD 평균 임금 33개국이고
// (자료 src/data/countryPay.ts, 글로 바꾸는 법 src/lib/global/countryPayView.ts), 도구는 2026년 규정으로 다시 써서 마지막 광고 아래에 두었다.
//  - 순위는 OECD 표로만 매긴다. 원화 금액의 차례이고, 물가를 맞춘 순위를 옆에 함께 적는다. 두 순위를 섞지 않는다.
//  - 각 나라 통계는 세는 사람이 달라 그 나라 설명에만 쓴다. 보도로만 확인한 값에는 '보도'라고 적는다.
// 광고: GuideMid → PageFooterAds(HomeTop → InArticle → 쿠팡). 종류·차례·자리·폭은 종전 그대로이고, 광고 위의 높이는 어느 폭에서도 종전보다 커지면 안 된다.
// 광고 둘레의 틀(4칸 + 8칸, 상자 → 광고 → 네 칸)은 종전 줄을 그대로 둔다 — ad-audit --diff 가 광고 바로 위의 새 줄을 막는다.

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import Link from "@/components/AppLink";
import JsonLd from "@/components/JsonLd";
import PageFooterAds from "@/components/PageFooterAds";
import { GuideMidAd } from "@/components/AdPlacement";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import {
  COUNTRY_PAY_CHECKED_ON,
  japanYearlyByAge,
  minimumWages,
  notedWages,
  OECD_AVERAGE_USD_PPP,
  OECD_MINIMUM_WAGES_URL,
  OECD_WAGES_URL,
  oecdMinimumWages,
  oecdRanking,
  usaWeeklyByAge,
} from "@/data/countryPay";
import {
  againstKorea,
  asianCountries,
  japanAverageNetYen,
  korea,
  localNet,
  localNetRows,
  manwon,
  NET_PAY_RATES,
  oecdRow,
  payRow,
  payRows,
  perMonth,
  perYear,
  placeRow,
  timesText,
  westernCountries,
} from "@/lib/global/countryPayView";
import { keepAmounts, localAmount } from "@/lib/global/localAmount";
import { OVERSEAS_RULES_YEAR } from "@/lib/global/taxEngine";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbLd, datasetLd, faqLd } from "@/lib/structuredData";
import {
  AgeTable,
  CountryPayTable,
  LINK,
  MinimumWageTable,
  OecdMinimumWageList,
  OlderOecdTable,
  OtherCountriesTable,
  RankingTable,
  RatesTable,
} from "./GlobalTables";
import NetPayTool from "./NetPayTool";

export const dynamic = "force-static";

const PATH = "/global";
const PLACES = oecdRanking.length;
const top = oecdRanking[0];
const topPpp = oecdRanking.find((r) => r.rankPpp === 1)!;
const usa = oecdRow("USA");
const japan = oecdRow("JPN");
const usaMean = payRow("USA", "평균 연봉");
const usaMedian = payRow("USA", "중위 연봉");
const japanMean = payRow("JPN", "평균 연봉");
const chinaPublic = payRow("CHN", "비사영 단위 평균");
const chinaPrivate = payRow("CHN", "사영기업 평균");
const vietnam = payRow("VNM", "임금을 받는 사람 평균");
const koreaMean = payRow("KOR", "평균 월급");
const koreaMedian = payRow("KOR", "중위 월급");
const wage = (place: string) => minimumWages.find((r) => r.place === place)!;
const koreaWage = wage("한국");
const japanWage = wage("일본 전국 평균");
const geneva = wage("스위스 제네바주");
const vietnamWages = [wage("베트남 하노이 등 1지역"), ...["베트남 2지역", "베트남 4지역"].map((place) => notedWages.find((r) => r.place === place)!)];
const koreaWageRank = oecdMinimumWages.find((r) => r.code === "KOR")!;
const month = (row: { won: number; per: "year" | "month" | "week" }) => manwon(perMonth(row.won, row.per));
/** 2024년 12월 한국 평균 월급의 몇 % 인지 — 세는 사람이 달라 어림이다 */
const shareOfKorea = (row: { won: number; per: "year" | "month" | "week" }) => Math.round((perMonth(row.won, row.per) / koreaMean.won) * 100);

const TITLE = `나라별 평균 연봉 순위: 한국 ${korea.rankWon}위, 미국·일본·중국·베트남`;
const DESCRIPTION = `OECD ${PLACES}개국의 2025년 평균 연봉을 원화로 비교했습니다. 한국 ${manwon(korea.won)}(${korea.rankWon}위), 미국 ${manwon(usa.won)}, 일본 ${manwon(japan.won)}입니다. 중국·베트남·대만 월급과 나라별 최저임금도 있습니다.`;

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  ogType: "article",
  publishedTime: "2025-11-20",
  modifiedTime: "2026-12-27",
  keywords: [
    "나라별 평균 연봉",
    "나라별 평균 연봉 순위",
    "국가별 평균 임금",
    "OECD 평균 임금 순위",
    "미국 평균 연봉",
    "일본 평균 연봉",
    "중국 평균 월급",
    "베트남 평균 월급",
    "나라별 최저임금",
  ],
});

/** 첫 광고 아래 네 칸 — 가장 많이 찾는 네 나라의 한 달 평균. 나라마다 세는 사람이 달라 누구의 평균인지 칸마다 적는다(한 줄을 넘기면 아래 광고가 밀린다) */
const TILES = [
  { id: "usa", name: "미국", what: "시간제 포함 평균", row: usaMean },
  { id: "japan", name: "일본", what: "시간제 포함 평균", row: japanMean },
  { id: "china", name: "중국", what: "비사영 단위 평균", row: chinaPublic },
  { id: "vietnam", name: "베트남", what: "임금 근로자 평균", row: vietnam },
];

const COUNTRY_LINKS: readonly { href: string; label: string }[] = [
  ...TILES.map(({ id, name }) => ({ href: `#${id}`, label: name })),
  ...[...asianCountries, ...westernCountries].map(({ code, name }) => ({ href: `#${code.toLowerCase()}`, label: name })),
];
const TOPIC_LINKS: readonly { href: string; label: string }[] = [
  { href: "#minimum-wage", label: "나라별 최저임금" },
  { href: "#net-pay", label: "해외 연봉 실수령액" },
  { href: "#rates", label: "환율과 계산 방법" },
];

/** 나라 이름으로 바로 가는 목록 — PC 는 순위 표 왼쪽, 휴대폰은 마지막 광고 아래 */
function JumpNav({ className }: { className?: string }) {
  const items =
    "flex flex-wrap gap-2 text-sm [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center lg:[&_a]:min-h-9 [&_a]:rounded-full [&_a]:border [&_a]:border-border [&_a]:bg-card [&_a]:px-3 " +
    "[&_a]:text-inherit [&_a]:no-underline [&_a]:transition-colors [&_a:hover]:border-electric [&_a:hover]:text-electric";
  return (
    <nav aria-label="나라별로 바로 가기" className={className}>
      {[COUNTRY_LINKS, TOPIC_LINKS].map((links) => (
        <ul key={links[0].href} className={`mt-2 first:mt-0 ${items}`}>
          {links.map(({ href, label }) => (
            <li key={href}><a href={href}>{label}</a></li>
          ))}
        </ul>
      ))}
    </nav>
  );
}

const bangkok = placeRow("방콕");
const manila = placeRow("마닐라 수도권");
const cebu = placeRow("세부가 있는 중부 비사야");
const jakarta = placeRow("자카르타");

const [japan500, japan1000] = [localNet("JP", 5_000_000), localNet("JP", 10_000_000)];
const usa100 = localNet("US", 100_000);
/** 세후는 가정을 둔 계산이라 질문의 답에는 끝자리를 접어 적는다 */
const about = (amount: number, unit: number) => Math.round(amount / unit) * unit;

const FAQ_ITEMS = [
  {
    question: "한국 평균 연봉은 OECD에서 몇 위인가요?",
    answer: `2025년 평균 연봉을 원화로 바꾸면 ${manwon(korea.won)}으로 ${PLACES}개국 가운데 ${korea.rankWon}위입니다. 물가를 맞춘 달러로는 ${localAmount(korea.usdPpp, "USD")}로 ${korea.rankPpp}위이고, OECD 평균 ${localAmount(OECD_AVERAGE_USD_PPP, "USD")}의 ${((korea.usdPpp / OECD_AVERAGE_USD_PPP) * 100).toFixed(1)}%입니다. 2025년 값이 아직 없는 회원국 다섯 곳은 순위에서 뺐습니다.`,
  },
  {
    question: "원화 순위와 물가 반영 순위는 왜 다른가요?",
    answer: `원화 순위는 그 나라 돈을 2025년 평균 환율로 바꾼 금액의 차례라, 환율이 오르내리면 함께 움직입니다. 물가 반영 순위는 같은 물건을 사는 데 드는 돈을 맞춘 달러로 비교한 것입니다. 물가가 비싼 나라는 내려가고 싼 나라는 올라갑니다. ${top.name}는 원화로 1위지만 물가를 맞추면 ${topPpp.name}가 1위입니다.`,
  },
  {
    question: "일본과 한국 가운데 어디가 월급이 많나요?",
    answer: `OECD 2025년 자료로는 한국이 많습니다. 원화로 한 달 평균이 한국 ${manwon(korea.won / 12)}, 일본 ${manwon(japan.won / 12)}이고, 물가를 맞춰도 한국이 앞섭니다. 시간당 최저임금은 2027년 1월 1일에 한국 ${localAmount(koreaWage.amount, "KRW")}, 일본 전국 평균 ${localAmount(japanWage.amount, "JPY")}입니다. ${localAmount(japanWage.amount, "JPY")}은 2026년 평균 환율로 ${localAmount(japanWage.won, "KRW")}, 2026년 12월 24일 환율로 ${localAmount(japanWage.wonLast, "KRW")}입니다.`,
  },
  {
    question: "세계에서 평균 연봉이 가장 높은 나라는 어디인가요?",
    answer: `OECD ${PLACES}개국 가운데서는 원화로 ${top.name}(${manwon(top.won)}), 물가를 맞추면 ${topPpp.name}(${localAmount(topPpp.usdPpp, "USD")})입니다. 2025년 금액입니다. OECD에 들지 않은 나라는 같은 방식으로 계산한 값이 없어 순위에 넣지 않았습니다.`,
  },
  {
    question: "일본 연봉 500만 엔, 1,000만 엔의 실수령액은 얼마인가요?",
    answer: `도쿄에 혼자 사는 40세 미만이라면 500만 엔은 1년에 약 ${localAmount(about(japan500.net, 10_000), "JPY")}(한 달 ${manwon(japan500.wonPerMonth)}), 1,000만 엔은 약 ${localAmount(about(japan1000.net, 10_000), "JPY")}(한 달 ${manwon(japan1000.wonPerMonth)})이 남습니다. ${OVERSEAS_RULES_YEAR}년 기준으로 소득세, 주민세, 건강보험, 후생연금, 고용보험을 뺀 계산입니다. 원화는 2026년 평균 환율입니다.`,
  },
  {
    question: "미국 연봉 10만 달러의 실수령액은 얼마인가요?",
    answer: `캘리포니아에 사는 1인 가구라면 1년에 약 ${localAmount(about(usa100.net, 1_000), "USD")}, 한 달 약 ${manwon(usa100.wonPerMonth)}이 남습니다. ${OVERSEAS_RULES_YEAR}년 기준으로 연방과 주의 소득세, 사회보장세, 메디케어, 주 장애보험료를 뺀 계산입니다. 회사 건강보험료와 퇴직연금은 빼지 않았고, 주 소득세는 주마다 다릅니다. 원화는 2026년 평균 환율입니다.`,
  },
  {
    question: "최저임금이 가장 높은 나라는 어디인가요?",
    answer: `OECD가 물가를 맞춰 비교한 2025년 시간당 최저임금은 ${oecdMinimumWages[0].name}이 ${oecdMinimumWages[0].usdPpp.toFixed(2)}달러로 가장 높고, 한국은 ${koreaWageRank.usdPpp.toFixed(2)}달러로 ${oecdMinimumWages.length}개국 가운데 ${koreaWageRank.rank}위입니다. 이 페이지의 표에 든 지역 가운데서는 스위스 제네바주가 시간당 ${localAmount(geneva.amount, geneva.currency)}(2027년, 보도 기준)으로 가장 높습니다.`,
  },
  {
    question: "베트남 최저임금은 얼마인가요?",
    answer: `2027년 1월 1일부터 지역에 따라 한 달 ${localAmount(vietnamWages[2].amount, "VND")}에서 ${localAmount(vietnamWages[0].amount, "VND")}까지입니다. 하노이·호찌민·하이퐁 시내가 든 1지역이 ${localAmount(vietnamWages[0].amount, "VND")}으로 약 ${manwon(vietnamWages[0].won)}입니다(2026년에는 531만 동). 다낭 시내가 든 2지역은 ${localAmount(vietnamWages[1].amount, "VND")}, 약 ${manwon(vietnamWages[1].won)}입니다. 원화는 2026년 평균 환율입니다.`,
  },
  {
    question: "방콕, 마닐라, 세부, 자카르타의 평균 월급은 얼마인가요?",
    answer: `방콕은 ${localAmount(bangkok.amount, bangkok.currency)}(2026년 3분기)로 약 ${month(bangkok)}입니다. 필리핀은 보도에 따르면 마닐라 수도권이 ${localAmount(manila.amount, manila.currency)}, 세부가 있는 중부 비사야가 ${localAmount(cebu.amount, cebu.currency)}로 약 ${month(manila)}과 ${month(cebu)}입니다(2024년 8월, 직원 10명 이상 사업체의 전일제). 자카르타는 보도에 따르면 세금을 뺀 월급이 ${localAmount(jakarta.amount, jakarta.currency)}(2026년 8월), 약 ${month(jakarta)}입니다. 원화는 그해 평균 환율입니다.`,
  },
  {
    question: "북한 평균 월급은 얼마인가요?",
    answer: "공식 통계가 없습니다. 북한 당국이 발표한 평균 임금을 찾지 못했고, 국제노동기구 통계에도 북한 값이 없습니다. 그래서 금액을 적지 않습니다.",
  },
  {
    question: "OECD 평균 임금은 어떻게 낸 숫자인가요?",
    answer: `나라 전체가 준 임금 총액을 직원 수로 나누고, 시간제 직원을 전일제로 일한 것으로 바꿔 계산한 세전 금액입니다. 그래서 각 나라 통계 기관이 따로 발표하는 평균과 다릅니다. 한국도 국가데이터처 통계로는 한 달 평균 ${month(koreaMean)}, 중위 ${month(koreaMedian)}(2024년 12월)입니다.`,
  },
];

/** 1월 1일에 한국 요율의 해만 바뀐다 — 그때는 두 해를 나눠 적는다 */
const RULES_YEARS = (CURRENT_RATES_YEAR as number) === OVERSEAS_RULES_YEAR ? `모두 ${OVERSEAS_RULES_YEAR}년` : `한국은 ${CURRENT_RATES_YEAR}년, 나머지는 ${OVERSEAS_RULES_YEAR}년`;

const H2 = "text-xl font-black text-navy sm:text-2xl";
const P = "mt-2 text-[15px] leading-7 text-foreground";
const NOTE = "mt-3 text-sm leading-6 text-muted-foreground";

/** 접어 둔 글 — 자바스크립트 없이 펼쳐진다 */
function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-b border-border first:border-t">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 break-keep py-2 text-[15px] font-bold leading-6 [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      {children}
    </details>
  );
}

export default function GlobalPayPage() {
  return (
    <div className="min-h-screen pb-12 pt-[5.5rem] lg:pt-28">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "나라별 평균 연봉 순위", path: PATH },
          ]),
          datasetLd({
            name: `OECD ${PLACES}개국 평균 연봉과 원화 금액 (2025년)`,
            description: `OECD 평균 임금 통계의 2025년 값 ${PLACES}개국을 2025년 평균 환율로 바꾼 원화 연봉·월급과, 원화 순위, 구매력 달러 순위입니다. 전일제로 바꿔 계산한 세전 금액입니다.`,
            url: PATH,
            datePublished: "2026-12-27",
            dateModified: COUNTRY_PAY_CHECKED_ON,
            keywords: ["나라별 평균 연봉", "OECD 평균 임금", "국가별 임금 비교"],
            citation: { name: "OECD Average annual wages", url: "https://www.oecd.org/en/data/indicators/average-annual-wages.html" },
            isBasedOn: OECD_WAGES_URL,
            temporalCoverage: "2025",
            variableMeasured: ["평균 연봉(원)", "평균 월급(원)", "원화 순위", "구매력 달러 순위"],
          }),
          faqLd(FAQ_ITEMS),
        ]}
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 gap-y-2.5">
          <div className="lg:col-span-4">
            <h1 className="text-[1.75rem] font-black leading-9 tracking-tight text-navy sm:text-4xl sm:leading-[2.75rem] lg:text-[2.5rem] lg:leading-[3rem]">
              나라별 평균 연봉 순위
            </h1>
            {/* 한 덩어리 글로 둔다 — 값마다 글 조각이 나뉘면 웹 글꼴이 도착할 때 화면 밀림(CLS)이 커진다(2026-12-25) */}
            <p className="mt-1.5 text-[15px] leading-6 text-foreground lg:mt-4 lg:text-base lg:leading-7">
              {keepAmounts(`한국의 평균 연봉은 ${manwon(korea.won)}(2025년)으로 OECD ${PLACES}개국 가운데 ${korea.rankWon}위입니다. 가장 높은 ${top.name}는 ${manwon(top.won)}, 미국은 ${manwon(usa.won)}, 일본은 ${manwon(japan.won)}입니다. 물가를 맞춰 비교하면 한국은 ${korea.rankPpp}위입니다.`)}
            </p>
            <div className="hidden lg:block">
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                {keepAmounts(`물가를 맞춘 달러로 한국은 ${localAmount(korea.usdPpp, "USD")}, OECD 평균은 ${localAmount(OECD_AVERAGE_USD_PPP, "USD")}입니다.`)}
              </p>
              <JumpNav className="mt-6 border-t border-border pt-6" />
            </div>
          </div>

          {/* 결과 */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-2xl border border-border bg-card px-3 py-1.5 sm:px-5 sm:py-3">
              <RankingTable />
              <p className="mt-1.5 text-xs leading-[18px] text-muted-foreground">
                OECD가 전일제로 바꿔 계산한 세전 금액, 2025년 평균 환율(1달러 1,422원). 물가 반영은 물건값 차이를 맞춘 순위입니다.
              </p>
            </div>

            {/* 본문 중간 광고 — 차트 카드와 국가별 요약 타일 사이,
                하단 PageFooterAds 와는 타일 섹션으로 간격 확보 */}
            <GuideMidAd />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {TILES.map(({ id, name, what, row }) => (
                <a key={id} href={`#${id}`} className="rounded-2xl border border-border bg-card p-4 text-center transition-colors hover:border-electric">
                  <span className="mb-1 block text-base font-bold leading-6">{name}</span>
                  <span className="mb-1 block text-xs text-muted-foreground">{what}</span>
                  <span className="block text-lg font-bold text-foreground">{`월 ${month(row)}`}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{row.period}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
      <PageFooterAds maxWidth="4xl" />

      <div className="mx-auto max-w-6xl space-y-14 px-4 sm:px-6 lg:px-8">
        <JumpNav className="lg:hidden" />

        <div className="grid gap-x-12 gap-y-14 lg:grid-cols-2 [&>section]:min-w-0">
          <section id="usa" aria-labelledby="usa-title">
            <h2 id="usa-title" className={H2}>미국 평균 연봉과 월급</h2>
            <p className={P}>
              {keepAmounts(`미국 직장인의 평균 연봉은 ${localAmount(usaMean.amount, "USD")}(2025년), 약 ${manwon(usaMean.won)}입니다. 한 달로는 ${month(usaMean)}입니다. 한가운데 있는 사람의 연봉인 중위는 ${localAmount(usaMedian.amount, "USD")}, 약 ${manwon(usaMedian.won)}입니다.`)}
            </p>
            <div className="mt-4"><CountryPayTable rows={payRows("USA")} caption="미국의 평균과 중위 임금" /></div>
            <h3 className="mt-6 text-base font-bold">나이별 미국 월급</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">전일제 직원의 중위 주급(2026년 3분기)을 한 달로 바꿨습니다.</p>
            <div className="mt-1">
              <AgeTable
                caption="미국 전일제 직원의 나이별 중위 주급과 한 달 원화"
                unit="중위 주급"
                rows={usaWeeklyByAge.map((r) => ({ age: r.age, local: localAmount(r.amount, "USD"), won: manwon(perMonth(r.won, "week")) }))}
              />
            </div>
            <p className={NOTE}>
              {keepAmounts(`OECD가 같은 방식으로 계산한 금액으로는 미국이 ${manwon(usa.won)}으로 한국의 ${timesText(againstKorea("USA").won)}, 물가를 맞추면 ${timesText(againstKorea("USA").ppp)}입니다. OECD는 시간제를 전일제로 바꿔 계산하고 사회보장청은 몇 달만 일한 사람까지 그대로 세어, 두 평균이 다릅니다.`)}
            </p>
          </section>

          <section id="japan" aria-labelledby="japan-title">
            <h2 id="japan-title" className={H2}>일본 평균 연봉과 월급</h2>
            <p className={P}>
              {keepAmounts(`일본 직장인의 평균 연봉은 ${localAmount(japanMean.amount, "JPY")}(2025년), 약 ${manwon(japanMean.won)}입니다. 한 달로는 ${month(japanMean)}입니다. 도쿄에 혼자 사는 40세 미만이라면 세금과 보험료를 뺀 세후는 한 달 약 ${manwon((japanMean.won * japanAverageNetYen) / japanMean.amount / 12)}입니다(${OVERSEAS_RULES_YEAR}년 규정과 2025년 평균 환율로 이 사이트가 계산).`)}
            </p>
            <div className="mt-4"><CountryPayTable rows={payRows("JPN")} caption="일본의 평균과 중위 임금" /></div>
            <h3 className="mt-6 text-base font-bold">나이별 일본 평균 연봉</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">국세청의 5세 단위 표(2025년)를 10년씩 합쳐 계산했습니다.</p>
            <div className="mt-1">
              <AgeTable
                caption="일본 민간 회사 직원의 나이별 평균 연봉과 한 달 원화"
                unit="평균 연봉"
                rows={japanYearlyByAge.map((r) => ({ age: r.age, local: localAmount(r.amount, "JPY"), won: manwon(r.won / 12) }))}
              />
            </div>
            <p className={NOTE}>
              {keepAmounts(`OECD가 같은 방식으로 계산한 금액으로는 일본이 ${manwon(japan.won)}으로 한국(${manwon(korea.won)})의 ${timesText(againstKorea("JPN").won)}, 물가를 맞추면 ${timesText(againstKorea("JPN").ppp)}입니다.`)}
            </p>
          </section>

          <section id="china" aria-labelledby="china-title">
            <h2 id="china-title" className={H2}>중국 평균 연봉과 월급</h2>
            <p className={P}>
              {keepAmounts(`중국은 도시 직원의 평균을 둘로 나눠 발표합니다. 정부기관과 외국계 기업 같은 비사영 단위는 한 해 ${localAmount(chinaPublic.amount, "CNY")}, 약 ${manwon(chinaPublic.won)}(한 달 ${month(chinaPublic)})입니다. 사영기업은 ${localAmount(chinaPrivate.amount, "CNY")}, 약 ${manwon(chinaPrivate.won)}(한 달 ${month(chinaPrivate)})입니다. 2025년 세전 금액입니다.`)}
            </p>
            <div className="mt-4"><CountryPayTable rows={payRows("CHN")} caption="중국 도시 직원의 평균 임금" /></div>
            <p className={NOTE}>
              {keepAmounts(`한국 임금근로 일자리의 한 달 평균 ${month(koreaMean)}(2024년 12월)과 비교하면 비사영 단위는 ${shareOfKorea(chinaPublic)}%, 사영기업은 ${shareOfKorea(chinaPrivate)}%입니다. 세는 사람이 달라 어림으로만 보세요. 농촌과 자영업자는 빠져 있고, 중위 임금은 발표에 없습니다.`)}
            </p>
          </section>

          <section id="vietnam" aria-labelledby="vietnam-title">
            <h2 id="vietnam-title" className={H2}>베트남 평균 월급과 연봉</h2>
            <p className={P}>
              {keepAmounts(`베트남에서 임금을 받는 사람의 평균 월급은 ${localAmount(vietnam.amount, "VND")}(2026년 1~9월), 약 ${month(vietnam)}입니다. 1년이면 ${manwon(perYear(vietnam.won, vietnam.per))}입니다. 도시는 ${localAmount(placeRow("도시").amount, "VND")}으로 ${month(placeRow("도시"))}, 농촌은 ${localAmount(placeRow("농촌").amount, "VND")}으로 ${month(placeRow("농촌"))}입니다.`)}
            </p>
            <div className="mt-4"><CountryPayTable rows={payRows("VNM")} caption="베트남의 평균 월 소득" /></div>
            <p className={NOTE}>
              {keepAmounts(`한국 임금근로 일자리의 한 달 평균 ${month(koreaMean)}(2024년 12월)의 ${shareOfKorea(vietnam)}%쯤입니다. 세는 사람이 달라 어림으로만 보세요. 세금을 떼기 전 금액인지는 발표에 적혀 있지 않습니다.`)}
            </p>
          </section>
        </div>

        <section aria-labelledby="others-title">
          <h2 id="others-title" className={H2}>다른 나라 평균 월급</h2>
          <p className={P}>각 나라 통계 기관과 국제노동기구가 낸 금액을 한 달 원화로 바꿨습니다. 나라마다 세는 사람이 달라 이 표로 순위를 매길 수는 없습니다.</p>
          <div className="mt-6 grid gap-x-12 gap-y-10 lg:grid-cols-2 [&>div]:min-w-0">
            <div id="asia">
              <h3 className="mb-1 text-base font-bold">아시아</h3>
              <OtherCountriesTable group="asia" caption="아시아 8곳의 한 달 평균과 중위 임금" />
              <p className={NOTE}>북한은 공식 평균 임금 통계가 없고, 국제노동기구 통계에도 값이 없습니다.</p>
            </div>
            <div id="west">
              <h3 className="mb-1 text-base font-bold">유럽·북미·호주</h3>
              <OtherCountriesTable group="west" caption="유럽·북미·호주 7곳의 한 달 평균과 중위 임금" />
            </div>
          </div>
        </section>

        <section id="minimum-wage" aria-labelledby="minimum-wage-title">
          <h2 id="minimum-wage-title" className={H2}>나라별 최저임금 2027</h2>
          <p className={P}>
            {`2027년 1월 1일 기준 금액입니다. 한국은 시간당 ${localAmount(koreaWage.amount, "KRW")}, 일본은 전국 평균 ${localAmount(japanWage.amount, "JPY")}, 미국 연방은 ${localAmount(wage("미국 연방").amount, "USD")}입니다. 원화는 2026년 평균 환율로 바꿨고, 그 아래 작은 글씨는 2026년 12월 24일 환율입니다.`}
          </p>
          <div className="mt-6 grid gap-x-12 gap-y-10 lg:grid-cols-2 [&>div]:min-w-0">
            <MinimumWageTable per="hour" />
            <div className="space-y-8">
              <MinimumWageTable per="month" />
              <MinimumWageTable per="day" />
              <p className="text-sm leading-6 text-muted-foreground">
                싱가포르는 나라 전체의 법정 최저임금이 없습니다. 인도는 전국에 하나로 정한 금액을, 북한은 공식 금액을 찾지 못했습니다. 한국 금액의 월급과 세후는 <Link href="/minimum-wage-2027" className={LINK}>2027 최저임금</Link>에 있습니다.
              </p>
              <div>
                <h3 className="mb-1 text-base font-bold">물가를 맞춘 최저임금 순위</h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  {`OECD 회원국 가운데 법정 최저임금이 있는 ${oecdMinimumWages.length}개국의 2025년 시간당 금액을 구매력 달러로 바꾼 것입니다. 한국은 ${koreaWageRank.usdPpp.toFixed(2)}달러로 ${koreaWageRank.rank}위입니다. `}
                  <a href={OECD_MINIMUM_WAGES_URL} target="_blank" rel="noopener noreferrer" className={LINK}>OECD 자료(CSV 파일)</a>
                </p>
                {/* 접어 둔 글자는 펼칠 때 그려져, 드문 글자('튀르키예')의 글꼴 조각을 미리 받지 않는다 */}
                <div className="mt-3">
                  <Fold title={`${oecdMinimumWages.length}개국 순위 보기`}><div className="pb-4"><OecdMinimumWageList /></div></Fold>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="net-pay" aria-labelledby="net-pay-title">
          <h2 id="net-pay-title" className={H2}>미국·일본·싱가포르 연봉 실수령액</h2>
          <p className={P}>
            {keepAmounts(`같은 연봉을 한국과 세 나라에서 받는다고 보고 세금과 사회보험료를 뺐습니다. ${RULES_YEARS} 기준이고 환율은 2026년 평균입니다.`)}
          </p>
          <div className="mt-4"><NetPayTool rates={NET_PAY_RATES} /></div>

          <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-2 [&>div]:min-w-0">
            <div>
              <h3 className="mb-1 text-base font-bold">현지 연봉별 실수령액</h3>
              <table className="w-full text-left [&_td]:px-0 [&_td]:py-1.5 [&_td]:pl-3 [&_td]:text-right [&_td]:text-sm [&_th]:bg-transparent [&_th]:px-0 [&_thead_th]:py-1.5 [&_thead_th]:text-xs [&_thead_th]:text-muted-foreground [&_tbody_th]:py-1.5 [&_tbody_th]:text-sm [&_tbody_th]:font-normal">
                <caption className="sr-only">미국 캘리포니아, 일본 도쿄, 싱가포르에서 받는 연봉별 실수령액</caption>
                <thead>
                  <tr>
                    <th scope="col">세전 연봉</th>
                    <th scope="col" className="text-right">세후 1년</th>
                    <th scope="col" className="text-right">세후 한 달</th>
                  </tr>
                </thead>
                {localNetRows.map(({ country, place, currency, rows }) => (
                  <tbody key={country}>
                    <tr><th scope="rowgroup" colSpan={3} className="!pt-4 !font-bold text-foreground">{place}</th></tr>
                    {rows.map((r) => (
                      <tr key={r.gross}>
                        <th scope="row" className="whitespace-nowrap">{localAmount(r.gross, currency)}</th>
                        <td className="whitespace-nowrap">{localAmount(r.net, currency)}</td>
                        <td className="whitespace-nowrap font-bold">{manwon(r.wonPerMonth)}</td>
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
            <div>
              <h3 className="mb-1 text-base font-bold">이렇게 계산했습니다</h3>
              <p className="text-sm leading-6 text-muted-foreground">부양가족이 없는 1인 가구가 한 해 내내 월급만 받았다고 보았습니다.</p>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
                <li>
                  {`한국: ${CURRENT_RATES_YEAR}년 기준으로 연간 소득세를 추정하고 지방소득세와 4대보험을 뺍니다. 비과세 식대와 월별 간이세액표를 쓰는 `}
                  <Link href="/" className={LINK}>연봉 계산기</Link>
                  {" 결과와는 조금 다를 수 있습니다."}
                </li>
                <li>
                  미국: <a href="https://www.irs.gov/pub/irs-drop/rp-25-32.pdf" target="_blank" rel="noopener noreferrer" className={LINK}>연방 소득세</a>, <a href="https://www.ftb.ca.gov/forms/2026/2026-540-tax-rate-schedules.pdf" target="_blank" rel="noopener noreferrer" className={LINK}>캘리포니아 주 소득세</a>, <a href="https://www.irs.gov/taxtopics/tc751" target="_blank" rel="noopener noreferrer" className={LINK}>사회보장세와 메디케어</a>, <a href="https://edd.ca.gov/en/payroll_taxes/rates_and_withholding/" target="_blank" rel="noopener noreferrer" className={LINK}>주 장애보험료</a>를 뺍니다. 표준공제를 넣었습니다. 회사 건강보험료와 퇴직연금은 회사마다 달라 빼지 않았습니다.
                </li>
                <li>
                  일본: 도쿄에 사는 40세 미만 직원으로 보고 <a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm" target="_blank" rel="noopener noreferrer" className={LINK}>소득세</a>, <a href="https://www.tax.metro.tokyo.lg.jp/kazei/life/kojin_ju" target="_blank" rel="noopener noreferrer" className={LINK}>주민세</a>, <a href="https://www.kyoukaikenpo.or.jp/assets/R8_13tokyo.pdf" target="_blank" rel="noopener noreferrer" className={LINK}>건강보험과 후생연금</a>, 고용보험료를 뺍니다. 주민세는 이듬해에 내지만 그해 몫으로 보았습니다.
                </li>
                <li>
                  싱가포르: 한 해 183일 이상 일한 외국인으로 보고 <a href="https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates" target="_blank" rel="noopener noreferrer" className={LINK}>소득세</a>만 뺍니다. 국민과 영주권자는 <a href="https://www.cpf.gov.sg/employer/employer-obligations/who-should-receive-cpf-contributions" target="_blank" rel="noopener noreferrer" className={LINK}>중앙적립기금</a>을 따로 냅니다.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="faq-title" className="max-w-3xl">
          <h2 id="faq-title" className={H2}>나라별 연봉 자주 묻는 질문</h2>
          <div className="mt-4">
            {FAQ_ITEMS.map((item) => (
              <Fold key={item.question} title={item.question}>
                <p className="faq-answer pb-4 text-[15px] leading-7 text-muted-foreground">{item.answer}</p>
              </Fold>
            ))}
          </div>
          <p className={NOTE}>
            한국 안의 평균은 <Link href="/career-stages-2026" className={LINK}>나이별 평균 연봉</Link>과 <Link href="/salary-db/ranking" className={LINK}>대기업 연봉 순위</Link>에서 볼 수 있습니다.
          </p>
        </section>

        <section id="rates" aria-labelledby="rates-title">
          <h2 id="rates-title" className={H2}>환율과 계산 방법</h2>
          <div className="mt-3 grid gap-x-12 gap-y-8 lg:grid-cols-2 [&>div]:min-w-0">
            <div>
              <p className="text-sm leading-6 text-muted-foreground">
                <a href="http://www.smbs.biz/ExRate/StdExRate.jsp" target="_blank" rel="noopener noreferrer" className={LINK}>서울외국환중개</a>가 고시한 매매기준율을 날짜별로 평균한 원화 값입니다. 2025년 금액은 2025년 평균, 2026년 금액과 최저임금은 2026년 1월 2일부터 12월 24일까지의 평균으로 바꿨습니다. 2023년과 2024년 자료는 그해 평균을 썼습니다. 이 고시에 없는 아이슬란드와 코스타리카 돈은 OECD의 연평균 환율입니다.
              </p>
              <div className="mt-3"><Fold title="통화별 환율 보기"><RatesTable /></Fold></div>
              <p className={NOTE}>2026년 하반기에 원화 값이 올라, 12월 24일 환율로 바꾸면 2026년 평균보다 5.5~13.1% 적게 나옵니다.</p>
            </div>
            <div>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
                <li>
                  순위 표는 <a href="https://www.oecd.org/en/data/indicators/average-annual-wages.html" target="_blank" rel="noopener noreferrer" className={LINK}>OECD 평균 임금</a>의 2025년 값입니다. 자국 통화 금액에 2025년 평균 환율을 곱해 원화로 바꿨습니다.
                </li>
                <li>물가 반영 순위는 OECD가 2025년 물가와 구매력으로 바꾼 달러의 차례입니다. 이 달러는 시장 환율로 원화로 바꾸면 안 됩니다.</li>
                <li>주급은 52를 곱하고 12로 나눠 한 달로, 연봉은 12로 나눠 한 달로 바꿨습니다.</li>
                <li>각 나라 통계는 {COUNTRY_PAY_CHECKED_ON.replace(/^(\d+)-(\d+)-(\d+)$/, (_, y, m, d) => `${y}년 ${Number(m)}월 ${Number(d)}일`)}에 원문을 확인했습니다. 원문을 열지 못해 보도로만 확인한 금액에는 그렇게 적었습니다. 호주 통계청은 그날 누리집이 닫혀 있어 웹 보관소의 사본을 읽었습니다.</li>
              </ul>
              <div className="mt-4"><Fold title="2025년 값이 아직 없는 OECD 회원국 보기"><OlderOecdTable /></Fold></div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
