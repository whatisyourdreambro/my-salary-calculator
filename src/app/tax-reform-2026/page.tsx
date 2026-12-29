// src/app/tax-reform-2026/page.tsx
// 2027년 달라지는 제도 — 월급·세금·보험·휴가 (2026-12-27 에 '2026 세법개정안 총정리'를 넓혀 새로 씀. 주소는 그대로 둔다)
//
// 12월 30일~1월 10일에 사람들이 찾는 말('2027년 달라지는 제도', '2027년 바뀌는 것', '2027 노동법 개정')에 답한다.
//  - 이 쪽이 맡은 물음: 2027년에 무엇이 언제 바뀌고 누가 느끼나. 자세한 셈은 줄마다 잇는 계산기와 글이 맡고 여기서 되풀이하지 않는다
//    (요율 = /social-insurance-rates-2027, 최저임금 = /minimum-wage-2027, 연말정산 = /year-end-tax-2027).
//    /tax-changes-2026 은 '2026년에 달라진 세금'이라 겹치지 않는다.
//  - 자료는 src/lib/changes2027.ts. 요율·실수령은 정본 상수와 엔진에서 나온다. 줄마다 조문과 공포일이 있고 맨 아래 '근거와 출처'에 보인다.
//  - 광고 부품·개수·차례는 종전과 같다. 광고 위의 높이는 어느 폭에서도 종전보다 커지면 안 된다(docs/ad-experiments.md 2026-12-27).
//    세법 카드, 없어지는 공제, 보험·휴가·수당의 자세한 설명, 출처는 마지막 광고(HomeTopAd) 아래 ReformMore.tsx 에 둔다.
//  - '올해'·'내년' 대신 연도와 날짜로 쓴다.
//
// ★ 다시 볼 날
//  ① 2026년 12월 29일 국무회의와 관보: 고용보험법 시행령 등 고용노동부 소관 대통령령안(고용보험료율 1.0%, 가입 기준 월 80만원,
//     실업급여 상한), 공무원보수규정, 장기요양보험법 시행령, 두루누리·출산휴가 급여 상한 고시. 공포되면 changes2027.ts 의 '공포되면 고칠 곳'을 따른다.
//  ② 정부 책자 「2027년부터 이렇게 달라집니다」(재정경제부, 2026년 12월 31일 공개 예정): 나오면 날짜순 표의 모든 줄과 견준다(작은 변경으로 따로).
//  ③ 2027년 3월 31일까지 국민연금 상한·하한 고시, 6월 10일 전 연차 분할 시행령, 7월 아동기본수당 법.
//  ④ /calc/freelancer-yearly-quick 이 3.3% 계산기로 바뀌면 프리랜서 줄의 링크(지금은 /income-tax-2026 의 2.2% 설명)를 그쪽으로 옮긴다.
//  ⑤ 혼인지원금 신청 방법(성평등가족부, 2027년 하반기 예정)이 나오면 그 줄과 아래 글에 적는다.
//
// 세법의 근거(국가법령정보센터 조문·부칙 직접 확인): 소득세법 법률 제22151호, 조세특례제한법 제22152호, 종합부동산세법 제22153호
// (모두 2026-12-22 공포), 국회예산정책처 「2026년 개정세법 심의 결과 및 주요 내용」(2026-12-18, nabo.go.kr releasesView idx=9605).
// 지방 이주수당 비과세는 공포된 소득세법 본문에서 근거를 찾지 못해 다루지 않는다. 공정시장가액비율은 법에 70~100% 범위만 있다.

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Calendar, ArrowRight, Calculator } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, articleLd, speakableLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, CalcResultAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareButtons from "@/components/ShareButtons";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import {
  CHECKED_ON,
  CHECKED_ON_KO,
  DATED_CHANGES,
  EMPLOYMENT_OPEN,
  EMPLOYMENT_PLAN_LABEL,
  EMPLOYMENT_PLAN_MORE,
  EXAMPLE,
  KEY_ROWS,
  LEAVE_PAY_CAPS,
  NET_PAY_ROWS,
  OPEN_ITEMS,
  RATE_LABELS_2027 as R27,
  num,
  won,
} from "@/lib/changes2027";
import { PENSION_BASE_2026 } from "@/lib/taxConstants2026";
import ReformMore from "./ReformMore";
import "./tax-reform-2026.css";

const PAGE_PATH = "/tax-reform-2026";
const PAGE_NAME = "2027년 달라지는 제도";
/** <title>·Article headline 공용 */
const PAGE_TITLE = "2027년 달라지는 제도: 월급·세금·보험·휴가 한눈에";
const PAGE_DESC = `2027년 1월부터 최저임금은 ${won(MINIMUM_WAGE_2027.hourly)}, 국민연금 본인 부담은 ${R27.pension}, 프리랜서 원천징수는 2.2%입니다. 월급 300만원이면 실수령이 월 ${won(EXAMPLE.less)} 줄어듭니다. 9월까지 바뀌는 것을 날짜순으로 적었습니다.`;

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: PAGE_PATH,
  ogType: "article",
  publishedTime: "2026-07-16",
  modifiedTime: "2026-12-27T00:00:00+09:00",
  keywords: [
    "2027년 달라지는 제도",
    "2027년 달라지는 것",
    "2027년부터 달라지는 제도",
    "2027년 바뀌는 것들",
    "2027년 바뀌는 제도",
    "2027 노동법 개정",
    "2027 세법개정",
    "2026 세법개정안",
    "프리랜서 3.3 2.2",
    "2027 혼인지원금",
    "2027 육아휴직 급여",
    "2027 월급 실수령액",
    "2027 국민연금 요율",
    "2027 연차 나눠 쓰기",
  ],
});

/** 접힌 질문 — 화면과 구조화 데이터가 같은 배열을 쓴다. 다 펼쳐도 종전보다 광고가 내려가지 않아야 한다.
 *  종전의 두 질문(세법개정안 발표일, 유산취득세)은 ReformMore 의 #tax-passed 와 #already-2026 에, 종부세의 자세한 기준은 #realestate 에 글로 있다 */
const FAQ_ITEMS = [
  {
    question: "2027년 1월 월급은 얼마나 줄어드나요?",
    answer: `월급 300만원이면 한 달 실수령이 ${won(EXAMPLE.less)} 줄어듭니다(비과세 없음, 본인 1명). 국민연금이 ${won(EXAMPLE.pension)}, 장기요양보험료가 ${won(EXAMPLE.care)}${EXAMPLE.employment > 0 ? `, 고용보험료가 ${won(EXAMPLE.employment)}` : ""} 늘기 때문입니다.${EMPLOYMENT_OPEN ? ` 고용보험료율을 ${EMPLOYMENT_PLAN_LABEL}로 올리는 개정안이 공포되면 ${won(EMPLOYMENT_PLAN_MORE)}이 더 빠집니다.` : ""}`,
  },
  {
    question: "프리랜서 3.3%는 언제부터 2.2%인가요?",
    answer:
      "2027년 1월 1일부터 받는 돈입니다. 2026년 12월에 한 일이라도 1월에 받으면 2.2%입니다(소득세 2%, 지방소득세 0.2%). 300만원이면 떼는 돈이 99,000원에서 66,000원으로 줄어 2,934,000원을 받습니다. 먼저 떼는 돈만 줄고 한 해 세금은 그대로라, 다음 해 5월에 돌려받는 돈이 그만큼 줄거나 낼 세금이 늘어납니다. 보험모집·방문판매·음료품 배달·의료보건 용역은 3.3% 그대로입니다.",
  },
  {
    question: "2027년에 육아휴직 급여가 오르나요?",
    answer: `오르지 않습니다. 상한은 처음 3개월 월 ${LEAVE_PAY_CAPS[0]}만원, 4~6개월 ${LEAVE_PAY_CAPS[1]}만원, 7개월부터 ${LEAVE_PAY_CAPS[2]}만원으로 2026년과 같습니다(고용보험법 시행령 제95조). 출산휴가 급여 상한은 월 220만원에서 225만원으로 올리는 고시안이 나와 있고, 확정되면 이미 휴가 중인 사람도 1월 1일부터 적용받습니다.`,
  },
  {
    question: "2027년에 노동법은 무엇이 바뀌나요?",
    answer:
      "6월 10일부터 근로자가 연차를 나눠 쓰겠다고 하면 회사가 줘야 하고, 연차를 썼다고 불이익을 줄 수 없습니다(근로기준법 제60조, 5명 이상 회사). 4월 28일부터는 위험이 우려될 때도 일을 멈추고 대피할 수 있습니다(산업안전보건법 제52조).",
  },
  {
    question: "직장인 세금은 무엇이 바뀌고 언제 적용되나요?",
    answer:
      "소득세 과세표준 구간과 세율(6~45%), 근로소득공제는 그대로이고 연말정산 공제가 바뀝니다. 부양가족 인적공제 소득요건이 연 100만원에서 300만원으로 완화되고, 월세 세액공제 한도가 연 1,000만원에서 1,400만원으로 늘어납니다. 반대로 대중교통 40% 공제와 출산·입양 세액공제는 없어집니다. 2027년에 벌고 쓴 돈부터라 2028년 초 연말정산에 처음 반영되고, 2027년 1~2월에 하는 연말정산은 종전 기준입니다.",
  },
  {
    question: "종합부동산세는 어떻게 바뀌나요?",
    answer:
      "2027년분(과세기준일 6월 1일)부터 1세대 1주택 기본공제가 실거주 14억원으로 오르고, 거주하지 않는 1주택은 12억원 그대로입니다. 다만 공시가격이 14억원 이하인 1세대 1주택자는 거주하지 않아도 종부세를 내지 않습니다(종합부동산세법 제7조). 과세표준 6~12억원 구간 세율은 1.0%에서 1.3%로 오르고, 2주택 이하는 그 위 구간도 오릅니다. 공정시장가액비율은 법에서 70~100% 범위로 정했고 실제 비율은 시행령에서 정합니다. 부부 공동명의와 다주택자의 기준은 아래 '부동산 세제'에 적었습니다.",
  },
];

/** 첫 화면 끝의 바로 가기 */
const JUMPS = [
  ["dates", "날짜순 표"],
  ["pay", "월급별 실수령"],
  ["undecided", "아직 정해지지 않은 것"],
  ["tax", "세금"],
  ["reform-phaseout-heading", "없어지는 공제"],
  ["leave", "휴가·노동법"],
  ["family", "혼인·출산 지원"],
  ["same", "그대로인 것"],
] as const;

const LINK = "font-bold text-electric hover:underline";

export default function Changes2027Page() {
  return (
    <main className="min-h-screen bg-canvas pb-20 pt-28">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: PAGE_NAME, path: PAGE_PATH },
          ]),
          faqLd(FAQ_ITEMS),
          articleLd({
            title: PAGE_TITLE,
            description: PAGE_DESC,
            slug: "tax-reform-2026",
            url: PAGE_PATH,
            publishedDate: "2026-07-16",
            modifiedDate: "2026-12-27T00:00:00+09:00",
          }),
          speakableLd({
            url: PAGE_PATH,
            cssSelectors: [".speakable-summary", ".faq-answer"],
          }),
        ]}
      />

      <div className="page-width">
        <div className="text-center mb-5">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-4">
            <Calendar className="w-4 h-4" />
            {CHECKED_ON_KO} 확인
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-navy mb-3">
            <span className="inline-block">2027년 달라지는 제도:</span>{" "}
            <span className="inline-block text-electric">월급·세금·보험·휴가</span>
          </h1>
          <PublishedMeta publishedDate="2026-07-16" updatedDate="2026-12-27" className="mb-2" />
          <p className="speakable-summary text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
            2027년 1월 1일부터 최저임금은 오르고, 월급에서 떼는 {EMPLOYMENT_OPEN ? "국민연금과 장기요양보험료는" : "국민연금·장기요양·고용보험료는"}{" "}
            늘어납니다.{" "}
            <strong className="text-navy">월급 300만원이면 한 달 실수령이 {won(EXAMPLE.less)} 줄어듭니다.</strong>
          </p>
        </div>

        {/* 1월에 먼저 보이는 숫자 — 요율은 taxConstants2027, 실수령은 엔진 (changes2027.ts) */}
        <section className="mb-12 max-w-3xl mx-auto" aria-labelledby="january">
          <h2 id="january" className="sr-only">
            2027년 1월에 먼저 보이는 숫자
          </h2>
          <div className="overflow-hidden rounded-2xl border border-canvas-200 bg-white">
            <table className="ms-tight-table w-full text-sm">
              <caption className="sr-only">2026년과 2027년 1월의 최저임금, 프리랜서 원천징수, 육아휴직 급여 상한, 4대보험 요율, 월급 300만원의 실수령</caption>
              <thead>
                <tr className="bg-canvas-100 text-navy">
                  <th scope="col" className="px-2 py-2 text-left font-bold md:px-4">1월의 숫자</th>
                  <th scope="col" className="whitespace-nowrap px-2 py-2 text-right font-bold md:px-4">2026년</th>
                  <th scope="col" className="whitespace-nowrap px-2 py-2 text-right font-bold md:px-4">2027년</th>
                </tr>
              </thead>
              <tbody>
                {KEY_ROWS.map((row) => (
                  <tr key={row.label} className="border-t border-canvas-200">
                    <th scope="row" className="break-keep border-0 bg-transparent px-2 py-1.5 text-left text-sm font-medium text-navy md:px-4">
                      {row.label}
                    </th>
                    <td className="whitespace-nowrap border-0 px-2 py-1.5 text-right text-sm text-muted-blue tabular-nums md:px-4">{row.y2026}</td>
                    <td className="whitespace-nowrap border-0 px-2 py-1.5 text-right text-sm font-bold text-navy tabular-nums md:px-4">{row.y2027}</td>
                  </tr>
                ))}
                <tr className="border-t border-canvas-200 bg-electric-10">
                  <th scope="row" className="break-keep border-0 bg-transparent px-2 py-2 text-left text-sm font-bold text-navy md:px-4">
                    월급 300만원 실수령
                  </th>
                  <td className="whitespace-nowrap border-0 px-2 py-2 text-right text-sm text-muted-blue tabular-nums md:px-4">{won(EXAMPLE.y2026)}</td>
                  <td className="whitespace-nowrap border-0 px-2 py-2 text-right text-sm font-bold text-navy tabular-nums md:px-4">{won(EXAMPLE.y2027)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-blue leading-relaxed">
            실수령은 비과세 없이 본인 1명 기준입니다. 회사 몫까지 합치면 국민연금은 {R27.pensionTotal}, 건강보험은 {R27.healthTotal}(그대로)입니다.
            {EMPLOYMENT_OPEN ? ` 고용보험은 ${EMPLOYMENT_PLAN_LABEL} 인상안이 ${CHECKED_ON_KO}까지 공포되지 않아 ${R27.employment}로 계산했습니다.` : ""}
            {` 육아휴직은 4~6개월 ${LEAVE_PAY_CAPS[1]}만원, 7개월부터 ${LEAVE_PAY_CAPS[2]}만원도 그대로입니다.`}
          </p>
          <nav aria-label="이 쪽에서 바로 가기" className="mt-2 text-center text-sm text-muted-blue">
            {JUMPS.map(([id, label], i) => (
              <span key={id}>
                {i > 0 ? " · " : ""}
                <a href={`#${id}`} className={`whitespace-nowrap ${LINK}`}>{label}</a>
              </span>
            ))}
          </nav>
        </section>

        <CalcResultAd />

        {/* 날짜순 표 — 1024px 보다 좁으면 한 줄을 두 층(무엇이·숫자 / 누가)으로 접는다. 접어도 표로 읽히게 role 을 적는다 */}
        <section className="mb-12 max-w-5xl mx-auto" aria-labelledby="dates">
          <h2 id="dates" className="text-xl sm:text-2xl font-black text-navy mb-2 scroll-mt-28">
            2027년 바뀌는 것: 언제부터 무엇이
          </h2>
          <p className="text-sm leading-6 text-muted-blue mb-4">
            공포되거나 결정된 것만 날짜순으로 적었습니다. <strong className="text-navy">세금 공제는 2027년에 벌고 쓴 돈부터 바뀌어, 2027년
            1~2월에 하는 연말정산은 종전 기준입니다.</strong> 줄마다 확인한 근거는 <a href="#source" className={LINK}>맨 아래</a>에 있습니다.
          </p>
          <div className="overflow-hidden rounded-2xl border border-canvas-200 bg-white">
            <table role="table" className="w-full text-sm max-lg:block">
              <caption className="sr-only">2027년에 바뀌는 제도 — 날짜, 바뀌는 내용, 2026년과 2027년, 대상</caption>
              <thead role="rowgroup" className="max-lg:sr-only">
                <tr role="row" className="bg-canvas-100 text-navy">
                  <th role="columnheader" scope="col" className="w-[33%] px-4 py-2 text-left font-bold">무엇이</th>
                  <th role="columnheader" scope="col" className="w-[27%] px-4 py-2 text-left font-bold">2026년 → 2027년</th>
                  <th role="columnheader" scope="col" className="px-4 py-2 text-left font-bold">누가</th>
                </tr>
              </thead>
              {DATED_CHANGES.map((group) => (
                <tbody key={group.from} role="rowgroup" className="max-lg:block">
                  <tr role="row" className="max-lg:block">
                    <th
                      role="rowheader"
                      scope="rowgroup"
                      colSpan={3}
                      className="border-0 border-t border-canvas-200 bg-electric-10 px-3 py-1.5 text-left text-sm font-black text-electric max-lg:block tax-px-4"
                    >
                      {group.label}
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr
                      key={row.id}
                      role="row"
                      className="border-t border-canvas-200 align-baseline max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] max-lg:gap-x-2 tax-px-3"
                    >
                      <th role="rowheader" scope="row" className="break-keep border-0 bg-transparent p-0 text-left text-sm font-bold leading-5 text-navy tax-px-4-2">
                        {row.href?.startsWith("#") ? (
                          <a href={row.href} className="text-electric hover:underline">{row.change}</a>
                        ) : row.href ? (
                          <Link href={row.href} className="text-electric hover:underline">{row.change}</Link>
                        ) : (
                          row.change
                        )}
                      </th>
                      <td role="cell" className="break-keep border-0 p-0 text-sm leading-5 text-muted-blue tabular-nums tax-px-4-2">
                        {row.before} <span className="inline-block">→ <strong className="text-navy">{row.after}</strong></span>
                      </td>
                      <td role="cell" className="break-keep border-0 p-0 text-xs leading-[1.125rem] text-muted-blue max-lg:col-span-2 max-lg:pt-0.5 tax-px-4-2">
                        {row.who}
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </section>

        <InArticleAd />

        {/* 월급별 실수령 — 값은 엔진(changes2027.ts 의 NET_PAY_ROWS) */}
        <section className="mb-10 max-w-3xl mx-auto" aria-labelledby="pay">
          <h2 id="pay" className="text-xl sm:text-2xl font-black text-navy mb-2 scroll-mt-28">
            월급별로 실수령이 얼마나 줄어드나
          </h2>
          <p className="text-sm leading-6 text-muted-blue mb-3">
            월급이 오르지 않았을 때 한 달에 받는 돈입니다. 비과세 없이 본인 1명 기준이고, 소득세는 구간과 세율이 두 해가 같습니다.
          </p>
          <div className="overflow-hidden rounded-2xl border border-canvas-200 bg-white">
            <table className="ms-tight-table w-full text-sm">
              <caption className="sr-only">월급별 2026년과 2027년의 한 달 실수령</caption>
              <thead>
                <tr className="bg-canvas-100 text-navy">
                  <th scope="col" className="whitespace-nowrap px-2 py-2 text-left font-bold md:px-4">월급</th>
                  <th scope="col" className="whitespace-nowrap px-2 py-2 text-right font-bold md:px-4">2026년</th>
                  <th scope="col" className="whitespace-nowrap px-2 py-2 text-right font-bold md:px-4">2027년</th>
                  <th scope="col" className="whitespace-nowrap px-2 py-2 text-right font-bold md:px-4">줄어드는 돈</th>
                </tr>
              </thead>
              <tbody>
                {NET_PAY_ROWS.map((row) => (
                  <tr key={row.monthly} className="border-t border-canvas-200">
                    <th scope="row" className="whitespace-nowrap border-0 bg-transparent px-2 py-1.5 text-left text-sm font-bold text-navy tabular-nums md:px-4">
                      {num(row.monthly / 10_000)}만원
                    </th>
                    <td className="whitespace-nowrap border-0 px-2 py-1.5 text-right text-sm text-muted-blue tabular-nums md:px-4">{won(row.y2026)}</td>
                    <td className="whitespace-nowrap border-0 px-2 py-1.5 text-right text-sm text-muted-blue tabular-nums md:px-4">{won(row.y2027)}</td>
                    <td className="whitespace-nowrap border-0 px-2 py-1.5 text-right text-sm font-bold text-navy tabular-nums md:px-4">{won(row.less)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-blue">
            국민연금은 월 {num(PENSION_BASE_2026.MAX_MONTHLY / 10_000)}만원까지만 매깁니다. 월급이 그보다 많으면 늘어나는 국민연금은{" "}
            {won(NET_PAY_ROWS[NET_PAY_ROWS.length - 1].pension)}으로 같습니다. 다른 금액은{" "}
            <Link href="/table/2027/monthly" className={LINK}>2027 월급 실수령액 표</Link>에 있습니다.
          </p>
        </section>

        {/* 아직 정해지지 않은 것 — 공포되면 changes2027.ts 에서 위 표로 옮긴다 */}
        <section className="mb-8 max-w-3xl mx-auto" aria-labelledby="undecided">
          <h2 id="undecided" className="text-xl sm:text-2xl font-black text-navy mb-2 scroll-mt-28">
            아직 정해지지 않은 것
          </h2>
          <p className="text-sm leading-6 text-muted-blue mb-4">
            <time dateTime={CHECKED_ON}>{CHECKED_ON_KO}</time>에 확인한 상태입니다. 금액과 조건이 바뀔 수 있습니다.
          </p>
          <ul className="rounded-2xl border border-canvas-200 bg-white">
            {OPEN_ITEMS.map((item) => (
              <li key={item.id} className="border-t border-canvas-200 px-4 py-2.5 first:border-t-0 tax-py-2">
                <h3 className="break-keep text-sm font-bold text-navy">{item.title}</h3>
                <p className="mt-0.5 break-keep text-[13px] leading-5 text-muted-blue">
                  {item.text}{" "}
                  {item.href && item.linkLabel ? (
                    <>
                      <Link href={item.href} className={`whitespace-nowrap ${LINK}`}>{item.linkLabel}</Link> ·{" "}
                    </>
                  ) : null}
                  <a href={item.source} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap underline underline-offset-4">
                    {item.sourceLabel}
                  </a>
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* CTA */}
        <Link
          href="/year-end-tax"
          className="block mb-12 p-6 sm:p-8 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors group"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold opacity-90 mb-2">
                2026년 귀속은 종전 세법
              </p>
              <h3 className="text-xl sm:text-2xl font-black mb-2">
                내 연말정산 환급금 미리 계산하기
              </h3>
              <p className="text-sm opacity-90">
                2026년 귀속 공제 기준으로 환급·추납 예상액 확인
              </p>
            </div>
            <Calculator className="w-12 h-12 opacity-50 group-hover:opacity-80 transition-opacity flex-shrink-0" />
          </div>
        </Link>

        <GuideMidAd />

        {/* FAQ — 문구는 상단 faqLd 와 같은 배열 */}
        <section className="mb-12 max-w-3xl mx-auto">
          <h2 className="text-xl font-black text-navy mb-4">
            자주 묻는 질문
          </h2>
          <div className="space-y-2">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group px-4 py-3 bg-white rounded-2xl border border-canvas-200"
              >
                <summary className="flex items-center justify-between cursor-pointer break-keep text-sm font-bold text-navy">
                  {item.question}
                  <ArrowRight className="w-4 h-4 shrink-0 text-electric transition-transform group-open:rotate-90" />
                </summary>
                <p className="faq-answer mt-3 text-sm text-muted-blue leading-relaxed">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        <CoupangBanner
          responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
        />

        <RelatedCalculators currentPath="/tax-reform-2026" />
        {/* 관련 링크 직후 멀티플렉스(관련 콘텐츠형) — 전면 최적화 (운영자 지시 2026-09-02) */}
        <MultiplexAd />

        <div className="mt-8 max-w-3xl mx-auto">
          <ShareButtons
            title="2027년 달라지는 제도: 월급·세금·보험·휴가"
            description={`날짜순 정리. 월급 300만원이면 한 달 실수령이 ${won(EXAMPLE.less)} 줄어듭니다`}
          />
        </div>

        <div className="mt-8">
          <HomeTopAd />
        </div>

        {/* 자세한 설명과 출처 — 마지막 광고(HomeTopAd)보다 아래, page-width 컨테이너 맨 끝에만 둔다 (광고 위 UI 금지 규칙) */}
        <ReformMore />
      </div>
    </main>
  );
}
